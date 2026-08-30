// components/admin/countries/country-filters.tsx

'use client';

import { useRouter, usePathname } from 'next/navigation';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Search, X, SlidersHorizontal } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useDebounce } from '@/lib/hooks/use-debounce';
import { useState, useEffect } from 'react';

interface CountryFiltersProps {
  search: string;
  region: string;
  status: string;
  sort: string;
  order: 'asc' | 'desc';
}

const REGIONS = [
  'All Regions',
  'Africa',
  'North America',
  'South America',
  'Europe',
  'Asia',
  'Oceania',
  'Global',
];

const SORT_OPTIONS = [
  { value: 'name', label: 'Name' },
  { value: 'code', label: 'Code' },
  { value: 'region', label: 'Region' },
  { value: 'job_count', label: 'Jobs' },
  { value: 'created_at', label: 'Created' },
];

export function CountryFilters({
  search,
  region,
  status,
  sort,
  order,
}: CountryFiltersProps) {
  const router = useRouter();
  const pathname = usePathname();

  const [searchValue, setSearchValue] = useState(search);
  const debouncedSearch = useDebounce(searchValue, 300);

  // Update URL when debounced search changes
  useEffect(() => {
    if (debouncedSearch !== search) {
      updateFilters('search', debouncedSearch);
    }
  }, [debouncedSearch]);

  const updateFilters = (key: string, value: string) => {
    const params = new URLSearchParams(window.location.search);

    if (value && value !== 'All Regions' && value !== 'all') {
      params.set(key, value);
    } else {
      params.delete(key);
    }

    params.set('page', '1');
    router.push(`${pathname}?${params.toString()}`);
  };

  const clearFilters = () => {
    setSearchValue('');
    router.push(pathname);
  };

  const hasFilters =
    search ||
    (region && region !== 'All Regions') ||
    (status && status !== 'all');

  return (
    <div className="overflow-hidden rounded-2xl border border-border/60 bg-card shadow-sm">
      {/* ============================================================
          FILTER HEADER
      ============================================================ */}
      <div className="flex items-center justify-between border-b border-border/60 bg-muted/20 px-4 py-3 sm:px-5">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10">
            <SlidersHorizontal className="h-4 w-4 text-primary" />
          </div>

          <div>
            <p className="text-sm font-semibold">Filters</p>
            <p className="hidden text-xs text-muted-foreground sm:block">
              Search and organize countries
            </p>
          </div>
        </div>

        {hasFilters && (
          <Button
            variant="ghost"
            size="sm"
            onClick={clearFilters}
            className="h-8 rounded-lg px-2.5 text-xs text-muted-foreground hover:text-foreground"
          >
            <X className="mr-1.5 h-3.5 w-3.5" />
            Clear filters
          </Button>
        )}
      </div>

      {/* ============================================================
          FILTER CONTROLS
      ============================================================ */}
      <div className="p-4 sm:p-5">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(220px,1fr)_repeat(4,auto)]">
          {/* Search */}
          <div className="relative min-w-0 sm:col-span-2 lg:col-span-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

            <Input
              placeholder="Search by name or code..."
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              className="h-10 rounded-xl border-border/70 bg-background pl-9 pr-3 text-sm"
            />
          </div>

          {/* Region */}
          <Select
            value={region || 'All Regions'}
            onValueChange={(value) => updateFilters('region', value)}
          >
            <SelectTrigger className="h-10 w-full rounded-xl border-border/70 bg-background sm:w-full lg:w-[155px]">
              <SelectValue placeholder="Region" />
            </SelectTrigger>

            <SelectContent className="rounded-xl">
              {REGIONS.map((r) => (
                <SelectItem key={r} value={r} className="rounded-lg">
                  {r}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {/* Status */}
          <Select
            value={status || 'all'}
            onValueChange={(value) => updateFilters('status', value)}
          >
            <SelectTrigger className="h-10 w-full rounded-xl border-border/70 bg-background sm:w-full lg:w-[140px]">
              <SelectValue placeholder="Status" />
            </SelectTrigger>

            <SelectContent className="rounded-xl">
              <SelectItem value="all" className="rounded-lg">
                All Status
              </SelectItem>
              <SelectItem value="active" className="rounded-lg">
                Active
              </SelectItem>
              <SelectItem value="inactive" className="rounded-lg">
                Inactive
              </SelectItem>
            </SelectContent>
          </Select>

          {/* Sort */}
          <Select
            value={sort}
            onValueChange={(value) => updateFilters('sort', value)}
          >
            <SelectTrigger className="h-10 w-full rounded-xl border-border/70 bg-background sm:w-full lg:w-[135px]">
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>

            <SelectContent className="rounded-xl">
              {SORT_OPTIONS.map((option) => (
                <SelectItem
                  key={option.value}
                  value={option.value}
                  className="rounded-lg"
                >
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {/* Order */}
          <Select
            value={order}
            onValueChange={(value) => updateFilters('order', value)}
          >
            <SelectTrigger className="h-10 w-full rounded-xl border-border/70 bg-background sm:w-full lg:w-[125px]">
              <SelectValue placeholder="Order" />
            </SelectTrigger>

            <SelectContent className="rounded-xl">
              <SelectItem value="asc" className="rounded-lg">
                Ascending
              </SelectItem>
              <SelectItem value="desc" className="rounded-lg">
                Descending
              </SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Active filter indicator */}
        {hasFilters && (
          <div className="mt-4 flex items-center gap-2 border-t border-border/50 pt-3">
            <span className="h-1.5 w-1.5 rounded-full bg-primary" />

            <span className="text-xs text-muted-foreground">
              Filters are currently active
            </span>
          </div>
        )}
      </div>
    </div>
  );
}