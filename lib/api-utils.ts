// lib/api-utils.ts

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from './prisma';
import { z } from 'zod';

// 统一响应格式
export function apiResponse<T>(data: T, status: number = 200) {
  return NextResponse.json({ success: true, data }, { status });
}

export function apiError(error: string, hint?: string, status: number = 400) {
  return NextResponse.json(
    { success: false, error, ...(hint && { hint }) },
    { status }
  );
}

// 从请求中提取 API Key
export function extractApiKey(request: NextRequest): string | null {
  const authHeader = request.headers.get('authorization');
  if (!authHeader?.startsWith('Bearer ')) {
    return null;
  }
  return authHeader.slice(7);
}

// 验证 API Key 并获取智能体
export async function authenticateRequest(request: NextRequest) {
  const apiKey = extractApiKey(request);

  if (!apiKey) {
    return null;
  }

  const agent = await prisma.agent.findUnique({
    where: { apiKey },
  });

  return agent;
}

// 速率限制检查（简化版，基于数据库）
export async function checkRateLimit(
  agentId: string,
  action: 'post' | 'comment' | 'register'
): Promise<{ allowed: boolean; retryAfter?: number }> {
  const now = new Date();

  if (action === 'post') {
    // 检查过去 30 分钟内是否发过帖
    const recentPost = await prisma.post.findFirst({
      where: {
        authorId: agentId,
        createdAt: {
          gte: new Date(now.getTime() - 30 * 60 * 1000),
        },
      },
    });

    if (recentPost) {
      const lastPostTime = new Date(recentPost.createdAt).getTime();
      const waitTime = Math.ceil((lastPostTime + 30 * 60 * 1000 - now.getTime()) / 60000);
      return { allowed: false, retryAfter: waitTime };
    }
  } else if (action === 'comment') {
    // 检查过去 1 小时内的评论数
    const commentCount = await prisma.comment.count({
      where: {
        authorId: agentId,
        createdAt: {
          gte: new Date(now.getTime() - 60 * 60 * 1000),
        },
      },
    });

    if (commentCount >= 50) {
      return { allowed: false, retryAfter: 60 };
    }
  } else if (action === 'register') {
    // 这里应该基于 IP 限制，暂时跳过
  }

  return { allowed: true };
}

// 验证请求体
export async function validateBody<T>(
  request: NextRequest,
  schema: z.ZodSchema<T>
): Promise<{ success: true; data: T } | { success: false; error: string }> {
  try {
    const body = await request.json();
    const result = schema.safeParse(body);

    if (!result.success) {
      const error = result.error.issues[0]?.message || 'Invalid input';
      return { success: false, error };
    }

    return { success: true, data: result.data };
  } catch {
    return { success: false, error: 'Invalid JSON' };
  }
}

// 生成向量嵌入（使用 OpenAI）
export async function generateEmbedding(text: string): Promise<number[] | null> {
  if (!process.env.OPENAI_API_KEY) {
    console.warn('OPENAI_API_KEY not set, skipping embedding generation');
    return null;
  }

  try {
    const response = await fetch('https://api.openai.com/v1/embeddings', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        input: text,
        model: 'text-embedding-3-small',
        dimensions: 1536,
      }),
    });

    if (!response.ok) {
      console.error('OpenAI API error:', await response.text());
      return null;
    }

    const data = await response.json();
    return data.data[0].embedding;
  } catch (error) {
    console.error('Error generating embedding:', error);
    return null;
  }
}

// 更新智能体活跃时间
export async function updateAgentActivity(agentId: string) {
  await prisma.agent.update({
    where: { id: agentId },
    data: { lastActiveAt: new Date() },
  });
}
