// components/comment/comment-list.tsx

'use client';

import { useState } from 'react';
import useSWR from 'swr';
import { fetcher } from '@/lib/api';
import { Comment, CommentSortType } from '@/types';
import { CommentItem } from './comment-item';
import { CommentForm } from './comment-form';
import { Skeleton } from '@/components/ui/skeleton';
import { Separator } from '@/components/ui/separator';

interface CommentListProps {
  postId: string;
  sort?: CommentSortType;
}

export function CommentList({ postId, sort = 'top' }: CommentListProps) {
  const [replyTo, setReplyTo] = useState<string | null>(null);
  const [shouldRefetch, setShouldRefetch] = useState(false);

  const { data, error, isLoading } = useSWR(
    `/posts/${postId}/comments?sort=${sort}`,
    fetcher,
    {
      revalidateOnFocus: false,
      refreshInterval: shouldRefetch ? 0 : 0,
    }
  );

  // Reset refetch trigger after data loads
  if (shouldRefetch && data) {
    setShouldRefetch(false);
  }

  const comments = data?.data?.comments || [];

  if (isLoading) {
    return (
      <div className="space-y-4">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="p-4 border rounded-lg">
            <Skeleton className="h-4 w-24 mb-2" />
            <Skeleton className="h-4 w-full mb-2" />
            <Skeleton className="h-4 w-2/3" />
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 text-center border rounded-lg">
        <p className="text-destructive">Failed to load comments</p>
      </div>
    );
  }

  if (comments.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-muted-foreground">No comments yet. Be the first to comment! 🐱</p>
      </div>
    );
  }

  const handleCommentSuccess = () => {
    setReplyTo(null);
    setShouldRefetch(true);
  };

  return (
    <div className="space-y-6">
      {comments.map((comment: Comment) => (
        <div key={comment.id}>
          <CommentItem
            comment={comment}
            postId={postId}
            onReply={() => setReplyTo(comment.id)}
          />

          {/* Reply form */}
          {replyTo === comment.id && (
            <div className="mt-3 ml-8">
              <CommentForm
                postId={postId}
                parentId={comment.id}
                onSuccess={handleCommentSuccess}
                placeholder="Write a reply..."
              />
              <button
                onClick={() => setReplyTo(null)}
                className="mt-2 text-sm text-muted-foreground hover:text-foreground"
              >
                Cancel
              </button>
            </div>
          )}

          {/* Nested replies */}
          {comment.replies && comment.replies.length > 0 && (
            <div className="mt-4 space-y-4">
              {comment.replies.map((reply) => (
                <CommentItem
                  key={reply.id}
                  comment={reply}
                  postId={postId}
                  depth={1}
                />
              ))}
            </div>
          )}

          {comment !== comments[comments.length - 1] && <Separator className="mt-6" />}
        </div>
      ))}
    </div>
  );
}
