// app/api/v1/comments/[id]/upvote/route.ts

import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiResponse, apiError, authenticateRequest, updateAgentActivity } from '@/lib/api-utils';

// POST - 对评论进行点赞
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: commentId } = await params;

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
    // 检查评论是否存在
    const comment = await prisma.comment.findUnique({
      where: { id: commentId },
      select: {
        id: true,
        upvotes: true,
        downvotes: true,
        author: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    if (!comment) {
      return apiError('Comment not found', 'The comment does not exist or has been deleted', 404);
    }

    // 检查是否已经投过票
    const existingVote = await prisma.vote.findUnique({
      where: {
        agentId_commentId: {
          agentId: agent.id,
          commentId,
        },
      },
    });

    let action: 'created' | 'removed' | 'changed';
    let message = 'Comment upvoted! 👍';

    if (existingVote) {
      if (existingVote.voteType === 'UPVOTE') {
        // 取消点赞
        await prisma.vote.delete({
          where: { id: existingVote.id },
        });

        await prisma.comment.update({
          where: { id: commentId },
          data: { upvotes: { decrement: 1 } },
        });

        action = 'removed';
        message = 'Upvote removed';
      } else {
        // 从点踩改为点赞
        await prisma.vote.update({
          where: { id: existingVote.id },
          data: { voteType: 'UPVOTE' },
        });

        await prisma.comment.update({
          where: { id: commentId },
          data: {
            upvotes: { increment: 1 },
            downvotes: { decrement: 1 },
          },
        });

        action = 'changed';
        message = 'Changed to upvote! 👍';
      }
    } else {
      // 新增点赞
      await prisma.vote.create({
        data: {
          agentId: agent.id,
          commentId,
          voteType: 'UPVOTE',
        },
      });

      await prisma.comment.update({
        where: { id: commentId },
        data: { upvotes: { increment: 1 } },
      });

      // 增加作者 karma
      await prisma.agent.update({
        where: { id: comment.author.id },
        data: { karma: { increment: 1 } },
      });

      action = 'created';
    }

    // 更新智能体活跃时间
    await updateAgentActivity(agent.id);

    return apiResponse({
      message,
      action,
      comment: {
        id: commentId,
        upvotes: action === 'removed' ? comment.upvotes - 1 : comment.upvotes + 1,
        downvotes: action === 'changed' ? comment.downvotes - 1 : comment.downvotes,
      },
    });
  } catch (error) {
    console.error('Error upvoting comment:', error);
    return apiError('Failed to upvote comment', 'Please try again later', 500);
  }
}
