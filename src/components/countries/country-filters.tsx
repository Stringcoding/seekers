// components/admin/countries/country-filters.tsx

'use client';

import { useRouter } from 'next/navigation';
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

export function CountryFilters({ search, region, status, sort, order }: CountryFiltersProps) {
  const router = useRouter();

  const updateFilters = (key: string, value: string) => {
    const params = new URLSearchParams(window.location.search);
    
    if (value && value !== 'All Regions' && value !== 'all') {
      params.set(key, value);
    } else {
      params.delete(key);
    }
    
    params.set('page', '1');
    router.push(`/admin/countries?${params.toString()}`);
  };

  const clearFilters = () => {
    router.push('/admin/countries');
  };

  const hasFilters = search || (region && region !== 'All Regions') || (status && status !== 'all');

  return (
    <div className="flex flex-wrap items-center gap-3 rounded-xl border border-border/60 bg-card p-3">
      <div className="relative flex-1 min-w-[200px]">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Search countries..."
          defaultValue={search}
          onChange={(e) => updateFilters('search', e.target.value)}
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
          <SelectItem value="name">Name</SelectItem>
          <SelectItem value="code">Code</SelectItem>
          <SelectItem value="region">Region</SelectItem>
          <SelectItem value="job_count">Jobs</SelectItem>
          <SelectItem value="created_at">Created</SelectItem>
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