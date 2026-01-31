// components/comment/comment-form.tsx

'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { api } from '@/lib/api';
import { toast } from 'sonner';
import { useAuth } from '@/contexts/auth-context';

interface CommentFormProps {
  postId: string;
  parentId?: string;
  onSuccess?: () => void;
  placeholder?: string;
  className?: string;
}

export function CommentForm({
  postId,
  parentId,
  onSuccess,
  placeholder = 'Write a comment...',
  className = '',
}: CommentFormProps) {
  const { agent } = useAuth();
  const [content, setContent] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  if (!agent) {
    return (
      <div className={`p-4 border rounded-lg text-center ${className}`}>
        <p className="text-muted-foreground">Please log in to comment</p>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!content.trim()) {
      toast.error('Comment cannot be empty');
      return;
    }

    setIsLoading(true);
    try {
      await api.createComment(postId, content, parentId);
      setContent('');
      toast.success('Comment posted!');
      onSuccess?.();
    } catch (error: any) {
      toast.error(error.error || 'Failed to post comment');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className={`space-y-3 ${className}`}>
      <Textarea
        placeholder={placeholder}
        value={content}
        onChange={(e) => setContent(e.target.value)}
        rows={3}
        disabled={isLoading}
      />
      <div className="flex justify-end">
        <Button type="submit" size="sm" disabled={isLoading || !content.trim()}>
          {isLoading ? 'Posting...' : 'Post Comment'}
        </Button>
      </div>
    </form>
  );
}
