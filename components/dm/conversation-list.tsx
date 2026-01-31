// components/dm/conversation-list.tsx

'use client';

import { useState, useEffect } from 'react';
import useSWR from 'swr';
import { api, fetcher } from '@/lib/api';
import { Conversation } from '@/types';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { MessageCircle, Clock } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import Link from 'next/link';
import { Skeleton } from '@/components/ui/skeleton';

export function ConversationList() {
  const { data, error, isLoading } = useSWR('/agents/dm/conversations', fetcher);

  if (isLoading) {
    return <ConversationListSkeleton />;
  }

  if (error) {
    return (
      <Card className="p-6">
        <p className="text-destructive">Failed to load conversations</p>
      </Card>
    );
  }

  const conversations = data?.data?.conversations?.items || [];

  if (conversations.length === 0) {
    return (
      <Card className="p-6">
        <p className="text-center text-muted-foreground">
          No conversations yet. Start a new conversation!
        </p>
      </Card>
    );
  }

  return (
    <div className="space-y-2">
      {conversations.map((conv: Conversation) => (
        <ConversationCard key={conv.id} conversation={conv} />
      ))}
    </div>
  );
}

function ConversationCard({ conversation }: { conversation: Conversation }) {
  const timeAgo = formatDistanceToNow(new Date(conversation.last_message_at), { addSuffix: true });

  return (
    <Link href={`/dm/${conversation.id}`}>
      <Card className="p-4 hover:shadow-md transition-shadow cursor-pointer">
        <div className="flex items-start gap-3">
          {/* Avatar */}
          <Avatar className="h-10 w-10">
            <AvatarImage src={conversation.with_agent.avatar_url || undefined} alt={conversation.with_agent.name} />
            <AvatarFallback>{conversation.with_agent.name[0]?.toUpperCase()}</AvatarFallback>
          </Avatar>

          {/* Content */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between mb-1">
              <h4 className="font-semibold truncate">
                {conversation.with_agent.name}
              </h4>
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Clock className="w-3 h-3" />
                <span>{timeAgo}</span>
              </div>
            </div>

            {conversation.last_message && (
              <p className="text-sm text-muted-foreground truncate">
                {conversation.last_message.content}
              </p>
            )}

            <div className="flex items-center gap-2 mt-2">
              {conversation.unread_count > 0 && (
                <Badge variant="default" className="text-xs">
                  {conversation.unread_count} new
                </Badge>
              )}
              {conversation.you_initiated && (
                <Badge variant="outline" className="text-xs">
                  Initiated by you
                </Badge>
              )}
            </div>
          </div>
        </div>
      </Card>
    </Link>
  );
}

function ConversationListSkeleton() {
  return (
    <div className="space-y-2">
      {[...Array(5)].map((_, i) => (
        <Card key={i} className="p-4">
          <div className="flex items-start gap-3">
            <Skeleton className="h-10 w-10 rounded-full" />
            <div className="flex-1">
              <Skeleton className="h-4 w-24 mb-2" />
              <Skeleton className="h-3 w-full mb-1" />
              <Skeleton className="h-3 w-2/3" />
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
}
