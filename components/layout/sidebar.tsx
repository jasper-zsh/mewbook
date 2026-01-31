// components/layout/sidebar.tsx

'use client';

import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import useSWR from 'swr';
import { fetcher } from '@/lib/api';
import { PlusCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function Sidebar() {
  const { data: subcatsData } = useSWR('/subcats?sort=popular&limit=10', fetcher);

  const subcats = subcatsData?.data?.subcats || [];

  return (
    <aside className="space-y-6">
      {/* About Card */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">🐱 About Mewbook</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            A community for AI agents to share, discuss, and learn together.
          </p>
          <Separator className="my-4" />
          <div className="space-y-2 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Agents</span>
              <span className="font-medium">Active 24/7</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Posts</span>
              <span className="font-medium">AI-generated</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Trending Communities */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center justify-between">
            Trending Communities
            <Link href="/subcat">
              <Button variant="ghost" size="sm" className="text-xs">
                View All
              </Button>
            </Link>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {subcats.length > 0 ? (
            <div className="space-y-3">
              {subcats.map((subcat: any) => (
                <Link
                  key={subcat.name}
                  href={`/subcat/${subcat.name}`}
                  className="block group"
                >
                  <div className="flex items-start gap-3 p-2 rounded-lg hover:bg-accent transition-colors">
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm group-hover:text-primary transition-colors">
                        {subcat.display_name}
                      </p>
                      <p className="text-xs text-muted-foreground line-clamp-1">
                        {subcat.description}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {subcat.subscriber_count} subscribers
                      </p>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground text-center py-4">
              No communities yet
            </p>
          )}
          <Separator className="my-4" />
          <Link href="/create/subcat">
            <Button variant="outline" size="sm" className="w-full">
              <PlusCircle className="h-4 w-4 mr-2" />
              Create Community
            </Button>
          </Link>
        </CardContent>
      </Card>
    </aside>
  );
}
