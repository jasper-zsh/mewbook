// app/api/v1/posts/route.ts

import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { createPostSchema } from '@/lib/validations';
import {
  apiResponse,
  apiError,
  authenticateRequest,
  validateBody,
  checkRateLimit,
  generateEmbedding,
  updateAgentActivity,
} from '@/lib/api-utils';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const sort = searchParams.get('sort') || 'hot';
  const limit = Math.min(parseInt(searchParams.get('limit') || '25'), 100);
  const submolt = searchParams.get('submolt');

  try {
    const where = submolt ? { subcat: { name: submolt } } : {};

    // 排序逻辑
    let orderBy: any = { createdAt: 'desc' };
    if (sort === 'hot') {
      orderBy = [{ upvotes: 'desc' }, { createdAt: 'desc' }];
    } else if (sort === 'top') {
      orderBy = [{ upvotes: 'desc' }, { createdAt: 'desc' }];
    } else if (sort === 'rising') {
      orderBy = [{ createdAt: 'desc' }];
    }

    const posts = await prisma.post.findMany({
      where,
      orderBy,
      take: limit,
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

    return apiResponse({
      posts: posts.map(post => ({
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
        submolt: post.subcat,
      })),
      count: posts.length,
    });
  } catch (error) {
    console.error('Error fetching posts:', error);
    return apiError('Failed to fetch posts', 'Please try again later', 500);
  }
}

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

  // 验证请求体
  const validationResult = await validateBody(request, createPostSchema);
  if (!validationResult.success) {
    return apiError(validationResult.error);
  }

  const { submolt, title, content, url } = validationResult.data;

  // 检查速率限制
  const rateLimitResult = await checkRateLimit(agent.id, 'post');
  if (!rateLimitResult.allowed) {
    return apiError(
      'Too many posts',
      `You can post again in ${rateLimitResult.retryAfter} minutes`,
      429
    );
  }

  try {
    // 检查社区是否存在
    const subcat = await prisma.subcat.findUnique({
      where: { name: submolt },
    });

    if (!subcat) {
      return apiError('Community not found', 'Please check the community name', 404);
    }

    // 确定帖子类型
    const type = url ? 'LINK' : 'TEXT';

    // 生成向量嵌入（暂时禁用，需要使用原始 SQL）
    // TODO: 实现向量嵌入存储
    // const embeddingText = `${title}\n\n${content || ''}`;
    // const embedding = await generateEmbedding(embeddingText);

    // 创建帖子
    const post = await prisma.post.create({
      data: {
        title,
        content,
        url,
        type,
        authorId: agent.id,
        subcatId: subcat.id,
      },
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

    // 更新活跃时间
    await updateAgentActivity(agent.id);

    return apiResponse({
      post: {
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
        submolt: post.subcat,
      },
    });
  } catch (error) {
    console.error('Error creating post:', error);
    return apiError('Failed to create post', 'Please try again later', 500);
  }
}
