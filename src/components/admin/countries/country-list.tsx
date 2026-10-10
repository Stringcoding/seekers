'use client';

import { useState } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  MoreHorizontal,
  Pencil,
  Trash2,
  Eye,
  EyeOff,
  Globe,
  BriefcaseBusiness,
  Star,
  CircleCheck,
  CircleX,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
} from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import { useToast } from '@/providers/toast-provider';
import { CountryForm } from './country-form';
import { deleteCountry } from '@/lib/actions/admin/countries/delete-country';
import { toggleCountryStatus } from '@/lib/actions/admin/countries/toggle-country-status';

interface Country {
  id: string;
  code: string;
  name: string;
  flag: string;
  region: string;
  is_active: boolean;
  is_popular: boolean;
  is_supported: boolean;
  job_count: number;
  created_at: string;
  updated_at: string;
}

interface CountryListProps {
  countries: Country[];
  total: number;
  page: number;
  limit: number;
}

const REGION_COLORS: Record<string, string> = {
  Africa:
    'bg-yellow-500/10 text-yellow-600 border-yellow-200 dark:border-yellow-800',
  Americas:
    'bg-blue-500/10 text-blue-600 border-blue-200 dark:border-blue-800',
  'North America':
    'bg-blue-500/10 text-blue-600 border-blue-200 dark:border-blue-800',
  'South America':
    'bg-green-500/10 text-green-600 border-green-200 dark:border-green-800',
  Europe:
    'bg-purple-500/10 text-purple-600 border-purple-200 dark:border-purple-800',
  Asia:
    'bg-orange-500/10 text-orange-600 border-orange-200 dark:border-orange-800',
  Oceania:
    'bg-pink-500/10 text-pink-600 border-pink-200 dark:border-pink-800',
  Global:
    'bg-rose-500/10 text-rose-600 border-rose-200 dark:border-rose-800',
};

const PAGE_SIZES = [10, 20, 50, 100] as const;

