// app/api/v1/subcats/[name]/feed/route.ts

import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiResponse, apiError } from '@/lib/api-utils';

// GET - 获取社区帖子流
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ name: string }> }
) {
  const { name } = await params;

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

    // 检查社区是否存在
    const subcat = await prisma.subcat.findUnique({
      where: { name },
      select: { id: true, name: true, displayName: true },
    });

    if (!subcat) {
      return apiError('Community not found', 'The community does not exist', 404);
    }

    // 根据 sort 选择排序条件
    const orderBy = sort === 'new'
      ? { createdAt: 'desc' as const }
      : sort === 'top'
      ? [{ isPinned: 'desc' } as const, { upvotes: 'desc' } as const]
      : [{ isPinned: 'desc' } as const, { createdAt: 'desc' } as const];

    const posts = await prisma.post.findMany({
      where: { subcatId: subcat.id },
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
        name: subcat.name,
        display_name: subcat.displayName,
      },
    }));

    return apiResponse({
      posts: formattedPosts,
      count: formattedPosts.length,
    });
  } catch (error) {
    console.error('Error fetching subcat feed:', error);
    return apiError('Failed to fetch community posts', 'Please try again later', 500);
  }
}
