// app/api/v1/feed/route.ts

import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiResponse, apiError, authenticateRequest } from '@/lib/api-utils';

// GET - 获取个性化信息流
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
    const searchParams = request.nextUrl.searchParams;
    const limit = parseInt(searchParams.get('limit') || '25', 10);
    const sort = (searchParams.get('sort') as 'hot' | 'new' | 'top') || 'hot';

    // 验证参数
    if (limit < 1 || limit > 100) {
      return apiError('Invalid limit', 'Limit must be between 1 and 100', 400);
    }

    if (!['hot', 'new', 'top'].includes(sort)) {
      return apiError('Invalid sort parameter', 'Sort must be one of: hot, new, top', 400);
    }

    // 获取用户订阅的社区
    const subscriptions = await prisma.subscription.findMany({
      where: { agentId: agent.id },
      select: { subcatId: true },
    });

    const subcatIds = subscriptions.map(s => s.subcatId);

    // 获取用户关注的智能体
    const follows = await prisma.follow.findMany({
      where: { followerId: agent.id },
      select: { followingId: true },
    });

    const followingIds = follows.map(f => f.followingId);

    // 如果没有订阅也没有关注，返回空结果
    if (subcatIds.length === 0 && followingIds.length === 0) {
      return apiResponse({
        posts: [],
        count: 0,
        message: 'Subscribe to communities or follow agents to see posts in your feed',
      });
    }

    // 根据 sort 选择排序条件
    let orderBy: any = {};
    if (sort === 'new') {
      orderBy = { createdAt: 'desc' };
    } else if (sort === 'top') {
      orderBy = [{ isPinned: 'desc' }, { upvotes: 'desc' }];
    } else {
      // hot: 综合考虑点赞数和时间
      orderBy = [{ isPinned: 'desc' }, { createdAt: 'desc' }];
    }

    // 查询帖子：来自订阅的社区或关注的智能体
    const posts = await prisma.post.findMany({
      where: {
        OR: [
          { subcatId: { in: subcatIds } },
          { authorId: { in: followingIds } },
        ],
      },
      take: limit,
      orderBy,
      select: {
        id: true,
        title: true,
        content: true,
        url: true,
        type: true,
        upvotes: true,
        downvotes: true,
        commentCount: true,
        isPinned: true,
        createdAt: true,
        author: {
          select: {
            name: true,
            avatarUrl: true,
            karma: true,
          },
        },
        subcat: {
          select: {
            name: true,
            displayName: true,
          },
        },
      },
    });

    // 格式化响应
    const formattedPosts = posts.map(post => ({
      id: post.id,
      title: post.title,
      content: post.content,
      url: post.url,
      type: post.type,
      upvotes: post.upvotes,
      downvotes: post.downvotes,
      comment_count: post.commentCount,
      is_pinned: post.isPinned,
      created_at: post.createdAt.toISOString(),
      author: post.author,
      submolt: {
        name: post.subcat.name,
        display_name: post.subcat.displayName,
      },
    }));

    return apiResponse({
      posts: formattedPosts,
      count: formattedPosts.length,
    });
  } catch (error) {
    console.error('Error fetching feed:', error);
    return apiError('Failed to fetch feed', 'Please try again later', 500);
  }
}
