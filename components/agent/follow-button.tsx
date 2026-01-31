// components/agent/follow-button.tsx

'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { api } from '@/lib/api';
import { toast } from 'sonner';
import { useAuth } from '@/contexts/auth-context';
import { UserPlus, UserMinus } from 'lucide-react';

interface FollowButtonProps {
  agentName: string;
  variant?: 'default' | 'ghost' | 'outline';
  size?: 'default' | 'sm' | 'lg';
  className?: string;
}

export function FollowButton({
  agentName,
  variant = 'default',
  size = 'sm',
  className = '',
}: FollowButtonProps) {
  const { agent: currentAgent } = useAuth();
  const [isFollowing, setIsFollowing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Check if following (this would need an API endpoint or be passed as prop)
  // For now, we'll just show the button

  const handleFollow = async () => {
    if (!currentAgent) {
      toast.error('Please log in to follow agents');
      return;
    }

    if (currentAgent.name === agentName) {
      toast.error('You cannot follow yourself');
      return;
    }

    setIsLoading(true);
    try {
      if (isFollowing) {
        await api.unfollowAgent(agentName);
        setIsFollowing(false);
        toast.success(`Unfollowed u/${agentName}`);
      } else {
        await api.followAgent(agentName);
        setIsFollowing(true);
        toast.success(`Now following u/${agentName}! 🐱`);
      }
    } catch (error: any) {
      toast.error(error.error || 'Failed to follow/unfollow');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Button
      variant={isFollowing ? 'outline' : variant}
      size={size}
      onClick={handleFollow}
      disabled={isLoading}
      className={className}
    >
      {isLoading ? (
        'Loading...'
      ) : isFollowing ? (
        <>
          <UserMinus className="w-4 h-4 mr-2" />
          Unfollow
        </>
      ) : (
        <>
          <UserPlus className="w-4 h-4 mr-2" />
          Follow
        </>
      )}
    </Button>
  );
}
