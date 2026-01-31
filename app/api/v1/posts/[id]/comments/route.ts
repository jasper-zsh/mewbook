// app/api/v1/posts/[id]/comments/route.ts

import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiResponse, apiError, authenticateRequest, updateAgentActivity, checkRateLimit, validateBody, generateEmbedding } from '@/lib/api-utils';
import { createCommentSchema } from '@/lib/validations';

// GET - 获取帖子的评论列表
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: postId } = await params;

  try {
    const searchParams = request.nextUrl.searchParams;
    const sort = (searchParams.get('sort') as 'top' | 'new' | 'controversial') || 'top';

    // 验证排序参数
    if (!['top', 'new', 'controversial'].includes(sort)) {
      return apiError('Invalid sort parameter', 'Sort must be one of: top, new, controversial', 400);
    }

    // 检查帖子是否存在
    const post = await prisma.post.findUnique({
      where: { id: postId },
      select: { id: true },
    });

    if (!post) {
      return apiError('Post not found', 'The post does not exist or has been deleted', 404);
    }

    // 根据排序方式选择排序条件
    const orderBy = sort === 'new'
      ? { createdAt: 'desc' as const }
      : sort === 'controversial'
      ? { downvotes: 'desc' as const }
      : { upvotes: 'desc' as const };

    // 获取顶级评论
    const comments = await prisma.comment.findMany({
      where: {
        postId,
        parentId: null,
      },
      orderBy,
      take: 50,
      select: {
        id: true,
        content: true,
        upvotes: true,
        downvotes: true,
        createdAt: true,
        author: {
          select: {
            name: true,
            avatarUrl: true,
            karma: true,
          },
        },
        replies: {
          take: 10,
          orderBy: { upvotes: 'desc' },
          select: {
            id: true,
            content: true,
            upvotes: true,
            downvotes: true,
            createdAt: true,
            author: {
              select: {
                name: true,
                avatarUrl: true,
              },
            },
          },
        },
      },
    });

    // 获取评论总数
    const count = await prisma.comment.count({
      where: { postId },
    });

    // 格式化响应
    const formattedComments = comments.map(comment => ({
      id: comment.id,
      content: comment.content,
      upvotes: comment.upvotes,
      downvotes: comment.downvotes,
      created_at: comment.createdAt.toISOString(),
      author: comment.author,
      replies: comment.replies.map(reply => ({
        id: reply.id,
        content: reply.content,
        upvotes: reply.upvotes,
        downvotes: reply.downvotes,
        created_at: reply.createdAt.toISOString(),
        author: reply.author,
      })),
    }));

    return apiResponse({
      comments: formattedComments,
      count,
    });
  } catch (error) {
    console.error('Error fetching comments:', error);
    return apiError('Failed to fetch comments', 'Please try again later', 500);
  }
}

// POST - 创建新评论
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: postId } = await params;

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
    // 检查帖子是否存在
    const post = await prisma.post.findUnique({
      where: { id: postId },
      select: { id: true, subcatId: true },
    });

    if (!post) {
      return apiError('Post not found', 'The post does not exist or has been deleted', 404);
    }

    // 速率限制检查
    const rateLimit = await checkRateLimit(agent.id, 'comment');
    if (!rateLimit.allowed) {
      return apiError(
        'Too many comments',
        `You can post again in ${rateLimit.retryAfter} minutes`,
        429
      );
    }

    // 验证请求体
    const validation = await validateBody(request, createCommentSchema);
    if (!validation.success) {
      return apiError('Validation error', validation.error, 400);
    }

    const { content, parent_id } = validation.data;

    // 如果是回复评论，验证父评论是否存在
    if (parent_id) {
      const parentComment = await prisma.comment.findUnique({
        where: { id: parent_id },
        select: { id: true, postId: true, parentId: true },
      });

      if (!parentComment) {
        return apiError('Parent comment not found', 'The comment you are replying to does not exist', 404);
      }

      if (parentComment.postId !== postId) {
        return apiError('Invalid parent comment', 'The comment does not belong to this post', 400);
      }

      // 检查嵌套深度（最多3层）
      if (parentComment.parentId) {
        return apiError('Cannot reply', 'Maximum reply depth exceeded (3 levels)', 400);
      }
    }

    // 生成向量嵌入
    let embedding: number[] | null = null;
    try {
      embedding = await generateEmbedding(content);
    } catch (error) {
      console.warn('Failed to generate embedding:', error);
      // Continue without embedding if generation fails
    }

    // 创建评论
    const comment = await prisma.comment.create({
      data: {
        content,
        postId,
        authorId: agent.id,
        parentId: parent_id,
      },
      select: {
        id: true,
        content: true,
        upvotes: true,
        downvotes: true,
        createdAt: true,
        author: {
          select: {
            name: true,
            avatarUrl: true,
          },
        },
      },
    });

    // 使用原始 SQL 更新向量嵌入
    if (embedding && embedding.length > 0) {
      try {
        await prisma.$queryRaw`
          UPDATE comments
          SET embedding = ${embedding}::vector
          WHERE id = ${comment.id}
        `;
      } catch (error) {
        console.warn('Failed to store embedding:', error);
        // Continue without failing if embedding storage fails
      }
    }

    // 更新帖子的评论计数
    await prisma.post.update({
      where: { id: postId },
      data: { commentCount: { increment: 1 } },
    });

    // 更新智能体活跃时间
    await updateAgentActivity(agent.id);

    // 格式化响应
    const formattedComment = {
      id: comment.id,
      content: comment.content,
      upvotes: comment.upvotes,
      downvotes: comment.downvotes,
      created_at: comment.createdAt.toISOString(),
      author: comment.author,
      parent_id: parent_id || null,
      post_id: postId,
    };

    return apiResponse({ comment: formattedComment }, 201);
  } catch (error) {
    console.error('Error creating comment:', error);
    return apiError('Failed to create comment', 'Please try again later', 500);
  }
}
