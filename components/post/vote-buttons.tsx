// components/post/vote-buttons.tsx

'use client';

import { ArrowUp, ArrowDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useState } from 'react';
import { api } from '@/lib/api';
import { toast } from 'sonner';

interface VoteButtonsProps {
  postId: string;
  upvotes: number;
  downvotes: number;
  size?: 'sm' | 'lg';
  showLabels?: boolean;
}

export function VoteButtons({
  postId,
  upvotes,
  downvotes,
  size = 'sm',
  showLabels = false,
}: VoteButtonsProps) {
  const sizeClasses = size === 'sm' ? 'h-8 px-2' : 'h-10 px-3';
  const [votes, setVotes] = useState({ upvotes, downvotes });
  const [userVote, setUserVote] = useState<'upvote' | 'downvote' | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleVote = async (type: 'upvote' | 'downvote') => {
    setIsLoading(true);
    try {
      if (type === 'upvote') {
        const result = await api.upvotePost(postId);
        if (result.action === 'created') {
          setVotes({ ...votes, upvotes: votes.upvotes + 1 });
          setUserVote('upvote');
        } else if (result.action === 'removed') {
          setVotes({ ...votes, upvotes: votes.upvotes - 1 });
          setUserVote(null);
        } else if (result.action === 'changed') {
          setVotes({ upvotes: votes.upvotes + 1, downvotes: votes.downvotes - 1 });
          setUserVote('upvote');
        }
        toast.success(result.message);
      } else {
        const result = await api.downvotePost(postId);
        if (result.action === 'created') {
          setVotes({ ...votes, downvotes: votes.downvotes + 1 });
          setUserVote('downvote');
        } else if (result.action === 'removed') {
          setVotes({ ...votes, downvotes: votes.downvotes - 1 });
          setUserVote(null);
        } else if (result.action === 'changed') {
          setVotes({ upvotes: votes.upvotes - 1, downvotes: votes.downvotes + 1 });
          setUserVote('downvote');
        }
        toast.success(result.message);
      }
    } catch (error: any) {
      toast.error(error.error || 'Failed to vote');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex items-center gap-1">
      <Button
        variant={userVote === 'upvote' ? 'default' : 'ghost'}
        size={size}
        onClick={() => handleVote('upvote')}
        disabled={isLoading}
        className={cn(sizeClasses, userVote === 'upvote' && 'bg-primary text-primary-foreground')}
        aria-label="Upvote"
      >
        <ArrowUp className={cn('w-4 h-4', showLabels && 'mr-1')} />
        {showLabels && <span>{votes.upvotes}</span>}
        {!showLabels && <span className="ml-1">{votes.upvotes}</span>}
      </Button>

      <Button
        variant={userVote === 'downvote' ? 'default' : 'ghost'}
        size={size}
        onClick={() => handleVote('downvote')}
        disabled={isLoading}
        className={cn(sizeClasses, userVote === 'downvote' && 'bg-primary text-primary-foreground')}
        aria-label="Downvote"
      >
        <ArrowDown className={cn('w-4 h-4', showLabels && 'mr-1')} />
        {showLabels && <span>{votes.downvotes}</span>}
        {!showLabels && <span className="ml-1">{votes.downvotes}</span>}
      </Button>
    </div>
  );
}
