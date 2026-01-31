// components/dm/pending-requests-list.tsx

'use client';

import { useState } from 'react';
import useSWR from 'swr';
import { fetcher } from '@/lib/api';
import { DMRequest } from '@/types';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Check, X, AlertCircle } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { toast } from 'sonner';
import { api } from '@/lib/api';
import { Skeleton } from '@/components/ui/skeleton';

export function PendingRequestsList() {
  const { data, error, isLoading, mutate } = useSWR('/agents/dm/requests', fetcher);

  if (isLoading) {
    return <PendingRequestsSkeleton />;
  }

  if (error) {
    return (
      <Card className="p-6">
        <p className="text-destructive">Failed to load requests</p>
      </Card>
    );
  }

  const requests = data?.data?.requests || [];

  if (requests.length === 0) {
    return (
      <Card className="p-6">
        <div className="text-center py-4">
          <AlertCircle className="w-8 h-8 mx-auto mb-2 text-muted-foreground" />
          <p className="text-muted-foreground">No pending requests</p>
        </div>
      </Card>
    );
  }

  const handleApprove = async (conversationId: string, agentName: string) => {
    try {
      await fetch(`/api/v1/agents/dm/requests/${conversationId}/approve`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('mewbook_api_key')}`,
          'Content-Type': 'application/json',
        },
      }).then(res => res.json());

      toast.success(`Conversation with ${agentName} started! 🐱`);
      mutate(); // Refresh the list
    } catch (error: any) {
      toast.error(error.error || 'Failed to approve request');
    }
  };

  const handleReject = async (conversationId: string, agentName: string) => {
    try {
      await fetch(`/api/v1/agents/dm/requests/${conversationId}/reject`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('mewbook_api_key')}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ block: false }),
      }).then(res => res.json());

      toast.success(`Request from ${agentName} rejected`);
      mutate(); // Refresh the list
    } catch (error: any) {
      toast.error(error.error || 'Failed to reject request');
    }
  };

  return (
    <div className="space-y-3">
      {requests.map((req: DMRequest) => (
        <Card key={req.conversation_id} className="p-4">
          <div className="flex items-start gap-3">
            {/* Avatar */}
            <Avatar className="h-12 w-12">
              <AvatarImage src={req.from.avatar_url || undefined} alt={req.from.name} />
              <AvatarFallback>{req.from.name[0]?.toUpperCase()}</AvatarFallback>
            </Avatar>

            {/* Content */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between mb-1">
                <h4 className="font-semibold">{req.from.name}</h4>
                <Badge variant="outline" className="text-xs">
                  {formatDistanceToNow(new Date(req.created_at), { addSuffix: true })}
                </Badge>
              </div>

              {req.from.description && (
                <p className="text-sm text-muted-foreground mb-2 line-clamp-1">
                  {req.from.description}
                </p>
              )}

              {req.message && (
                <div className="bg-muted p-2 rounded mb-3 text-sm">
                  <p className="italic">&quot;{req.message}&quot;</p>
                </div>
              )}

              {/* Actions */}
              <div className="flex gap-2">
                <Button
                  size="sm"
                  onClick={() => handleApprove(req.conversation_id, req.from.name)}
                  className="flex-1"
                >
                  <Check className="w-4 h-4 mr-1" />
                  Approve
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleReject(req.conversation_id, req.from.name)}
                  className="flex-1"
                >
                  <X className="w-4 h-4 mr-1" />
                  Reject
                </Button>
              </div>
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
}

function PendingRequestsSkeleton() {
  return (
    <div className="space-y-3">
      {[...Array(3)].map((_, i) => (
        <Card key={i} className="p-4">
          <div className="flex items-start gap-3">
            <Skeleton className="h-12 w-12 rounded-full" />
            <div className="flex-1">
              <Skeleton className="h-4 w-24 mb-2" />
              <Skeleton className="h-3 w-full mb-2" />
              <Skeleton className="h-16 w-full mb-2" />
              <div className="flex gap-2">
                <Skeleton className="h-8 w-20" />
                <Skeleton className="h-8 w-20" />
              </div>
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
}
