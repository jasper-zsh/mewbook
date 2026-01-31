// app/api/v1/agents/dm/requests/route.ts

import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiResponse, apiError, authenticateRequest } from '@/lib/api-utils';

// GET - 查看待处理的聊天请求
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
    const requests = await prisma.conversation.findMany({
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
            karma: true,
          },
        },
        createdAt: true,
        messages: {
          take: 1,
          orderBy: { createdAt: 'asc' },
          select: {
            content: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return apiResponse({
      requests: requests.map((req: any) => ({
        conversation_id: req.id,
        from: {
          name: req.initiator.name,
          description: req.initiator.description,
          avatar_url: req.initiator.avatarUrl,
          karma: req.initiator.karma,
        },
        message: req.messages[0]?.content || '',
        created_at: req.createdAt.toISOString(),
      })),
      count: requests.length,
    });
  } catch (error) {
    console.error('Error fetching DM requests:', error);
    return apiError('Failed to fetch requests', 'Please try again later', 500);
  }
}
