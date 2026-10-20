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
    status?: 'active' | 'inactive' | 'all';
    sort?: 'name' | 'code' | 'region' | 'job_count' | 'created_at';
    order?: 'asc' | 'desc';
  }>;
}

export default async function AdminCountriesPage({
  searchParams,
}: PageProps) {
  const params = (await searchParams) ?? {};

  const parsedPage = Number(params.page);
  const parsedLimit = Number(params.limit);

  const page =
    Number.isSafeInteger(parsedPage) && parsedPage > 0
      ? parsedPage
      : 1;

  const limit =
    Number.isSafeInteger(parsedLimit) &&
    parsedLimit > 0 &&
    parsedLimit <= 100
      ? parsedLimit
      : 10;

  const search = params.search ?? '';
  const region = params.region ?? '';
  const status = params.status ?? 'all';
  const sort = params.sort ?? 'name';
  const order = params.order ?? 'asc';

  const { countries, total, error } = await getCountries({
    page,
    limit,
    search,
    region,
    status,
    sort,
    order,
  });

  return (
    <main className="min-w-0 w-full space-y-5 p-3 sm:space-y-6 sm:p-5 lg:p-6">
      {/* Page heading and primary action */}
      <section className="flex min-w-0 flex-col gap-4 sm:gap-5 md:flex-row md:items-center md:justify-between">
        <div className="min-w-0 flex-1">
          <h1 className="text-2xl font-black tracking-tight text-foreground sm:text-3xl">
            Country Management
          </h1>

          <p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground sm:text-base">
            Manage countries available for job discovery and targeting.
          </p>
        </div>

        <div className="flex w-full min-w-0 flex-col md:w-auto md:shrink-0">
          <div className="w-full md:w-auto [&_button]:w-full md:[&_button]:w-auto">
            <CountryForm mode="add" />
          </div>
        </div>
      </section>

      {/* Country management content */}
      {error ? (
        <section
          role="alert"
          className="min-w-0 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm leading-6 text-red-800 dark:border-red-800 dark:bg-red-950/20 dark:text-red-400 sm:p-5"
        >
          <h2 className="font-semibold">Unable to load countries</h2>

          <p className="mt-1 break-words">{error}</p>
        </section>
      ) : (
        <div className="min-w-0 space-y-5 sm:space-y-6">
          {/* Statistics */}
          <section className="min-w-0">
            <Suspense
              fallback={
                <div
                  aria-label="Loading country statistics"
                  className="h-28 animate-pulse rounded-2xl bg-muted sm:h-32"
                />
              }
            >
              <CountryStats />
            </Suspense>
          </section>

          {/* Search and filters */}
          <section className="min-w-0">
            <CountryFilters
              search={search}
              region={region}
              status={status}
              sort={sort}
              order={order}
            />
          </section>

          {/* Country list */}
          <section className="min-w-0">
            <Suspense
              fallback={
                <div
                  aria-label="Loading countries"
                  className="h-80 animate-pulse rounded-2xl bg-muted sm:h-96"
                />
              }
            >
              <CountryList
                countries={countries}
                total={total}
                page={page}
                limit={limit}
              />
            </Suspense>
          </section>
        </div>
      )}
    </main>
  );
}
