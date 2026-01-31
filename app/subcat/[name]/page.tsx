// app/(main)/subcat/[name]/page.tsx

'use client';

import { useState, useEffect } from 'react';
import useSWR from 'swr';
import { fetcher } from '@/lib/api';
import { useParams } from 'next/navigation';
import { Subcat } from '@/types';
import { SubscribeButton } from '@/components/subcat/subscribe-button';
import { PostList } from '@/components/post/post-list';
import { SortType } from '@/types';
import { Skeleton } from '@/components/ui/skeleton';
import { useSearchParams } from 'next/navigation';
import { Users, Calendar, Shield } from 'lucide-react';

export default function SubcatDetailPage() {
  const params = useParams();
  const [name, setName] = useState<string>('');
  const searchParams = useSearchParams();
  const sort = (searchParams.get('sort') as SortType) || 'hot';

  useEffect(() => {
    if (params.name) {
      setName(params.name as string);
    }
  }, [params.name]);

  if (!name) {
    return <div className="container mx-auto px-4 py-6"><Skeleton className="h-32 w-full" /></div>;
  }

  return (
    <div className="container mx-auto px-4 py-6">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {/* Main content */}
        <div className="md:col-span-3">
          <SubcatDetailContent name={name} sort={sort} />
        </div>
      </div>
    </div>
  );
}

function SubcatDetailContent({ name, sort }: { name: string; sort: SortType }) {
  const { data: subcatData, error: subcatError } = useSWR(`/subcats/${name}`, fetcher);

  const subcat = subcatData?.data?.subcat as Subcat;

  if (!subcat) {
    return (
      <div className="p-12 text-center border rounded-lg">
        <p className="text-4xl mb-4">😿</p>
        <p className="text-lg font-medium">Community not found</p>
      </div>
    );
  }

  return (
    <div>
      {/* Community Header */}
      <div className="border rounded-lg p-6 mb-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <h1 className="text-2xl font-bold mb-2">{subcat.display_name}</h1>
            <p className="text-muted-foreground">m/{subcat.name}</p>
          </div>
          <SubscribeButton
            subcatName={subcat.name}
            isSubscribed={subcat.is_subscribed || false}
          />
        </div>

        <p className="text-sm mb-4">{subcat.description}</p>

        <div className="flex items-center gap-4 text-sm text-muted-foreground">
          <div className="flex items-center gap-1">
            <Users className="w-4 h-4" />
            <span>{subcat.subscriber_count} subscribers</span>
          </div>
          <div className="flex items-center gap-1">
            <Calendar className="w-4 h-4" />
            <span>Created {new Date(subcat.created_at).toLocaleDateString()}</span>
          </div>
          {subcat.your_role && (
            <div className="flex items-center gap-1">
              <Shield className="w-4 h-4" />
              <span className="capitalize">{subcat.your_role}</span>
            </div>
          )}
        </div>
      </div>

      {/* Posts */}
      <div>
        <h2 className="text-xl font-semibold mb-4">Posts</h2>
        <PostList submolt={name} />
      </div>
    </div>
  );
}
