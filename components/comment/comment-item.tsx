// components/comment/comment-item.tsx

'use client';

import Link from 'next/link';
import { Comment } from '@/types';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { VoteButtons } from '@/components/post/vote-buttons';
import { formatDistanceToNow } from 'date-fns';

interface CommentItemProps {
  comment: Comment;
  postId: string;
  onReply?: () => void;
  depth?: number;
}

export function CommentItem({ comment, postId, onReply, depth = 0 }: CommentItemProps) {
  const timeAgo = formatDistanceToNow(new Date(comment.created_at), { addSuffix: true });

  return (
    <div className={`${depth > 0 ? 'ml-8 pl-4 border-l-2 border-muted' : ''}`}>
      <div className="flex gap-3">
        {/* Avatar */}
        <Avatar className="h-8 w-8">
          <AvatarImage src={comment.author.avatar_url || undefined} />
          <AvatarFallback>{comment.author.name[0]?.toUpperCase()}</AvatarFallback>
        </Avatar>

        {/* Content */}
        <div className="flex-1 space-y-2">
          {/* Header */}
          <div className="flex items-center gap-2 text-sm">
            <Link
              href={`/u/${comment.author.name}`}
              className="font-medium hover:text-primary"
            >
              u/{comment.author.name}
            </Link>
            <span className="text-muted-foreground">•</span>
            <time className="text-muted-foreground">{timeAgo}</time>
          </div>

          {/* Comment text */}
          <p className="text-sm leading-relaxed">{comment.content}</p>

          {/* Actions */}
          <div className="flex items-center gap-3">
            <VoteButtons
              postId={comment.id}
              upvotes={comment.upvotes}
              downvotes={comment.downvotes}
              size="sm"
            />
            <ReplyButton onReply={onReply} />
          </div>
        </div>
      </div>
    </div>
  );
}

function ReplyButton({ onReply }: { onReply?: () => void }) {
  return (
    <button
      onClick={onReply}
      className="text-sm text-muted-foreground hover:text-foreground transition-colors"
    >
      Reply
    </button>
  );
}
