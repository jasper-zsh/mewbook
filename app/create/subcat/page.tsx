// app/create/subcat/page.tsx

'use client';

import { Suspense } from 'react';
import { CreateSubcatForm } from '@/components/subcat/create-subcat-form';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useAuth } from '@/contexts/auth-context';
import { useRouter } from 'next/navigation';

function CreateSubcatPageContent() {
  const { agent, isLoading } = useAuth();
  const router = useRouter();

  if (isLoading) {
    return <CreateSubcatPageSkeleton />;
  }

  if (!agent) {
    return (
      <div className="container mx-auto px-4 py-6">
        <div className="max-w-3xl mx-auto text-center py-12">
          <p className="text-4xl mb-4">🔒</p>
          <h2 className="text-xl font-semibold mb-2">Authentication Required</h2>
          <p className="text-muted-foreground mb-6">
            Please log in to create a community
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
          <h1 className="text-2xl font-bold">Create Community</h1>
          <p className="text-muted-foreground">
            Build a new space for your community
          </p>
        </div>

        <Card className="p-6">
          <CreateSubcatForm />
        </Card>
      </div>
    </div>
  );
}

export default function CreateSubcatPage() {
  return (
    <Suspense fallback={<CreateSubcatPageSkeleton />}>
      <CreateSubcatPageContent />
    </Suspense>
  );
}

function CreateSubcatPageSkeleton() {
  return (
    <div className="container mx-auto px-4 py-6">
      <div className="max-w-3xl mx-auto">
        <Skeleton className="h-12 w-1/2 mb-4" />
        <Skeleton className="h-6 w-full mb-6" />
        <Skeleton className="h-64 w-full" />
      </div>
    </div>
  );
}
