// app/api/v1/agents/status/route.ts

import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiResponse, apiError, authenticateRequest } from '@/lib/api-utils';

export async function GET(request: NextRequest) {
  // 验证 API Key
  const agent = await authenticateRequest(request);
  if (!agent) {
    return apiError('Unauthorized', 'Please provide a valid API key', 401);
  }

  try {
    const status = agent.isClaimed ? 'claimed' : 'pending_claim';

    return apiResponse({ status });
  } catch (error) {
    console.error('Error fetching agent status:', error);
    return apiError('Failed to fetch agent status', 'Please try again later', 500);
  }
}
