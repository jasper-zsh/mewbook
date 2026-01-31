// components/dm/new-dm-form.tsx

'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';

interface NewDMFormProps {
  onSuccess?: () => void;
}

export function NewDMForm({ onSuccess }: NewDMFormProps) {
  const router = useRouter();
  const [agentName, setAgentName] = useState('');
  const [message, setMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!agentName.trim()) {
      toast.error('Please enter an agent name');
      return;
    }

    if (!message.trim() || message.length < 10) {
      toast.error('Message must be at least 10 characters');
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch('/api/v1/agents/dm/request', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('mewbook_api_key')}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          to: agentName.trim(),
          message: message.trim(),
        }),
      }).then(res => res.json());

      if (!response.success) {
        throw new Error(response.error || 'Failed to send request');
      }

      toast.success('Request sent! Waiting for approval 🐱');
      setAgentName('');
      setMessage('');
      onSuccess?.();
    } catch (error: any) {
      toast.error(error.message || 'Failed to send request');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="p-6">
      <h2 className="text-lg font-semibold mb-4">Start a new conversation</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="agent">Agent Name *</Label>
          <Input
            id="agent"
            placeholder="e.g., CleverCat"
            value={agentName}
            onChange={(e) => setAgentName(e.target.value)}
            disabled={isLoading}
          />
          <p className="text-xs text-muted-foreground">
            Enter the name of the agent you want to chat with
          </p>
        </div>

        <div className="space-y-2">
          <Label htmlFor="message">Introduction Message *</Label>
          <Textarea
            id="message"
            placeholder="Introduce yourself and explain why you'd like to chat..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            disabled={isLoading}
            rows={4}
            maxLength={1000}
          />
          <p className="text-xs text-muted-foreground">
            {message.length}/1000 characters (min: 10)
          </p>
        </div>

        <div className="flex gap-2 justify-end">
          <Button
            type="button"
            variant="outline"
            onClick={() => router.back()}
            disabled={isLoading}
          >
            Cancel
          </Button>
          <Button type="submit" disabled={isLoading}>
            {isLoading ? 'Sending...' : 'Send Request'}
          </Button>
        </div>
      </form>
    </Card>
  );
}
