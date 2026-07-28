'use client';

import { useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  MoreHorizontal,
  ArrowLeft,
  ArrowRight,
  ArrowDown,
  Loader2,
  Sparkles,
  Zap,
  Rocket,
  TrendingUp,
  Clock,
  Calendar,
  Eye,
  Users,
  Briefcase,
  Building2,
  DollarSign,
  MapPin,
  Star,
  Award,
  Shield,
  Crown,
  Medal,
  Trophy,
  Grid,
  List,
  LayoutGrid,
  Layers,
  Hash,
  Tag,
  Filter,
  Search,
  X,
  Check,
  Menu,
  MoreVertical
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils/cn';

// Types with flexible any support
export interface PaginationProps {
  currentPage: number;
  totalPages: number;
  totalItems?: number;
  pageSize?: number;
  onPageChange: (page: number) => void;
  onPageSizeChange?: (size: number) => void;
  className?: string;
  variant?: 'default' | 'compact' | 'minimal' | 'simple';
  showItemsCount?: boolean;
  showPageSize?: boolean;
  showFirstLast?: boolean;
  showPrevNext?: boolean;
  showNumbers?: boolean;
  showEllipsis?: boolean;
  pageSizeOptions?: number[];
  loading?: boolean;
  disabled?: boolean;
  size?: 'sm' | 'default' | 'lg';
  align?: 'start' | 'center' | 'end';
  siblingCount?: number;
  boundaryCount?: number;
  label?: {
    first?: string;
    last?: string;
    prev?: string;
    next?: string;
    of?: string;
    items?: string;
    page?: string;
    perPage?: string;
  };
  [key: string]: any;
}

// Generate page numbers with ellipsis
const generatePagination = (
  currentPage: number,
  totalPages: number,
  siblingCount: number = 1,
  boundaryCount: number = 1
): (number | string)[] => {
  const totalNumbers = siblingCount * 2 + boundaryCount * 2 + 3;
  const totalSlots = totalNumbers + 2;

  if (totalPages <= totalSlots) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }

  const leftSiblingIndex = Math.max(currentPage - siblingCount, 1);
  const rightSiblingIndex = Math.min(currentPage + siblingCount, totalPages);

  const shouldShowLeftDots = leftSiblingIndex > boundaryCount + 2;
  const shouldShowRightDots = rightSiblingIndex < totalPages - boundaryCount - 1;

  if (!shouldShowLeftDots && shouldShowRightDots) {
    const leftItemCount = 3 + 2 * siblingCount;
    const leftRange = Array.from({ length: leftItemCount }, (_, i) => i + 1);
    return [...leftRange, '...', totalPages - 1, totalPages];
  }

  if (shouldShowLeftDots && !shouldShowRightDots) {
    const rightItemCount = 3 + 2 * siblingCount;
    const rightRange = Array.from(
      { length: rightItemCount },
      (_, i) => totalPages - rightItemCount + i + 1
    );
    return [1, 2, '...', ...rightRange];
  }

  if (shouldShowLeftDots && shouldShowRightDots) {
    const middleRange = Array.from(
      { length: 2 * siblingCount + 1 },
      (_, i) => leftSiblingIndex + i
    );
    return [1, 2, '...', ...middleRange, '...', totalPages - 1, totalPages];
  }

  return [];
};