export function CountryList({
  countries,
  total,
  page,
  limit,
}: CountryListProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const { addSuccess, addError } = useToast();

  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedCountry, setSelectedCountry] = useState<Country | null>(null);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const totalPages = Math.ceil(total / limit);
  const firstItem = total === 0 ? 0 : (page - 1) * limit + 1;
  const lastItem = Math.min(page * limit, total);

  /**
   * Update URL parameters without discarding the current filters or sorting.
   */
  const navigateTo = (updates: Record<string, string | null>) => {
    const params = new URLSearchParams(searchParams.toString());

    for (const [key, value] of Object.entries(updates)) {
      if (value === null || value === '') {
        params.delete(key);
      } else {
        params.set(key, value);
      }
    }

    const query = params.toString();

    router.push(query ? `${pathname}?${query}` : pathname, {
      scroll: false,
    });
  };

  const goToPage = (nextPage: number) => {
    const safePage = Math.max(1, Math.min(nextPage, totalPages));

    if (safePage === page) return;

    navigateTo({
      page: safePage === 1 ? null : String(safePage),
    });
  };

  const changePageSize = (nextLimit: number) => {
    navigateTo({
      limit: nextLimit === 10 ? null : String(nextLimit),
      page: null,
    });
  };

  /**
   * Generate compact page numbers for large result sets.
   */
  const getPageNumbers = (): (number | 'ellipsis-start' | 'ellipsis-end')[] => {
    if (totalPages <= 7) {
      return Array.from({ length: totalPages }, (_, index) => index + 1);
    }

    if (page <= 4) {
      return [1, 2, 3, 4, 5, 'ellipsis-end', totalPages];
    }

    if (page >= totalPages - 3) {
      return [
        1,
        'ellipsis-start',
        totalPages - 4,
        totalPages - 3,
        totalPages - 2,
        totalPages - 1,
        totalPages,
      ];
    }

    return [
      1,
      'ellipsis-start',
      page - 1,
      page,
      page + 1,
      'ellipsis-end',
      totalPages,
    ];
  };

  const handleToggleStatus = async (country: Country) => {
    if (isLoading) return;

    setIsLoading(true);

    try {
      const result = await toggleCountryStatus(
        country.id,
        !country.is_active,
      );

      if (result.success) {
        addSuccess(
          `${country.name} is now ${
            !country.is_active ? 'active' : 'inactive'
          }`,
        );

        router.refresh();
      } else {
        addError(result.error || 'Failed to update status');
      }
    } catch {
      addError('Failed to update status');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!selectedCountry || isLoading) return;

    setIsLoading(true);

    try {
      const result = await deleteCountry(selectedCountry.id);

      if (result.success) {
        addSuccess(`${selectedCountry.name} has been removed`);

        setDeleteDialogOpen(false);
        setSelectedCountry(null);

        if (countries.length === 1 && page > 1) {
          navigateTo({
            page: page - 1 === 1 ? null : String(page - 1),
          });
        } else {
          router.refresh();
        }
      } else {
        addError(result.error || 'Failed to delete country');
      }
    } catch {
      addError('Failed to delete country');
    } finally {
      setIsLoading(false);
    }
  };

  const getRegionColor = (region: string) => {
    return (
      REGION_COLORS[region] ||
      'bg-gray-500/10 text-gray-600 border-gray-200 dark:border-gray-700'
    );
  };

  const pagination = totalPages > 1 && (
    <nav
      aria-label="Country pagination"
      className="flex flex-col gap-4 border-t border-border/60 p-4 sm:p-5"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted-foreground">
          Showing{' '}
          <span className="font-semibold text-foreground">{firstItem}</span>
          {'–'}
          <span className="font-semibold text-foreground">{lastItem}</span>
          {' of '}
          <span className="font-semibold text-foreground">
            {total.toLocaleString()}
          </span>{' '}
          countries
        </p>

        <div className="flex items-center gap-2">
          <label
            htmlFor="country-page-size"
            className="shrink-0 text-sm text-muted-foreground"
          >
            Per page
          </label>

          <select
            id="country-page-size"
            value={limit}
            onChange={(event) =>
              changePageSize(Number(event.target.value))
            }
            className="h-9 rounded-lg border border-border bg-background px-3 text-sm font-medium outline-none transition-colors focus:ring-2 focus:ring-ring"
          >
            {PAGE_SIZES.map((size) => (
              <option key={size} value={size}>
                {size}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-muted-foreground">
          Page {page} of {totalPages.toLocaleString()}
        </p>

        <div className="flex items-center gap-1">
          <Button
            variant="outline"
            size="icon"
            className="h-9 w-9 rounded-lg"
            onClick={() => goToPage(1)}
            disabled={page <= 1}
            aria-label="First page"
            title="First page"
          >
            <ChevronsLeft className="h-4 w-4" />
          </Button>

          <Button
            variant="outline"
            size="icon"
            className="h-9 w-9 rounded-lg"
            onClick={() => goToPage(page - 1)}
            disabled={page <= 1}
            aria-label="Previous page"
            title="Previous page"
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>

          <div className="hidden items-center gap-1 sm:flex">
            {getPageNumbers().map((item, index) => {
              if (typeof item !== 'number') {
                return (
                  <span
                    key={`${item}-${index}`}
                    aria-hidden="true"
                    className="flex h-9 w-7 items-center justify-center text-sm text-muted-foreground"
                  >
                    …
                  </span>
                );
              }

              const isCurrent = item === page;

              return (
                <Button
                  key={item}
                  variant={isCurrent ? 'default' : 'outline'}
                  size="icon"
                  className={cn(
                    'h-9 w-9 rounded-lg text-sm',
                    isCurrent && 'pointer-events-none',
                  )}
                  onClick={() => goToPage(item)}
                  disabled={isCurrent}
                  aria-label={`Page ${item}`}
                  aria-current={isCurrent ? 'page' : undefined}
                >
                  {item}
                </Button>
              );
            })}
          </div>

          <span className="px-2 text-sm text-muted-foreground sm:hidden">
            {page} / {totalPages}
          </span>

          <Button
            variant="outline"
            size="icon"
            className="h-9 w-9 rounded-lg"
            onClick={() => goToPage(page + 1)}
            disabled={page >= totalPages}
            aria-label="Next page"
            title="Next page"
          >
            <ChevronRight className="h-4 w-4" />
          </Button>

          <Button
            variant="outline"
            size="icon"
            className="h-9 w-9 rounded-lg"
            onClick={() => goToPage(totalPages)}
            disabled={page >= totalPages}
            aria-label="Last page"
            title="Last page"
          >
            <ChevronsRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </nav>
  );

  if (countries.length === 0) {
    return (
      <div className="overflow-hidden rounded-2xl border border-border/60 bg-card shadow-sm">
        <div className="flex min-h-[320px] flex-col items-center justify-center px-6 py-12 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-muted/60">
            <Globe className="h-8 w-8 text-muted-foreground/40" />
          </div>

          <h3 className="mt-5 text-lg font-bold tracking-tight">
            No countries found
          </h3>

          <p className="mt-2 max-w-sm text-sm leading-6 text-muted-foreground">
            No countries match your current search or filters. Try changing
            your filters, or add a country to get started.
          </p>

          {total > 0 && page > 1 && (
            <Button
              variant="outline"
              className="mt-5 rounded-xl"
              onClick={() => goToPage(1)}
            >
              Return to first page
            </Button>
          )}
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="overflow-hidden rounded-2xl border border-border/60 bg-card shadow-sm">
        {/* DESKTOP TABLE */}
        <div className="hidden md:block">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/30 hover:bg-muted/30">
                  <TableHead className="w-14 pl-6 text-xs font-semibold uppercase tracking-wide">
                    #
                  </TableHead>

                  <TableHead className="text-xs font-semibold uppercase tracking-wide">
                    Country
                  </TableHead>

                  <TableHead className="text-xs font-semibold uppercase tracking-wide">
                    Code
                  </TableHead>

                  <TableHead className="text-xs font-semibold uppercase tracking-wide">
                    Region
                  </TableHead>

                  <TableHead className="text-center text-xs font-semibold uppercase tracking-wide">
                    Jobs
                  </TableHead>

                  <TableHead className="text-center text-xs font-semibold uppercase tracking-wide">
                    Status
                  </TableHead>

                  <TableHead className="text-center text-xs font-semibold uppercase tracking-wide">
                    Popular
                  </TableHead>

                  <TableHead className="pr-6 text-right text-xs font-semibold uppercase tracking-wide">
                    Actions
                  </TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {countries.map((country, index) => (
                  <TableRow
                    key={country.id}
                    className="group transition-colors hover:bg-muted/30"
                  >
                    <TableCell className="pl-6 text-sm text-muted-foreground">
                      {(page - 1) * limit + index + 1}
                    </TableCell>

                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-muted/50 text-xl">
                          {country.flag || '🌍'}
                        </div>

                        <div className="min-w-0">
                          <p className="truncate font-semibold text-foreground">
                            {country.name}
                          </p>

                          <p className="text-xs text-muted-foreground">
                            {country.is_supported
                              ? 'Supported country'
                              : 'Not supported'}
                          </p>
                        </div>
                      </div>
                    </TableCell>

                    <TableCell>
                      <Badge
                        variant="outline"
                        className="rounded-lg px-2.5 py-1 font-mono text-xs"
                      >
                        {country.code}
                      </Badge>
                    </TableCell>

                    <TableCell>
                      <Badge
                        variant="outline"
                        className={cn(
                          'rounded-lg px-2.5 py-1 text-xs font-medium',
                          getRegionColor(country.region),
                        )}
                      >
                        {country.region}
                      </Badge>
                    </TableCell>

                    <TableCell className="text-center">
                      <div className="inline-flex items-center gap-1.5 text-sm font-semibold">
                        <BriefcaseBusiness className="h-3.5 w-3.5 text-muted-foreground" />
                        {country.job_count || 0}
                      </div>
                    </TableCell>

                    <TableCell className="text-center">
                      <Badge
                        variant="outline"
                        className={cn(
                          'rounded-lg px-2.5 py-1 text-xs font-medium',
                          country.is_active
                            ? 'border-emerald-200 bg-emerald-500/10 text-emerald-600 dark:border-emerald-800'
                            : 'border-gray-200 bg-gray-500/10 text-gray-600 dark:border-gray-700',
                        )}
                      >
                        {country.is_active ? (
                          <>
                            <CircleCheck className="mr-1 h-3 w-3" />
                            Active
                          </>
                        ) : (
                          <>
                            <CircleX className="mr-1 h-3 w-3" />
                            Inactive
                          </>
                        )}
                      </Badge>
                    </TableCell>

                    <TableCell className="text-center">
                      {country.is_popular ? (
                        <Badge
                          variant="outline"
                          className="rounded-lg border-amber-200 bg-amber-500/10 px-2.5 py-1 text-xs font-medium text-amber-600 dark:border-amber-800"
                        >
                          <Star className="mr-1 h-3 w-3 fill-current" />
                          Popular
                        </Badge>
                      ) : (
                        <span className="text-xs text-muted-foreground">
                          —
                        </span>
                      )}
                    </TableCell>

                    <TableCell className="pr-6 text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-9 w-9 rounded-lg opacity-70 transition-opacity hover:opacity-100 group-hover:opacity-100"
                          >
                            <MoreHorizontal className="h-4 w-4" />
                            <span className="sr-only">
                              Open actions for {country.name}
                            </span>
                          </Button>
                        </DropdownMenuTrigger>

                        <DropdownMenuContent align="end" className="w-44">
                          <DropdownMenuItem
                            onClick={() => {
                              setSelectedCountry(country);
                              setEditDialogOpen(true);
                            }}
                          >
                            <Pencil className="mr-2 h-4 w-4" />
                            Edit
                          </DropdownMenuItem>

                          <DropdownMenuItem
                            onClick={() => handleToggleStatus(country)}
                            disabled={isLoading}
                          >
                            {country.is_active ? (
                              <>
                                <EyeOff className="mr-2 h-4 w-4" />
                                Deactivate
                              </>
                            ) : (
                              <>
                                <Eye className="mr-2 h-4 w-4" />
                                Activate
                              </>
                            )}
                          </DropdownMenuItem>

                          <DropdownMenuItem
                            onClick={() => {
                              setSelectedCountry(country);
                              setDeleteDialogOpen(true);
                            }}
                            disabled={isLoading}
                            className="text-red-600 focus:text-red-600"
                          >
                            <Trash2 className="mr-2 h-4 w-4" />
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>

        {/* MOBILE COUNTRY CARDS */}
        <div className="divide-y divide-border/60 md:hidden">
          {countries.map((country, index) => (
            <div
              key={country.id}
              className="p-4 transition-colors active:bg-muted/30"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-muted/60 text-2xl">
                    {country.flag || '🌍'}
                  </div>

                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="truncate font-semibold">
                        {country.name}
                      </h3>

                      {country.is_popular && (
                        <Star className="h-3.5 w-3.5 shrink-0 fill-amber-500 text-amber-500" />
                      )}
                    </div>

                    <div className="mt-1 flex items-center gap-2">
                      <Badge
                        variant="outline"
                        className="h-6 rounded-md px-2 font-mono text-[10px]"
                      >
                        {country.code}
                      </Badge>

                      <span className="text-xs text-muted-foreground">
                        #{(page - 1) * limit + index + 1}
                      </span>
                    </div>
                  </div>
                </div>

                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-9 w-9 shrink-0 rounded-lg"
                    >
                      <MoreHorizontal className="h-4 w-4" />
                      <span className="sr-only">
                        Open actions for {country.name}
                      </span>
                    </Button>
                  </DropdownMenuTrigger>

                  <DropdownMenuContent align="end" className="w-44">
                    <DropdownMenuItem
                      onClick={() => {
                        setSelectedCountry(country);
                        setEditDialogOpen(true);
                      }}
                    >
                      <Pencil className="mr-2 h-4 w-4" />
                      Edit
                    </DropdownMenuItem>

                    <DropdownMenuItem
                      onClick={() => handleToggleStatus(country)}
                      disabled={isLoading}
                    >
                      {country.is_active ? (
                        <>
                          <EyeOff className="mr-2 h-4 w-4" />
                          Deactivate
                        </>
                      ) : (
                        <>
                          <Eye className="mr-2 h-4 w-4" />
                          Activate
                        </>
                      )}
                    </DropdownMenuItem>

                    <DropdownMenuItem
                      onClick={() => {
                        setSelectedCountry(country);
                        setDeleteDialogOpen(true);
                      }}
                      disabled={isLoading}
                      className="text-red-600 focus:text-red-600"
                    >
                      <Trash2 className="mr-2 h-4 w-4" />
                      Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-2">
                <div className="min-w-0 rounded-xl border border-border/50 bg-muted/20 p-3">
                  <p className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                    Region
                  </p>

                  <Badge
                    variant="outline"
                    className={cn(
                      'mt-1.5 max-w-full rounded-lg text-xs',
                      getRegionColor(country.region),
                    )}
                  >
                    {country.region}
                  </Badge>
                </div>

                <div className="rounded-xl border border-border/50 bg-muted/20 p-3">
                  <p className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                    Jobs
                  </p>

                  <div className="mt-1.5 flex items-center gap-1.5 text-sm font-semibold">
                    <BriefcaseBusiness className="h-3.5 w-3.5 text-muted-foreground" />
                    {country.job_count || 0}
                  </div>
                </div>
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-2">
                <Badge
                  variant="outline"
                  className={cn(
                    'rounded-lg px-2.5 py-1 text-xs font-medium',
                    country.is_active
                      ? 'border-emerald-200 bg-emerald-500/10 text-emerald-600 dark:border-emerald-800'
                      : 'border-gray-200 bg-gray-500/10 text-gray-600 dark:border-gray-700',
                  )}
                >
                  {country.is_active ? (
                    <>
                      <CircleCheck className="mr-1 h-3 w-3" />
                      Active
                    </>
                  ) : (
                    <>
                      <CircleX className="mr-1 h-3 w-3" />
                      Inactive
                    </>
                  )}
                </Badge>

                {country.is_popular && (
                  <Badge
                    variant="outline"
                    className="rounded-lg border-amber-200 bg-amber-500/10 px-2.5 py-1 text-xs font-medium text-amber-600 dark:border-amber-800"
                  >
                    <Star className="mr-1 h-3 w-3 fill-current" />
                    Popular
                  </Badge>
                )}

                {country.is_supported && (
                  <Badge
                    variant="outline"
                    className="rounded-lg border-blue-200 bg-blue-500/10 px-2.5 py-1 text-xs font-medium text-blue-600 dark:border-blue-800"
                  >
                    Supported
                  </Badge>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* PAGINATION */}
        {pagination}
      </div>

      {/* EDIT COUNTRY */}
      {selectedCountry && (
        <CountryForm
          mode="edit"
          country={selectedCountry}
          open={editDialogOpen}
          onOpenChange={setEditDialogOpen}
        />
      )}

      {/* DELETE CONFIRMATION */}
      <AlertDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
      >
        <AlertDialogContent className="w-[calc(100%-2rem)] max-w-md rounded-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-lg font-bold">
              Delete Country
            </AlertDialogTitle>

            <AlertDialogDescription className="leading-6">
              Are you sure you want to delete{' '}
              <strong className="text-foreground">
                {selectedCountry?.name}
              </strong>
              ?

              {selectedCountry && selectedCountry.job_count > 0 ? (
                <span className="mt-3 block rounded-xl border border-red-200 bg-red-500/10 p-3 text-sm text-red-600 dark:border-red-900/50">
                  This country has{' '}
                  <strong>{selectedCountry.job_count}</strong> active
                  job(s).
                </span>
              ) : (
                <span className="mt-3 block text-sm text-muted-foreground">
                  This action cannot be undone.
                </span>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>

          <AlertDialogFooter className="flex-col-reverse gap-2 sm:flex-row">
            <AlertDialogCancel className="mt-0 w-full rounded-xl sm:w-auto">
              Cancel
            </AlertDialogCancel>

            <AlertDialogAction
              onClick={handleDelete}
              className="w-full rounded-xl bg-red-600 text-white hover:bg-red-700 sm:w-auto"
              disabled={isLoading}
            >
              {isLoading ? 'Deleting...' : 'Delete'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
