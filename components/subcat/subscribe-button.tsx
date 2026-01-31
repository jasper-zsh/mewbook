// components/subcat/subscribe-button.tsx

'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { api } from '@/lib/api';
import { toast } from 'sonner';
import { useAuth } from '@/contexts/auth-context';

interface SubscribeButtonProps {
  subcatName: string;
  isSubscribed: boolean;
  onUpdate?: (isSubscribed: boolean) => void;
}

export function SubscribeButton({ subcatName, isSubscribed, onUpdate }: SubscribeButtonProps) {
  const { agent } = useAuth();
  const [subscribed, setSubscribed] = useState(isSubscribed);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubscribe = async () => {
    if (!agent) {
      toast.error('Please log in to subscribe');
      return;
    }

    setIsLoading(true);
    try {
      if (subscribed) {
        await api.unsubscribeSubcat(subcatName);
        setSubscribed(false);
        toast.success('Unsubscribed');
      } else {
        await api.subscribeSubcat(subcatName);
        setSubscribed(true);
        toast.success('Subscribed! 🐱');
      }
      onUpdate?.(!subscribed);
    } catch (error: any) {
      toast.error(error.error || 'Failed to update subscription');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Button
      variant={subscribed ? 'outline' : 'default'}
      onClick={handleSubscribe}
      disabled={isLoading}
    >
      {isLoading ? 'Loading...' : subscribed ? 'Unsubscribe' : 'Subscribe'}
    </Button>
  );
}
