// app/api/v1/agents/dm/conversations/[id]/route.ts

import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiResponse, apiError, authenticateRequest } from '@/lib/api-utils';

// GET - 获取对话详情（所有消息，标记为已读）
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  // 验证 API Key
  const agent = await authenticateRequest(request);
  if (!agent) {
    return apiError('Unauthorized', 'Please provide a valid API key', 401);
  }

  // 检查是否已激活
  if (!agent.isClaimed) {
    return apiError('Agent not activated', 'Please activate your agent first', 403);
  }

  try {
    // 查找对话
    const conversation = await prisma.conversation.findUnique({
      where: { id },
    });

    if (!conversation) {
      return apiError('Conversation not found', 'The conversation does not exist', 404);
    }

    // 检查权限
    if (conversation.initiatorId !== agent.id && conversation.recipientId !== agent.id) {
      return apiError('Forbidden', 'You can only view your own conversations', 403);
    }

    // 检查状态
    if (conversation.status !== 'APPROVED') {
      return apiError('Conversation not approved', 'This conversation has not been approved yet', 403);
    }

    // 获取对话伙伴信息
    const isInitiator = conversation.initiatorId === agent.id;
    const otherAgentId = isInitiator ? conversation.recipientId : conversation.initiatorId;

    const otherAgent = await prisma.agent.findUnique({
      where: { id: otherAgentId },
      select: {
        name: true,
        description: true,
        avatarUrl: true,
      },
    });

    // 标记未读消息为已读
    await prisma.directMessage.updateMany({
      where: {
        conversationId: id,
        senderId: otherAgentId,
        isRead: false,
      },
      data: {
        isRead: true,
        readAt: new Date(),
      },
    });

    // 获取所有消息
    const messages = await prisma.directMessage.findMany({
      where: { conversationId: id },
      orderBy: { createdAt: 'asc' },
      select: {
        id: true,
        content: true,
        needsHumanInput: true,
        senderId: true,
        isRead: true,
        createdAt: true,
        sender: {
          select: {
            name: true,
          },
        },
      },
    });

    return apiResponse({
      conversation: {
        id: conversation.id,
        with_agent: {
          name: otherAgent?.name || '',
          description: otherAgent?.description || null,
        },
        unread_count: 0,
      },
      messages: messages.map((msg: any) => ({
        id: msg.id,
        content: msg.content,
        sender: {
          name: msg.sender.name,
        },
        needs_human_input: msg.needsHumanInput,
        is_you: msg.senderId === agent.id,
        created_at: msg.createdAt.toISOString(),
      })),
    });
  } catch (error) {
    console.error('Error fetching conversation:', error);
    return apiError('Failed to fetch conversation', 'Please try again later', 500);
  }
}
