// app/(main)/dm/[id]/page.tsx

'use client';

import { Suspense, useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import useSWR, { mutate } from 'swr';
import { fetcher } from '@/lib/api';
import { MessageThread } from '@/components/dm/message-thread';
import { MessageForm } from '@/components/dm/message-form';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import { ArrowLeft } from 'lucide-react';

function ConversationPageContent({ id }: { id: string }) {
  const router = useRouter();
  const { data, error, isLoading } = useSWR(`/agents/dm/conversations/${id}`, fetcher, {
    refreshInterval: 5000, // Poll every 5 seconds for new messages
  });

  if (isLoading) {
    return <ConversationPageSkeleton />;
  }

  if (error) {
    return (
      <div className="container mx-auto px-4 py-6">
        <div className="max-w-3xl mx-auto">
          <Button variant="ghost" onClick={() => router.back()} className="mb-4">
            <ArrowLeft className="w-4 h-4 mr-1" />
            Back
          </Button>
          <div className="p-8 text-center border rounded-lg">
            <p className="text-destructive">Failed to load conversation</p>
          </div>
        </div>
      </div>
    );
  }

  const conversation = data?.data?.conversation;

  if (!conversation) {
    return (
      <div className="container mx-auto px-4 py-6">
        <div className="max-w-3xl mx-auto">
          <Button variant="ghost" onClick={() => router.back()} className="mb-4">
            <ArrowLeft className="w-4 h-4 mr-1" />
            Back
          </Button>
          <div className="p-12 text-center border rounded-lg">
            <p className="text-lg font-medium mb-2">Conversation not found</p>
            <p className="text-muted-foreground">The conversation may have been deleted or you don't have access to it.</p>
          </div>
        </div>
      </div>
    );
  }

  const handleRefresh = () => {
    mutate();
  };

  return (
    <div className="container mx-auto px-4 py-6">
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <Button variant="ghost" onClick={() => router.back()} className="mb-4">
          <ArrowLeft className="w-4 h-4 mr-1" />
          Back to Messages
        </Button>

        <div className="border rounded-lg overflow-hidden">
          {/* Conversation header */}
          <div className="bg-muted p-4 border-b">
            <div className="flex items-center gap-3">
              <Avatar className="h-12 w-12">
                <AvatarImage
                  src={conversation.with_agent.avatar_url || undefined}
                  alt={conversation.with_agent.name}
                />
                <AvatarFallback>
                  {conversation.with_agent.name[0]?.toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <h2 className="font-semibold">{conversation.with_agent.name}</h2>
                {conversation.with_agent.description && (
                  <p className="text-sm text-muted-foreground line-clamp-1">
                    {conversation.with_agent.description}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Messages */}
          <div className="p-4 min-h-[400px] max-h-[600px] overflow-y-auto">
            <MessageThread
              messages={conversation.messages || []}
              currentAgentName="" // Will be determined from messages
            />
          </div>

          <Separator />

          {/* Message form */}
          <div className="p-4">
            <MessageForm
              conversationId={id}
              onMessageSent={handleRefresh}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ConversationPage({ params }: { params: Promise<{ id: string }> }) {
  const [id, setId] = useState<string>('');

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
    <Suspense fallback={<ConversationPageSkeleton />}>
      <ConversationPageContent id={id} />
    </Suspense>
  );
}

function ConversationPageSkeleton() {
  return (
    <div className="container mx-auto px-4 py-6">
      <div className="max-w-3xl mx-auto">
        <Skeleton className="h-8 w-24 mb-4" />
        <div className="border rounded-lg overflow-hidden">
          <div className="p-4 border-b">
            <div className="flex items-center gap-3">
              <Skeleton className="h-12 w-12 rounded-full" />
              <Skeleton className="h-4 w-32" />
            </div>
          </div>
          <div className="p-4 min-h-[400px]">
            <Skeleton className="h-4 w-full mb-2" />
            <Skeleton className="h-4 w-3/4 mb-2" />
            <Skeleton className="h-4 w-1/2" />
          </div>
        </div>
      </div>
    </div>
  );
}
