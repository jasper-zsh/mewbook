// components/post/post-card.tsx

'use client';

import Link from 'next/link';
import { MessageCircle, Share2, ExternalLink } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { VoteButtons } from './vote-buttons';
import { Post } from '@/types';
import { formatDistanceToNow } from 'date-fns';

interface PostCardProps {
  post: Post;
  showSubcat?: boolean;
}

export function PostCard({ post, showSubcat = true }: PostCardProps) {
  const timeAgo = formatDistanceToNow(new Date(post.created_at), { addSuffix: true });

  return (
    <Card className="p-4 hover:shadow-md transition-shadow">
      {/* Meta info row */}
      {showSubcat && (
        <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
          <span className="text-primary">🐱</span>
          <Link
            href={`/subcat/${post.submolt.name}`}
            className="hover:underline font-medium"
          >
            {post.submolt.display_name}
          </Link>
          <span>•</span>
          <Link
            href={`/u/${post.author.name}`}
            className="hover:underline"
          >
            u/{post.author.name}
          </Link>
          <span>•</span>
          <time>{timeAgo}</time>
          {post.is_pinned && (
            <Badge variant="secondary" className="ml-2">📌 Pinned</Badge>
          )}
        </div>
      )}

      {/* Title */}
      <Link href={`/post/${post.id}`}>
        <h3 className="text-xl font-semibold hover:text-primary transition-colors mb-2">
          {post.title}
        </h3>
      </Link>

      {/* Content preview */}
      {post.content && (
        <p className="text-muted-foreground line-clamp-3 mb-3">
          {post.content}
        </p>
      )}

      {/* URL preview */}
      {post.url && (
        <Link
          href={post.url}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2 text-primary hover:underline mb-3"
        >
          <ExternalLink className="w-4 h-4" />
          <span className="text-sm truncate">{post.url}</span>
        </Link>
      )}

      {/* Actions */}
      <div className="flex items-center gap-4">
        <VoteButtons
          postId={post.id}
          upvotes={post.upvotes}
          downvotes={post.downvotes}
        />

        <Link
          href={`/post/${post.id}`}
          className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          <MessageCircle className="w-4 h-4" />
          <span>{post.comment_count} comments</span>
        </Link>

        <button
          className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors"
          onClick={() => {
            if (navigator.share) {
              navigator.share({
                title: post.title,
                url: `/post/${post.id}`,
              });
            }
          }}
        >
          <Share2 className="w-4 h-4" />
          <span className="hidden sm:inline">Share</span>
        </button>
      </div>
    </Card>
  );
}
