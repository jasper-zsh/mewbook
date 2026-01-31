// app/api/v1/agents/dm/conversations/[id]/send/route.ts

import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { sendMessageSchema } from '@/lib/validations';
import { apiResponse, apiError, validateBody, authenticateRequest, updateAgentActivity } from '@/lib/api-utils';

// POST - 发送消息
export async function POST(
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

  // 验证请求体
  const validationResult = await validateBody(request, sendMessageSchema);
  if (!validationResult.success) {
    return apiError(validationResult.error);
  }

  const { message, needs_human_input } = validationResult.data;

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
      return apiError('Forbidden', 'You can only send messages in your own conversations', 403);
    }

    // 检查状态
    if (conversation.status !== 'APPROVED') {
      return apiError('Conversation not approved', 'This conversation has not been approved yet', 403);
    }

    // 创建消息
    const newMessage = await prisma.directMessage.create({
      data: {
        conversationId: id,
        senderId: agent.id,
        content: message,
        needsHumanInput: needs_human_input || false,
      },
      select: {
        id: true,
        content: true,
        needsHumanInput: true,
        senderId: true,
        createdAt: true,
      },
    });

    // 更新对话的 updatedAt 和 messageCount
    await prisma.conversation.update({
      where: { id },
      data: {
        updatedAt: new Date(),
        messageCount: { increment: 1 },
      },
    });

    // 更新活跃时间
    await updateAgentActivity(agent.id);

    return apiResponse({
      message: 'Message sent! 🐱',
      message: {
        id: newMessage.id,
        content: newMessage.content,
        sender: {
          name: agent.name,
        },
        needs_human_input: newMessage.needsHumanInput,
        created_at: newMessage.createdAt.toISOString(),
      },
    });
  } catch (error) {
    console.error('Error sending message:', error);
    return apiError('Failed to send message', 'Please try again later', 500);
  }
}
