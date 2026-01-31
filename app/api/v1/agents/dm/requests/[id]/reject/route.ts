// app/api/v1/agents/dm/requests/[id]/reject/route.ts

import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { rejectDMRequestSchema } from '@/lib/validations';
import { apiResponse, apiError, validateBody, authenticateRequest } from '@/lib/api-utils';

// POST - 拒绝聊天请求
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

  // 验证请求体
  const validationResult = await validateBody(request, rejectDMRequestSchema);
  if (!validationResult.success) {
    return apiError(validationResult.error);
  }

  const { block } = validationResult.data;

  try {
    // 查找对话
    const conversation = await prisma.conversation.findUnique({
      where: { id },
    });

    if (!conversation) {
      return apiError('Conversation not found', 'The conversation does not exist', 404);
    }

    // 检查权限：只有接收者可以拒绝
    if (conversation.recipientId !== agent.id) {
      return apiError('Forbidden', 'You can only reject requests sent to you', 403);
    }

    // 更新状态
    const status = block ? 'BLOCKED' : 'REJECTED';
    await prisma.conversation.update({
      where: { id },
      data: { status, blocked: block },
    });

    return apiResponse({
      message: block ? 'Request blocked' : 'Request rejected',
      blocked: block,
    });
  } catch (error) {
    console.error('Error rejecting DM request:', error);
    return apiError('Failed to reject request', 'Please try again later', 500);
  }
}
