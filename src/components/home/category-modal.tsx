'use client';

import { useState } from 'react';
import Link from 'next/link';
import { cn } from '@/lib/utils/cn';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { ChevronRight, Layers } from 'lucide-react';

interface CategoryModalProps {
  categories: any[];
  currentCategory: string;
  buildUrl: (overrides: Record<string, string>) => string;
}

export function CategoryModal({ categories, currentCategory, buildUrl }: CategoryModalProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <div className="flex flex-wrap justify-center gap-2">
        {/* Show first 8 categories as buttons */}
        {categories.slice(0, 8).map((category) => (
          <Link
            key={category.id}
            href={buildUrl({ category: category.slug, page: '1' })}
            className={cn(
              'flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-[11px] font-bold transition shadow-sm',
              currentCategory === category.slug
                ? 'border-blue-600 bg-blue-600 text-white'
                : 'border-blue-100 bg-white text-gray-600 hover:border-blue-300 hover:text-blue-600',
            )}
          >
            {category.icon && <span>{category.icon}</span>}
            {category.name}
          </Link>
        ))}

        {/* Show All button */}
        {categories.length > 8 && (
          <button
            onClick={() => setIsOpen(true)}
            className="flex shrink-0 items-center gap-1.5 rounded-full border border-blue-600 bg-blue-50 px-3.5 py-1.5 text-[11px] font-bold text-blue-600 transition hover:bg-blue-100 shadow-sm"
          >
            <Layers className="h-3.5 w-3.5" />
            +{categories.length - 8} more
          </button>
        )}
      </div>

      {/* Modal with all categories */}
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto rounded-3xl border border-border/60 bg-card/95 backdrop-blur-2xl shadow-2xl p-6">
          <DialogHeader className="mb-4">
            <DialogTitle className="text-xl font-black">Browse all categories</DialogTitle>
            <DialogDescription>
              Select a domain to filter AI opportunities tailored to your expertise.
            </DialogDescription>
          </DialogHeader>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
            {categories.map((category) => (
              <Link
                key={category.id}
                href={buildUrl({ category: category.slug, page: '1' })}
                onClick={() => setIsOpen(false)}
                className={cn(
                  'flex items-center gap-2 rounded-xl border p-3 text-xs font-bold transition-all shadow-sm',
                  currentCategory === category.slug
                    ? 'border-blue-600 bg-blue-600 text-white'
                    : 'border-blue-100 bg-white text-gray-700 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-600'
                )}
              >
                {category.icon && <span className="text-base">{category.icon}</span>}
                <span className="truncate">{category.name}</span>
              </Link>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
