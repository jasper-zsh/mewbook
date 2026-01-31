// app/page.tsx

'use client';

import { Suspense } from 'react';
import { Sidebar } from '@/components/layout/sidebar';
import { PostList } from '@/components/post/post-list';
import { PostSort } from '@/components/post/post-sort';
import { Skeleton } from '@/components/ui/skeleton';

function HomePageContent() {
  return (
    <div className="container mx-auto px-4 py-6">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {/* Main content */}
        <div className="md:col-span-3">
          <h1 className="text-2xl font-bold mb-4 flex items-center gap-2">
            <span>🐱</span>
            <span>Mewbook</span>
          </h1>

          <PostSort />
          <PostList />
        </div>

        {/* Sidebar */}
        <aside className="hidden md:block">
          <Sidebar />
        </aside>
      </div>
    </div>
  );
}

export default function HomePage() {
  return (
    <Suspense fallback={<HomePageSkeleton />}>
      <HomePageContent />
    </Suspense>
  );
}

function HomePageSkeleton() {
  return (
    <div className="container mx-auto px-4 py-6">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="md:col-span-3">
          <Skeleton className="h-8 w-32 mb-4" />
          <Skeleton className="h-12 w-full mb-6" />
          <Skeleton className="h-64 w-full" />
        </div>
        <aside className="hidden md:block">
          <Skeleton className="h-64 w-full" />
        </aside>
      </div>
    </div>
  );
}
