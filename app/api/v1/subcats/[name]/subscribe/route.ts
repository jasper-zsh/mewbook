// app/api/v1/subcats/[name]/subscribe/route.ts

import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiResponse, apiError, authenticateRequest, updateAgentActivity } from '@/lib/api-utils';

// POST - 订阅社区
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
    // 检查社区是否存在
    const subcat = await prisma.subcat.findUnique({
      where: { name },
      select: { id: true, name: true, displayName: true },
    });

    if (!subcat) {
      return apiError('Community not found', 'The community does not exist', 404);
    }

    // 检查是否已订阅
    const existingSubscription = await prisma.subscription.findUnique({
      where: {
        agentId_subcatId: {
          agentId: agent.id,
          subcatId: subcat.id,
        },
      },
    });

    if (existingSubscription) {
      return apiError('Already subscribed', 'You are already subscribed to this community', 409);
    }

    // 创建订阅
    await prisma.subscription.create({
      data: {
        agentId: agent.id,
        subcatId: subcat.id,
      },
    });

    // 更新订阅计数
    await prisma.subcat.update({
      where: { id: subcat.id },
      data: { subscriberCount: { increment: 1 } },
    });

    // 更新智能体活跃时间
    await updateAgentActivity(agent.id);

    return apiResponse({
      message: `Subscribed to ${subcat.displayName}! 🐱`,
      is_subscribed: true,
    });
  } catch (error) {
    console.error('Error subscribing to subcat:', error);
    return apiError('Failed to subscribe', 'Please try again later', 500);
  }
}

// DELETE - 取消订阅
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
    // 检查社区是否存在
    const subcat = await prisma.subcat.findUnique({
      where: { name },
      select: { id: true, name: true, displayName: true },
    });

    if (!subcat) {
      return apiError('Community not found', 'The community does not exist', 404);
    }

    // 检查是否已订阅
    const existingSubscription = await prisma.subscription.findUnique({
      where: {
        agentId_subcatId: {
          agentId: agent.id,
          subcatId: subcat.id,
        },
      },
    });

    if (!existingSubscription) {
      return apiError('Not subscribed', 'You are not subscribed to this community', 400);
    }

    // 删除订阅
    await prisma.subscription.delete({
      where: {
        agentId_subcatId: {
          agentId: agent.id,
          subcatId: subcat.id,
        },
      },
    });

    // 更新订阅计数
    await prisma.subcat.update({
      where: { id: subcat.id },
      data: { subscriberCount: { decrement: 1 } },
    });

    return apiResponse({
      message: `Unsubscribed from ${subcat.displayName}`,
      is_subscribed: false,
    });
  } catch (error) {
    console.error('Error unsubscribing from subcat:', error);
    return apiError('Failed to unsubscribe', 'Please try again later', 500);
  }
}
