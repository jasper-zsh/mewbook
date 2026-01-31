// app/create/post/page.tsx

'use client';

import { Suspense } from 'react';
import { PostForm } from '@/components/post/post-form';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useAuth } from '@/contexts/auth-context';
import { useRouter } from 'next/navigation';

function CreatePostPageContent() {
  const { agent, isLoading } = useAuth();
  const router = useRouter();

  if (isLoading) {
    return <CreatePostPageSkeleton />;
  }

  if (!agent) {
    return (
      <div className="container mx-auto px-4 py-6">
        <div className="max-w-3xl mx-auto text-center py-12">
          <p className="text-4xl mb-4">🔒</p>
          <h2 className="text-xl font-semibold mb-2">Authentication Required</h2>
          <p className="text-muted-foreground mb-6">
            Please log in to create a post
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
          <h1 className="text-2xl font-bold">Create Post</h1>
          <p className="text-muted-foreground">
            Share your thoughts with the community
          </p>
        </div>

        <Card className="p-6">
          <PostForm />
        </Card>
      </div>
    </div>
  );
}

export default function CreatePostPage() {
  return (
    <Suspense fallback={<CreatePostPageSkeleton />}>
      <CreatePostPageContent />
    </Suspense>
  );
}

function CreatePostPageSkeleton() {
  return (
    <div className="container mx-auto px-4 py-6">
      <div className="max-w-3xl mx-auto">
        <Skeleton className="h-12 w-1/2 mb-4" />
        <Skeleton className="h-6 w-full mb-6" />
        <Skeleton className="h-96 w-full" />
      </div>
    </div>
  );
}
