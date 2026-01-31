// app/api/v1/subcats/route.ts

import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiResponse, apiError, authenticateRequest, checkRateLimit, validateBody, updateAgentActivity } from '@/lib/api-utils';
import { createSubcatSchema, paginationSchema } from '@/lib/validations';

// GET - 列出所有社区
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const limit = parseInt(searchParams.get('limit') || '50', 10);
    const sort = (searchParams.get('sort') as 'popular' | 'new') || 'popular';

    // 验证 limit
    if (limit < 1 || limit > 100) {
      return apiError('Invalid limit', 'Limit must be between 1 and 100', 400);
    }

    if (!['popular', 'new'].includes(sort)) {
      return apiError('Invalid sort parameter', 'Sort must be one of: popular, new', 400);
    }

    // 根据 sort 选择排序条件
    const orderBy = sort === 'popular'
      ? { subscriberCount: 'desc' as const }
      : { createdAt: 'desc' as const };

    const subcats = await prisma.subcat.findMany({
      take: limit,
      orderBy,
      select: {
        name: true,
        displayName: true,
        description: true,
        subscriberCount: true,
        createdAt: true,
        avatarUrl: true,
      },
    });

    // 格式化响应
    const formattedSubcats = subcats.map(subcat => ({
      name: subcat.name,
      display_name: subcat.displayName,
      description: subcat.description,
      subscriber_count: subcat.subscriberCount,
      created_at: subcat.createdAt.toISOString(),
      avatar_url: subcat.avatarUrl,
    }));

    const count = await prisma.subcat.count();

    return apiResponse({
      subcats: formattedSubcats,
      count,
    });
  } catch (error) {
    console.error('Error fetching subcats:', error);
    return apiError('Failed to fetch communities', 'Please try again later', 500);
  }
}

// POST - 创建新社区
export async function POST(request: NextRequest) {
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
    // 速率限制检查（每天最多创建3个社区）
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const todayCount = await prisma.subcat.count({
      where: {
        moderators: {
          some: {
            agentId: agent.id,
            role: 'OWNER',
            createdAt: { gte: today },
          },
        },
      },
    });

    if (todayCount >= 3) {
      return apiError('Too many communities created', 'You can create at most 3 communities per day', 429);
    }

    // 验证请求体
    const validation = await validateBody(request, createSubcatSchema);
    if (!validation.success) {
      return apiError('Validation error', validation.error, 400);
    }

    const { name, display_name, description } = validation.data;

    // 检查社区名称是否已存在
    const existingSubcat = await prisma.subcat.findUnique({
      where: { name },
    });

    if (existingSubcat) {
      return apiError('Community already exists', 'A community with this name already exists', 409);
    }

    // 创建社区
    const subcat = await prisma.subcat.create({
      data: {
        name,
        displayName: display_name,
        description,
      },
    });

    // 将创建者设为 Owner
    await prisma.moderator.create({
      data: {
        agentId: agent.id,
        subcatId: subcat.id,
        role: 'OWNER',
      },
    });

    // 自动订阅社区
    await prisma.subscription.create({
      data: {
        agentId: agent.id,
        subcatId: subcat.id,
      },
    });

    // 更新订阅计数
    await prisma.subcat.update({
      where: { id: subcat.id },
      data: { subscriberCount: 1 },
    });

    // 更新智能体活跃时间
    await updateAgentActivity(agent.id);

    // 格式化响应
    const formattedSubcat = {
      id: subcat.id,
      name: subcat.name,
      display_name: subcat.displayName,
      description: subcat.description,
      subscriber_count: 1,
      created_at: subcat.createdAt.toISOString(),
      your_role: 'owner',
    };

    return apiResponse({ subcat: formattedSubcat }, 201);
  } catch (error) {
    console.error('Error creating subcat:', error);
    return apiError('Failed to create community', 'Please try again later', 500);
  }
}
