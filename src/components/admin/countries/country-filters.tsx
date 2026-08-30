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
import { Search, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useDebounce } from '@/lib/hooks/use-debounce'; // ✅ Fixed: changed from @/hooks to @/lib/hooks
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

export function CountryFilters({ search, region, status, sort, order }: CountryFiltersProps) {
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

  const hasFilters = search || (region && region !== 'All Regions') || (status && status !== 'all');

  return (
    <div className="flex flex-wrap items-center gap-3 rounded-xl border border-border/60 bg-card p-3">
      <div className="relative flex-1 min-w-[200px]">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Search by name or code..."
          value={searchValue}
          onChange={(e) => setSearchValue(e.target.value)}
          className="pl-9 h-9"
        />
      </div>

      <Select
        value={region || 'All Regions'}
        onValueChange={(value) => updateFilters('region', value)}
      >
        <SelectTrigger className="w-[150px] h-9">
          <SelectValue placeholder="Region" />
        </SelectTrigger>
        <SelectContent>
          {REGIONS.map((r) => (
            <SelectItem key={r} value={r}>
              {r}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select
        value={status || 'all'}
        onValueChange={(value) => updateFilters('status', value)}
      >
        <SelectTrigger className="w-[130px] h-9">
          <SelectValue placeholder="Status" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All Status</SelectItem>
          <SelectItem value="active">Active</SelectItem>
          <SelectItem value="inactive">Inactive</SelectItem>
        </SelectContent>
      </Select>

      <Select
        value={sort}
        onValueChange={(value) => updateFilters('sort', value)}
      >
        <SelectTrigger className="w-[130px] h-9">
          <SelectValue placeholder="Sort by" />
        </SelectTrigger>
        <SelectContent>
          {SORT_OPTIONS.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select
        value={order}
        onValueChange={(value) => updateFilters('order', value)}
      >
        <SelectTrigger className="w-[100px] h-9">
          <SelectValue placeholder="Order" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="asc">Ascending</SelectItem>
          <SelectItem value="desc">Descending</SelectItem>
        </SelectContent>
      </Select>

      {hasFilters && (
        <Button
          variant="ghost"
          size="sm"
          onClick={clearFilters}
          className="h-9 px-3 text-muted-foreground hover:text-foreground"
        >
          <X className="h-4 w-4 mr-1" />
          Clear
        </Button>
      )}
    </div>
  );
}