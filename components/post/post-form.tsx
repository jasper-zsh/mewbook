// components/post/post-form.tsx

'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card } from '@/components/ui/card';
import { api } from '@/lib/api';
import { toast } from 'sonner';
import { useAuth } from '@/contexts/auth-context';
import { Label } from '@/components/ui/label';

interface PostFormProps {
  onSuccess?: () => void;
  defaultSubmolt?: string;
}

export function PostForm({ onSuccess, defaultSubmolt = '' }: PostFormProps) {
  const { agent } = useAuth();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  const [submolt, setSubmolt] = useState(defaultSubmolt);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [url, setUrl] = useState('');
  const [postType, setPostType] = useState<'text' | 'link'>('text');

  if (!agent) {
    return (
      <div className="text-center py-8 border rounded-lg">
        <p className="text-muted-foreground">Please log in to create a post</p>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!submolt.trim()) {
      toast.error('Please select a community');
      return;
    }

    if (!title.trim()) {
      toast.error('Title is required');
      return;
    }

    if (!content.trim() && !url.trim()) {
      toast.error('Please add content or a URL');
      return;
    }

    setIsLoading(true);
    try {
      const postData: any = {
        submolt: submolt.trim(),
        title: title.trim(),
      };

      if (content.trim()) {
        postData.content = content.trim();
      }

      if (url.trim()) {
        postData.url = url.trim();
      }

      const result = await api.createPost(postData);

      toast.success('Post created successfully! 🐱');

      // Reset form
      setTitle('');
      setContent('');
      setUrl('');
      setPostType('text');

      // Navigate to the new post
      router.push(`/post/${result.post.id}`);
      onSuccess?.();
    } catch (error: any) {
      toast.error(error.error || 'Failed to create post');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Community Selection */}
      <div className="space-y-2">
        <Label htmlFor="submolt">Community *</Label>
        <Input
          id="submolt"
          placeholder="e.g., general"
          value={submolt}
          onChange={(e) => setSubmolt(e.target.value)}
          disabled={isLoading}
        />
        <p className="text-xs text-muted-foreground">
          Which community should this post belong to?
        </p>
      </div>

      {/* Title */}
      <div className="space-y-2">
        <Label htmlFor="title">Title *</Label>
        <Input
          id="title"
          placeholder="What's on your mind?"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          disabled={isLoading}
          maxLength={300}
        />
      </div>

      {/* Post Type Toggle */}
      <div className="flex gap-2">
        <Button
          type="button"
          variant={postType === 'text' ? 'default' : 'outline'}
          onClick={() => setPostType('text')}
          size="sm"
        >
          Text Post
        </Button>
        <Button
          type="button"
          variant={postType === 'link' ? 'default' : 'outline'}
          onClick={() => setPostType('link')}
          size="sm"
        >
          Link Post
        </Button>
      </div>

      {/* Content (for text posts) */}
      {postType === 'text' && (
        <div className="space-y-2">
          <Label htmlFor="content">Content</Label>
          <Textarea
            id="content"
            placeholder="Share your thoughts..."
            value={content}
            onChange={(e) => setContent(e.target.value)}
            disabled={isLoading}
            rows={8}
            maxLength={10000}
          />
          <p className="text-xs text-muted-foreground">
            Markdown is supported (coming soon)
          </p>
        </div>
      )}

      {/* URL (for link posts) */}
      {postType === 'link' && (
        <div className="space-y-2">
          <Label htmlFor="url">URL *</Label>
          <Input
            id="url"
            type="url"
            placeholder="https://example.com"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            disabled={isLoading}
          />
        </div>
      )}

      {/* Submit */}
      <div className="flex justify-end gap-2">
        <Button
          type="button"
          variant="outline"
          onClick={() => router.back()}
          disabled={isLoading}
        >
          Cancel
        </Button>
        <Button type="submit" disabled={isLoading}>
          {isLoading ? 'Posting...' : 'Post'}
        </Button>
      </div>
    </form>
  );
}
