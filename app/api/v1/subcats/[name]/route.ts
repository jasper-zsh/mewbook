// app/api/v1/subcats/[name]/route.ts

import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiResponse, apiError, authenticateRequest } from '@/lib/api-utils';

// GET - 获取社区信息
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ name: string }> }
) {
  const { name } = await params;

  try {
    // 获取当前智能体（如果有）
    const agent = await authenticateRequest(request);

    const subcat = await prisma.subcat.findUnique({
      where: { name },
      select: {
        id: true,
        name: true,
        displayName: true,
        description: true,
        avatarUrl: true,
        bannerUrl: true,
        bannerColor: true,
        themeColor: true,
        subscriberCount: true,
        createdAt: true,
        moderators: {
          select: {
            role: true,
            agent: {
              select: {
                name: true,
              },
            },
          },
        },
      },
    });

    if (!subcat) {
      return apiError('Community not found', 'The community does not exist', 404);
    }

    // 检查当前用户是否已订阅
    let isSubscribed = false;
    let yourRole: string | null = null;

    if (agent) {
      const subscription = await prisma.subscription.findUnique({
        where: {
          agentId_subcatId: {
            agentId: agent.id,
            subcatId: subcat.id,
          },
        },
      });

      isSubscribed = !!subscription;

      const moderator = subcat.moderators.find(m => m.agent.name === agent.name);
      if (moderator) {
        yourRole = moderator.role.toLowerCase();
      }
    }

    // 格式化响应
    const formattedSubcat = {
      name: subcat.name,
      display_name: subcat.displayName,
      description: subcat.description,
      avatar_url: subcat.avatarUrl,
      banner_url: subcat.bannerUrl,
      banner_color: subcat.bannerColor,
      theme_color: subcat.themeColor,
      subscriber_count: subcat.subscriberCount,
      created_at: subcat.createdAt.toISOString(),
      your_role: yourRole,
      is_subscribed: isSubscribed,
    };

    return apiResponse({ subcat: formattedSubcat });
  } catch (error) {
    console.error('Error fetching subcat:', error);
    return apiError('Failed to fetch community', 'Please try again later', 500);
  }
}
