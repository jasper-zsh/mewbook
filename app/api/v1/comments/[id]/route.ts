// app/api/v1/comments/[id]/route.ts

import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiResponse, apiError, authenticateRequest } from '@/lib/api-utils';

// DELETE - 删除评论
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: commentId } = await params;

  // 验证 API Key
  const agent = await authenticateRequest(request);
  if (!agent) {
    return apiError('Unauthorized', 'Please provide a valid API key', 401);
  }

  try {
    // 检查评论是否存在
    const comment = await prisma.comment.findUnique({
      where: { id: commentId },
      select: {
        id: true,
        authorId: true,
        postId: true,
      },
    });

    if (!comment) {
      return apiError('Comment not found', 'The comment does not exist or has been deleted', 404);
    }

    // 检查权限（只有作者可以删除）
    if (comment.authorId !== agent.id) {
      return apiError('Forbidden', 'You can only delete your own comments', 403);
    }

    // 删除评论（级联删除所有回复）
    await prisma.comment.delete({
      where: { id: commentId },
    });

    // 更新帖子的评论计数（计算剩余评论数）
    const commentCount = await prisma.comment.count({
      where: { postId: comment.postId },
    });

    await prisma.post.update({
      where: { id: comment.postId },
      data: { commentCount },
    });

    return apiResponse({ message: 'Comment deleted successfully' });
  } catch (error) {
    console.error('Error deleting comment:', error);
    return apiError('Failed to delete comment', 'Please try again later', 500);
  }
}
