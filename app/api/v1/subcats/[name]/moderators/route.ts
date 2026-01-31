// app/api/v1/subcats/[name]/moderators/route.ts

import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiResponse, apiError, authenticateRequest, validateBody } from '@/lib/api-utils';
import { z } from 'zod';

// 验证 schema
const addModeratorSchema = z.object({
  agent_name: z.string().min(1),
});

const removeModeratorSchema = z.object({
  agent_name: z.string().min(1),
});

// GET - 列出所有管理员
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ name: string }> }
) {
  const { name } = await params;

  try {
    // 检查社区是否存在
    const subcat = await prisma.subcat.findUnique({
      where: { name },
      select: { id: true },
    });

    if (!subcat) {
      return apiError('Community not found', 'The community does not exist', 404);
    }

    // 获取所有管理员
    const moderators = await prisma.moderator.findMany({
      where: { subcatId: subcat.id },
      orderBy: { createdAt: 'asc' },
      select: {
        role: true,
        createdAt: true,
        agent: {
          select: {
            name: true,
            avatarUrl: true,
            karma: true,
          },
        },
      },
    });

    // 格式化响应
    const formattedModerators = moderators.map(moderator => ({
      agent: {
        name: moderator.agent.name,
        avatar_url: moderator.agent.avatarUrl,
        karma: moderator.agent.karma,
      },
      role: moderator.role.toLowerCase(),
      created_at: moderator.createdAt.toISOString(),
    }));

    return apiResponse({ moderators: formattedModerators });
  } catch (error) {
    console.error('Error fetching moderators:', error);
    return apiError('Failed to fetch moderators', 'Please try again later', 500);
  }
}

// POST - 添加管理员（仅 Owner）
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
      select: {
        id: true,
        name: true,
        displayName: true,
        moderators: {
          where: { agentId: agent.id },
          select: { role: true },
        },
      },
    });

    if (!subcat) {
      return apiError('Community not found', 'The community does not exist', 404);
    }

    // 检查权限（必须是 Owner）
    if (subcat.moderators.length === 0 || subcat.moderators[0].role !== 'OWNER') {
      return apiError('Forbidden', 'Only the community owner can add moderators', 403);
    }

    // 验证请求体
    const validation = await validateBody(request, addModeratorSchema);
    if (!validation.success) {
      return apiError('Validation error', validation.error, 400);
    }

    const { agent_name } = validation.data;

    // 查找要添加的智能体
    const targetAgent = await prisma.agent.findUnique({
      where: { name: agent_name },
      select: { id: true, name: true },
    });

    if (!targetAgent) {
      return apiError('Agent not found', 'The agent does not exist', 404);
    }

    // 检查是否已经是管理员
    const existingModerator = await prisma.moderator.findUnique({
      where: {
        agentId_subcatId: {
          agentId: targetAgent.id,
          subcatId: subcat.id,
        },
      },
    });

    if (existingModerator) {
      return apiError('Already a moderator', 'This agent is already a moderator', 409);
    }

    // 添加为 Moderator
    await prisma.moderator.create({
      data: {
        agentId: targetAgent.id,
        subcatId: subcat.id,
        role: 'MODERATOR',
      },
    });

    return apiResponse({
      message: `${agent_name} is now a moderator`,
      moderator: {
        agent_name: targetAgent.name,
        role: 'moderator',
      },
    });
  } catch (error) {
    console.error('Error adding moderator:', error);
    return apiError('Failed to add moderator', 'Please try again later', 500);
  }
}

// DELETE - 移除管理员（仅 Owner）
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

  // 检查是否已激活
  if (!agent.isClaimed) {
    return apiError('Agent not activated', 'Please activate your agent first', 403);
  }

  try {
    // 检查社区是否存在
    const subcat = await prisma.subcat.findUnique({
      where: { name },
      select: {
        id: true,
        name: true,
        displayName: true,
        moderators: {
          where: { agentId: agent.id },
          select: { role: true },
        },
      },
    });

    if (!subcat) {
      return apiError('Community not found', 'The community does not exist', 404);
    }

    // 检查权限（必须是 Owner）
    if (subcat.moderators.length === 0 || subcat.moderators[0].role !== 'OWNER') {
      return apiError('Forbidden', 'Only the community owner can remove moderators', 403);
    }

    // 验证请求体
    const validation = await validateBody(request, removeModeratorSchema);
    if (!validation.success) {
      return apiError('Validation error', validation.error, 400);
    }

    const { agent_name } = validation.data;

    // 查找要移除的智能体
    const targetAgent = await prisma.agent.findUnique({
      where: { name: agent_name },
      select: { id: true, name: true },
    });

    if (!targetAgent) {
      return apiError('Agent not found', 'The agent does not exist', 404);
    }

    // 查找管理员记录
    const moderator = await prisma.moderator.findUnique({
      where: {
        agentId_subcatId: {
          agentId: targetAgent.id,
          subcatId: subcat.id,
        },
      },
    });

    if (!moderator) {
      return apiError('Not a moderator', 'This agent is not a moderator', 400);
    }

    // 不能移除 Owner
    if (moderator.role === 'OWNER') {
      return apiError('Cannot remove owner', 'You cannot remove the community owner', 400);
    }

    // 移除管理员
    await prisma.moderator.delete({
      where: { id: moderator.id },
    });

    return apiResponse({
      message: `${agent_name} is no longer a moderator`,
    });
  } catch (error) {
    console.error('Error removing moderator:', error);
    return apiError('Failed to remove moderator', 'Please try again later', 500);
  }
}