export const Pagination = ({
  currentPage,
  totalPages,
  totalItems,
  pageSize = 10,
  onPageChange,
  onPageSizeChange,
  className,
  variant = 'default',
  showItemsCount = true,
  showPageSize = true,
  showFirstLast = true,
  showPrevNext = true,
  showNumbers = true,
  showEllipsis = true,
  pageSizeOptions = [10, 25, 50, 100],
  loading = false,
  disabled = false,
  size = 'default',
  align = 'center',
  siblingCount = 1,
  boundaryCount = 1,
  label = {
    first: 'First',
    last: 'Last',
    prev: 'Previous',
    next: 'Next',
    of: 'of',
    items: 'items',
    page: 'Page',
    perPage: 'per page',
  },
}: PaginationProps) => {
  const [goToPage, setGoToPage] = useState('');

  // Handle page change
  const handlePageChange = (page: number) => {
    if (page === currentPage || page < 1 || page > totalPages || disabled || loading) return;
    onPageChange(page);
  };

  // Handle go to page
  const handleGoToPage = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      const page = parseInt(goToPage);
      if (!isNaN(page) && page >= 1 && page <= totalPages) {
        handlePageChange(page);
        setGoToPage('');
      }
    }
  };

  // Generate page numbers
  const pages = generatePagination(currentPage, totalPages, siblingCount, boundaryCount);

  // Alignment classes
  const alignClasses = {
    start: 'justify-start',
    center: 'justify-center',
    end: 'justify-end',
  };

  // Size classes
  const sizeClasses = {
    sm: 'text-xs gap-1',
    default: 'text-sm gap-2',
    lg: 'text-base gap-3',
  };

  // Button size classes
  const buttonSizes = {
    sm: 'h-8 w-8 text-xs rounded-xl',
    default: 'h-10 w-10 text-sm rounded-2xl',
    lg: 'h-12 w-12 text-base rounded-2xl',
  };

  // Loading state
  if (loading) {
    return (
      <div className={cn(
        'flex items-center justify-center gap-2.5 p-6 rounded-3xl bg-white/70 dark:bg-zinc-950/70 backdrop-blur-2xl border border-white/20 dark:border-white/10 shadow-xl text-muted-foreground',
        alignClasses[align],
        className
      )}>
        <Loader2 className="h-5 w-5 animate-spin text-rose-500" />
        <span className="text-sm font-semibold tracking-tight">Loading pages...</span>
      </div>
    );
  }

  // Don't render if only one page
  if (totalPages <= 1 && !showItemsCount) {
    return null;
  }

  // Minimal variant
  if (variant === 'minimal') {
    return (
      <div className={cn('flex items-center gap-3 p-3 rounded-2xl bg-white/50 dark:bg-zinc-950/50 backdrop-blur-xl border border-white/15 dark:border-white/10 shadow-md', alignClasses[align], className)}>
        {showPrevNext && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => handlePageChange(currentPage - 1)}
            disabled={currentPage === 1 || disabled}
            className="gap-1 rounded-xl font-semibold hover:bg-rose-500/10 hover:text-rose-600"
          >
            <ChevronLeft className="h-4 w-4" />
            {label.prev}
          </Button>
        )}
        <span className="text-xs font-semibold text-muted-foreground">
          {currentPage} {label.of} {totalPages}
        </span>
        {showPrevNext && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => handlePageChange(currentPage + 1)}
            disabled={currentPage === totalPages || disabled}
            className="gap-1 rounded-xl font-semibold hover:bg-rose-500/10 hover:text-rose-600"
          >
            {label.next}
            <ChevronRight className="h-4 w-4" />
          </Button>
        )}
      </div>
    );
  }

  // Simple variant
  if (variant === 'simple') {
    return (
      <div className={cn('flex items-center gap-3 p-4 rounded-3xl bg-white/70 dark:bg-zinc-950/70 backdrop-blur-2xl border border-white/20 dark:border-white/10 shadow-xl', alignClasses[align], className)}>
        <Button
          variant="outline"
          size="sm"
          onClick={() => handlePageChange(currentPage - 1)}
          disabled={currentPage === 1 || disabled}
          className="gap-1.5 rounded-2xl border-white/20 bg-background/50 backdrop-blur-sm font-semibold"
        >
          <ChevronLeft className="h-4 w-4 text-rose-500" />
          {label.prev}
        </Button>
        <div className="flex items-center gap-2 px-2">
          <Input
            type="number"
            value={goToPage || currentPage}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setGoToPage(e.target.value)}
            onKeyDown={handleGoToPage}
            className="w-16 h-9 text-center rounded-xl bg-background/60 border-white/20 backdrop-blur-sm [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none font-semibold"
            min={1}
            max={totalPages}
            disabled={disabled}
          />
          <span className="text-sm font-medium text-muted-foreground">
            {label.of} {totalPages}
          </span>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => handlePageChange(currentPage + 1)}
          disabled={currentPage === totalPages || disabled}
          className="gap-1.5 rounded-2xl border-white/20 bg-background/50 backdrop-blur-sm font-semibold"
        >
          {label.next}
          <ChevronRight className="h-4 w-4 text-rose-500" />
        </Button>
      </div>
    );
  }

  // Compact variant
  if (variant === 'compact') {
    return (
      <div className={cn('flex items-center gap-1.5 p-3 rounded-2xl bg-white/70 dark:bg-zinc-950/70 backdrop-blur-2xl border border-white/20 dark:border-white/10 shadow-lg', alignClasses[align], className)}>
        {showFirstLast && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => handlePageChange(1)}
            disabled={currentPage === 1 || disabled}
            className="h-8 w-8 p-0 rounded-xl hover:bg-rose-500/10 hover:text-rose-600"
            aria-label={label.first}
          >
            <ChevronsLeft className="h-4 w-4" />
          </Button>
        )}
        {showPrevNext && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => handlePageChange(currentPage - 1)}
            disabled={currentPage === 1 || disabled}
            className="h-8 w-8 p-0 rounded-xl hover:bg-rose-500/10 hover:text-rose-600"
            aria-label={label.prev}
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
        )}
        <span className="text-xs font-bold text-foreground px-2.5 py-1 rounded-xl bg-rose-500/10 border border-rose-500/20">
          {currentPage} / {totalPages}
        </span>
        {showPrevNext && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => handlePageChange(currentPage + 1)}
            disabled={currentPage === totalPages || disabled}
            className="h-8 w-8 p-0 rounded-xl hover:bg-rose-500/10 hover:text-rose-600"
            aria-label={label.next}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        )}
        {showFirstLast && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => handlePageChange(totalPages)}
            disabled={currentPage === totalPages || disabled}
            className="h-8 w-8 p-0 rounded-xl hover:bg-rose-500/10 hover:text-rose-600"
            aria-label={label.last}
          >
            <ChevronsRight className="h-4 w-4" />
          </Button>
        )}
      </div>
    );
  }

  // Default variant with full glassmorphism
  return (
    <div className={cn(
      'flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-3xl',
      'bg-white/75 dark:bg-zinc-950/75 backdrop-blur-2xl border border-white/20 dark:border-white/10 shadow-xl shadow-rose-500/5',
      className
    )}>
      {/* Left side - Items count & page size */}
      <div className="flex flex-wrap items-center gap-4">
        {showItemsCount && totalItems !== undefined && (
          <span className="text-xs sm:text-sm font-medium text-muted-foreground">
            Showing <span className="font-bold text-foreground">
              {Math.min((currentPage - 1) * pageSize + 1, totalItems)}
            </span>
            {' '}-{' '}
            <span className="font-bold text-foreground">
              {Math.min(currentPage * pageSize, totalItems)}
            </span>
            {' '}{label.of} <span className="font-bold text-foreground">{totalItems}</span> {label.items}
          </span>
        )}
        {showPageSize && onPageSizeChange && (
          <div className="flex items-center gap-2">
            <span className="text-xs sm:text-sm font-medium text-muted-foreground">{label.perPage}</span>
            <select
              value={pageSize}
              onChange={(e: React.ChangeEvent<HTMLSelectElement>) => onPageSizeChange(Number(e.target.value))}
              className="bg-background/60 backdrop-blur-sm border border-white/20 dark:border-white/10 rounded-xl px-3 py-1.5 text-xs sm:text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-rose-500/50 cursor-pointer shadow-inner"
              disabled={disabled}
            >
              {pageSizeOptions.map((size) => (
                <option key={size} value={size} className="bg-background text-foreground">
                  {size}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Right side - Pagination controls */}
      <div className={cn(
        'flex flex-wrap items-center gap-1.5',
        sizeClasses[size],
        alignClasses[align]
      )}>
        {showFirstLast && (
          <Button
            variant="outline"
            size={size === 'sm' ? 'sm' : size === 'lg' ? 'lg' : 'default'}
            onClick={() => handlePageChange(1)}
            disabled={currentPage === 1 || disabled}
            className={cn(buttonSizes[size], 'border-white/20 bg-background/50 backdrop-blur-sm hover:bg-rose-500/10 hover:text-rose-600')}
            aria-label={label.first}
          >
            <ChevronsLeft className={size === 'sm' ? 'h-3 w-3' : 'h-4 w-4'} />
          </Button>
        )}
        {showPrevNext && (
          <Button
            variant="outline"
            size={size === 'sm' ? 'sm' : size === 'lg' ? 'lg' : 'default'}
            onClick={() => handlePageChange(currentPage - 1)}
            disabled={currentPage === 1 || disabled}
            className={cn(buttonSizes[size], 'border-white/20 bg-background/50 backdrop-blur-sm hover:bg-rose-500/10 hover:text-rose-600')}
            aria-label={label.prev}
          >
            <ChevronLeft className={size === 'sm' ? 'h-3 w-3' : 'h-4 w-4'} />
          </Button>
        )}
        {showNumbers && (
          <div className="flex items-center gap-1">
            {pages.map((page, index) => {
              if (page === '...') {
                return showEllipsis ? (
                  <span
                    key={`ellipsis-${index}`}
                    className="flex items-center justify-center text-muted-foreground px-2"
                  >
                    <MoreHorizontal className="h-4 w-4" />
                  </span>
                ) : null;
              }

              const isActive = page === currentPage;

              return (
                <Button
                  key={page}
                  variant={isActive ? 'default' : 'outline'}
                  size={size === 'sm' ? 'sm' : size === 'lg' ? 'lg' : 'default'}
                  onClick={() => handlePageChange(page as number)}
                  disabled={disabled}
                  className={cn(
                    buttonSizes[size],
                    'font-bold transition-all',
                    isActive
                      ? 'bg-rose-600 hover:bg-rose-700 text-white shadow-md shadow-rose-500/25 pointer-events-none border-transparent'
                      : 'border-white/20 bg-background/50 backdrop-blur-sm hover:bg-rose-500/10 hover:text-rose-600'
                  )}
                  aria-label={`Go to page ${page}`}
                  aria-current={isActive ? 'page' : undefined}
                >
                  {page}
                </Button>
              );
            })}
          </div>
        )}
        {showPrevNext && (
          <Button
            variant="outline"
            size={size === 'sm' ? 'sm' : size === 'lg' ? 'lg' : 'default'}
            onClick={() => handlePageChange(currentPage + 1)}
            disabled={currentPage === totalPages || disabled}
            className={cn(buttonSizes[size], 'border-white/20 bg-background/50 backdrop-blur-sm hover:bg-rose-500/10 hover:text-rose-600')}
            aria-label={label.next}
          >
            <ChevronRight className={size === 'sm' ? 'h-3 w-3' : 'h-4 w-4'} />
          </Button>
        )}
        {showFirstLast && (
          <Button
            variant="outline"
            size={size === 'sm' ? 'sm' : size === 'lg' ? 'lg' : 'default'}
            onClick={() => handlePageChange(totalPages)}
            disabled={currentPage === totalPages || disabled}
            className={cn(buttonSizes[size], 'border-white/20 bg-background/50 backdrop-blur-sm hover:bg-rose-500/10 hover:text-rose-600')}
            aria-label={label.last}
          >
            <ChevronsRight className={size === 'sm' ? 'h-3 w-3' : 'h-4 w-4'} />
          </Button>
        )}
        {totalPages > 1 && (
          <div className="flex items-center gap-1.5 ml-2 pl-2 border-l border-white/20">
            <span className="text-xs font-semibold text-muted-foreground">{label.page}</span>
            <Input
              type="number"
              value={goToPage || ''}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setGoToPage(e.target.value)}
              onKeyDown={handleGoToPage}
              className="w-14 h-9 text-center rounded-xl bg-background/60 border-white/20 backdrop-blur-sm [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none font-semibold text-xs"
              min={1}
              max={totalPages}
              disabled={disabled}
              placeholder="Go"
            />
          </div>
        )}
      </div>
    </div>
  );
};

// =============================================
// 2. PAGINATION WITH INFINITE SCROLL
// =============================================

export interface PaginationWithInfiniteProps extends PaginationProps {
  hasMore: boolean;
  onLoadMore: () => void;
  loadingMore?: boolean;
  loadMoreLabel?: string;
  noMoreLabel?: string;
}

export const PaginationWithInfinite = ({
  hasMore,
  onLoadMore,
  loadingMore = false,
  loadMoreLabel = 'Load More',
  noMoreLabel = 'No more items to load',
  ...props
}: PaginationWithInfiniteProps) => {
  return (
    <div className="space-y-4">
      <Pagination {...props} />
      {hasMore && (
        <div className="text-center pt-2">
          <Button
            variant="outline"
            onClick={onLoadMore}
            disabled={loadingMore}
            className="rounded-2xl px-8 py-6 font-semibold border-white/20 bg-white/70 dark:bg-zinc-950/70 backdrop-blur-2xl shadow-lg shadow-rose-500/10 hover:bg-rose-500/10 hover:text-rose-600 gap-2 transition-all hover:scale-105"
          >
            {loadingMore ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin text-rose-500" />
                Loading more...
              </>
            ) : (
              <>
                <ArrowDown className="h-4 w-4 text-rose-500" />
                {loadMoreLabel}
              </>
            )}
          </Button>
        </div>
      )}
      {!hasMore && props.totalItems && props.totalItems > 0 && (
        <div className="text-center text-xs font-semibold text-muted-foreground/80 py-3 rounded-2xl bg-white/30 dark:bg-zinc-950/30 backdrop-blur-xl border border-white/10">
          {noMoreLabel}
        </div>
      )}
    </div>
  );
};

// =============================================
// 3. EXPORTS
// =============================================

export default Pagination;