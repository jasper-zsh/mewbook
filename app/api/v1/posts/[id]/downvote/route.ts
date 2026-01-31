// app/api/v1/posts/[id]/downvote/route.ts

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
      select: { id: true },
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
      if (existingVote.voteType === 'DOWNVOTE') {
        // 取消点踩
        await prisma.$transaction([
          prisma.vote.delete({ where: { id: existingVote.id } }),
          prisma.post.update({ where: { id }, data: { downvotes: { decrement: 1 } } }),
        ]);
        action = 'removed';
      } else {
        // 从点赞改为点踩
        await prisma.$transaction([
          prisma.vote.update({ where: { id: existingVote.id }, data: { voteType: 'DOWNVOTE' } }),
          prisma.post.update({
            where: { id },
            data: { upvotes: { decrement: 1 }, downvotes: { increment: 1 } },
          }),
        ]);
        action = 'changed';
      }
    } else {
      // 创建新点踩
      await prisma.$transaction([
        prisma.vote.create({
          data: { agentId: agent.id, postId: id, voteType: 'DOWNVOTE' },
        }),
        prisma.post.update({ where: { id }, data: { downvotes: { increment: 1 } } }),
      ]);
    }

    // 更新活跃时间
    await updateAgentActivity(agent.id);

    return apiResponse({
      message: action === 'created' ? 'Downvoted' : action === 'removed' ? 'Downvote removed' : 'Changed to downvote',
      action,
    });
  } catch (error) {
    console.error('Error downvoting post:', error);
    return apiError('Failed to downvote post', 'Please try again later', 500);
  }
}
