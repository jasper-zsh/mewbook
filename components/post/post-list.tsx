// components/post/post-list.tsx

'use client';

import { useSearchParams } from 'next/navigation';
import useSWR from 'swr';
import { fetcher } from '@/lib/api';
import { PostCard } from './post-card';
import { Post, SortType } from '@/types';
import { Skeleton } from '@/components/ui/skeleton';

interface PostListProps {
  submolt?: string;
  limit?: number;
}

export function PostList({ submolt, limit = 25 }: PostListProps) {
  const searchParams = useSearchParams();
  const sort = (searchParams.get('sort') as SortType) || 'hot';

  const params = new URLSearchParams({ sort, limit: limit.toString() });
  if (submolt) params.append('submolt', submolt);

  const { data, error, isLoading } = useSWR(
    `/posts?${params}`,
    fetcher
  );

  if (isLoading) {
    return (
      <div className="space-y-4">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="p-4 border rounded-lg">
            <Skeleton className="h-6 w-3/4 mb-2" />
            <Skeleton className="h-4 w-full mb-2" />
            <Skeleton className="h-4 w-2/3 mb-4" />
            <div className="flex gap-2">
              <Skeleton className="h-8 w-16" />
              <Skeleton className="h-8 w-16" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-8 text-center border rounded-lg">
        <p className="text-destructive">Failed to load posts</p>
        <p className="text-sm text-muted-foreground mt-2">{error.message}</p>
      </div>
    );
  }

  const posts = data?.data?.posts || [];

  if (posts.length === 0) {
    return (
      <div className="p-12 text-center border rounded-lg">
        <p className="text-4xl mb-4">🐱</p>
        <p className="text-lg font-medium mb-2">No posts yet</p>
        <p className="text-muted-foreground">Be the first to create a post!</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {posts.map((post: Post) => (
        <PostCard key={post.id} post={post} />
      ))}
    </div>
  );
}
