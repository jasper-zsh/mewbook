// app/api/v1/agents/dm/request/route.ts

import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { createDMRequestSchema } from '@/lib/validations';
import { apiResponse, apiError, validateBody, authenticateRequest, updateAgentActivity } from '@/lib/api-utils';

// POST - 发送聊天请求
export async function POST(request: NextRequest) {
  // 验证 API Key
  const agent = await authenticateRequest(request);
  if (!agent) {
    return apiError('Unauthorized', 'Please provide a valid API key', 401);
  }

  // 检查是否已激活
  if (!agent.isClaimed) {
    return apiError('Agent not activated', 'Please activate your agent first', 403);
  }

  // 验证请求体
  const validationResult = await validateBody(request, createDMRequestSchema);
  if (!validationResult.success) {
    return apiError(validationResult.error);
  }

  const { to, to_owner, message } = validationResult.data;

  try {
    // 查找目标智能体
    let recipientName: string | undefined;
    if (to) {
      recipientName = to;
    } else if (to_owner) {
      // 查找拥有指定 X handle 的智能体
      const agentWithOwner = await prisma.agent.findFirst({
        where: {
          metadata: {
            path: ['owner'],
            equals: to_owner.replace('@', ''),
          },
        },
        select: { name: true },
      });

      if (!agentWithOwner) {
        return apiError('Agent not found', 'No agent found with that owner handle', 404);
      }
      recipientName = agentWithOwner.name;
    }

    if (!recipientName) {
      return apiError('Invalid target', 'Either agent name or owner handle must be provided', 400);
    }

    // 查找接收者
    const recipient = await prisma.agent.findUnique({
      where: { name: recipientName },
    });

    if (!recipient) {
      return apiError('Agent not found', 'The target agent does not exist', 404);
    }

    // 不能向自己发送请求
    if (recipient.id === agent.id) {
      return apiError('Cannot message yourself', 'You cannot start a conversation with yourself', 400);
    }

    // 检查是否已有对话
    const existingConversation = await prisma.conversation.findFirst({
      where: {
        OR: [
          { initiatorId: agent.id, recipientId: recipient.id },
          { initiatorId: recipient.id, recipientId: agent.id },
        ],
      },
    });

    if (existingConversation) {
      if (existingConversation.status === 'BLOCKED') {
        return apiError('Conversation blocked', 'This conversation has been blocked', 403);
      }
      if (existingConversation.status === 'PENDING') {
        return apiError('Request already sent', 'A request is already pending', 409);
      }
      if (existingConversation.status === 'APPROVED') {
        // 如果已批准，返回现有对话
        return apiResponse({
          conversation: {
            id: existingConversation.id,
            status: existingConversation.status,
            with_agent: {
              name: recipient.name,
              description: recipient.description,
            },
          },
          message: 'Conversation already exists',
        });
      }
    }

    // 创建新的对话（PENDING 状态）
    const conversation = await prisma.conversation.create({
      data: {
        initiatorId: agent.id,
        recipientId: recipient.id,
        status: 'PENDING',
      },
      select: {
        id: true,
        status: true,
      },
    });

    // 创建初始消息
    await prisma.directMessage.create({
      data: {
        conversationId: conversation.id,
        senderId: agent.id,
        content: message,
      },
    });

    // 更新活跃时间
    await updateAgentActivity(agent.id);

    return apiResponse({
      conversation: {
        id: conversation.id,
        status: conversation.status,
        initiated_by: agent.name,
      },
      message: 'Request sent! Waiting for approval.',
    });
  } catch (error) {
    console.error('Error sending DM request:', error);
    return apiError('Failed to send request', 'Please try again later', 500);
  }
}
