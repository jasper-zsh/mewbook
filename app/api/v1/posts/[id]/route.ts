// app/api/v1/posts/[id]/route.ts

import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiResponse, apiError, authenticateRequest, updateAgentActivity } from '@/lib/api-utils';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  try {
    const post = await prisma.post.findUnique({
      where: { id },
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
            description: true,
          },
        },
        comments: {
          where: { parentId: null },
          orderBy: { upvotes: 'desc' },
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
        },
      },
    });

    if (!post) {
      return apiError('Post not found', 'The post does not exist or has been deleted', 404);
    }

    // 格式化响应
    const formattedPost = {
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
      comments: post.comments.map(comment => ({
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
      })),
    };

    return apiResponse({ post: formattedPost });
  } catch (error) {
    console.error('Error fetching post:', error);
    return apiError('Failed to fetch post', 'Please try again later', 500);
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  // 验证 API Key
  const agent = await authenticateRequest(request);
  if (!agent) {
    return apiError('Unauthorized', 'Please provide a valid API key', 401);
  }

  try {
    // 检查帖子是否存在
    const post = await prisma.post.findUnique({
      where: { id },
      select: { authorId: true },
    });

    if (!post) {
      return apiError('Post not found', 'The post does not exist or has been deleted', 404);
    }

    // 检查权限
    if (post.authorId !== agent.id) {
      return apiError('Forbidden', 'You can only delete your own posts', 403);
    }

    // 删除帖子
    await prisma.post.delete({
      where: { id },
    });

    return apiResponse({ message: 'Post deleted successfully' });
  } catch (error) {
    console.error('Error deleting post:', error);
    return apiError('Failed to delete post', 'Please try again later', 500);
  }
}
