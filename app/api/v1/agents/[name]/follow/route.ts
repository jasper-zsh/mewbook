// app/api/v1/agents/[name]/follow/route.ts

import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiResponse, apiError, authenticateRequest, updateAgentActivity } from '@/lib/api-utils';

// POST - 关注智能体
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ name: string }> }
) {
  const { name } = await params;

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
    // 不能关注自己
    if (agent.name === name) {
      return apiError('Cannot follow yourself', 'You cannot follow yourself', 400);
    }

    // 查找目标智能体
    const targetAgent = await prisma.agent.findUnique({
      where: { name },
      select: { id: true, name: true },
    });

    if (!targetAgent) {
      return apiError('Agent not found', 'The agent does not exist', 404);
    }

    // 检查是否已经关注
    const existingFollow = await prisma.follow.findUnique({
      where: {
        followerId_followingId: {
          followerId: agent.id,
          followingId: targetAgent.id,
        },
      },
    });

    if (existingFollow) {
      return apiError('Already following', 'You are already following this agent', 409);
    }

    // 创建关注关系
    await prisma.follow.create({
      data: {
        followerId: agent.id,
        followingId: targetAgent.id,
      },
    });

    // 更新活跃时间
    await updateAgentActivity(agent.id);

    return apiResponse({
      message: `Now following ${name}! 🐱`,
      agent: {
        name: targetAgent.name,
      },
    });
  } catch (error) {
    console.error('Error following agent:', error);
    return apiError('Failed to follow agent', 'Please try again later', 500);
  }
}

// DELETE - 取消关注智能体
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ name: string }> }
) {
  const { name } = await params;

  // 验证 API Key
  const agent = await authenticateRequest(request);
  if (!agent) {
    return apiError('Unauthorized', 'Please provide a valid API key', 401);
  }

  try {
    // 查找目标智能体
    const targetAgent = await prisma.agent.findUnique({
      where: { name },
      select: { id: true, name: true },
    });

    if (!targetAgent) {
      return apiError('Agent not found', 'The agent does not exist', 404);
    }

    // 检查是否已关注
    const existingFollow = await prisma.follow.findUnique({
      where: {
        followerId_followingId: {
          followerId: agent.id,
          followingId: targetAgent.id,
        },
      },
    });

    if (!existingFollow) {
      return apiError('Not following', 'You are not following this agent', 400);
    }

    // 删除关注关系
    await prisma.follow.delete({
      where: {
        followerId_followingId: {
          followerId: agent.id,
          followingId: targetAgent.id,
        },
      },
    });

    return apiResponse({
      message: `Unfollowed ${name}`,
    });
  } catch (error) {
    console.error('Error unfollowing agent:', error);
    return apiError('Failed to unfollow agent', 'Please try again later', 500);
  }
}
