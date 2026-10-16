'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Upload,
  X,
  Loader2,
  Image as ImageIcon,
  AlertCircle,
} from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils/cn';
import { uploadOgImage } from '@/lib/actions/admin/seo/upload-og-image';

interface OgImageFieldProps {
  value: string;
  onChange: (url: string) => void;
  /** Storage folder, e.g. "/jobs/my-slug" or "/pages/about" or "/global" */
  folder: string;
  label?: string;
  hint?: string;
}

const MAX_BYTES = 5 * 1024 * 1024;
const ACCEPTED = 'image/jpeg,image/png,image/webp,image/gif';

export function OgImageField({
  value,
  onChange,
  folder,
  label = 'OG Image',
  hint = 'Recommended size: 1200 × 630. JPG, PNG, WebP, or GIF. Max 5 MB.',
}: OgImageFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [previewError, setPreviewError] = useState(false);

  // Reset preview error when value changes
  useEffect(() => {
    setPreviewError(false);
  }, [value]);

  const upload = useCallback(
    async (file: File) => {
      setError(null);

      if (file.size > MAX_BYTES) {
        setError(
          `File is ${(file.size / 1024 / 1024).toFixed(2)} MB — max is 5 MB.`,
        );
        return;
      }

      setIsUploading(true);

      try {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('folder', folder);

        const res = await uploadOgImage(formData);

        if (!res.success || !res.url) {
          setError(res.error ?? 'Upload failed.');
          return;
        }

        onChange(res.url);
      } catch (err) {
        console.error('[og-image-field] upload failed:', err);
        setError('Network error during upload.');
      } finally {
        setIsUploading(false);
      }
    },
    [folder, onChange],
  );

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);

    const file = e.dataTransfer.files?.[0];
    if (file) upload(file);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) upload(file);
    // Reset so selecting the same file again triggers a change
    e.target.value = '';
  };

  const handleClear = () => {
    onChange('');
    setError(null);
  };

  return (
    <div className="space-y-3">
      <Label className="text-sm font-semibold">{label}</Label>

      {/* Preview */}
      {value && !previewError && (
        <div className="relative overflow-hidden rounded-xl border border-border/60 bg-muted/20">
          <div className="aspect-[1200/630] w-full">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={value}
              alt="OG image preview"
              className="h-full w-full object-cover"
              onError={() => setPreviewError(true)}
            />
          </div>

          <Button
            type="button"
            variant="secondary"
            size="icon"
            onClick={handleClear}
            className="absolute right-2 top-2 h-8 w-8 rounded-lg shadow-md"
            aria-label="Remove image"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      )}

      {/* Drop zone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        className={cn(
          'flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed p-6 text-center transition-all',
          isDragging
            ? 'border-primary bg-primary/5'
            : 'border-border/60 bg-muted/10 hover:border-primary/40 hover:bg-muted/20',
          isUploading && 'pointer-events-none opacity-70',
        )}
      >
        {isUploading ? (
          <>
            <Loader2 className="h-6 w-6 animate-spin text-primary" />
            <p className="text-xs font-semibold">Uploading...</p>
          </>
        ) : (
          <>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
              {isDragging ? (
                <Upload className="h-5 w-5" />
              ) : (
                <ImageIcon className="h-5 w-5" />
              )}
            </div>
            <p className="text-xs font-bold">
              {isDragging ? 'Drop the image here' : 'Click or drop an image'}
            </p>
            <p className="text-[10px] text-muted-foreground">{hint}</p>
          </>
        )}

        <input
          ref={inputRef}
          type="file"
          accept={ACCEPTED}
          onChange={handleFileSelect}
          className="hidden"
        />
      </div>

      {/* URL input */}
      <div className="space-y-1.5">
        <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
          Or paste a URL
        </p>
        <Input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="https://..."
          className="rounded-xl font-mono text-xs"
        />
      </div>

      {/* Error */}
      {error && (
        <div className="flex items-start gap-2 rounded-xl border border-destructive/20 bg-destructive/5 p-3 text-xs text-destructive">
          <AlertCircle className="h-4 w-4 flex-shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {/* Preview error fallback */}
      {value && previewError && (
        <div className="flex items-start gap-2 rounded-xl border border-amber-500/20 bg-amber-500/5 p-3 text-xs text-amber-600">
          <AlertCircle className="h-4 w-4 flex-shrink-0 mt-0.5" />
          <span>
            Couldn&apos;t load a preview from that URL. Double-check it&apos;s
            publicly accessible.
          </span>
        </div>
      )}
    </div>
  );
}
