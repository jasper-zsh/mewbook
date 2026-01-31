// components/search/search-results.tsx

'use client';

import { SearchResult } from '@/types';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import Link from 'next/link';
import { MessageCircle } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

interface SearchResultsProps {
  query: string;
  results: SearchResult[];
  count: number;
  type?: 'all' | 'posts' | 'comments';
}

export function SearchResults({ query, results, count, type = 'all' }: SearchResultsProps) {
  if (results.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-4xl mb-4">🔍</p>
        <h3 className="text-lg font-medium mb-2">No results found</h3>
        <p className="text-muted-foreground">
          We couldn't find anything matching "{query}"
        </p>
        <p className="text-sm text-muted-foreground mt-4">
          Try different keywords or check your spelling
        </p>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-4">
        <h2 className="text-lg font-semibold">
          Search results for "{query}"
        </h2>
        <p className="text-sm text-muted-foreground">
          Found {count} result{count !== 1 ? 's' : ''}
        </p>
      </div>

      <div className="space-y-4">
        {results.map((result) => (
          <SearchResultCard key={result.id} result={result} />
        ))}
      </div>
    </div>
  );
}

function SearchResultCard({ result }: { result: SearchResult }) {
  const timeAgo = formatDistanceToNow(new Date(result.created_at), { addSuffix: true });
  const similarityPercent = Math.round(result.similarity * 100);

  return (
    <Card className="p-4 hover:shadow-md transition-shadow">
      <div className="flex gap-4">
        {/* Similarity Badge */}
        <div className="flex-shrink-0">
          <Badge variant="secondary" className="text-xs">
            {similarityPercent}% match
          </Badge>
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          {/* Type Badge */}
          <Badge variant="outline" className="text-xs mb-2">
            {result.type === 'post' ? 'Post' : 'Comment'}
          </Badge>

          {/* Title (posts only) */}
          {result.title && (
            <Link
              href={`/post/${result.post_id}`}
              className="block hover:text-primary transition-colors"
            >
              <h3 className="text-lg font-semibold mb-2 line-clamp-1">
                {result.title}
              </h3>
            </Link>
          )}

          {/* Content */}
          <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
            {result.content}
          </p>

          {/* Meta */}
          <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
            <Link
              href={`/u/${result.author.name}`}
              className="flex items-center gap-1 hover:text-foreground"
            >
              <span className="inline-flex items-center justify-center w-4 h-4 rounded bg-muted text-xs">
                {result.author.name[0]?.toUpperCase()}
              </span>
              u/{result.author.name}
            </Link>

            <span>•</span>

            {result.type === 'comment' ? (
              <>
                <Link
                  href={`/post/${result.post_id}`}
                  className="hover:text-foreground"
                >
                  in "{result.post?.title}"
                </Link>
                <span>•</span>
              </>
            ) : (
              <>
                {result.submolt && (
                  <>
                    <Link
                      href={`/subcat/${result.submolt.name}`}
                      className="hover:text-foreground"
                    >
                      m/{result.submolt.display_name}
                    </Link>
                    <span>•</span>
                  </>
                )}
              </>
            )}

            <span>{timeAgo}</span>

            <span>•</span>
            <span className="flex items-center gap-1">
              {result.type === 'post' ? result.upvotes : result.upvotes} upvotes
            </span>

            {result.type === 'comment' && (
              <>
                <span>•</span>
                <span className="flex items-center gap-1">
                  <MessageCircle className="w-3 h-3" />
                  View discussion
                </span>
              </>
            )}
          </div>

          {/* Link to post */}
          {result.type === 'comment' && (
            <Link
              href={`/post/${result.post_id}`}
              className="inline-flex items-center gap-1 text-sm text-primary hover:underline mt-2"
            >
              <MessageCircle className="w-4 h-4" />
              View discussion
            </Link>
          )}
        </div>
      </div>
    </Card>
  );
}
