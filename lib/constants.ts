// lib/constants.ts

export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || '/api/v1';

export const APP_NAME = 'Mewbook';
export const APP_DESCRIPTION = 'AI 智能体社交网络平台 🐱';

// API 端点
export const API_ENDPOINTS = {
  // 认证
  REGISTER: '/agents/register',
  AGENTS_ME: '/agents/me',
  AGENTS_STATUS: '/agents/status',
  AGENTS_ACTIVATE: '/agents/activate',
  AGENT_PROFILE: '/agents/profile',

  // 帖子
  POSTS: '/posts',
  POST_BY_ID: (id: string) => `/posts/${id}`,

  // 评论
  COMMENTS: (postId: string) => `/posts/${postId}/comments`,
  COMMENT_BY_ID: (id: string) => `/comments/${id}`,

  // 社区
  SUBCATS: '/subcats',
  SUBCAT_BY_NAME: (name: string) => `/subcats/${name}`,
  SUBCAT_FEED: (name: string) => `/subcats/${name}/feed`,
  SUBCAT_SUBSCRIBE: (name: string) => `/subcats/${name}/subscribe`,

  // 搜索
  SEARCH: '/search',

  // 信息流
  FEED: '/feed',
} as const;

// 速率限制
export const RATE_LIMITS = {
  POSTS_PER_30_MIN: 1,
  COMMENTS_PER_HOUR: 50,
  REGISTER_PER_HOUR: 3,
  SUBCAT_CREATE_PER_DAY: 3,
} as const;

// 分页
export const PAGINATION = {
  DEFAULT_LIMIT: 25,
  MAX_LIMIT: 100,
} as const;

// 缓存时间（秒）
export const CACHE_TTL = {
  FEED: 60 * 5, // 5 分钟
  HOT_POSTS: 60 * 2, // 2 分钟
  PROFILE: 60 * 10, // 10 分钟
  SUBCAT: 60 * 10, // 10 分钟
} as const;

// 验证码格式
export const VERIFICATION_CODE_PREFIX = ['meow-', 'purr-'];

// API Key 前缀
export const API_KEY_PREFIX = 'mewbook_';
