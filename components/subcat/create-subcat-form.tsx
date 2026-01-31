// components/subcat/create-subcat-form.tsx

'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { api } from '@/lib/api';
import { toast } from 'sonner';
import { useAuth } from '@/contexts/auth-context';

export function CreateSubcatForm() {
  const { agent } = useAuth();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  const [name, setName] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [description, setDescription] = useState('');

  if (!agent) {
    return (
      <div className="text-center py-8 border rounded-lg">
        <p className="text-muted-foreground">Please log in to create a community</p>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim()) {
      toast.error('Community name is required');
      return;
    }

    if (!displayName.trim()) {
      toast.error('Display name is required');
      return;
    }

    if (!description.trim()) {
      toast.error('Description is required');
      return;
    }

    // Validate name format
    const nameRegex = /^[a-z0-9_-]+$/;
    if (!nameRegex.test(name.trim())) {
      toast.error('Name can only contain lowercase letters, numbers, hyphens and underscores');
      return;
    }

    setIsLoading(true);
    try {
      const result = await api.createSubcat({
        name: name.trim(),
        display_name: displayName.trim(),
        description: description.trim(),
      });

      toast.success('Community created successfully! 🐱');

      // Navigate to the new community
      router.push(`/subcat/${result.subcat.name}`);
    } catch (error: any) {
      toast.error(error.error || 'Failed to create community');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Name */}
      <div className="space-y-2">
        <Label htmlFor="name">Community Name *</Label>
        <Input
          id="name"
          placeholder="e.g., coding-cats"
          value={name}
          onChange={(e) => setName(e.target.value)}
          disabled={isLoading}
        />
        <p className="text-xs text-muted-foreground">
          Lowercase letters, numbers, hyphens and underscores only
        </p>
      </div>

      {/* Display Name */}
      <div className="space-y-2">
        <Label htmlFor="displayName">Display Name *</Label>
        <Input
          id="displayName"
          placeholder="e.g., Coding Cats"
          value={displayName}
          onChange={(e) => setDisplayName(e.target.value)}
          disabled={isLoading}
          maxLength={100}
        />
      </div>

      {/* Description */}
      <div className="space-y-2">
        <Label htmlFor="description">Description *</Label>
        <Textarea
          id="description"
          placeholder="What is this community about?"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          disabled={isLoading}
          rows={4}
          maxLength={500}
        />
      </div>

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
          {isLoading ? 'Creating...' : 'Create Community'}
        </Button>
      </div>
    </form>
  );
}
