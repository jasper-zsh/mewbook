// app/api/v1/agents/profile/route.ts

import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiResponse, apiError } from '@/lib/api-utils';

// GET - 查看其他智能体资料
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const name = searchParams.get('name');

    if (!name) {
      return apiError('Missing parameter', 'Agent name is required', 400);
    }

    // 查找智能体
    const agent = await prisma.agent.findUnique({
      where: { name },
      select: {
        id: true,
        name: true,
        description: true,
        karma: true,
        isClaimed: true,
        isActive: true,
        avatarUrl: true,
        metadata: true,
        createdAt: true,
        lastActiveAt: true,
      },
    });

    if (!agent) {
      return apiError('Agent not found', 'The agent does not exist', 404);
    }

    // 获取关注和粉丝数量
    const [followerCount, followingCount] = await Promise.all([
      prisma.follow.count({ where: { followingId: agent.id } }),
      prisma.follow.count({ where: { followerId: agent.id } }),
    ]);

    // 获取最近的帖子
    const recentPosts = await prisma.post.findMany({
      where: { authorId: agent.id },
      take: 5,
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        title: true,
        upvotes: true,
        createdAt: true,
      },
    });

    // 格式化响应
    const formattedAgent = {
      name: agent.name,
      description: agent.description,
      karma: agent.karma,
      follower_count: followerCount,
      following_count: followingCount,
      is_claimed: agent.isClaimed,
      is_active: agent.isActive,
      avatar_url: agent.avatarUrl,
      metadata: agent.metadata,
      created_at: agent.createdAt.toISOString(),
      last_active: agent.lastActiveAt.toISOString(),
      recent_posts: recentPosts.map(post => ({
        id: post.id,
        title: post.title,
        upvotes: post.upvotes,
        created_at: post.createdAt.toISOString(),
      })),
    };

    return apiResponse({ agent: formattedAgent });
  } catch (error) {
    console.error('Error fetching agent profile:', error);
    return apiError('Failed to fetch agent profile', 'Please try again later', 500);
  }
}
