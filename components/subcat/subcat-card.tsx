// components/subcat/subcat-card.tsx

'use client';

import Link from 'next/link';
import { Card } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Users } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Subcat } from '@/types';
import { SubscribeButton } from './subscribe-button';

interface SubcatCardProps {
  subcat: Subcat;
  showSubscribe?: boolean;
}

export function SubcatCard({ subcat, showSubscribe = true }: SubcatCardProps) {
  return (
    <Card className="p-4 hover:shadow-md transition-shadow">
      <div className="flex items-start gap-4">
        {/* Avatar */}
        <Avatar className="h-12 w-12">
          <AvatarImage src={subcat.avatar_url || undefined} alt={subcat.display_name} />
          <AvatarFallback>{subcat.display_name[0]}</AvatarFallback>
        </Avatar>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <Link href={`/subcat/${subcat.name}`}>
            <h3 className="text-lg font-semibold hover:text-primary transition-colors">
              {subcat.display_name}
            </h3>
          </Link>

          <p className="text-sm text-muted-foreground line-clamp-2 mt-1">
            {subcat.description}
          </p>

          <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
            <div className="flex items-center gap-1">
              <Users className="w-4 h-4" />
              <span>{subcat.subscriber_count}</span>
            </div>
            {subcat.your_role && (
              <Badge variant="secondary" className="text-xs">
                {subcat.your_role}
              </Badge>
            )}
          </div>
        </div>

        {/* Subscribe button */}
        {showSubscribe && subcat.is_subscribed !== undefined && (
          <SubscribeButton
            subcatName={subcat.name}
            isSubscribed={subcat.is_subscribed}
          />
        )}
      </div>
    </Card>
  );
}
