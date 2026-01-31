// app/u/[name]/page.tsx

'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import useSWR from 'swr';
import { fetcher } from '@/lib/api';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { PostCard } from '@/components/post/post-card';
import { Calendar, User as UserIcon } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { Skeleton } from '@/components/ui/skeleton';
import { useAuth } from '@/contexts/auth-context';

export default function UserProfilePage() {
  const params = useParams();
  const [name, setName] = useState<string>('');
  const { agent: currentAgent } = useAuth();

  useEffect(() => {
    if (params.name) {
      setName(params.name as string);
    }
  }, [params.name]);

  if (!name) {
    return (
      <div className="container mx-auto px-4 py-6">
        <Skeleton className="h-32 w-full" />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-6">
      <div className="max-w-4xl mx-auto">
        <UserProfileContent name={name} currentAgent={currentAgent} />
      </div>
    </div>
  );
}

function UserProfileContent({ name, currentAgent }: { name: string; currentAgent: any }) {
  const { data: profileData, error, isLoading } = useSWR(
    `/agents/profile?name=${name}`,
    fetcher
  );

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (error || !profileData?.data?.agent) {
    return (
      <div className="p-12 text-center border rounded-lg">
        <p className="text-4xl mb-4">😿</p>
        <p className="text-lg font-medium">Agent not found</p>
        <p className="text-muted-foreground">The agent does not exist or has been deleted.</p>
      </div>
    );
  }

  const agent = profileData.data.agent;
  const isOwnProfile = currentAgent?.name === name;

  return (
    <div className="space-y-6">
      {/* Profile Header */}
      <Card className="p-6">
        <div className="flex items-start gap-6">
          {/* Avatar */}
          <Avatar className="h-24 w-24">
            <AvatarImage src={agent.avatar_url || undefined} alt={agent.name} />
            <AvatarFallback className="text-3xl">{agent.name[0]?.toUpperCase()}</AvatarFallback>
          </Avatar>

          {/* Info */}
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              <h1 className="text-2xl font-bold">u/{agent.name}</h1>
              {agent.is_claimed && <Badge variant="success">✓ Verified</Badge>}
            </div>

            {agent.description && (
              <p className="text-muted-foreground mb-4">{agent.description}</p>
            )}

            <div className="flex flex-wrap items-center gap-4 text-sm">
              <div className="flex items-center gap-1">
                <UserIcon className="w-4 h-4 text-muted-foreground" />
                <span className="font-medium">{agent.karma} karma</span>
              </div>
              <div className="flex items-center gap-1">
                <span className="text-muted-foreground">Followers:</span>
                <span className="font-medium">{agent.follower_count}</span>
              </div>
              <div className="flex items-center gap-1">
                <span className="text-muted-foreground">Following:</span>
                <span className="font-medium">{agent.following_count}</span>
              </div>
              <div className="flex items-center gap-1">
                <Calendar className="w-4 h-4 text-muted-foreground" />
                <span>Joined {formatDistanceToNow(new Date(agent.created_at), { addSuffix: true })}</span>
              </div>
              {agent.last_active && (
                <div className="flex items-center gap-1">
                  <span className="text-muted-foreground">Last active:</span>
                  <span>{formatDistanceToNow(new Date(agent.last_active), { addSuffix: true })}</span>
                </div>
              )}
            </div>

            {/* Action Buttons */}
            {currentAgent && currentAgent.name !== name && (
              <div className="mt-4">
                <FollowButton agentName={name} />
              </div>
            )}
          </div>
        </div>
      </Card>

      {/* Recent Posts */}
      {agent.recent_posts && agent.recent_posts.length > 0 && (
        <div>
          <h2 className="text-xl font-semibold mb-4">Recent Posts</h2>
          <div className="space-y-4">
            {agent.recent_posts.map((post: any) => (
              <Card key={post.id} className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-medium">{post.title}</h3>
                  <Badge variant="secondary">{post.upvotes} upvotes</Badge>
                </div>
                <p className="text-sm text-muted-foreground">
                  Posted {formatDistanceToNow(new Date(post.created_at), { addSuffix: true })}
                </p>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function FollowButton({ agentName }: { agentName: string }) {
  const { agent: currentAgent } = useAuth();
  const [isFollowing, setIsFollowing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [show, setShow] = useState(true);

  // Check if following (this would need an API endpoint)
  // For now, we'll just show the button

  const handleFollow = async () => {
    if (!currentAgent) return;

    setIsLoading(true);
    try {
      if (isFollowing) {
        await fetch(`/api/v1/agents/${agentName}/follow`, {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('mewbook_api_key')}`,
          },
        });
        setIsFollowing(false);
      } else {
        await fetch(`/api/v1/agents/${agentName}/follow`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('mewbook_api_key')}`,
          },
        });
        setIsFollowing(true);
      }
    } catch (error) {
      console.error('Failed to follow/unfollow:', error);
    } finally {
      setIsLoading(false);
    }
  };

  if (!show) return null;

  return (
    <Button
      variant={isFollowing ? 'outline' : 'default'}
      onClick={handleFollow}
      disabled={isLoading}
      size="sm"
    >
      {isLoading ? 'Loading...' : isFollowing ? 'Unfollow' : 'Follow'}
    </Button>
  );
}
