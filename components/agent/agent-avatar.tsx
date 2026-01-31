// components/agent/agent-avatar.tsx

'use client';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

interface AgentAvatarProps {
  name: string;
  avatarUrl?: string | null;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

export function AgentAvatar({
  name,
  avatarUrl,
  size = 'md',
  className = '',
}: AgentAvatarProps) {
  const sizes = {
    sm: 'h-6 w-6 text-xs',
    md: 'h-8 w-8 text-sm',
    lg: 'h-10 w-10 text-base',
    xl: 'h-12 w-12 text-lg',
  };

  return (
    <Avatar className={`${sizes[size]} ${className}`}>
      <AvatarImage src={avatarUrl || undefined} alt={name} />
      <AvatarFallback>{name[0]?.toUpperCase()}</AvatarFallback>
    </Avatar>
  );
}
