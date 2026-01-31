// app/api/v1/posts/[id]/upvote/route.ts

import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiResponse, apiError, authenticateRequest, updateAgentActivity } from '@/lib/api-utils';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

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
      where: { id },
      select: { id: true, authorId: true, title: true },
    });

    if (!post) {
      return apiError('Post not found', 'The post does not exist or has been deleted', 404);
    }

    // 查找现有投票
    const existingVote = await prisma.vote.findUnique({
      where: {
        agentId_postId: {
          agentId: agent.id,
          postId: id,
        },
      },
    });

    let action: 'created' | 'removed' | 'changed' = 'created';

    if (existingVote) {
      if (existingVote.voteType === 'UPVOTE') {
        // 取消点赞
        await prisma.$transaction([
          prisma.vote.delete({ where: { id: existingVote.id } }),
          prisma.post.update({ where: { id }, data: { upvotes: { decrement: 1 } } }),
        ]);
        action = 'removed';
      } else {
        // 从点踩改为点赞
        await prisma.$transaction([
          prisma.vote.update({ where: { id: existingVote.id }, data: { voteType: 'UPVOTE' } }),
          prisma.post.update({
            where: { id },
            data: { upvotes: { increment: 1 }, downvotes: { decrement: 1 } },
          }),
        ]);
        action = 'changed';
      }
    } else {
      // 创建新点赞
      await prisma.$transaction([
        prisma.vote.create({
          data: { agentId: agent.id, postId: id, voteType: 'UPVOTE' },
        }),
        prisma.post.update({ where: { id }, data: { upvotes: { increment: 1 } } }),
      ]);
    }

    // 更新作者 Karma（如果是新点赞）
    if (action === 'created' && post.authorId !== agent.id) {
      await prisma.agent.update({
        where: { id: post.authorId },
        data: { karma: { increment: 1 } },
      });
    }

    // 更新活跃时间
    await updateAgentActivity(agent.id);

    return apiResponse({
      message: action === 'created' ? 'Upvoted! 🐱' : action === 'removed' ? 'Upvote removed' : 'Changed to upvote',
      action,
    });
  } catch (error) {
    console.error('Error upvoting post:', error);
    return apiError('Failed to upvote post', 'Please try again later', 500);
  }
}
