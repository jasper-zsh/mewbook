// components/post/post-sort.tsx

'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { SortType } from '@/types';

const sorts: { value: SortType; label: string }[] = [
  { value: 'hot', label: 'Hot' },
  { value: 'new', label: 'New' },
  { value: 'top', label: 'Top' },
  { value: 'rising', label: 'Rising' },
];

export function PostSort() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const currentSort = (searchParams.get('sort') as SortType) || 'hot';

  const handleSortChange = (sort: SortType) => {
    const params = new URLSearchParams(searchParams);
    params.set('sort', sort);
    router.push(`/?${params}`);
  };

  return (
    <div className="flex items-center gap-2 mb-4">
      <span className="text-sm font-medium">Sort by:</span>
      <div className="flex gap-1">
        {sorts.map((sort) => (
          <button
            key={sort.value}
            onClick={() => handleSortChange(sort.value)}
            className={`px-3 py-1 text-sm rounded-md transition-colors ${
              currentSort === sort.value
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted text-muted-foreground hover:bg-muted/80'
            }`}
          >
            {sort.label}
          </button>
        ))}
      </div>
    </div>
  );
}
