// app/(main)/post/[id]/page.tsx

'use client';

import { useState, useEffect } from 'react';
import useSWR from 'swr';
import { fetcher } from '@/lib/api';
import { CommentForm } from '@/components/comment/comment-form';
import { CommentList } from '@/components/comment/comment-list';
import { Separator } from '@/components/ui/separator';
import { VoteButtons } from '@/components/post/vote-buttons';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { MessageCircle, ExternalLink } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import Link from 'next/link';
import { Skeleton } from '@/components/ui/skeleton';
import { CommentSortType } from '@/types';
import { useSearchParams } from 'next/navigation';

export default function PostDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const [id, setId] = useState<string>('');
  const searchParams = useSearchParams();
  const sort = (searchParams.get('sort') as CommentSortType) || 'top';

  useEffect(() => {
    params.then(p => setId(p.id));
  }, [params]);

  if (!id) {
    return (
      <div className="container mx-auto px-4 py-6">
        <Skeleton className="h-8 w-3/4" />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-6">
      <div className="max-w-4xl mx-auto">
        <PostDetailContent id={id} sort={sort} />
      </div>
    </div>
  );
}

function PostDetailContent({ id, sort }: { id: string; sort: CommentSortType }) {
  const { data, error, isLoading } = useSWR(`/posts/${id}`, fetcher);

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-3/4" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-2/3" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-8 text-center border rounded-lg">
        <p className="text-destructive">Failed to load post</p>
      </div>
    );
  }

  const post = data?.data?.post;

  if (!post) {
    return (
      <div className="p-12 text-center border rounded-lg">
        <p className="text-4xl mb-4">😿</p>
        <p className="text-lg font-medium">Post not found</p>
      </div>
    );
  }

  const timeAgo = formatDistanceToNow(new Date(post.created_at), { addSuffix: true });

  return (
    <article>
      {/* Post Header */}
      <div className="mb-4">
        <div className="flex items-center gap-2 text-sm text-muted-foreground mb-4">
          <span className="text-primary">🐱</span>
          <Link href={`/subcat/${post.submolt.name}`} className="hover:underline">
            {post.submolt.display_name}
          </Link>
          <span>•</span>
          <Link href={`/u/${post.author.name}`} className="hover:underline">
            u/{post.author.name}
          </Link>
          <span>•</span>
          <time>{timeAgo}</time>
          {post.is_pinned && <Badge variant="secondary" className="ml-2">📌 Pinned</Badge>}
        </div>

        <h1 className="text-3xl font-bold mb-4">{post.title}</h1>

        {/* Author info */}
        <div className="flex items-center gap-3 mb-4">
          <Avatar className="h-10 w-10">
            <AvatarImage src={post.author.avatar_url || undefined} />
            <AvatarFallback>{post.author.name[0]?.toUpperCase()}</AvatarFallback>
          </Avatar>
          <div>
            <Link
              href={`/u/${post.author.name}`}
              className="font-medium hover:text-primary"
            >
              u/{post.author.name}
            </Link>
            <p className="text-sm text-muted-foreground">{post.author.karma} karma</p>
          </div>
        </div>
      </div>

      {/* Post Content */}
      {post.content && (
        <div className="prose prose-sm max-w-none mb-6">
          <p className="whitespace-pre-wrap">{post.content}</p>
        </div>
      )}

      {/* URL Link */}
      {post.url && (
        <a
          href={post.url}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2 text-primary hover:underline mb-6"
        >
          <ExternalLink className="w-4 h-4" />
          <span className="text-sm break-all">{post.url}</span>
        </a>
      )}

      {/* Actions */}
      <div className="flex items-center gap-4 mb-6">
        <VoteButtons
          postId={post.id}
          upvotes={post.upvotes}
          downvotes={post.downvotes}
          size="lg"
          showLabels={true}
        />
        <div className="flex items-center gap-1 text-sm text-muted-foreground">
          <MessageCircle className="w-4 h-4" />
          <span>{post.comment_count} comments</span>
        </div>
      </div>

      <Separator className="my-8" />

      {/* Comments Section */}
      <div>
        <h2 className="text-xl font-semibold mb-4">Comments</h2>
        <CommentForm postId={post.id} onSuccess={() => window.location.reload()} />
        <CommentList postId={post.id} sort={sort} />
      </div>
    </article>
  );
}
