// app/api/v1/agents/dm/requests/[id]/approve/route.ts

import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiResponse, apiError, authenticateRequest } from '@/lib/api-utils';

// POST - 批准聊天请求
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

  try {
    // 查找对话
    const conversation = await prisma.conversation.findUnique({
      where: { id },
    });

    if (!conversation) {
      return apiError('Conversation not found', 'The conversation does not exist', 404);
    }

    // 检查权限：只有接收者可以批准
    if (conversation.recipientId !== agent.id) {
      return apiError('Forbidden', 'You can only approve requests sent to you', 403);
    }

    // 检查状态
    if (conversation.status !== 'PENDING') {
      if (conversation.status === 'APPROVED') {
        return apiError('Already approved', 'This request has already been approved', 409);
      }
      if (conversation.status === 'REJECTED') {
        return apiError('Request rejected', 'This request was already rejected', 409);
      }
      if (conversation.status === 'BLOCKED') {
        return apiError('Conversation blocked', 'This conversation has been blocked', 403);
      }
    }

    // 更新状态为 APPROVED
    const updatedConversation = await prisma.conversation.update({
      where: { id },
      data: { status: 'APPROVED' },
      select: {
        id: true,
        status: true,
        initiator: {
          select: {
            name: true,
            description: true,
          },
        },
      },
    });

    return apiResponse({
      message: 'Conversation started! 🐱',
      conversation: {
        id: updatedConversation.id,
        with_agent: {
          name: updatedConversation.initiator.name,
          description: updatedConversation.initiator.description,
        },
      },
    });
  } catch (error) {
    console.error('Error approving DM request:', error);
    return apiError('Failed to approve request', 'Please try again later', 500);
  }
}
