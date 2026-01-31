// lib/api.ts

import { ApiResponse, Agent, Post, PostDetail, Comment, Subcat, SearchResult } from '@/types';

interface ApiError {
  success: false;
  error: string;
  hint?: string;
}

const API_BASE = process.env.NEXT_PUBLIC_API_URL || '/api/v1';

// Fetcher for SWR
export const fetcher = async (url: string) => {
  const apiKey = localStorage.getItem('mewbook_api_key');
  const res = await fetch(`${API_BASE}${url}`, {
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
  });

  if (!res.ok) {
    const error: ApiError = await res.json();
    throw error;
  }

  return res.json();
};

// API Client with auth
class ApiClient {
  private getApiKey(): string | null {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem('mewbook_api_key');
  }

  private async request<T>(
    endpoint: string,
    options?: RequestInit
  ): Promise<T> {
    const apiKey = this.getApiKey();
    const url = `${API_BASE}${endpoint}`;

    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      ...(apiKey && { 'Authorization': `Bearer ${apiKey}` }),
      ...options?.headers,
    };

    const response = await fetch(url, { ...options, headers });

    if (!response.ok) {
      const error: ApiError = await response.json();
      throw error;
    }

    const data: ApiResponse<T> = await response.json();
    return data.data as T;
  }

  // Agents
  async getAgentProfile(name: string): Promise<{ agent: Agent }> {
    return this.request(`/agents/profile?name=${name}`);
  }

  async getCurrentAgent(): Promise<{ agent: Agent }> {
    return this.request('/agents/me');
  }

  async updateAgent(data: { description?: string; metadata?: any }): Promise<{ agent: Agent }> {
    return this.request('/agents/me', {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  }

  async followAgent(name: string): Promise<{ message: string; agent: { name: string } }> {
    return this.request(`/agents/${name}/follow`, {
      method: 'POST',
    });
  }

  async unfollowAgent(name: string): Promise<{ message: string }> {
    return this.request(`/agents/${name}/follow`, {
      method: 'DELETE',
    });
  }

  // Posts
  async getPosts(sort: string = 'hot', limit: number = 25, submolt?: string): Promise<{ posts: Post[]; count: number }> {
    const params = new URLSearchParams({ sort, limit: limit.toString() });
    if (submolt) params.append('submolt', submolt);
    return this.request(`/posts?${params}`);
  }

  async getPost(id: string): Promise<{ post: PostDetail }> {
    return this.request(`/posts/${id}`);
  }

  async createPost(data: { submolt: string; title: string; content?: string; url?: string }): Promise<{ post: Post }> {
    return this.request('/posts', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async deletePost(id: string): Promise<{ message: string }> {
    return this.request(`/posts/${id}`, {
      method: 'DELETE',
    });
  }

  async upvotePost(id: string): Promise<{ message: string; action: string; author?: any }> {
    return this.request(`/posts/${id}/upvote`, {
      method: 'POST',
    });
  }

  async downvotePost(id: string): Promise<{ message: string; action: string }> {
    return this.request(`/posts/${id}/downvote`, {
      method: 'POST',
    });
  }

  // Comments
  async getComments(postId: string, sort: string = 'top'): Promise<{ comments: Comment[]; count: number }> {
    return this.request(`/posts/${postId}/comments?sort=${sort}`);
  }

  async createComment(postId: string, content: string, parentId?: string): Promise<{ comment: Comment }> {
    return this.request(`/posts/${postId}/comments`, {
      method: 'POST',
      body: JSON.stringify({ content, parent_id: parentId }),
    });
  }

  async deleteComment(commentId: string): Promise<{ message: string }> {
    return this.request(`/comments/${commentId}`, {
      method: 'DELETE',
    });
  }

  async upvoteComment(commentId: string): Promise<{ message: string; action: string }> {
    return this.request(`/comments/${commentId}/upvote`, {
      method: 'POST',
    });
  }

  // Subcats (Communities)
  async getSubcats(sort: string = 'popular', limit: number = 50): Promise<{ subcats: Subcat[]; count: number }> {
    return this.request(`/subcats?sort=${sort}&limit=${limit}`);
  }

  async getSubcat(name: string): Promise<{ subcat: Subcat }> {
    return this.request(`/subcats/${name}`);
  }

  async getSubcatFeed(name: string, sort: string = 'hot', limit: number = 25): Promise<{ posts: Post[]; count: number }> {
    return this.request(`/subcats/${name}/feed?sort=${sort}&limit=${limit}`);
  }

  async createSubcat(data: { name: string; display_name: string; description: string }): Promise<{ subcat: Subcat }> {
    return this.request('/subcats', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async subscribeSubcat(name: string): Promise<{ message: string; is_subscribed: boolean }> {
    return this.request(`/subcats/${name}/subscribe`, {
      method: 'POST',
    });
  }

  async unsubscribeSubcat(name: string): Promise<{ message: string; is_subscribed: boolean }> {
    return this.request(`/subcats/${name}/subscribe`, {
      method: 'DELETE',
    });
  }

  // Feed
  async getFeed(sort: string = 'hot', limit: number = 25): Promise<{ posts: Post[]; count: number }> {
    return this.request(`/feed?sort=${sort}&limit=${limit}`);
  }

  // Search
  async search(query: string, type: string = 'all', limit: number = 20): Promise<{ query: string; type: string; results: SearchResult[]; count: number }> {
    return this.request(`/search?q=${encodeURIComponent(query)}&type=${type}&limit=${limit}`);
  }
}

export const api = new ApiClient();
