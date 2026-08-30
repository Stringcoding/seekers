// components/admin/countries/country-list.tsx

'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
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
import { Pagination } from '@/components/shared/pagination';
import { MoreHorizontal, Pencil, Trash2, Eye, EyeOff, Globe } from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import { useToast } from '@/hooks/use-toast';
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
  Africa: 'bg-yellow-500/10 text-yellow-600 border-yellow-200 dark:border-yellow-800',
  'North America': 'bg-blue-500/10 text-blue-600 border-blue-200 dark:border-blue-800',
  'South America': 'bg-green-500/10 text-green-600 border-green-200 dark:border-green-800',
  Europe: 'bg-purple-500/10 text-purple-600 border-purple-200 dark:border-purple-800',
  Asia: 'bg-orange-500/10 text-orange-600 border-orange-200 dark:border-orange-800',
  Oceania: 'bg-pink-500/10 text-pink-600 border-pink-200 dark:border-pink-800',
  Global: 'bg-rose-500/10 text-rose-600 border-rose-200 dark:border-rose-800',
};

export function CountryList({ countries, total, page, limit }: CountryListProps) {
  const router = useRouter();
  const { toast } = useToast();
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedCountry, setSelectedCountry] = useState<Country | null>(null);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const totalPages = Math.ceil(total / limit);

  const handleToggleStatus = async (country: Country) => {
    setIsLoading(true);
    try {
      const result = await toggleCountryStatus(country.id, !country.is_active);
      
      if (result.success) {
        toast({
          title: 'Status Updated',
          description: `${country.name} is now ${!country.is_active ? 'active' : 'inactive'}`,
        });
        router.refresh();
      } else {
        toast({
          title: 'Error',
          description: result.error || 'Failed to update status',
          variant: 'destructive',
        });
      }
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to update status',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!selectedCountry) return;

    setIsLoading(true);
    try {
      const result = await deleteCountry(selectedCountry.id);
      
      if (result.success) {
        toast({
          title: 'Country Deleted',
          description: `${selectedCountry.name} has been removed`,
        });
        router.refresh();
        setDeleteDialogOpen(false);
        setSelectedCountry(null);
      } else {
        toast({
          title: 'Error',
          description: result.error || 'Failed to delete country',
          variant: 'destructive',
        });
      }
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to delete country',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const getRegionColor = (region: string) => {
    return REGION_COLORS[region] || 'bg-gray-500/10 text-gray-600 border-gray-200';
  };

  return (
    <div className="rounded-xl border border-border/60 bg-card">
      {countries.length === 0 ? (
        <div className="p-12 text-center">
          <Globe className="mx-auto h-12 w-12 text-muted-foreground/20" />
          <h3 className="mt-4 text-lg font-black">No countries found</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Add your first country to get started.
          </p>
        </div>
      ) : (
        <>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-12">#</TableHead>
                  <TableHead>Country</TableHead>
                  <TableHead>Code</TableHead>
                  <TableHead>Region</TableHead>
                  <TableHead className="text-center">Jobs</TableHead>
                  <TableHead className="text-center">Status</TableHead>
                  <TableHead className="text-center">Popular</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {countries.map((country, index) => (
                  <TableRow key={country.id}>
                    <TableCell>{(page - 1) * limit + index + 1}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <span className="text-xl">{country.flag || '🌍'}</span>
                        <span className="font-medium">{country.name}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="font-mono">
                        {country.code}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className={getRegionColor(country.region)}>
                        {country.region}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-center font-bold">
                      {country.job_count || 0}
                    </TableCell>
                    <TableCell className="text-center">
                      <Badge
                        variant="outline"
                        className={cn(
                          country.is_active 
                            ? 'bg-emerald-500/10 text-emerald-600 border-emerald-200 dark:border-emerald-800' 
                            : 'bg-gray-500/10 text-gray-600 border-gray-200 dark:border-gray-700'
                        )}
                      >
                        {country.is_active ? 'Active' : 'Inactive'}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-center">
                      {country.is_popular ? (
                        <Badge variant="outline" className="bg-amber-500/10 text-amber-600 border-amber-200 dark:border-amber-800">
                          ★ Popular
                        </Badge>
                      ) : (
                        <span className="text-xs text-muted-foreground">—</span>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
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

          {totalPages > 1 && (
            <div className="border-t border-border/50 px-4 py-3">
              <Pagination
                currentPage={page}
                totalPages={totalPages}
                totalItems={total}
                itemsPerPage={limit}
              />
            </div>
          )}
        </>
      )}

      {/* Edit Dialog */}
      {selectedCountry && (
        <CountryForm
          mode="edit"
          country={selectedCountry}
          open={editDialogOpen}
          onOpenChange={setEditDialogOpen}
        />
      )}

      {/* Delete Confirmation */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Country</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete <strong>{selectedCountry?.name}</strong>?
              <br />
              {selectedCountry && selectedCountry.job_count > 0 ? (
                <span className="text-red-500 block mt-2">
                  ⚠️ This country has {selectedCountry.job_count} active job(s).
                  Delete it anyway?
                </span>
              ) : (
                <span className="text-muted-foreground block mt-2">
                  This action cannot be undone.
                </span>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-red-600 hover:bg-red-700 text-white"
              disabled={isLoading}
            >
              {isLoading ? 'Deleting...' : 'Delete'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}