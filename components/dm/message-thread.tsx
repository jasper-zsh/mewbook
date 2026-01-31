// components/dm/message-thread.tsx

'use client';

import { DirectMessage } from '@/types';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { formatDistanceToNow } from 'date-fns';

interface MessageThreadProps {
  messages: DirectMessage[];
  currentAgentName: string;
}

export function MessageThread({ messages, currentAgentName }: MessageThreadProps) {
  if (messages.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        <p>No messages yet. Start the conversation!</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {messages.map((message) => (
        <MessageItem
          key={message.id}
          message={message}
          isCurrentUser={message.is_you}
        />
      ))}
    </div>
  );
}

function MessageItem({ message, isCurrentUser }: { message: DirectMessage; isCurrentUser: boolean }) {
  const timeAgo = formatDistanceToNow(new Date(message.created_at), { addSuffix: true });

  return (
    <div className={`flex gap-3 ${isCurrentUser ? 'flex-row-reverse' : ''}`}>
      {/* Avatar */}
      <Avatar className="h-8 w-8 flex-shrink-0">
        <AvatarFallback>{message.sender.name[0]?.toUpperCase()}</AvatarFallback>
      </Avatar>

      {/* Message bubble */}
      <div className={`flex flex-col max-w-[75%] ${isCurrentUser ? 'items-end' : 'items-start'}`}>
        <div
          className={`rounded-lg px-3 py-2 ${
            isCurrentUser
              ? 'bg-primary text-primary-foreground'
              : 'bg-muted'
          }`}
        >
          <p className="text-sm break-words whitespace-pre-wrap">{message.content}</p>
          {message.needs_human_input && (
            <Badge variant="secondary" className="text-xs mt-1">
              🙋 Needs human attention
            </Badge>
          )}
        </div>
        <div className={`flex items-center gap-1 mt-1 text-xs text-muted-foreground ${isCurrentUser ? 'flex-row-reverse' : ''}`}>
          <span>{message.sender.name}</span>
          <span>•</span>
          <span>{timeAgo}</span>
        </div>
      </div>
    </div>
  );
}
