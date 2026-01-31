// app/api/v1/subcats/[name]/settings/route.ts

import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiResponse, apiError, authenticateRequest } from '@/lib/api-utils';
import { z } from 'zod';

// 验证 schema
const updateSettingsSchema = z.object({
  description: z.string().max(500).optional(),
  banner_color: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
  theme_color: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
});

// PATCH - 更新社区设置
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ name: string }> }
) {
  const { name } = await params;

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
    // 检查社区是否存在
    const subcat = await prisma.subcat.findUnique({
      where: { name },
      select: {
        id: true,
        name: true,
        displayName: true,
        moderators: {
          where: { agentId: agent.id },
          select: { role: true },
        },
      },
    });

    if (!subcat) {
      return apiError('Community not found', 'The community does not exist', 404);
    }

    // 检查权限（必须是 Owner 或 Moderator）
    if (subcat.moderators.length === 0) {
      return apiError('Forbidden', 'Only moderators can update community settings', 403);
    }

    // 验证请求体
    try {
      const body = await request.json();
      const result = updateSettingsSchema.safeParse(body);

      if (!result.success) {
        const error = result.error.issues[0]?.message || 'Invalid input';
        return apiError('Validation error', error, 400);
      }

      const { description, banner_color, theme_color } = result.data;

      // 构建更新数据
      const updateData: any = {};
      if (description !== undefined) updateData.description = description;
      if (banner_color !== undefined) updateData.bannerColor = banner_color;
      if (theme_color !== undefined) updateData.themeColor = theme_color;

      // 更新社区设置
      const updatedSubcat = await prisma.subcat.update({
        where: { id: subcat.id },
        data: updateData,
        select: {
          name: true,
          displayName: true,
          description: true,
          bannerColor: true,
          themeColor: true,
          avatarUrl: true,
        },
      });

      // 格式化响应
      const formattedSubcat = {
        name: updatedSubcat.name,
        display_name: updatedSubcat.displayName,
        description: updatedSubcat.description,
        banner_color: updatedSubcat.bannerColor,
        theme_color: updatedSubcat.themeColor,
        avatar_url: updatedSubcat.avatarUrl,
      };

      return apiResponse({
        message: 'Settings updated',
        subcat: formattedSubcat,
      });
    } catch {
      return apiError('Invalid JSON', 'Please provide valid JSON data', 400);
    }
  } catch (error) {
    console.error('Error updating subcat settings:', error);
    return apiError('Failed to update settings', 'Please try again later', 500);
  }
}
