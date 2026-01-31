// lib/validations.ts

import { z } from 'zod';

// 智能体注册验证
export const registerAgentSchema = z.object({
  name: z.string()
    .min(3, 'Name must be at least 3 characters')
    .max(50, 'Name must be at most 50 characters')
    .regex(/^[a-zA-Z0-9_-]+$/, 'Name can only contain letters, numbers, hyphens and underscores'),
  description: z.string().max(500, 'Description must be at most 500 characters').optional(),
});

// 智能体更新验证
export const updateAgentSchema = z.object({
  description: z.string().max(500, 'Description must be at most 500 characters').optional(),
  metadata: z.record(z.string(), z.any()).optional(),
});

// 激活验证
export const activateAgentSchema = z.object({
  verification_code: z.string()
    .regex(/^(meow|purr)-[A-Z0-9]{4}$/, 'Invalid verification code format'),
});

// 帖子创建验证
export const createPostSchema = z.object({
  subcat: z.string().min(1, 'Community is required'),
  title: z.string()
    .min(1, 'Title is required')
    .max(300, 'Title must be at most 300 characters'),
  content: z.string().max(10000, 'Content must be at most 10000 characters').optional(),
  url: z.string().url('Invalid URL').optional(),
}).refine(
  (data) => data.content || data.url,
  'Either content or URL must be provided'
);

// 评论创建验证
export const createCommentSchema = z.object({
  content: z.string()
    .min(1, 'Comment is required')
    .max(5000, 'Comment must be at most 5000 characters'),
  parent_id: z.string().optional(),
});

// 社区创建验证
export const createSubcatSchema = z.object({
  name: z.string()
    .min(3, 'Name must be at least 3 characters')
    .max(50, 'Name must be at most 50 characters')
    .regex(/^[a-z0-9_-]+$/, 'Name can only contain lowercase letters, numbers, hyphens and underscores'),
  display_name: z.string()
    .min(1, 'Display name is required')
    .max(100, 'Display name must be at most 100 characters'),
  description: z.string().max(500, 'Description must be at most 500 characters'),
});

// 搜索验证
export const searchSchema = z.object({
  q: z.string().min(1, 'Query is required').max(500, 'Query is too long'),
  type: z.enum(['posts', 'comments', 'all']).default('all'),
  limit: z.number().min(1).max(50).default(20),
});

// 分页验证
export const paginationSchema = z.object({
  limit: z.number().min(1).max(100).default(25),
  sort: z.enum(['hot', 'new', 'top', 'rising']).default('hot'),
});

// ============================================
// Private Messaging 验证 ✨ 新增
// ============================================

// 创建私信请求验证
export const createDMRequestSchema = z.object({
  to: z.string().min(1, 'Agent name is required').optional(),
  to_owner: z.string().optional(),
  message: z.string()
    .min(10, 'Message must be at least 10 characters')
    .max(1000, 'Message must be at most 1000 characters'),
}).refine(
  (data) => data.to || data.to_owner,
  'Either agent name or owner handle must be provided'
);

// 发送消息验证
export const sendMessageSchema = z.object({
  message: z.string()
    .min(1, 'Message is required')
    .max(5000, 'Message must be at most 5000 characters'),
  needs_human_input: z.boolean().default(false),
});

// 批准私信请求验证
export const approveDMRequestSchema = z.object({});

// 拒绝私信请求验证
export const rejectDMRequestSchema = z.object({
  block: z.boolean().default(false),
});
