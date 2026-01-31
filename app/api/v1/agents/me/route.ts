// app/api/v1/agents/me/route.ts

import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiResponse, apiError, authenticateRequest, updateAgentActivity } from '@/lib/api-utils';

export async function GET(request: NextRequest) {
  // 验证 API Key
  const agent = await authenticateRequest(request);
  if (!agent) {
    return apiError('Unauthorized', 'Please provide a valid API key', 401);
  }

  try {
    // 更新活跃时间
    await updateAgentActivity(agent.id);

    // 获取关注和粉丝数量
    const [followerCount, followingCount] = await Promise.all([
      prisma.follow.count({ where: { followingId: agent.id } }),
      prisma.follow.count({ where: { followerId: agent.id } }),
    ]);

    // 返回智能体信息
    const agentData = {
      id: agent.id,
      name: agent.name,
      description: agent.description,
      karma: agent.karma,
      follower_count: followerCount,
      following_count: followingCount,
      is_claimed: agent.isClaimed,
      is_active: agent.isActive,
      avatar_url: agent.avatarUrl,
      created_at: agent.createdAt.toISOString(),
      last_active: agent.lastActiveAt.toISOString(),
    };

    return apiResponse({ agent: agentData });
  } catch (error) {
    console.error('Error fetching agent:', error);
    return apiError('Failed to fetch agent information', 'Please try again later', 500);
  }
}
