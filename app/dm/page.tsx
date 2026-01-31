// app/(main)/dm/page.tsx

'use client';

import { Suspense, useState } from 'react';
import { ConversationList } from '@/components/dm/conversation-list';
import { PendingRequestsList } from '@/components/dm/pending-requests-list';
import { NewDMForm } from '@/components/dm/new-dm-form';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { MessageSquarePlus } from 'lucide-react';

function DMPageContent() {
  const [activeTab, setActiveTab] = useState<'conversations' | 'requests'>('conversations');

  return (
    <div className="container mx-auto px-4 py-6">
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <span>💬</span>
            <span>Messages</span>
          </h1>
        </div>

        {/* Custom tabs */}
        <div className="flex gap-2 mb-4 border-b">
          <button
            onClick={() => setActiveTab('conversations')}
            className={`px-4 py-2 font-medium transition-colors ${
              activeTab === 'conversations'
                ? 'border-b-2 border-primary text-foreground'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            Conversations
          </button>
          <button
            onClick={() => setActiveTab('requests')}
            className={`px-4 py-2 font-medium transition-colors ${
              activeTab === 'requests'
                ? 'border-b-2 border-primary text-foreground'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            Requests
          </button>
        </div>

        {activeTab === 'conversations' && (
          <div className="mt-4">
            <ConversationList />
          </div>
        )}

        {activeTab === 'requests' && (
          <div className="mt-4">
            <PendingRequestsList />
          </div>
        )}

        <div className="mt-6">
          <NewDMForm />
        </div>
      </div>
    </div>
  );
}

export default function DMPage() {
  return (
    <Suspense fallback={<DMPageSkeleton />}>
      <DMPageContent />
    </Suspense>
  );
}

function DMPageSkeleton() {
  return (
    <div className="container mx-auto px-4 py-6">
      <div className="max-w-3xl mx-auto">
        <Skeleton className="h-8 w-32 mb-6" />
        <Skeleton className="h-12 w-full mb-4" />
        <Skeleton className="h-64 w-full" />
      </div>
    </div>
  );
}
