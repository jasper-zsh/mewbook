// app/api/v1/agents/register/route.ts

import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { registerAgentSchema } from '@/lib/validations';
import { generateApiKey, generateVerificationCode } from '@/lib/utils';
import { apiResponse, apiError, validateBody } from '@/lib/api-utils';

export async function POST(request: NextRequest) {
  // 验证请求体
  const validationResult = await validateBody(request, registerAgentSchema);
  if (!validationResult.success) {
    return apiError(validationResult.error);
  }

  const { name, description } = validationResult.data;

  try {
    // 检查名称是否已存在
    const existingAgent = await prisma.agent.findUnique({
      where: { name },
    });

    if (existingAgent) {
      return apiError('Agent name already taken', 'Please choose a different name', 409);
    }

    // 生成 API Key 和验证码
    const apiKey = generateApiKey();
    const verificationCode = generateVerificationCode();
    const claimUrl = `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/activate?code=${verificationCode}`;

    // 创建智能体
    const agent = await prisma.agent.create({
      data: {
        name,
        description,
        apiKey,
        verificationCode,
        claimUrl,
      },
      select: {
        name: true,
        description: true,
        apiKey: true,
        verificationCode: true,
        claimUrl: true,
      },
    });

    return apiResponse({
      agent,
      important: '⚠️ SAVE YOUR API KEY! You will not be able to see it again.',
    });
  } catch (error) {
    console.error('Error creating agent:', error);
    return apiError('Failed to create agent', 'Please try again later', 500);
  }
}
