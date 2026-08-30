// app/(admin)/admin/countries/page.tsx

import { Suspense } from 'react';
import { CountryList } from '@/components/admin/countries/country-list';
import { CountryStats } from '@/components/admin/countries/country-stats';
import { CountryFilters } from '@/components/admin/countries/country-filters';
import { CountryForm } from '@/components/admin/countries/country-form';
import { getCountries } from '@/lib/actions/admin/countries/get-countries';

export const dynamic = 'force-dynamic';

interface PageProps {
  searchParams?: Promise<{
    page?: string;
    limit?: string;
    search?: string;
    region?: string;
    status?: string;
    sort?: string;
    order?: 'asc' | 'desc';
  }>;
}

export default async function AdminCountriesPage({ searchParams }: PageProps) {
  const params = await searchParams || {};
  
  const page = Number(params.page) || 1;
  const limit = Number(params.limit) || 10;
  const search = params.search || '';
  const region = params.region || '';
  const status = params.status || '';
  const sort = params.sort || 'name';
  const order = params.order || 'asc';

  const { countries, total } = await getCountries({
    page,
    limit,
    search,
    region,
    status,
    sort,
    order,
  });

  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black tracking-tight">Country Management</h1>
          <p className="text-sm text-muted-foreground">
            Manage countries available for job discovery and targeting
          </p>
        </div>
        <CountryForm mode="add" />
      </div>

      {/* Stats */}
      <Suspense fallback={<div className="h-24 animate-pulse bg-muted rounded-xl" />}>
        <CountryStats />
      </Suspense>

      {/* Filters */}
      <CountryFilters 
        search={search}
        region={region}
        status={status}
        sort={sort}
        order={order}
      />

      {/* List */}
      <Suspense fallback={<div className="h-96 animate-pulse bg-muted rounded-xl" />}>
        <CountryList 
          countries={countries}
          total={total}
          page={page}
          limit={limit}
        />
      </Suspense>
    </div>
  );
}