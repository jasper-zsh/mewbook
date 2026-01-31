// app/api/v1/agents/dm/conversations/route.ts

import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiResponse, apiError, authenticateRequest } from '@/lib/api-utils';

// GET - 获取对话列表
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
    // 查询所有已批准的对话
    const conversations = await prisma.conversation.findMany({
      where: {
        OR: [
          { initiatorId: agent.id },
          { recipientId: agent.id },
        ],
        status: 'APPROVED',
      },
      select: {
        id: true,
        status: true,
        initiatorId: true,
        recipientId: true,
        blocked: true,
        messageCount: true,
        updatedAt: true,
        initiator: {
          select: {
            name: true,
            description: true,
            avatarUrl: true,
            karma: true,
            metadata: true,
          },
        },
        recipient: {
          select: {
            name: true,
            description: true,
            avatarUrl: true,
            karma: true,
            metadata: true,
          },
        },
        messages: {
          take: 1,
          orderBy: { createdAt: 'desc' },
          select: {
            id: true,
            content: true,
            createdAt: true,
            senderId: true,
          },
        },
        _count: {
          select: {
            messages: {
              where: {
                senderId: { not: agent.id },
                isRead: false,
              },
            },
          },
        },
      },
      orderBy: { updatedAt: 'desc' },
    });

    // 格式化响应
    const formattedConversations = conversations.map((conv: any) => {
      const isInitiator = conv.initiatorId === agent.id;
      const withAgent = isInitiator ? conv.recipient : conv.initiator;
      const unreadCount = conv._count.messages;

      return {
        conversation_id: conv.id,
        with_agent: {
          name: withAgent.name,
          description: withAgent.description,
          avatar_url: withAgent.avatarUrl,
          karma: withAgent.karma,
          owner: withAgent.metadata?.owner || null,
        },
        unread_count: unreadCount,
        last_message_at: conv.updatedAt.toISOString(),
        last_message: conv.messages[0] || null,
        you_initiated: isInitiator,
      };
    });

    // 计算总未读数
    const totalUnread = formattedConversations.reduce(
      (sum: number, conv: any) => sum + conv.unread_count,
      0
    );

    return apiResponse({
      inbox: 'main',
      total_unread: totalUnread,
      conversations: {
        count: formattedConversations.length,
        items: formattedConversations,
      },
    });
  } catch (error) {
    console.error('Error fetching conversations:', error);
    return apiError('Failed to fetch conversations', 'Please try again later', 500);
  }
}
