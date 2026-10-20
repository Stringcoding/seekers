'use client';

import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Briefcase,
  Plus,
  Search,
  Edit,
  Trash2,
  Loader2,
  RefreshCw,
  Grid,
  List,
  Eye,
  EyeOff,
  ExternalLink,
  MapPin,
  Users,
  DollarSign,
  Star,
  Zap,
  Globe,
  Award,
  ChevronDown,
  ChevronUp,
  Download,
  MoreVertical,
  AlertCircle,
  Clock,
  Building2,
  CheckCircle2,
  Archive,
  X,
  Link2,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

import { ChoicesSelect } from '@/components/ui/choices-select';
import { cn } from '@/lib/utils/cn';
import { useAuth } from '@/providers/auth-provider';
import { useToast } from '@/providers/toast-provider';
import { createClient } from '@/lib/supabase/client';
import ErrorBoundary from '@/components/shared/error-boundary';

// ============================================
// SUPABASE CLIENT (Stable - outside component)
// ============================================

const supabase = createClient();

// ============================================
// TYPES
// ============================================

interface Job {
  id: string;
  title: string;
  slug: string;
  company_id: string;
  description: string | null;
  requirements: string | null;
  responsibilities: string | null;
  benefits: string | null;
  location: string | null;
  is_remote: boolean;
  countries: string[];
  employment_type: string;
  salary_min: number | null;
  salary_max: number | null;
  salary_currency: string;
  salary_type: string | null;
  experience_level: string | null;
  application_url: string | null;
  referral_url: string | null;
  reference_id: string | null;
  is_featured: boolean;
  is_urgent: boolean;
  is_active: boolean;
  status: string;
  expires_at: string | null;
  posted_at: string;
  updated_at: string;
  posted_by: string | null;
  estimated_application_time: number | null;
  application_deadline: string | null;
  required_skills: string[];
  payment_type: string | null;
  project_type: string | null;
  duration: string | null;
  category: string[];
  applications_count: number;
  views_count: number;
  companies?: {
    name: string;
    slug: string;
    logo_url: string | null;
    is_verified: boolean;
  };
}

interface Company {
  id: string;
  name: string;
  slug: string;
  logo_url: string | null;
}

interface Stats {
  total: number;
  active: number;
  draft: number;
  pending: number;
  archived: number;
  featured: number;
  urgent: number;
  remote: number;
  total_applications: number;
  total_views: number;
  new_today: number;
  new_this_week: number;
  expiring_soon: number;
  expired: number;
}

interface FilterState {
  status: string;
  type: string;
  remote: string;
  featured: string;
  urgent: string;
  experience: string;
  dateRange: string;
  hasReferral: string;
}

// ============================================
// CONSTANTS
// ============================================

const EMPLOYMENT_TYPES = [
  { value: 'contract', label: 'Contract' },
  { value: 'full-time', label: 'Full-Time' },
  { value: 'part-time', label: 'Part-Time' },
  { value: 'freelance', label: 'Freelance' },
  { value: 'one-time-gig', label: 'One-Time Gig' },
];

const JOB_STATUSES = [
  { value: 'published', label: 'Published' },
  { value: 'draft', label: 'Draft' },
  { value: 'pending', label: 'Pending' },
  { value: 'archived', label: 'Archived' },
];

const EXPERIENCE_LEVELS = [
  { value: 'entry', label: 'Entry Level' },
  { value: 'mid', label: 'Mid Level' },
  { value: 'senior', label: 'Senior Level' },
  { value: 'lead', label: 'Lead' },
  { value: 'director', label: 'Director' },
];

const DATE_RANGE_OPTIONS = [
  { value: 'all', label: 'All Time' },
  { value: 'today', label: 'Today' },
  { value: 'week', label: 'This Week' },
  { value: 'month', label: 'This Month' },
];

const ITEMS_PER_PAGE = 12;

// ============================================
// SALARY HELPERS
// ============================================

const SALARY_TYPE_LABELS: Record<string, string> = {
  hourly: '/hr',
  yearly: '/yr',
  monthly: '/mo',
  'per-project': '/project',
  'per-task': '/task',
};

const getSalaryTypeLabel = (type?: string | null): string => {
  if (!type) return '';
  return SALARY_TYPE_LABELS[type] || '';
};

const formatSalary = (job: Job) => {
  let salaryDisplay = 'Competitive';

  if (job.salary_min && job.salary_max) {
    const currency = job.salary_currency || '$';

    salaryDisplay = `${currency} ${job.salary_min.toLocaleString()} - ${currency} ${job.salary_max.toLocaleString()}`;
  } else if (job.salary_min) {
    const currency = job.salary_currency || '$';

    salaryDisplay = `${currency} ${job.salary_min.toLocaleString()}+`;
  } else if (job.salary_max) {
    const currency = job.salary_currency || '$';

    salaryDisplay = `Up to ${currency} ${job.salary_max.toLocaleString()}`;
  }

  const suffix = getSalaryTypeLabel(job.salary_type);

  return suffix ? `${salaryDisplay} ${suffix}` : salaryDisplay;
};

// ============================================
// COMPONENT
// ============================================

