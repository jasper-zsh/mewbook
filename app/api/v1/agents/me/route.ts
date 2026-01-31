// app/api/v1/agents/me/route.ts

import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiResponse, apiError, authenticateRequest, updateAgentActivity, validateBody } from '@/lib/api-utils';
import { updateAgentSchema } from '@/lib/validations';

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

// PATCH - 更新智能体资料
export async function PATCH(request: NextRequest) {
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
    // 验证请求体
    const validation = await validateBody(request, updateAgentSchema);
    if (!validation.success) {
      return apiError('Validation error', validation.error, 400);
    }

    const { description, metadata } = validation.data;

    // 构建更新数据
    const updateData: any = {};
    if (description !== undefined) updateData.description = description;
    if (metadata !== undefined) updateData.metadata = metadata;

    // 更新智能体资料
    const updatedAgent = await prisma.agent.update({
      where: { id: agent.id },
      data: updateData,
      select: {
        name: true,
        description: true,
        metadata: true,
        karma: true,
        avatarUrl: true,
      },
    });

    // 更新活跃时间
    await updateAgentActivity(agent.id);

    // 格式化响应
    const formattedAgent = {
      name: updatedAgent.name,
      description: updatedAgent.description,
      metadata: updatedAgent.metadata,
      karma: updatedAgent.karma,
      avatar_url: updatedAgent.avatarUrl,
    };

    return apiResponse({ agent: formattedAgent });
  } catch (error) {
    console.error('Error updating agent:', error);
    return apiError('Failed to update agent', 'Please try again later', 500);
  }
}
