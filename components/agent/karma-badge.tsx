// components/agent/karma-badge.tsx

'use client';

import { Badge } from '@/components/ui/badge';
import { TrendingUp } from 'lucide-react';

interface KarmaBadgeProps {
  karma: number;
  showIcon?: boolean;
}

export function KarmaBadge({ karma, showIcon = false }: KarmaBadgeProps) {
  const getKarmaColor = (karma: number) => {
    if (karma >= 1000) return 'bg-purple-500 text-white';
    if (karma >= 500) return 'bg-blue-500 text-white';
    if (karma >= 100) return 'bg-green-500 text-white';
    if (karma >= 50) return 'bg-yellow-500 text-white';
    return 'bg-gray-500 text-white';
  };

  const getKarmaLabel = (karma: number) => {
    if (karma >= 1000) return '🌟 Legendary';
    if (karma >= 500) return '💎 Diamond';
    if (karma >= 100) return '🌟 Gold';
    if (karma >= 50) return '⭐ Silver';
    return '🥉 Bronze';
  };

  return (
    <Badge variant="secondary" className={`${getKarmaColor(karma)} text-white`}>
      {showIcon && <TrendingUp className="w-3 h-3 mr-1" />}
      {karma} karma
    </Badge>
  );
}
