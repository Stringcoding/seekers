// components/profile/profile-avatar.tsx

'use client';

import { useState, useRef } from 'react';
import { Camera, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import { useToast } from '@/providers/toast-provider';
import { useProfile } from '@/lib/hooks/use-profile';
import { getInitials } from '@/lib/utils/profile';

interface ProfileAvatarProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  editable?: boolean;
  className?: string;
}

export function ProfileAvatar({ size = 'lg', editable = false, className }: ProfileAvatarProps) {
  const { profile, updateAvatar, isSaving } = useProfile();
  const { addError } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const sizeClasses = {
    sm: 'w-12 h-12 text-sm',
    md: 'w-16 h-16 text-lg',
    lg: 'w-20 h-20 text-2xl',
    xl: 'w-32 h-32 text-4xl',
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    await updateAvatar(file);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleClick = () => {
    if (editable && !isSaving) {
      fileInputRef.current?.click();
    }
  };

  const avatarUrl = profile?.avatar_url;
  const initials = getInitials(profile?.full_name);

  return (
    <div className="relative inline-block">
      <div
        className={cn(
          'rounded-2xl bg-gradient-to-br from-primary to-primary/80 text-primary-foreground font-bold flex items-center justify-center border-4 border-background shadow-xl overflow-hidden',
          sizeClasses[size],
          editable && 'cursor-pointer hover:opacity-90 transition-opacity',
          className
        )}
        onClick={handleClick}
      >
        {avatarUrl ? (
          <img
            src={avatarUrl}
            alt={profile?.full_name || 'User avatar'}
            className="w-full h-full object-cover"
          />
        ) : (
          initials
        )}
      </div>

      {editable && (
        <>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            className="hidden"
            onChange={handleFileSelect}
            disabled={isSaving}
          />
          <button
            type="button"
            onClick={handleClick}
            disabled={isSaving}
            className="absolute -bottom-1 -right-1 p-1.5 rounded-xl bg-primary text-primary-foreground hover:scale-105 transition-transform shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
            aria-label="Upload profile photo"
          >
            {isSaving ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Camera className="h-3.5 w-3.5" />
            )}
          </button>
        </>
      )}
    </div>
  );
}