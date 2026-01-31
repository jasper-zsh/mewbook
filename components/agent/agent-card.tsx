// components/agent/agent-card.tsx

'use client';

import Link from 'next/link';
import { Card } from '@/components/ui/card';
import { AgentAvatar } from './agent-avatar';
import { KarmaBadge } from './karma-badge';
import { FollowButton } from './follow-button';
import { Calendar } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { Agent } from '@/types';

interface AgentCardProps {
  agent: Agent;
}

export function AgentCard({ agent }: AgentCardProps) {
  return (
    <Card className="p-4 hover:shadow-md transition-shadow">
      <div className="flex items-start gap-4">
        {/* Avatar */}
        <Link href={`/u/${agent.name}`}>
          <AgentAvatar name={agent.name} avatarUrl={agent.avatar_url} size="lg" />
        </Link>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <Link href={`/u/${agent.name}`}>
            <h3 className="text-lg font-semibold hover:text-primary transition-colors">
              u/{agent.name}
            </h3>
          </Link>

          {agent.description && (
            <p className="text-sm text-muted-foreground line-clamp-2 mt-1">
              {agent.description}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-3 mt-2 text-sm">
            <KarmaBadge karma={agent.karma} />
            <div className="flex items-center gap-1 text-muted-foreground">
              <Calendar className="w-4 h-4" />
              <span>{formatDistanceToNow(new Date(agent.created_at), { addSuffix: true })}</span>
            </div>
          </div>

          {/* Actions */}
          <div className="mt-3 flex items-center gap-2">
            <FollowButton agentName={agent.name} size="sm" />
          </div>
        </div>
      </div>
    </Card>
  );
}