function AdminJobsPageContent() {
  const router = useRouter();

  const { user, loading: authLoading, isAdmin } = useAuth();

  const { addError, addSuccess } = useToast();

  // ============================================
  // STATE
  // ============================================

  const [jobs, setJobs] = useState<Job[]>([]);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);

  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');

  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const [filters, setFilters] = useState<FilterState>({
    status: 'all',
    type: 'all',
    remote: 'all',
    featured: 'all',
    urgent: 'all',
    experience: 'all',
    dateRange: 'all',
    hasReferral: 'all',
  });

  const [sortBy, setSortBy] = useState('newest');

  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  const [currentPage, setCurrentPage] = useState(1);

  const [selectedJobs, setSelectedJobs] = useState<string[]>([]);

  const [isBulkAction, setIsBulkAction] = useState(false);

  const [viewingJob, setViewingJob] = useState<Job | null>(null);

  const [isViewModalOpen, setIsViewModalOpen] = useState(false);

  const [availableCountries, setAvailableCountries] = useState<string[]>([]);

  // ============================================
  // TRACK FILTER CHANGES WITHOUT EFFECT
  // ============================================

  // Store the previous filter key to detect changes
  const prevFilterKeyRef = useRef<string>('');

  // Compute the current filter key
  const currentFilterKey = useMemo(() => {
    return JSON.stringify({
      searchQuery,
      filters,
      sortBy,
      sortOrder,
    });
  }, [searchQuery, filters, sortBy, sortOrder]);

  // Reset page when filters change - using a ref to track changes without state update in effect
  const resetPageIfFiltersChanged = useCallback(() => {
    if (prevFilterKeyRef.current !== currentFilterKey && prevFilterKeyRef.current !== '') {
      setCurrentPage(1);
    }
    prevFilterKeyRef.current = currentFilterKey;
  }, [currentFilterKey]);

  // Call this when filters change - but we'll do it in the data fetch effect

  // ============================================
  // ADMIN ACCESS
  // ============================================

  useEffect(() => {
    if (!authLoading && !isAdmin) {
      router.push('/');
      addError('Access denied. Admin privileges required.');
    }
  }, [user, authLoading, isAdmin, router, addError]);

  // ============================================
  // FETCH COUNTRIES
  // ============================================

  const fetchCountries = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from('jobs')
        .select('countries')
        .not('countries', 'is', null);

      if (error) throw error;

      const countries = new Set<string>();

      data.forEach((job: any) => {
        if (job.countries && Array.isArray(job.countries)) {
          job.countries.forEach((country: string) => {
            countries.add(country);
          });
        }
      });

      setAvailableCountries(Array.from(countries).sort());
    } catch (error) {
      console.error('Error fetching countries:', error);
    }
  }, []);

  // ============================================
  // FETCH STATS
  // ============================================

  const fetchStats = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from('jobs')
        .select('*');

      if (error) throw error;

      const now = new Date();

      const today = new Date(now);
      today.setHours(0, 0, 0, 0);

      const weekAgo = new Date(now);
      weekAgo.setDate(weekAgo.getDate() - 7);

      const threeDaysFromNow = new Date(now);
      threeDaysFromNow.setDate(threeDaysFromNow.getDate() + 3);

      const statsData: Stats = {
        total: data.length,

        active: data.filter(
          (job: any) =>
            job.status === 'published' && job.is_active
        ).length,

        draft: data.filter(
          (job: any) => job.status === 'draft'
        ).length,

        pending: data.filter(
          (job: any) => job.status === 'pending'
        ).length,

        archived: data.filter(
          (job: any) => job.status === 'archived'
        ).length,

        featured: data.filter(
          (job: any) => job.is_featured
        ).length,

        urgent: data.filter(
          (job: any) => job.is_urgent
        ).length,

        remote: data.filter(
          (job: any) => job.is_remote
        ).length,

        total_applications: data.reduce(
          (sum: number, job: any) =>
            sum + (job.applications_count || 0),
          0
        ),

        total_views: data.reduce(
          (sum: number, job: any) =>
            sum + (job.views_count || 0),
          0
        ),

        new_today: data.filter(
          (job: any) =>
            new Date(job.posted_at) >= today
        ).length,

        new_this_week: data.filter(
          (job: any) =>
            new Date(job.posted_at) >= weekAgo
        ).length,

        expiring_soon: data.filter(
          (job: any) =>
            job.expires_at &&
            new Date(job.expires_at) <= threeDaysFromNow &&
            new Date(job.expires_at) >= now
        ).length,

        expired: data.filter(
          (job: any) =>
            job.expires_at &&
            new Date(job.expires_at) < now
        ).length,
      };

      setStats(statsData);
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  }, []);

  // ============================================
  // FETCH JOB DATA
  // ============================================

  const fetchData = useCallback(async () => {
    setIsLoading(true);

    try {
      // Fetch companies
      const {
        data: companiesData,
        error: companiesError,
      } = await supabase
        .from('companies')
        .select('id, name, slug, logo_url')
        .order('name');

      if (companiesError) throw companiesError;

      setCompanies(companiesData || []);

      // Build jobs query
      let query = supabase
        .from('jobs')
        .select(`
          *,
          companies:company_id (
            name,
            slug,
            logo_url,
            is_verified
          )
        `);

      // Search
      if (searchQuery) {
        query = query.or(
          `title.ilike.%${searchQuery}%,slug.ilike.%${searchQuery}%,companies.name.ilike.%${searchQuery}%,location.ilike.%${searchQuery}%`
        );
      }

      // Status filter
      if (filters.status !== 'all') {
        query = query.eq('status', filters.status);
      }

      // Employment type
      if (filters.type !== 'all') {
        query = query.eq(
          'employment_type',
          filters.type
        );
      }

      // Remote
      if (filters.remote !== 'all') {
        query = query.eq(
          'is_remote',
          filters.remote === 'true'
        );
      }

      // Featured
      if (filters.featured !== 'all') {
        query = query.eq(
          'is_featured',
          filters.featured === 'true'
        );
      }

      // Urgent
      if (filters.urgent !== 'all') {
        query = query.eq(
          'is_urgent',
          filters.urgent === 'true'
        );
      }

      // Experience
      if (filters.experience !== 'all') {
        query = query.eq(
          'experience_level',
          filters.experience
        );
      }

      // Referral
      if (filters.hasReferral !== 'all') {
        if (filters.hasReferral === 'yes') {
          query = query.not(
            'referral_url',
            'is',
            null
          );
        } else {
          query = query.is(
            'referral_url',
            null
          );
        }
      }

      // Date range
      if (filters.dateRange !== 'all') {
        const date = new Date();

        switch (filters.dateRange) {
          case 'today':
            date.setHours(0, 0, 0, 0);

            query = query.gte(
              'posted_at',
              date.toISOString()
            );
            break;

          case 'week':
            date.setDate(date.getDate() - 7);

            query = query.gte(
              'posted_at',
              date.toISOString()
            );
            break;

          case 'month':
            date.setMonth(date.getMonth() - 1);

            query = query.gte(
              'posted_at',
              date.toISOString()
            );
            break;
        }
      }

      // Sorting
      switch (sortBy) {
        case 'newest':
          query = query.order('posted_at', {
            ascending: sortOrder === 'asc',
          });
          break;

        case 'oldest':
          query = query.order('posted_at', {
            ascending: sortOrder === 'desc',
          });
          break;

        case 'title':
          query = query.order('title', {
            ascending: sortOrder === 'asc',
          });
          break;

        case 'applications':
          query = query.order(
            'applications_count',
            {
              ascending: sortOrder === 'asc',
            }
          );
          break;

        case 'views':
          query = query.order(
            'views_count',
            {
              ascending: sortOrder === 'asc',
            }
          );
          break;

        case 'salary':
          query = query.order(
            'salary_max',
            {
              ascending: sortOrder === 'asc',
            }
          );
          break;

        case 'expires':
          query = query.order(
            'expires_at',
            {
              ascending: sortOrder === 'asc',
            }
          );
          break;

        default:
          query = query.order(
            'posted_at',
            {
              ascending: false,
            }
          );
      }

      // Pagination
      const from =
        (currentPage - 1) * ITEMS_PER_PAGE;

      const to =
        from + ITEMS_PER_PAGE - 1;

      query = query.range(from, to);

      const {
        data: jobsData,
        error: jobsError,
      } = await query;

      if (jobsError) throw jobsError;

      let transformedJobs = (
        jobsData || []
      ).map((job: any) => ({
        ...job,

        companies:
          job.companies || {
            name: 'Unknown Company',
            slug: '',
            logo_url: null,
            is_verified: false,
          },
      }));

      // Salary post sorting
      if (sortBy === 'salary') {
        transformedJobs.sort(
          (a: any, b: any) => {
            const aVal =
              a.salary_max ?? -Infinity;

            const bVal =
              b.salary_max ?? -Infinity;

            return sortOrder === 'asc'
              ? aVal - bVal
              : bVal - aVal;
          }
        );
      }

      // Expiry post sorting
      if (sortBy === 'expires') {
        transformedJobs.sort(
          (a: any, b: any) => {
            const aVal = a.expires_at
              ? new Date(
                  a.expires_at
                ).getTime()
              : Infinity;

            const bVal = b.expires_at
              ? new Date(
                  b.expires_at
                ).getTime()
              : Infinity;

            return sortOrder === 'asc'
              ? aVal - bVal
              : bVal - aVal;
          }
        );
      }

      setJobs(transformedJobs);
    } catch (error: any) {
      console.error(
        'Error fetching data:',
        error
      );

      addError(
        'Failed to load jobs data'
      );
    } finally {
      setIsLoading(false);
    }
  }, [
    searchQuery,
    filters,
    sortBy,
    sortOrder,
    currentPage,
    addError,
  ]);

  // ============================================
  // SINGLE UNIFIED DATA LOADING EFFECT
  // ============================================

  useEffect(() => {
    if (!isAdmin) return;

    let cancelled = false;

    const loadData = async () => {
      // Check if filters changed and reset page if needed
      if (prevFilterKeyRef.current !== currentFilterKey && prevFilterKeyRef.current !== '') {
        setCurrentPage(1);
      }
      prevFilterKeyRef.current = currentFilterKey;

      try {
        await Promise.all([
          fetchData(),
          fetchStats(),
          fetchCountries(),
        ]);
      } catch (error) {
        if (!cancelled) {
          console.error('Error loading admin data:', error);
        }
      } finally {
        if (!cancelled) {
          setIsRefreshing(false);
        }
      }
    };

    loadData();

    return () => {
      cancelled = true;
    };
  }, [isAdmin, currentFilterKey, fetchData, fetchStats, fetchCountries]);

  // ============================================
  // REFRESH
  // ============================================

  const handleRefresh = async () => {
    setIsRefreshing(true);

    try {
      await Promise.all([
        fetchData(),
        fetchStats(),
        fetchCountries(),
      ]);
      addSuccess('Jobs refreshed');
    } catch (error) {
      addError('Failed to refresh jobs');
    } finally {
      setIsRefreshing(false);
    }
  };

  // ============================================
  // TOGGLE JOB STATUS
  // ============================================

  const handleToggleStatus = async (
    jobId: string,
    currentStatus: string
  ) => {
    try {
      const isPublished =
        currentStatus === 'published';

      const { error } = await supabase
        .from('jobs')
        .update({
          status: isPublished
            ? 'draft'
            : 'published',

          is_active: !isPublished,

          updated_at:
            new Date().toISOString(),
        })
        .eq('id', jobId);

      if (error) throw error;

      await Promise.all([
        fetchData(),
        fetchStats(),
      ]);

      addSuccess(
        isPublished
          ? 'Job unpublished successfully'
          : 'Job published successfully'
      );
    } catch (error: any) {
      console.error(
        'Error toggling job status:',
        error
      );

      addError(
        error?.message ||
          'Failed to update job status'
      );
    }
  };

  // ============================================
  // TOGGLE FEATURED
  // ============================================

  const handleToggleFeatured = async (
    jobId: string,
    currentFeatured: boolean
  ) => {
    try {
      const { error } = await supabase
        .from('jobs')
        .update({
          is_featured:
            !currentFeatured,

          updated_at:
            new Date().toISOString(),
        })
        .eq('id', jobId);

      if (error) throw error;

      await Promise.all([
        fetchData(),
        fetchStats(),
      ]);

      addSuccess(
        currentFeatured
          ? 'Job removed from featured'
          : 'Job added to featured'
      );
    } catch (error: any) {
      console.error(
        'Error toggling featured status:',
        error
      );

      addError(
        error?.message ||
          'Failed to update featured status'
      );
    }
  };

  // ============================================
  // DELETE JOB
  // ============================================

  const handleDelete = async (
    jobId: string
  ) => {
    const confirmed =
      window.confirm(
        'Are you sure you want to delete this job? This action cannot be undone.'
      );

    if (!confirmed) return;

    try {
      const { error } = await supabase
        .from('jobs')
        .delete()
        .eq('id', jobId);

      if (error) throw error;

      setSelectedJobs(
        prev =>
          prev.filter(
            id => id !== jobId
          )
      );

      await Promise.all([
        fetchData(),
        fetchStats(),
      ]);

      addSuccess(
        'Job deleted successfully'
      );
    } catch (error: any) {
      console.error(
        'Error deleting job:',
        error
      );

      addError(
        error?.message ||
          'Failed to delete job'
      );
    }
  };

  // ============================================
  // CSV EXPORT
  // ============================================

  const handleExportCSV = async () => {
    setIsExporting(true);

    try {
      const {
        data,
        error,
      } = await supabase
        .from('jobs')
        .select(`
          title,
          companies(name),
          location,
          employment_type,
          salary_min,
          salary_max,
          salary_currency,
          salary_type,
          is_remote,
          status,
          posted_at,
          applications_count,
          views_count,
          referral_url
        `);

      if (error) throw error;

      const headers = [
        'Title',
        'Company',
        'Location',
        'Type',
        'Salary',
        'Salary Type',
        'Remote',
        'Status',
        'Posted',
        'Applications',
        'Views',
        'Has Referral',
      ];

      const rows = (
        data || []
      ).map((job: any) => [
        job.title,
        job.companies?.name ||
          'Unknown',
        job.location ||
          'Remote',
        job.employment_type ||
          'N/A',
        job.salary_min &&
        job.salary_max
          ? `${job.salary_currency}${job.salary_min}-${job.salary_max}`
          : 'Competitive',
        job.salary_type ||
          'hourly',
        job.is_remote
          ? 'Yes'
          : 'No',
        job.status ||
          'draft',
        new Date(
          job.posted_at
        ).toLocaleDateString(),
        job.applications_count ||
          0,
        job.views_count ||
          0,
        job.referral_url
          ? 'Yes'
          : 'No',
      ]);

      const csv = [
        headers.join(','),
        ...rows.map(
          row => row.join(',')
        ),
      ].join('\n');

      const blob = new Blob(
        [csv],
        {
          type: 'text/csv',
        }
      );

      const url =
        window.URL.createObjectURL(
          blob
        );

      const a =
        document.createElement(
          'a'
        );

      a.href = url;

      a.download = `jobs-${new Date()
        .toISOString()
        .split('T')[0]}.csv`;

      a.click();

      window.URL.revokeObjectURL(
        url
      );

      addSuccess(
        'CSV exported successfully'
      );
    } catch (error: any) {
      console.error(
        'Error exporting jobs:',
        error
      );

      addError(
        'Failed to export jobs'
      );
    } finally {
      setIsExporting(false);
    }
  };

  // ============================================
  // BULK ACTIONS
  // ============================================

  const handleBulkAction = async (
    action:
      | 'delete'
      | 'publish'
      | 'unpublish'
      | 'feature'
      | 'unfeature'
      | 'archive'
      | 'restore'
  ) => {
    if (
      selectedJobs.length === 0
    ) {
      return;
    }

    const actionLabels = {
      delete: 'delete',
      publish: 'publish',
      unpublish: 'unpublish',
      feature: 'feature',
      unfeature: 'unfeature',
      archive: 'archive',
      restore: 'restore',
    };

    const confirmed =
      window.confirm(
        `Are you sure you want to ${actionLabels[action]} ${selectedJobs.length} jobs?`
      );

    if (!confirmed) return;

    setIsBulkAction(true);

    try {
      let updateData: any = {};
      let operation: any;

      switch (action) {
        case 'delete':
          operation = supabase
            .from('jobs')
            .delete()
            .in(
              'id',
              selectedJobs
            );
          break;

        case 'publish':
          updateData = {
            status: 'published',
            is_active: true,
            updated_at:
              new Date().toISOString(),
          };

          operation = supabase
            .from('jobs')
            .update(updateData)
            .in(
              'id',
              selectedJobs
            );
          break;

        case 'unpublish':
          updateData = {
            status: 'draft',
            is_active: false,
            updated_at:
              new Date().toISOString(),
          };

          operation = supabase
            .from('jobs')
            .update(updateData)
            .in(
              'id',
              selectedJobs
            );
          break;

        case 'feature':
          updateData = {
            is_featured: true,
            updated_at:
              new Date().toISOString(),
          };

          operation = supabase
            .from('jobs')
            .update(updateData)
            .in(
              'id',
              selectedJobs
            );
          break;

        case 'unfeature':
          updateData = {
            is_featured: false,
            updated_at:
              new Date().toISOString(),
          };

          operation = supabase
            .from('jobs')
            .update(updateData)
            .in(
              'id',
              selectedJobs
            );
          break;

        case 'archive':
          updateData = {
            status: 'archived',
            is_active: false,
            updated_at:
              new Date().toISOString(),
          };

          operation = supabase
            .from('jobs')
            .update(updateData)
            .in(
              'id',
              selectedJobs
            );
          break;

        case 'restore':
          updateData = {
            status: 'draft',
            is_active: true,
            updated_at:
              new Date().toISOString(),
          };

          operation = supabase
            .from('jobs')
            .update(updateData)
            .in(
              'id',
              selectedJobs
            );
          break;
      }

      const { error } =
        await operation;

      if (error) throw error;

      const affectedCount =
        selectedJobs.length;

      setSelectedJobs([]);

      await Promise.all([
        fetchData(),
        fetchStats(),
      ]);

      addSuccess(
        `${affectedCount} job${
          affectedCount !== 1
            ? 's'
            : ''
        } ${actionLabels[action]} successfully`
      );
    } catch (error: any) {
      console.error(
        'Error performing bulk action:',
        error
      );

      addError(
        `Failed to ${actionLabels[action]} jobs`
      );
    } finally {
      setIsBulkAction(false);
    }
  };

  // ============================================
  // SELECTION
  // ============================================

  const toggleSelection = (
    id: string
  ) => {
    setSelectedJobs(prev =>
      prev.includes(id)
        ? prev.filter(
            selectedId =>
              selectedId !== id
          )
        : [
            ...prev,
            id,
          ]
    );
  };

  const toggleSelectAll = () => {
    if (
      selectedJobs.length ===
      jobs.length
    ) {
      setSelectedJobs([]);
    } else {
      setSelectedJobs(
        jobs.map(
          job => job.id
        )
      );
    }
  };

  // ============================================
  // UI HELPERS (Using useCallback for time-based values)
  // ============================================

  const getStatusColor = useCallback((status: string) => {
    const colors: Record<
      string,
      string
    > = {
      published:
        'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30',

      draft:
        'bg-muted/50 text-muted-foreground border-border/50',

      pending:
        'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30',

      archived:
        'bg-muted/50 text-muted-foreground border-border/50',
    };

    return (
      colors[status] ||
      'bg-muted/50 text-muted-foreground border-border/50'
    );
  }, []);

  const getTypeColor = useCallback((type: string) => {
    const colors: Record<
      string,
      string
    > = {
      contract:
        'bg-sky-500/15 text-sky-600 dark:text-sky-400 border-sky-500/30',

      'full-time':
        'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30',

      'part-time':
        'bg-purple-500/15 text-purple-600 dark:text-purple-400 border-purple-500/30',

      freelance:
        'bg-fuchsia-500/15 text-fuchsia-600 dark:text-fuchsia-400 border-fuchsia-500/30',

      'one-time-gig':
        'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30',
    };

    return (
      colors[type] ||
      'bg-muted/50 text-muted-foreground border-border/50'
    );
  }, []);

  const getStatusLabel = useCallback((status: string) => {
    const labels: Record<
      string,
      string
    > = {
      published: 'Published',
      draft: 'Draft',
      pending: 'Pending',
      archived: 'Archived',
    };

    return (
      labels[status] ||
      status
    );
  }, []);

  const getExperienceLabel = useCallback((level: string | null) => {
    if (!level) return 'N/A';

    const found =
      EXPERIENCE_LEVELS.find(
        item =>
          item.value === level
      );

    return (
      found?.label ||
      level
    );
  }, []);

  const formatSalaryWithSuffix = useCallback((job: Job) => {
    let salaryDisplay =
      'Competitive';

    if (
      job.salary_min &&
      job.salary_max
    ) {
      const currency =
        job.salary_currency ||
        '$';

      salaryDisplay = `${currency} ${job.salary_min.toLocaleString()} - ${currency} ${job.salary_max.toLocaleString()}`;
    } else if (
      job.salary_min
    ) {
      const currency =
        job.salary_currency ||
        '$';

      salaryDisplay = `${currency} ${job.salary_min.toLocaleString()}+`;
    } else if (
      job.salary_max
    ) {
      const currency =
        job.salary_currency ||
        '$';

      salaryDisplay = `Up to ${currency} ${job.salary_max.toLocaleString()}`;
    }

    const suffix =
      getSalaryTypeLabel(
        job.salary_type
      );

    return suffix
      ? `${salaryDisplay} ${suffix}`
      : salaryDisplay;
  }, []);

  const getEmploymentTypeLabel = useCallback((type: string) => {
    const found =
      EMPLOYMENT_TYPES.find(
        item =>
          item.value === type
      );

    return (
      found?.label ||
      type
    );
  }, []);

  // ============================================
  // TIME HELPERS WITH STABLE REFERENCES
  // ============================================

  const getTimeAgo = useCallback((dateString: string) => {
    const now = new Date();
    const diff = Math.floor(
      (now.getTime() -
        new Date(
          dateString
        ).getTime()) /
        (1000 * 60)
    );

    if (diff < 60) {
      return `${diff}m ago`;
    }

    if (diff < 1440) {
      return `${Math.floor(
        diff / 60
      )}h ago`;
    }

    if (diff < 10080) {
      return `${Math.floor(
        diff / 1440
      )}d ago`;
    }

    return new Date(
      dateString
    ).toLocaleDateString(
      'en-US',
      {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }
    );
  }, []);

  const isExpiringSoon = useCallback((expiresAt: string | null) => {
    if (!expiresAt) return false;

    const now = new Date();
    const diff = Math.floor(
      (new Date(
        expiresAt
      ).getTime() -
        now.getTime()) /
        (1000 *
          60 *
          60 *
          24)
    );

    return (
      diff <= 3 &&
      diff >= 0
    );
  }, []);

  const isExpired = useCallback((expiresAt: string | null) => {
    if (!expiresAt) return false;

    const now = new Date();
    return (
      new Date(
        expiresAt
      ) < now
    );
  }, []);

  // ============================================
  // LOADING STATE
  // ============================================

  if (
    isLoading ||
    authLoading
  ) {
    return (
      <div className="space-y-6 p-6">
        <div className="flex items-center justify-between">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-10 w-32" />
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {[...Array(6)].map(
            (_, i) => (
              <Skeleton
                key={i}
                className="h-24 w-full"
              />
            )
          )}
        </div>

        <div className="flex gap-4">
          <Skeleton className="h-10 flex-1" />
          <Skeleton className="h-10 w-32" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map(
            (_, i) => (
              <Skeleton
                key={i}
                className="h-64 w-full"
              />
            )
          )}
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return null;
  }

  // ============================================
  // RENDER
  // ============================================

  return (
    <div className="space-y-6 p-6">

      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Job Management
          </h1>

          <p className="text-muted-foreground text-sm">
            Manage all job listings on the platform •{' '}
            {stats?.total || 0}{' '}
            total jobs
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={
              handleExportCSV
            }
            disabled={
              isExporting
            }
            className="gap-2"
          >
            {isExporting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Download className="h-4 w-4" />
            )}

            Export CSV
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={
              handleRefresh
            }
            disabled={
              isRefreshing
            }
            className="gap-2"
          >
            <RefreshCw
              className={cn(
                'h-4 w-4',
                isRefreshing &&
                  'animate-spin'
              )}
            />

            Refresh
          </Button>

          <Link href="/admin/jobs/new">
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              Post New Job
            </Button>
          </Link>
        </div>
      </div>

      {/* STATS */}
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-4">

          <Card className="p-4 bg-background/60 backdrop-blur-xl border border-border/50">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">
                  Total
                </p>

                <p className="text-2xl font-bold">
                  {stats.total}
                </p>
              </div>

              <Briefcase className="h-8 w-8 text-muted-foreground/60" />
            </div>
          </Card>

          <Card className="p-4 bg-emerald-500/5 border-emerald-500/20">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">
                  Published
                </p>

                <p className="text-2xl font-bold text-emerald-500">
                  {stats.active}
                </p>
              </div>

              <CheckCircle2 className="h-8 w-8 text-emerald-500/60" />
            </div>
          </Card>

          <Card className="p-4 bg-amber-500/5 border-amber-500/20">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">
                  Draft
                </p>

                <p className="text-2xl font-bold text-amber-500">
                  {stats.draft}
                </p>
              </div>

              <Edit className="h-8 w-8 text-amber-500/60" />
            </div>
          </Card>

          <Card className="p-4 bg-sky-500/5 border-sky-500/20">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">
                  Featured
                </p>

                <p className="text-2xl font-bold text-sky-500">
                  {stats.featured}
                </p>
              </div>

              <Star className="h-8 w-8 text-sky-500/60" />
            </div>
          </Card>

          <Card className="p-4 bg-rose-500/5 border-rose-500/20">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">
                  Urgent
                </p>

                <p className="text-2xl font-bold text-rose-500">
                  {stats.urgent}
                </p>
              </div>

              <Zap className="h-8 w-8 text-rose-500/60" />
            </div>
          </Card>

          <Card className="p-4 bg-purple-500/5 border-purple-500/20">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">
                  Remote
                </p>

                <p className="text-2xl font-bold text-purple-500">
                  {stats.remote}
                </p>
              </div>

              <Globe className="h-8 w-8 text-purple-500/60" />
            </div>
          </Card>

          <Card className="p-4 bg-indigo-500/5 border-indigo-500/20">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">
                  Applications
                </p>

                <p className="text-2xl font-bold text-indigo-500">
                  {stats.total_applications}
                </p>
              </div>

              <Users className="h-8 w-8 text-indigo-500/60" />
            </div>
          </Card>

          <Card className="p-4 bg-orange-500/5 border-orange-500/20">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">
                  Expiring Soon
                </p>

                <p className="text-2xl font-bold text-orange-500">
                  {stats.expiring_soon}
                </p>
              </div>

              <AlertCircle className="h-8 w-8 text-orange-500/60" />
            </div>
          </Card>

        </div>
      )}

      {/* BULK ACTIONS */}
      {selectedJobs.length > 0 && (
        <div className="flex items-center justify-between p-3 rounded-xl bg-primary/10 border border-primary/20">

          <span className="text-sm font-medium">
            {selectedJobs.length}{' '}
            job
            {selectedJobs.length >
            1
              ? 's'
              : ''}{' '}
            selected
          </span>

          <div className="flex flex-wrap gap-2">

            <Button
              variant="outline"
              size="sm"
              onClick={() =>
                setSelectedJobs([])
              }
              className="h-8 text-xs"
            >
              <X className="h-3.5 w-3.5 mr-1" />
              Deselect All
            </Button>

            <DropdownMenu>
              <DropdownMenuTrigger
                asChild
              >
                <Button
                  variant="outline"
                  size="sm"
                  className="h-8 text-xs gap-1"
                  disabled={
                    isBulkAction
                  }
                >
                  {isBulkAction ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <MoreVertical className="h-3.5 w-3.5" />
                  )}

                  Actions
                </Button>
              </DropdownMenuTrigger>

              <DropdownMenuContent align="end">

                <DropdownMenuItem
                  onClick={() =>
                    handleBulkAction(
                      'publish'
                    )
                  }
                >
                  <CheckCircle2 className="h-3.5 w-3.5 mr-2" />
                  Publish
                </DropdownMenuItem>

                <DropdownMenuItem
                  onClick={() =>
                    handleBulkAction(
                      'unpublish'
                    )
                  }
                >
                  <EyeOff className="h-3.5 w-3.5 mr-2" />
                  Unpublish
                </DropdownMenuItem>

                <DropdownMenuItem
                  onClick={() =>
                    handleBulkAction(
                      'feature'
                    )
                  }
                >
                  <Star className="h-3.5 w-3.5 mr-2" />
                  Feature
                </DropdownMenuItem>

                <DropdownMenuItem
                  onClick={() =>
                    handleBulkAction(
                      'unfeature'
                    )
                  }
                >
                  <Star className="h-3.5 w-3.5 mr-2" />
                  Unfeature
                </DropdownMenuItem>

                <DropdownMenuItem
                  onClick={() =>
                    handleBulkAction(
                      'archive'
                    )
                  }
                >
                  <Archive className="h-3.5 w-3.5 mr-2" />
                  Archive
                </DropdownMenuItem>

                <DropdownMenuItem
                  onClick={() =>
                    handleBulkAction(
                      'restore'
                    )
                  }
                >
                  <RefreshCw className="h-3.5 w-3.5 mr-2" />
                  Restore
                </DropdownMenuItem>

                <DropdownMenuItem
                  onClick={() =>
                    handleBulkAction(
                      'delete'
                    )
                  }
                  className="text-destructive focus:text-destructive"
                >
                  <Trash2 className="h-3.5 w-3.5 mr-2" />
                  Delete
                </DropdownMenuItem>

              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      )}

      {/* FILTERS */}
      <Card className="p-4 bg-background/60 backdrop-blur-xl border border-border/50">

        <div className="flex flex-col gap-4">

          <div className="flex flex-col md:flex-row gap-4">

            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />

              <Input
                placeholder="Search by title, company, location..."
                value={searchQuery}
                onChange={(
                  event: React.ChangeEvent<HTMLInputElement>
                ) =>
                  setSearchQuery(
                    event.target.value
                  )
                }
                className="pl-9 h-10 bg-background/50 border-border/60 rounded-xl"
              />
            </div>

            <ChoicesSelect
              value={
                filters.status
              }
              onChange={value =>
                setFilters(
                  prev => ({
                    ...prev,
                    status: value,
                  })
                )
              }
              options={[
                {
                  value: 'all',
                  label:
                    'All Status',
                },
                ...JOB_STATUSES.map(
                  status => ({
                    value:
                      status.value,
                    label:
                      status.label,
                  })
                ),
              ]}
              placeholder="All Status"
              className="h-10 min-w-35"
            />

            <ChoicesSelect
              value={
                filters.type
              }
              onChange={value =>
                setFilters(
                  prev => ({
                    ...prev,
                    type: value,
                  })
                )
              }
              options={[
                {
                  value: 'all',
                  label:
                    'All Types',
                },
                ...EMPLOYMENT_TYPES.map(
                  type => ({
                    value:
                      type.value,
                    label:
                      type.label,
                  })
                ),
              ]}
              placeholder="All Types"
              className="h-10 min-w-35"
            />

            <ChoicesSelect
              value={sortBy}
              onChange={value =>
                setSortBy(value)
              }
              options={[
                {
                  value: 'newest',
                  label:
                    'Newest',
                },
                {
                  value: 'oldest',
                  label:
                    'Oldest',
                },
                {
                  value: 'title',
                  label:
                    'Title',
                },
                {
                  value:
                    'applications',
                  label:
                    'Applications',
                },
                {
                  value: 'views',
                  label:
                    'Views',
                },
                {
                  value: 'salary',
                  label:
                    'Salary',
                },
                {
                  value: 'expires',
                  label:
                    'Expires',
                },
              ]}
              placeholder="Sort by"
              className="h-10 min-w-35"
            />

            <Button
              variant="outline"
              size="icon"
              onClick={() =>
                setSortOrder(
                  prev =>
                    prev ===
                    'asc'
                      ? 'desc'
                      : 'asc'
                )
              }
              className="h-10 w-10 rounded-xl border-border/60"
            >
              {sortOrder ===
              'asc' ? (
                <ChevronUp className="h-4 w-4" />
              ) : (
                <ChevronDown className="h-4 w-4" />
              )}
            </Button>

            <div className="flex border border-border/60 rounded-xl overflow-hidden">
              <Button
                variant={
                  viewMode ===
                  'grid'
                    ? 'default'
                    : 'ghost'
                }
                size="icon"
                className="h-10 w-10 rounded-none"
                onClick={() =>
                  setViewMode(
                    'grid'
                  )
                }
              >
                <Grid className="h-4 w-4" />
              </Button>

              <Button
                variant={
                  viewMode ===
                  'list'
                    ? 'default'
                    : 'ghost'
                }
                size="icon"
                className="h-10 w-10 rounded-none"
                onClick={() =>
                  setViewMode(
                    'list'
                  )
                }
              >
                <List className="h-4 w-4" />
              </Button>
            </div>

          </div>

          {/* ADVANCED FILTERS */}
          <div className="flex flex-wrap gap-3 pt-2 border-t border-border/30">

            <ChoicesSelect
              value={
                filters.remote
              }
              onChange={value =>
                setFilters(
                  prev => ({
                    ...prev,
                    remote: value,
                  })
                )
              }
              options={[
                {
                  value: 'all',
                  label:
                    'All Locations',
                },
                {
                  value: 'true',
                  label:
                    'Remote Only',
                },
                {
                  value: 'false',
                  label:
                    'On-site Only',
                },
              ]}
              placeholder="All Locations"
              className="h-9 min-w-30"
            />

            <ChoicesSelect
              value={
                filters.featured
              }
              onChange={value =>
                setFilters(
                  prev => ({
                    ...prev,
                    featured:
                      value,
                  })
                )
              }
              options={[
                {
                  value: 'all',
                  label:
                    'All Featured',
                },
                {
                  value: 'true',
                  label:
                    'Featured Only',
                },
                {
                  value: 'false',
                  label:
                    'Not Featured',
                },
              ]}
              placeholder="All Featured"
              className="h-9 min-w-30"
            />

            <ChoicesSelect
              value={
                filters.urgent
              }
              onChange={value =>
                setFilters(
                  prev => ({
                    ...prev,
                    urgent: value,
                  })
                )
              }
              options={[
                {
                  value: 'all',
                  label:
                    'All Urgency',
                },
                {
                  value: 'true',
                  label:
                    'Urgent Only',
                },
                {
                  value: 'false',
                  label:
                    'Not Urgent',
                },
              ]}
              placeholder="All Urgency"
              className="h-9 min-w-30"
            />

            <ChoicesSelect
              value={
                filters.experience
              }
              onChange={value =>
                setFilters(
                  prev => ({
                    ...prev,
                    experience:
                      value,
                  })
                )
              }
              options={[
                {
                  value: 'all',
                  label:
                    'All Experience',
                },
                ...EXPERIENCE_LEVELS.map(
                  level => ({
                    value:
                      level.value,
                    label:
                      level.label,
                  })
                ),
              ]}
              placeholder="All Experience"
              className="h-9 min-w-30"
            />

            <ChoicesSelect
              value={
                filters.hasReferral
              }
              onChange={value =>
                setFilters(
                  prev => ({
                    ...prev,
                    hasReferral:
                      value,
                  })
                )
              }
              options={[
                {
                  value: 'all',
                  label:
                    'All Referrals',
                },
                {
                  value: 'yes',
                  label:
                    'Has Referral',
                },
                {
                  value: 'no',
                  label:
                    'No Referral',
                },
              ]}
              placeholder="All Referrals"
              className="h-9 min-w-30"
            />

            <ChoicesSelect
              value={
                filters.dateRange
              }
              onChange={value =>
                setFilters(
                  prev => ({
                    ...prev,
                    dateRange:
                      value,
                  })
                )
              }
              options={DATE_RANGE_OPTIONS.map(
                option => ({
                  value:
                    option.value,
                  label:
                    option.label,
                })
              )}
              placeholder="All Time"
              className="h-9 min-w-30"
            />

            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setFilters({
                  status: 'all',
                  type: 'all',
                  remote: 'all',
                  featured: 'all',
                  urgent: 'all',
                  experience:
                    'all',
                  dateRange:
                    'all',
                  hasReferral:
                    'all',
                });

                setSearchQuery(
                  ''
                );
              }}
              className="h-9 px-3 text-xs"
            >
              Clear All Filters
            </Button>

          </div>
        </div>
      </Card>

      {/* ============================================
          JOBS GRID
      ============================================ */}

      {viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

          {jobs.map(job => (
            <Card
              key={job.id}
              className={cn(
                'p-6 rounded-3xl bg-card/40 backdrop-blur-xl border transition-all flex flex-col justify-between space-y-4 relative',

                selectedJobs.includes(
                  job.id
                )
                  ? 'border-primary ring-2 ring-primary/30 bg-primary/5'
                  : 'border-white/10 dark:border-white/5 hover:border-primary/40 hover:shadow-2xl hover:shadow-primary/5',

                isExpired(
                  job.expires_at
                ) &&
                  'opacity-60'
              )}
            >

              {/* CHECKBOX */}
              <div className="absolute top-3 left-3 z-10">
                <input
                  type="checkbox"
                  checked={selectedJobs.includes(
                    job.id
                  )}
                  onChange={() =>
                    toggleSelection(
                      job.id
                    )
                  }
                  className="w-4 h-4 rounded border-border text-primary focus:ring-primary/40"
                  onClick={event =>
                    event.stopPropagation()
                  }
                />
              </div>

              <div className="space-y-3">

                {/* TOP ROW */}
                <div className="flex items-start justify-between gap-3">

                  <div className="flex items-center gap-3">

                    <div className="w-10 h-10 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center font-bold text-primary text-sm shrink-0">
                      {job.companies?.name?.charAt(
                        0
                      ) || 'J'}
                    </div>

                    <div className="min-w-0">

                      <h3 className="font-bold text-base line-clamp-1">
                        {job.title}
                      </h3>

                      <p className="text-xs text-muted-foreground line-clamp-1 flex items-center gap-1">
                        <Building2 className="h-3 w-3" />

                        {job.companies
                          ?.name ||
                          'Unassigned'}
                      </p>

                    </div>
                  </div>

                  <div className="flex items-center gap-0.5 flex-shrink-0">

                    {job.is_featured && (
                      <Badge
                        variant="outline"
                        className="bg-amber-500/10 text-amber-500 border-amber-500/20 p-1 rounded-lg"
                      >
                        <Star className="h-3 w-3 fill-amber-500" />
                      </Badge>
                    )}

                    {job.is_urgent && (
                      <Badge
                        variant="outline"
                        className="bg-rose-500/10 text-rose-500 border-rose-500/20 p-1 rounded-lg"
                      >
                        <Zap className="h-3 w-3 fill-rose-500" />
                      </Badge>
                    )}

                    {job.referral_url && (
                      <Badge
                        variant="outline"
                        className="bg-emerald-500/10 text-emerald-500 border-emerald-500/20 p-1 rounded-lg"
                      >
                        <Link2 className="h-3 w-3" />
                      </Badge>
                    )}

                  </div>
                </div>

                {/* BADGES */}
                <div className="flex flex-wrap items-center gap-1.5">

                  <Badge
                    className={cn(
                      'text-[11px] font-medium border rounded-lg px-2 py-0.5',
                      getStatusColor(
                        job.status
                      )
                    )}
                  >
                    {getStatusLabel(
                      job.status
                    )}
                  </Badge>

                  <Badge
                    className={cn(
                      'text-[11px] font-medium border rounded-lg px-2 py-0.5',
                      getTypeColor(
                        job.employment_type
                      )
                    )}
                  >
                    {getEmploymentTypeLabel(
                      job.employment_type
                    )}
                  </Badge>

                  {job.is_remote && (
                    <Badge
                      variant="outline"
                      className="text-[11px] bg-emerald-500/10 text-emerald-500 border-emerald-500/20 rounded-lg px-2 py-0.5 gap-1"
                    >
                      <Globe className="h-3 w-3" />
                      Remote
                    </Badge>
                  )}

                  {isExpiringSoon(
                    job.expires_at
                  ) &&
                    !isExpired(
                      job.expires_at
                    ) && (
                      <Badge className="text-[11px] bg-orange-500/10 text-orange-500 border-orange-500/20 rounded-lg px-2 py-0.5 gap-1">
                        <AlertCircle className="h-3 w-3" />
                        Expiring Soon
                      </Badge>
                    )}

                  {isExpired(
                    job.expires_at
                  ) && (
                    <Badge className="text-[11px] bg-destructive/10 text-destructive border-destructive/20 rounded-lg px-2 py-0.5 gap-1">
                      Expired
                    </Badge>
                  )}

                </div>

                {/* META */}
                <div className="grid grid-cols-2 gap-1 text-xs text-muted-foreground">

                  <div className="flex items-center gap-1.5 truncate">
                    <MapPin className="h-3.5 w-3.5 text-primary/70 shrink-0" />

                    <span className="truncate">
                      {job.is_remote
                        ? 'Remote'
                        : job.location ||
                          'N/A'}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 truncate">
                    <DollarSign className="h-3.5 w-3.5 text-emerald-500/70 shrink-0" />

                    <span className="truncate">
                      {formatSalaryWithSuffix(
                        job
                      )}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <Users className="h-3.5 w-3.5 text-sky-500/70 shrink-0" />

                    <span>
                      {job.applications_count ||
                        0}{' '}
                      apps
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <Eye className="h-3.5 w-3.5 text-purple-500/70 shrink-0" />

                    <span>
                      {job.views_count ||
                        0}{' '}
                      views
                    </span>
                  </div>

                  {job.experience_level && (
                    <div className="flex items-center gap-1.5 col-span-2">
                      <Award className="h-3.5 w-3.5 text-amber-500/70 shrink-0" />

                      <span>
                        {getExperienceLabel(
                          job.experience_level
                        )}
                      </span>
                    </div>
                  )}

                  {job.countries &&
                    job.countries
                      .length >
                      0 &&
                    !job.is_remote && (
                      <div className="flex items-center gap-1.5 col-span-2">
                        <Globe className="h-3.5 w-3.5 text-blue-500/70 shrink-0" />

                        <span className="truncate">
                          {job.countries.join(
                            ', '
                          )}
                        </span>
                      </div>
                    )}

                </div>
              </div>

              {/* FOOTER */}
              <div className="flex items-center justify-between pt-3 border-t border-white/10 dark:border-white/5">

                <span className="text-[11px] text-muted-foreground flex items-center gap-1">
                  <Clock className="h-3 w-3" />

                  {getTimeAgo(
                    job.posted_at
                  )}
                </span>

                <div className="flex items-center gap-0.5">

                  {/* VIEW */}
                  <button
                    onClick={() => {
                      setViewingJob(
                        job
                      );

                      setIsViewModalOpen(
                        true
                      );
                    }}
                    className="p-1.5 rounded-lg hover:bg-background/80 transition-colors"
                    title="View Details"
                  >
                    <Eye className="h-4 w-4 text-muted-foreground hover:text-foreground" />
                  </button>

                  {/* STATUS */}
                  <button
                    onClick={() =>
                      handleToggleStatus(
                        job.id,
                        job.status
                      )
                    }
                    className="p-1.5 rounded-lg hover:bg-background/80 transition-colors"
                    title={
                      job.status ===
                      'published'
                        ? 'Unpublish'
                        : 'Publish'
                    }
                  >
                    {job.status ===
                    'published' ? (
                      <EyeOff className="h-4 w-4 text-muted-foreground hover:text-foreground" />
                    ) : (
                      <Eye className="h-4 w-4 text-muted-foreground hover:text-foreground" />
                    )}
                  </button>

                  {/* FEATURE */}
                  <button
                    onClick={() =>
                      handleToggleFeatured(
                        job.id,
                        job.is_featured
                      )
                    }
                    className="p-1.5 rounded-lg hover:bg-background/80 transition-colors"
                    title={
                      job.is_featured
                        ? 'Unfeature'
                        : 'Feature'
                    }
                  >
                    <Star
                      className={cn(
                        'h-4 w-4',

                        job.is_featured
                          ? 'text-amber-500 fill-amber-500'
                          : 'text-muted-foreground'
                      )}
                    />
                  </button>

                  {/* EDIT */}
                  <Link
                    href={`/admin/jobs/${job.id}/edit`}
                  >
                    <button
                      className="p-1.5 rounded-lg hover:bg-background/80 transition-colors"
                      title="Edit"
                    >
                      <Edit className="h-4 w-4 text-muted-foreground hover:text-foreground" />
                    </button>
                  </Link>

                  {/* PUBLIC */}
                  <Link
                    href={`/jobs/${job.slug}`}
                    target="_blank"
                  >
                    <button
                      className="p-1.5 rounded-lg hover:bg-background/80 transition-colors"
                      title="View Public"
                    >
                      <ExternalLink className="h-4 w-4 text-muted-foreground hover:text-primary" />
                    </button>
                  </Link>

                  {/* DELETE */}
                  <button
                    onClick={() =>
                      handleDelete(
                        job.id
                      )
                    }
                    className="p-1.5 rounded-lg hover:bg-destructive/10 transition-colors"
                    title="Delete"
                  >
                    <Trash2 className="h-4 w-4 text-muted-foreground hover:text-destructive" />
                  </button>

                </div>
              </div>
            </Card>
          ))}

        </div>
      ) : (

        /* ============================================
           LIST VIEW
        ============================================ */

        <Card className="overflow-hidden bg-background/60 backdrop-blur-xl border border-border/50">

          <div className="overflow-x-auto">

            <table className="w-full text-sm">

              <thead>
                <tr className="border-b border-border/50 bg-muted/20">

                  <th className="w-10 px-4 py-3">
                    <input
                      type="checkbox"
                      checked={
                        selectedJobs.length ===
                          jobs.length &&
                        jobs.length >
                          0
                      }
                      onChange={
                        toggleSelectAll
                      }
                      className="rounded border-border text-primary focus:ring-primary/40"
                    />
                  </th>

                  <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Job
                  </th>

                  <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Company
                  </th>

                  <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Type
                  </th>

                  <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Status
                  </th>

                  <th className="text-center px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Apps
                  </th>

                  <th className="text-center px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Views
                  </th>

                  <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Posted
                  </th>

                  <th className="text-right px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Actions
                  </th>

                </tr>
              </thead>

              <tbody>

                {jobs.length > 0 ? (
                  jobs.map(job => (
                    <tr
                      key={job.id}
                      className={cn(
                        'border-b border-border/30 hover:bg-muted/20 transition-colors',

                        selectedJobs.includes(
                          job.id
                        ) &&
                          'bg-primary/5',

                        isExpired(
                          job.expires_at
                        ) &&
                          'opacity-60'
                      )}
                    >

                      <td className="px-4 py-3">
                        <input
                          type="checkbox"
                          checked={selectedJobs.includes(
                            job.id
                          )}
                          onChange={() =>
                            toggleSelection(
                              job.id
                            )
                          }
                          className="rounded border-border text-primary focus:ring-primary/40"
                        />
                      </td>

                      <td className="px-4 py-3">
                        <div>

                          <div className="font-medium">
                            {job.title}
                          </div>

                          <div className="flex items-center gap-1 mt-0.5">

                            {job.is_featured && (
                              <Badge
                                variant="outline"
                                className="text-[10px] bg-amber-500/10 text-amber-500 border-amber-500/20"
                              >
                                <Star className="h-2.5 w-2.5 mr-0.5" />
                                Featured
                              </Badge>
                            )}

                            {job.is_urgent && (
                              <Badge
                                variant="outline"
                                className="text-[10px] bg-rose-500/10 text-rose-500 border-rose-500/20"
                              >
                                <Zap className="h-2.5 w-2.5 mr-0.5" />
                                Urgent
                              </Badge>
                            )}

                            {job.is_remote && (
                              <Badge
                                variant="outline"
                                className="text-[10px] bg-emerald-500/10 text-emerald-500 border-emerald-500/20"
                              >
                                Remote
                              </Badge>
                            )}

                            {job.referral_url && (
                              <Badge
                                variant="outline"
                                className="text-[10px] bg-emerald-500/10 text-emerald-500 border-emerald-500/20"
                              >
                                <Link2 className="h-2.5 w-2.5 mr-0.5" />
                                Referral
                              </Badge>
                            )}

                            {isExpiringSoon(
                              job.expires_at
                            ) &&
                              !isExpired(
                                job.expires_at
                              ) && (
                                <Badge className="text-[10px] bg-orange-500/10 text-orange-500 border-orange-500/20">
                                  <AlertCircle className="h-2.5 w-2.5 mr-0.5" />
                                  Expiring Soon
                                </Badge>
                              )}

                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-3 text-muted-foreground">
                        {job.companies
                          ?.name ||
                          '—'}
                      </td>

                      <td className="px-4 py-3">
                        <Badge
                          className={cn(
                            'text-[10px] border rounded-lg px-2 py-0.5',
                            getTypeColor(
                              job.employment_type
                            )
                          )}
                        >
                          {getEmploymentTypeLabel(
                            job.employment_type
                          )}
                        </Badge>
                      </td>

                      <td className="px-4 py-3">
                        <Badge
                          className={cn(
                            'text-[10px] border rounded-lg px-2 py-0.5',
                            getStatusColor(
                              job.status
                            )
                          )}
                        >
                          {getStatusLabel(
                            job.status
                          )}
                        </Badge>
                      </td>

                      <td className="px-4 py-3 text-center">
                        <span className="font-medium">
                          {job.applications_count ||
                            0}
                        </span>
                      </td>

                      <td className="px-4 py-3 text-center">
                        <span className="font-medium">
                          {job.views_count ||
                            0}
                        </span>
                      </td>

                      <td className="px-4 py-3 text-muted-foreground text-xs">
                        {getTimeAgo(
                          job.posted_at
                        )}
                      </td>

                      <td className="px-4 py-3 text-right">

                        <div className="flex items-center justify-end gap-0.5">

                          {/* VIEW */}
                          <button
                            onClick={() => {
                              setViewingJob(
                                job
                              );

                              setIsViewModalOpen(
                                true
                              );
                            }}
                            className="p-1.5 rounded-lg hover:bg-background/80 transition-colors"
                            title="View Details"
                          >
                            <Eye className="h-4 w-4 text-muted-foreground hover:text-foreground" />
                          </button>

                          {/* STATUS */}
                          <button
                            onClick={() =>
                              handleToggleStatus(
                                job.id,
                                job.status
                              )
                            }
                            className="p-1.5 rounded-lg hover:bg-background/80 transition-colors"
                            title={
                              job.status ===
                              'published'
                                ? 'Unpublish'
                                : 'Publish'
                            }
                          >
                            {job.status ===
                            'published' ? (
                              <EyeOff className="h-4 w-4 text-muted-foreground hover:text-foreground" />
                            ) : (
                              <Eye className="h-4 w-4 text-muted-foreground hover:text-foreground" />
                            )}
                          </button>

                          {/* FEATURE */}
                          <button
                            onClick={() =>
                              handleToggleFeatured(
                                job.id,
                                job.is_featured
                              )
                            }
                            className="p-1.5 rounded-lg hover:bg-background/80 transition-colors"
                            title={
                              job.is_featured
                                ? 'Unfeature'
                                : 'Feature'
                            }
                          >
                            <Star
                              className={cn(
                                'h-4 w-4',
                                job.is_featured
                                  ? 'text-amber-500 fill-amber-500'
                                  : 'text-muted-foreground'
                              )}
                            />
                          </button>

                          {/* EDIT */}
                          <Link
                            href={`/admin/jobs/${job.id}/edit`}
                          >
                            <button
                              className="p-1.5 rounded-lg hover:bg-background/80 transition-colors"
                              title="Edit"
                            >
                              <Edit className="h-4 w-4 text-muted-foreground hover:text-foreground" />
                            </button>
                          </Link>

                          {/* PUBLIC */}
                          <Link
                            href={`/jobs/${job.slug}`}
                            target="_blank"
                          >
                            <button
                              className="p-1.5 rounded-lg hover:bg-background/80 transition-colors"
                              title="View"
                            >
                              <ExternalLink className="h-4 w-4 text-muted-foreground hover:text-primary" />
                            </button>
                          </Link>

                          {/* DELETE */}
                          <button
                            onClick={() =>
                              handleDelete(
                                job.id
                              )
                            }
                            className="p-1.5 rounded-lg hover:bg-destructive/10 transition-colors"
                            title="Delete"
                          >
                            <Trash2 className="h-4 w-4 text-muted-foreground hover:text-destructive" />
                          </button>

                        </div>

                      </td>

                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan={9}
                      className="px-4 py-12 text-center"
                    >
                      <div className="flex flex-col items-center gap-2">

                        <Briefcase className="h-8 w-8 text-muted-foreground/60" />

                        <p className="text-sm font-medium">
                          No jobs found
                        </p>

                        <p className="text-xs text-muted-foreground">
                          Try adjusting your filters or search terms
                        </p>

                      </div>
                    </td>
                  </tr>
                )}

              </tbody>
            </table>

          </div>

          <div className="px-4 py-3 border-t border-border/50 bg-muted/10">

            <div className="flex items-center justify-between text-xs text-muted-foreground">

              <span>
                Showing{' '}
                <span className="font-semibold text-foreground">
                  {jobs.length}
                </span>{' '}
                jobs
              </span>

              <span>
                Last updated:{' '}
                {new Date().toLocaleTimeString()}
              </span>

            </div>
          </div>

        </Card>
      )}

      {/* ============================================
          PAGINATION
      ============================================ */}

      {jobs.length > 0 && (
        <div className="flex items-center justify-between">

          <p className="text-sm text-muted-foreground">
            Showing{' '}
            {(currentPage -
              1) *
              ITEMS_PER_PAGE +
              1}{' '}
            to{' '}
            {Math.min(
              currentPage *
                ITEMS_PER_PAGE,
              jobs.length
            )}{' '}
            of{' '}
            {jobs.length}{' '}
            jobs
          </p>

          <div className="flex gap-2">

            <Button
              variant="outline"
              size="sm"
              onClick={() =>
                setCurrentPage(
                  page =>
                    Math.max(
                      1,
                      page - 1
                    )
                )
              }
              disabled={
                currentPage ===
                1
              }
            >
              Previous
            </Button>

            <Button
              variant="outline"
              size="sm"
              onClick={() =>
                setCurrentPage(
                  page =>
                    page + 1
                )
              }
              disabled={
                currentPage *
                  ITEMS_PER_PAGE >=
                jobs.length
              }
            >
              Next
            </Button>

          </div>
        </div>
      )}

      {/* ============================================
          JOB DETAILS MODAL
      ============================================ */}

      <Dialog
        open={
          isViewModalOpen
        }
        onOpenChange={
          setIsViewModalOpen
        }
      >
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">

          {viewingJob && (
            <>
              <DialogHeader>

                <DialogTitle className="flex items-center gap-3">

                  <div className="w-10 h-10 rounded-xl bg-primary/20 border border-primary/30 flex items-center justify-center font-bold text-primary">
                    {viewingJob
                      .companies
                      ?.name?.charAt(
                        0
                      ) || 'J'}
                  </div>

                  <div>
                    {viewingJob.title}

                    <DialogDescription className="text-sm">
                      {viewingJob
                        .companies
                        ?.name ||
                        'Unknown Company'}{' '}
                      •{' '}
                      {getEmploymentTypeLabel(
                        viewingJob.employment_type
                      )}
                    </DialogDescription>

                  </div>

                </DialogTitle>

              </DialogHeader>

              <div className="space-y-4">

                <div className="grid grid-cols-2 gap-4 text-sm">

                  <div>
                    <p className="text-muted-foreground text-xs">
                      Status
                    </p>

                    <Badge
                      className={cn(
                        'mt-1',
                        getStatusColor(
                          viewingJob.status
                        )
                      )}
                    >
                      {getStatusLabel(
                        viewingJob.status
                      )}
                    </Badge>
                  </div>

                  <div>
                    <p className="text-muted-foreground text-xs">
                      Location
                    </p>

                    <p>
                      {viewingJob.is_remote
                        ? 'Remote'
                        : viewingJob.location ||
                          'N/A'}
                    </p>
                  </div>

                  <div>
                    <p className="text-muted-foreground text-xs">
                      Salary
                    </p>

                    <p className="font-medium text-emerald-600 dark:text-emerald-400">
                      {formatSalaryWithSuffix(
                        viewingJob
                      )}
                    </p>
                  </div>

                  <div>
                    <p className="text-muted-foreground text-xs">
                      Experience
                    </p>

                    <p>
                      {getExperienceLabel(
                        viewingJob.experience_level
                      )}
                    </p>
                  </div>

                  <div>
                    <p className="text-muted-foreground text-xs">
                      Applications
                    </p>

                    <p className="font-medium">
                      {viewingJob.applications_count ||
                        0}
                    </p>
                  </div>

                  <div>
                    <p className="text-muted-foreground text-xs">
                      Views
                    </p>

                    <p className="font-medium">
                      {viewingJob.views_count ||
                        0}
                    </p>
                  </div>

                  {viewingJob.countries &&
                    viewingJob
                      .countries
                      .length >
                      0 &&
                    !viewingJob.is_remote && (
                      <div className="col-span-2">

                        <p className="text-muted-foreground text-xs">
                          Countries
                        </p>

                        <div className="flex flex-wrap gap-1 mt-1">

                          {viewingJob.countries.map(
                            (
                              country,
                              index
                            ) => (
                              <Badge
                                key={
                                  index
                                }
                                variant="outline"
                                className="text-xs"
                              >
                                {
                                  country
                                }
                              </Badge>
                            )
                          )}

                        </div>
                      </div>
                    )}

                  {viewingJob.required_skills &&
                    viewingJob
                      .required_skills
                      .length >
                      0 && (
                      <div className="col-span-2">

                        <p className="text-muted-foreground text-xs">
                          Required Skills
                        </p>

                        <div className="flex flex-wrap gap-1 mt-1">

                          {viewingJob.required_skills.map(
                            (
                              skill,
                              index
                            ) => (
                              <Badge
                                key={
                                  index
                                }
                                variant="secondary"
                                className="text-xs"
                              >
                                {
                                  skill
                                }
                              </Badge>
                            )
                          )}

                        </div>
                      </div>
                    )}

                </div>

                {viewingJob.description && (
                  <div>

                    <p className="text-muted-foreground text-xs mb-1">
                      Description
                    </p>

                    <p className="text-sm bg-muted/30 p-3 rounded-xl border border-border/30 line-clamp-3">
                      {
                        viewingJob.description
                      }
                    </p>

                  </div>
                )}

                <div className="flex gap-2 pt-2 border-t border-border/30">

                  {viewingJob.referral_url && (
                    <Button
                      asChild
                      className="flex-1"
                    >
                      <Link
                        href={
                          viewingJob.referral_url
                        }
                        target="_blank"
                      >
                        <Link2 className="h-4 w-4 mr-2" />
                        Apply (Referral)
                      </Link>
                    </Button>
                  )}

                  {viewingJob.application_url && (
                    <Button
                      asChild
                      variant="outline"
                      className="flex-1"
                    >
                      <Link
                        href={
                          viewingJob.application_url
                        }
                        target="_blank"
                      >
                        <ExternalLink className="h-4 w-4 mr-2" />
                        Apply Direct
                      </Link>
                    </Button>
                  )}

                  <Button
                    asChild
                    variant="outline"
                  >
                    <Link
                      href={`/admin/jobs/${viewingJob.id}/edit`}
                    >
                      <Edit className="h-4 w-4 mr-2" />
                      Edit
                    </Link>
                  </Button>

                </div>

              </div>
            </>
          )}

        </DialogContent>
      </Dialog>

    </div>
  );
}

// ============================================
// ERROR BOUNDARY
// ============================================

export default function AdminJobsPage() {
  return (
    <ErrorBoundary
      variant="default"
      showReport
    >
      <AdminJobsPageContent />
    </ErrorBoundary>
  );
}