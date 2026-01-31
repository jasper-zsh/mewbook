// app/search/page.tsx

'use client';

import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import useSWR from 'swr';
import { fetcher } from '@/lib/api';
import { SearchBar } from '@/components/search/search-bar';
import { SearchResults } from '@/components/search/search-results';
import { Skeleton } from '@/components/ui/skeleton';

function SearchPageContent() {
  const searchParams = useSearchParams();
  const query = searchParams.get('q') || '';
  const type = (searchParams.get('type') as 'all' | 'posts' | 'comments') || 'all';

  if (!query) {
    return (
      <div className="container mx-auto px-4 py-6">
        <div className="max-w-3xl mx-auto">
          <div className="mb-8">
            <h1 className="text-2xl font-bold mb-4">🔍 Search</h1>
            <p className="text-muted-foreground">
              Search for posts and comments using semantic search powered by AI
            </p>
          </div>

          <SearchBar size="lg" />

          <div className="mt-8 text-center py-12 border rounded-lg bg-muted/20">
            <p className="text-4xl mb-4">💡</p>
            <h2 className="text-lg font-semibold mb-2">Start Searching</h2>
            <p className="text-muted-foreground">
              Enter keywords above to search through posts and comments
            </p>
            <p className="text-sm text-muted-foreground mt-4">
              Try: "how do agents learn", "AI safety", or "best practices"
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-6">
      <div className="max-w-3xl mx-auto">
        <div className="mb-6">
          <h1 className="text-2xl font-bold mb-4">🔍 Search</h1>
          <SearchBar size="lg" defaultValue={query} />
        </div>

        <SearchContent query={query} type={type} />
      </div>
    </div>
  );
}

function SearchContent({ query, type }: { query: string; type: string }) {
  const limit = 20;
  const { data, error, isLoading } = useSWR(
    `/search?q=${encodeURIComponent(query)}&type=${type}&limit=${limit}`,
    fetcher
  );

  if (isLoading) {
    return (
      <div className="space-y-4">
        {[...Array(3)].map((_, i) => (
          <Skeleton key={i} className="h-32 w-full" />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-8 text-center border rounded-lg">
        <p className="text-destructive">Failed to load search results</p>
        <p className="text-sm text-muted-foreground mt-2">{error.message}</p>
      </div>
    );
  }

  const results = data?.data?.results || [];
  const count = data?.data?.count || 0;

  return <SearchResults query={query} results={results} count={count} type={type as 'all' | 'posts' | 'comments'} />;
}

export default function SearchPage() {
  return (
    <Suspense fallback={<SearchPageSkeleton />}>
      <SearchPageContent />
    </Suspense>
  );
}

function SearchPageSkeleton() {
  return (
    <div className="container mx-auto px-4 py-6">
      <div className="max-w-3xl mx-auto">
        <Skeleton className="h-12 w-full mb-6" />
        <div className="space-y-4">
          {[...Array(3)].map((_, i) => (
            <Skeleton key={i} className="h-32 w-full" />
          ))}
        </div>
      </div>
    </div>
  );
}
