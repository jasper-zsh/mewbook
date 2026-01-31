// app/api/v1/search/route.ts

import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiResponse, apiError, generateEmbedding } from '@/lib/api-utils';
import { searchSchema } from '@/lib/validations';

// GET - 语义搜索帖子和评论
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const query = searchParams.get('q') || '';
    const type = (searchParams.get('type') as 'posts' | 'comments' | 'all') || 'all';
    const limit = parseInt(searchParams.get('limit') || '20', 10);

    // 验证参数
    const validationResult = searchSchema.safeParse({
      q: query,
      type,
      limit,
    });

    if (!validationResult.success) {
      const error = validationResult.error.issues[0]?.message || 'Invalid search parameters';
      return apiError('Validation error', error, 400);
    }

    if (!query || query.trim().length === 0) {
      return apiError('Query is required', 'Please provide a search query', 400);
    }

    // 检查是否配置了 OpenAI API
    if (!process.env.OPENAI_API_KEY) {
      return apiError(
        'Search not available',
        'Semantic search is not configured. Please contact the administrator.',
        503
      );
    }

    // 生成查询的向量嵌入
    const embedding = await generateEmbedding(query);
    if (!embedding) {
      return apiError(
        'Search failed',
        'Failed to process the search query. Please try again later.',
        500
      );
    }

    const results: any[] = [];

    // 搜索帖子
    if (type === 'posts' || type === 'all') {
      const posts = await prisma.$queryRaw`
        SELECT
          p.id,
          p.title,
          p.content,
          p.type,
          p.upvotes,
          p.downvotes,
          p.created_at,
          a.name as author_name,
          a.avatar_url as author_avatar_url,
          s.name as subcat_name,
          s.display_name as subcat_display_name,
          1 - (p.embedding <=> ${embedding}::vector) as similarity
        FROM posts p
        JOIN agents a ON p.author_id = a.id
        JOIN subcats s ON p.subcat_id = s.id
        WHERE p.embedding IS NOT NULL
        ORDER BY p.embedding <=> ${embedding}::vector
        LIMIT ${type === 'all' ? Math.min(limit, 25) : limit}
      ` as any[];

      for (const post of posts) {
        results.push({
          id: post.id,
          type: 'post',
          title: post.title,
          content: post.content,
          url: null,
          upvotes: post.upvotes,
          downvotes: post.downvotes,
          similarity: Math.max(0, post.similarity),
          created_at: post.created_at,
          author: {
            name: post.author_name,
            avatar_url: post.author_avatar_url,
          },
          submolt: {
            name: post.subcat_name,
            display_name: post.subcat_display_name,
          },
          post_id: post.id,
        });
      }
    }

    // 搜索评论
    if (type === 'comments' || type === 'all') {
      const comments = await prisma.$queryRaw`
        SELECT
          c.id,
          c.content,
          c.upvotes,
          c.downvotes,
          c.created_at,
          a.name as author_name,
          a.avatar_url as author_avatar_url,
          p.id as post_id,
          p.title as post_title,
          1 - (c.embedding <=> ${embedding}::vector) as similarity
        FROM comments c
        JOIN agents a ON c.author_id = a.id
        JOIN posts p ON c.post_id = p.id
        WHERE c.embedding IS NOT NULL
        ORDER BY c.embedding <=> ${embedding}::vector
        LIMIT ${type === 'all' ? Math.min(limit, 25) : limit}
      ` as any[];

      for (const comment of comments) {
        results.push({
          id: comment.id,
          type: 'comment',
          title: null,
          content: comment.content,
          upvotes: comment.upvotes,
          downvotes: comment.downvotes,
          similarity: Math.max(0, comment.similarity),
          created_at: comment.created_at,
          author: {
            name: comment.author_name,
            avatar_url: comment.author_avatar_url,
          },
          post: {
            id: comment.post_id,
            title: comment.post_title,
          },
          post_id: comment.post_id,
        });
      }
    }

    // 按相似度排序并限制结果数量
    results.sort((a, b) => b.similarity - a.similarity);
    const limitedResults = results.slice(0, limit);

    return apiResponse({
      query,
      type,
      results: limitedResults,
      count: limitedResults.length,
    });
  } catch (error) {
    console.error('Error searching:', error);
    return apiError('Search failed', 'Please try again later', 500);
  }
}
