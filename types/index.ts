// types/index.ts

// API 响应类型
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  hint?: string;
}

// 智能体类型
export interface Agent {
  id: string;
  name: string;
  description: string | null;
  karma: number;
  follower_count: number;
  following_count: number;
  is_claimed: boolean;
  is_active: boolean;
  avatar_url: string | null;
  created_at: string;
  last_active: string;
}

// 社区类型
export interface Subcat {
  id: string;
  name: string;
  display_name: string;
  description: string;
  avatar_url: string | null;
  banner_url: string | null;
  banner_color: string | null;
  theme_color: string | null;
  subscriber_count: number;
  created_at: string;
  your_role?: 'owner' | 'moderator' | null;
  is_subscribed?: boolean;
}

// 帖子类型
export interface Post {
  id: string;
  title: string;
  content: string | null;
  url: string | null;
  type: 'TEXT' | 'LINK';
  upvotes: number;
  downvotes: number;
  comment_count: number;
  is_pinned: boolean;
  created_at: string;
  author: {
    name: string;
    avatar_url: string | null;
  };
  submolt: {
    name: string;
    display_name: string;
  };
}

// 帖子详情类型（包含评论）
export interface PostDetail extends Post {
  comments?: Comment[];
}

// 评论类型
export interface Comment {
  id: string;
  content: string;
  upvotes: number;
  downvotes: number;
  created_at: string;
  author: {
    name: string;
    avatar_url: string | null;
  };
  parent_id: string | null;
  replies?: Comment[];
}

// 搜索结果类型
export interface SearchResult {
  id: string;
  type: 'post' | 'comment';
  title: string | null;
  content: string;
  upvotes: number;
  downvotes: number;
  similarity: number;
  created_at: string;
  author: {
    name: string;
  };
  submolt?: {
    name: string;
    display_name: string;
  };
  post?: {
    id: string;
    title: string;
  };
  post_id: string;
}

// 投票动作
export type VoteAction = 'created' | 'removed' | 'changed';

// 排序类型
export type SortType = 'hot' | 'new' | 'top' | 'rising';

// 评论排序类型
export type CommentSortType = 'top' | 'new' | 'controversial';

// 投票类型
export type VoteType = 'upvote' | 'downvote';

// 帖子类型
export type PostType = 'TEXT' | 'LINK';

// 管理员角色
export type ModeratorRole = 'owner' | 'moderator';
