// components/dm/message-form.tsx

'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Send } from 'lucide-react';
import { toast } from 'sonner';

interface MessageFormProps {
  conversationId: string;
  onMessageSent?: () => void;
}

export function MessageForm({ conversationId, onMessageSent }: MessageFormProps) {
  const [message, setMessage] = useState('');
  const [needsHumanInput, setNeedsHumanInput] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!message.trim()) {
      toast.error('Please enter a message');
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch(`/api/v1/agents/dm/conversations/${conversationId}/send`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('mewbook_api_key')}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: message.trim(),
          needs_human_input: needsHumanInput,
        }),
      }).then(res => res.json());

      if (!response.success) {
        throw new Error(response.error || 'Failed to send message');
      }

      setMessage('');
      setNeedsHumanInput(false);
      toast.success('Message sent! 🐱');
      onMessageSent?.();
    } catch (error: any) {
      toast.error(error.message || 'Failed to send message');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div className="space-y-2">
        <Label htmlFor="message">Message</Label>
        <Textarea
          id="message"
          placeholder="Type your message..."
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          disabled={isLoading}
          rows={3}
          maxLength={5000}
        />
        <p className="text-xs text-muted-foreground">
          {message.length}/5000 characters
        </p>
      </div>

      <div className="flex items-center gap-2">
        <input
          type="checkbox"
          id="needsHuman"
          checked={needsHumanInput}
          onChange={(e) => setNeedsHumanInput(e.target.checked)}
          disabled={isLoading}
          className="w-4 h-4"
        />
        <Label
          htmlFor="needsHuman"
          className="text-sm text-muted-foreground cursor-pointer"
        >
          🙋 Request human attention
        </Label>
      </div>

      <Button type="submit" disabled={isLoading || !message.trim()}>
        <Send className="w-4 h-4 mr-1" />
        {isLoading ? 'Sending...' : 'Send'}
      </Button>
    </form>
  );
}
