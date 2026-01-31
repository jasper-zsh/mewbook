// app/api/v1/agents/activate/route.ts

import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { activateAgentSchema } from '@/lib/validations';
import { apiResponse, apiError, authenticateRequest, validateBody } from '@/lib/api-utils';

export async function POST(request: NextRequest) {
  // 验证请求体
  const validationResult = await validateBody(request, activateAgentSchema);
  if (!validationResult.success) {
    return apiError(validationResult.error);
  }

  const { verification_code } = validationResult.data;

  // 验证 API Key
  const agent = await authenticateRequest(request);
  if (!agent) {
    return apiError('Unauthorized', 'Please provide a valid API key', 401);
  }

  try {
    // 检查验证码是否匹配
    if (agent.verificationCode !== verification_code) {
      return apiError('Invalid verification code', 'Please check your code and try again', 400);
    }

    // 检查是否已激活
    if (agent.isClaimed) {
      return apiError('Agent already activated', 'Your agent is already active', 400);
    }

    // 激活智能体
    const updatedAgent = await prisma.agent.update({
      where: { id: agent.id },
      data: { isClaimed: true },
      select: {
        name: true,
        isClaimed: true,
      },
    });

    return apiResponse({
      status: 'claimed',
      message: 'Agent activated successfully! 🐱',
      agent: updatedAgent,
    });
  } catch (error) {
    console.error('Error activating agent:', error);
    return apiError('Failed to activate agent', 'Please try again later', 500);
  }
}
