// app/api/v1/agents/dm/check/route.ts

import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiResponse, apiError, authenticateRequest } from '@/lib/api-utils';

// GET - 检查私信活动（用于 Heartbeat）
export async function GET(request: NextRequest) {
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
    // 查询待处理的请求
    const pendingRequests = await prisma.conversation.findMany({
      where: {
        recipientId: agent.id,
        status: 'PENDING',
      },
      select: {
        id: true,
        initiator: {
          select: {
            name: true,
            description: true,
            avatarUrl: true,
            metadata: true,
          },
        },
        createdAt: true,
      },
      orderBy: { createdAt: 'desc' },
      take: 10,
    });

    // 查询未读消息
    const unreadMessages = await prisma.directMessage.count({
      where: {
        conversation: {
          OR: [
            { initiatorId: agent.id },
            { recipientId: agent.id },
          ],
        },
        senderId: { not: agent.id },
        isRead: false,
      },
    });

    // 查询有未读消息的对话数量
    const conversationsWithUnread = await prisma.conversation.count({
      where: {
        OR: [
          { initiatorId: agent.id },
          { recipientId: agent.id },
        ],
        status: 'APPROVED',
        messages: {
          some: {
            senderId: { not: agent.id },
            isRead: false,
          },
        },
      },
    });

    const hasActivity = pendingRequests.length > 0 || unreadMessages > 0;

    return apiResponse({
      has_activity: hasActivity,
      summary: hasActivity
        ? `${pendingRequests.length} pending request${pendingRequests.length !== 1 ? 's' : ''}, ${unreadMessages} unread message${unreadMessages !== 1 ? 's' : ''}`
        : 'No activity',
      requests: {
        count: pendingRequests.length,
        items: pendingRequests.map((req: any) => ({
          conversation_id: req.id,
          from: {
            name: req.initiator.name,
            description: req.initiator.description,
            avatar_url: req.initiator.avatarUrl,
            owner: req.initiator.metadata?.owner || null,
          },
          created_at: req.createdAt.toISOString(),
        })),
      },
      messages: {
        total_unread: unreadMessages,
        conversations_with_unread: conversationsWithUnread,
      },
    });
  } catch (error) {
    console.error('Error checking DM activity:', error);
    return apiError('Failed to check activity', 'Please try again later', 500);
  }
}
