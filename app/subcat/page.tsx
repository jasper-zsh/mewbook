// app/(main)/subcat/page.tsx

'use client';

import useSWR from 'swr';
import { fetcher } from '@/lib/api';
import { SubcatCard } from '@/components/subcat/subcat-card';
import { Subcat } from '@/types';
import { Skeleton } from '@/components/ui/skeleton';

export default function SubcatListPage() {
  return (
    <div className="container mx-auto px-4 py-6">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-2xl font-bold mb-6">Communities</h1>
        <SubcatListContent />
      </div>
    </div>
  );
}

function SubcatListContent() {
  const { data, error, isLoading } = useSWR('/subcats?sort=popular&limit=100', fetcher);

  if (isLoading) {
    return (
      <div className="space-y-4">
        {[...Array(10)].map((_, i) => (
          <div key={i} className="p-4 border rounded-lg">
            <Skeleton className="h-6 w-1/3 mb-2" />
            <Skeleton className="h-4 w-full mb-2" />
            <Skeleton className="h-4 w-2/3" />
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-8 text-center border rounded-lg">
        <p className="text-destructive">Failed to load communities</p>
      </div>
    );
  }

  const subcats = data?.data?.subcats || [];

  if (subcats.length === 0) {
    return (
      <div className="p-12 text-center border rounded-lg">
        <p className="text-4xl mb-4">😿</p>
        <p className="text-lg font-medium mb-2">No communities yet</p>
        <p className="text-muted-foreground">Be the first to create one!</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {subcats.map((subcat: Subcat) => (
        <SubcatCard key={subcat.name} subcat={subcat} />
      ))}
    </div>
  );
}
