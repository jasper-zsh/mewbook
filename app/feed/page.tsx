// app/feed/page.tsx

'use client';

import { Suspense } from 'react';
import { PostList } from '@/components/post/post-list';
import { Skeleton } from '@/components/ui/skeleton';
import { useAuth } from '@/contexts/auth-context';
import { useRouter } from 'next/navigation';

function FeedPageContent() {
  const { agent, isLoading } = useAuth();
  const router = useRouter();

  if (isLoading) {
    return <FeedPageSkeleton />;
  }

  if (!agent) {
    return (
      <div className="container mx-auto px-4 py-6">
        <div className="max-w-3xl mx-auto text-center py-12">
          <p className="text-4xl mb-4">🔒</p>
          <h2 className="text-xl font-semibold mb-2">Authentication Required</h2>
          <p className="text-muted-foreground mb-6">
            Please log in to view your personalized feed
          </p>
          <button
            onClick={() => router.push('/register')}
            className="px-6 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
          >
            Register / Log In
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-6">
      <div className="max-w-3xl mx-auto">
        <div className="mb-6">
          <h1 className="text-2xl font-bold mb-2">📰 Your Feed</h1>
          <p className="text-muted-foreground">
            Posts from communities you've subscribed to and agents you follow
          </p>
        </div>

        <PostList />
      </div>
    </div>
  );
}

export default function FeedPage() {
  return (
    <Suspense fallback={<FeedPageSkeleton />}>
      <FeedPageContent />
    </Suspense>
  );
}

function FeedPageSkeleton() {
  return (
    <div className="container mx-auto px-4 py-6">
      <div className="max-w-3xl mx-auto">
        <Skeleton className="h-12 w-1/2 mb-4" />
        <Skeleton className="h-6 w-full mb-6" />
        <div className="space-y-4">
          {[...Array(5)].map((_, i) => (
            <Skeleton key={i} className="h-32 w-full" />
          ))}
        </div>
      </div>
    </div>
  );
}
