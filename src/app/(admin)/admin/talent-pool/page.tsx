'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import {
  List,
  MoreVertical,
  Trash2,
  Users as UsersIcon,
  Grid3x3,
  Search,
  Filter,
  Download,
  RefreshCw,
  Eye,
  EyeOff,
  Check,
  X,
  Loader2,
  ChevronDown,
  ChevronUp,
  ChevronLeft,
  ChevronRight,
  UserPlus,
  UserCheck,
  UserX,
  Mail,
  MapPin,
  Briefcase,
  Globe,
  Clock,
  Calendar,
  Star,
  Award,
  Target,
  TrendingUp,
  Building2,
  DollarSign,
  MessageSquare,
  Copy,
  ExternalLink,
  Shield,
  AlertCircle,
  CheckCircle2,
  Zap,
  Sparkles,
  BadgeCheck,
  Briefcase as BriefcaseIcon,
  MapPin as MapPinIcon,
  Globe as GlobeIcon,
  Clock as ClockIcon,
  Calendar as CalendarIcon,
  Star as StarIcon,
  Award as AwardIcon,
  Target as TargetIcon,
  TrendingUp as TrendingUpIcon,
  Building2 as Building2Icon,
  DollarSign as DollarSignIcon,
  MessageSquare as MessageSquareIcon,
  Shield as ShieldIcon,
  AlertCircle as AlertCircleIcon,
  CheckCircle2 as CheckCircle2Icon,
  Zap as ZapIcon,
  Sparkles as SparklesIcon,
  BadgeCheck as BadgeCheckIcon,
  Users as UsersIcon2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { cn } from '@/lib/utils/cn';
import { useAuth } from '@/providers/auth-provider';
import { useToast } from '@/providers/toast-provider';
import { createClient } from '@/lib/supabase/client';
import { ErrorBoundary } from '@/components/shared/error-boundary';

// ============================================
// TYPES
// ============================================

interface TalentPoolEntry {
  id: string;
  user_id: string;
  is_active: boolean;
  availability_status: string;
  preferred_roles: string[];
  preferred_countries: string[];
  preferred_employment_types: string[];
  salary_expectation_min: number | null;
  salary_expectation_max: number | null;
  salary_currency: string;
  willing_to_relocate: boolean;
  available_from: string | null;
  last_updated: string;
  created_at: string;
  updated_at: string;
  // Joined from profiles
  full_name: string | null;
  username: string | null;
  avatar_url: string | null;
  email: string | null;
  country: string | null;
  city: string | null;
  experience_level: string | null;
  current_occupation: string | null;
  employer: string | null;
  skills: string[];
  bio: string | null;
  linkedin_url: string | null;
  github_url: string | null;
  is_verified: boolean;
  // Analytics
  view_count?: number;
  recruiter_views?: number;
  last_viewed_at?: string | null;
}

interface TalentPoolStats {
  total: number;
  active: number;
  inactive: number;
  available_now: number;
  open_to_work: number;
  actively_looking: number;
  not_looking: number;
  by_experience: Record<string, number>;
  by_role: Record<string, number>;
  by_country: Record<string, number>;
  by_availability: Record<string, number>;
  total_views: number;
  avg_salary_expectation: number;
  verified_count: number;
}

interface FilterState {
  search: string;
  status: 'all' | 'active' | 'inactive';
  availability: 'all' | 'available_now' | 'open_to_work' | 'actively_looking' | 'not_looking';
  experience: string;
  role: string;
  country: string;
  verified: 'all' | 'verified' | 'unverified';
  minSalary: number;
  maxSalary: number;
  hasSkills: string;
  willingToRelocate: 'all' | 'yes' | 'no';
}

// ============================================
// CONSTANTS
// ============================================

const AVAILABILITY_LABELS: Record<string, string> = {
  'available_now': 'Available Now',
  'open_to_work': 'Open to Work',
  'actively_looking': 'Actively Looking',
  'not_looking': 'Not Looking',
};

const AVAILABILITY_COLORS: Record<string, string> = {
  'available_now': 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30',
  'open_to_work': 'bg-blue-500/15 text-blue-600 dark:text-blue-400 border-blue-500/30',
  'actively_looking': 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30',
  'not_looking': 'bg-muted/30 text-muted-foreground border-border/30',
};

const EXPERIENCE_LEVELS = [
  { value: 'entry', label: 'Entry Level' },
  { value: 'mid', label: 'Mid Level' },
  { value: 'senior', label: 'Senior Level' },
  { value: 'lead', label: 'Lead' },
  { value: 'director', label: 'Director' },
];

const ROLES = [
  'AI Trainer',
  'Data Annotator',
  'Prompt Engineer',
  'RLHF Specialist',
  'ML Engineer',
  'Data Scientist',
  'Software Engineer',
  'Linguist',
  'Translator',
  'Writer',
  'Researcher',
  'Project Manager',
  'Product Manager',
  'Designer',
  'QA Tester',
  'DevOps Engineer',
  'Security Engineer',
  'Data Engineer',
  'Analytics Engineer',
  'BI Developer',
];

const COUNTRIES = [
  'United States', 'Canada', 'United Kingdom', 'Germany', 'France',
  'Spain', 'Italy', 'Netherlands', 'Sweden', 'Norway',
  'Denmark', 'Finland', 'Australia', 'New Zealand', 'Japan',
  'South Korea', 'Singapore', 'India', 'Nigeria', 'South Africa',
  'Brazil', 'Mexico', 'Argentina', 'Chile', 'Colombia',
  'Poland', 'Portugal', 'Greece', 'Turkey', 'Israel',
  'UAE', 'Saudi Arabia', 'Egypt', 'Kenya', 'Ghana',
];

const ITEMS_PER_PAGE = 12;

// ============================================
// ✅ FIXED: Pure helper functions outside component
// ============================================

const getTimeAgo = (dateString: string): string => {
  const diff = Math.floor((Date.now() - new Date(dateString).getTime()) / (1000 * 60));
  if (diff < 60) return `${diff}m ago`;
  if (diff < 1440) return `${Math.floor(diff / 60)}h ago`;
  if (diff < 10080) return `${Math.floor(diff / 1440)}d ago`;
  return new Date(dateString).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
};

const formatSalary = (min: number | null, max: number | null, currency: string): string => {
  if (min && max) {
    return `${currency}${min.toLocaleString()} - ${currency}${max.toLocaleString()}`;
  }
  if (min) return `${currency}${min.toLocaleString()}+`;
  if (max) return `Up to ${currency}${max.toLocaleString()}`;
  return 'Not specified';
};

// ============================================
// ADMIN TALENT POOL CONTENT COMPONENT
// ============================================

function AdminTalentPoolContent() {
  const router = useRouter();
  const { user, loading: authLoading, isAdmin } = useAuth();
  const { addError, addSuccess, addInfo } = useToast();
  const supabase = createClient();

  // State
  const [entries, setEntries] = useState<TalentPoolEntry[]>([]);
  const [stats, setStats] = useState<TalentPoolStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [selectedEntries, setSelectedEntries] = useState<string[]>([]);
  const [viewMode, setViewMode] = useState<'table' | 'grid'>('table');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [filters, setFilters] = useState<FilterState>({
    search: '',
    status: 'all',
    availability: 'all',
    experience: '',
    role: '',
    country: '',
    verified: 'all',
    minSalary: 0,
    maxSalary: 0,
    hasSkills: '',
    willingToRelocate: 'all',
  });
  const [sortBy, setSortBy] = useState('last_updated');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [viewingEntry, setViewingEntry] = useState<TalentPoolEntry | null>(null);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isBulkAction, setIsBulkAction] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [entryToDelete, setEntryToDelete] = useState<string | null>(null);
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);

  // Refs
  const fetchedRef = useRef(false);

  // Check admin access
  useEffect(() => {
    if (!authLoading && !isAdmin) {
      router.push('/');
      addError('Access denied. Admin privileges required.');
    }
  }, [user, authLoading, isAdmin, router, addError]);

  // ✅ FIXED: fetchTalentPool - moved to useCallback with proper dependencies
  const fetchTalentPool = useCallback(async () => {
    if (!isAdmin) return;

    setIsLoading(true);

    try {
      let query = supabase
        .from('talent_pool_entries')
        .select(`
          *,
          profiles!talent_pool_entries_user_id_fkey (
            id,
            full_name,
            username,
            avatar_url,
            email,
            country,
            city,
            experience_level,
            current_occupation,
            employer,
            skills,
            bio,
            linkedin_url,
            github_url,
            is_verified
          )
        `, { count: 'exact' })
        .eq('is_active', true);

      // Apply filters
      if (filters.search) {
        query = query.or(
          `profiles.full_name.ilike.%${filters.search}%,` +
          `profiles.username.ilike.%${filters.search}%,` +
          `profiles.email.ilike.%${filters.search}%`
        );
      }

      if (filters.status !== 'all') {
        query = query.eq('is_active', filters.status === 'active');
      }

      if (filters.availability !== 'all') {
        query = query.eq('availability_status', filters.availability);
      }

      if (filters.experience) {
        query = query.eq('profiles.experience_level', filters.experience);
      }

      if (filters.role) {
        query = query.contains('preferred_roles', [filters.role]);
      }

      if (filters.country) {
        query = query.contains('preferred_countries', [filters.country]);
      }

      if (filters.verified !== 'all') {
        query = query.eq('profiles.is_verified', filters.verified === 'verified');
      }

      if (filters.minSalary > 0) {
        query = query.gte('salary_expectation_min', filters.minSalary);
      }

      if (filters.maxSalary > 0) {
        query = query.lte('salary_expectation_max', filters.maxSalary);
      }

      if (filters.hasSkills) {
        query = query.contains('profiles.skills', [filters.hasSkills]);
      }

      if (filters.willingToRelocate !== 'all') {
        query = query.eq('willing_to_relocate', filters.willingToRelocate === 'yes');
      }

      // Apply sorting
      switch (sortBy) {
        case 'full_name':
          query = query.order('profiles.full_name', { ascending: sortOrder === 'asc' });
          break;
        case 'availability':
          query = query.order('availability_status', { ascending: sortOrder === 'asc' });
          break;
        case 'salary':
          query = query.order('salary_expectation_max', { ascending: sortOrder === 'asc', nullsFirst: false });
          break;
        case 'created_at':
          query = query.order('created_at', { ascending: sortOrder === 'asc' });
          break;
        case 'last_updated':
        default:
          query = query.order('last_updated', { ascending: sortOrder === 'asc' });
          break;
      }

      // Pagination
      const from = (currentPage - 1) * ITEMS_PER_PAGE;
      const to = from + ITEMS_PER_PAGE - 1;
      query = query.range(from, to);

      const { data, error, count } = await query;

      if (error) throw error;

      // Transform data
      const transformedEntries: TalentPoolEntry[] = (data || []).map((entry: any) => {
        const profile = entry.profiles || {};
        return {
          ...entry,
          full_name: profile.full_name || null,
          username: profile.username || null,
          avatar_url: profile.avatar_url || null,
          email: profile.email || null,
          country: profile.country || null,
          city: profile.city || null,
          experience_level: profile.experience_level || null,
          current_occupation: profile.current_occupation || null,
          employer: profile.employer || null,
          skills: profile.skills || [],
          bio: profile.bio || null,
          linkedin_url: profile.linkedin_url || null,
          github_url: profile.github_url || null,
          is_verified: profile.is_verified || false,
        };
      });

      setEntries(transformedEntries);
      setTotalCount(count || 0);
    } catch (error: any) {
      console.error('Error fetching talent pool:', error);
      addError('Failed to load talent pool entries');
    } finally {
      setIsLoading(false);
    }
  }, [isAdmin, supabase, filters, sortBy, sortOrder, currentPage, addError]);

  // ✅ FIXED: fetchStats - moved to useCallback
  const fetchStats = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from('talent_pool_entries')
        .select(`
          is_active,
          availability_status,
          salary_expectation_max,
          profiles!talent_pool_entries_user_id_fkey (
            experience_level,
            is_verified,
            country
          )
        `);

      if (error) throw error;

      const byExperience: Record<string, number> = {};
      const byRole: Record<string, number> = {};
      const byCountry: Record<string, number> = {};
      const byAvailability: Record<string, number> = {};

      let total = data.length;
      let active = 0;
      let inactive = 0;
      let availableNow = 0;
      let openToWork = 0;
      let activelyLooking = 0;
      let notLooking = 0;
      let verifiedCount = 0;
      let totalSalary = 0;
      let salaryCount = 0;

      data?.forEach((entry: any) => {
        const profile = entry.profiles || {};

        if (entry.is_active) active++;
        else inactive++;

        const availability = entry.availability_status || 'not_looking';
        byAvailability[availability] = (byAvailability[availability] || 0) + 1;

        if (availability === 'available_now') availableNow++;
        else if (availability === 'open_to_work') openToWork++;
        else if (availability === 'actively_looking') activelyLooking++;
        else if (availability === 'not_looking') notLooking++;

        if (profile.is_verified) verifiedCount++;

        const exp = profile.experience_level || 'unknown';
        byExperience[exp] = (byExperience[exp] || 0) + 1;

        const country = profile.country || 'Unknown';
        byCountry[country] = (byCountry[country] || 0) + 1;

        if (entry.salary_expectation_max) {
          totalSalary += entry.salary_expectation_max;
          salaryCount++;
        }
      });

      const avgSalary = salaryCount > 0 ? Math.round(totalSalary / salaryCount) : 0;

      setStats({
        total,
        active,
        inactive,
        available_now: availableNow,
        open_to_work: openToWork,
        actively_looking: activelyLooking,
        not_looking: notLooking,
        by_experience: byExperience,
        by_role: byRole,
        by_country: byCountry,
        by_availability: byAvailability,
        total_views: 0,
        avg_salary_expectation: avgSalary,
        verified_count: verifiedCount,
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  }, [supabase]);

  // ✅ FIXED: Use useEffect with ref to prevent double fetch
  useEffect(() => {
    if (!isAdmin) return;
    
    if (!fetchedRef.current) {
      fetchedRef.current = true;
      
      const timer = setTimeout(() => {
        fetchTalentPool();
        fetchStats();
      }, 0);
      
      return () => clearTimeout(timer);
    }
  }, [isAdmin, fetchTalentPool, fetchStats]);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await fetchTalentPool();
    await fetchStats();
    setIsRefreshing(false);
    addSuccess('Talent pool refreshed');
  };

  const handleExportCSV = async () => {
    setIsExporting(true);
    try {
      const headers = [
        'Name',
        'Email',
        'Username',
        'Country',
        'Experience',
        'Availability',
        'Preferred Roles',
        'Preferred Countries',
        'Preferred Employment Types',
        'Salary Expectation',
        'Willing to Relocate',
        'Verified',
        'Active',
        'Last Updated'
      ];

      const rows = entries.map((entry) => [
        entry.full_name || '',
        entry.email || '',
        entry.username || '',
        entry.country || '',
        entry.experience_level || '',
        AVAILABILITY_LABELS[entry.availability_status] || entry.availability_status,
        entry.preferred_roles?.join('; ') || '',
        entry.preferred_countries?.join('; ') || '',
        entry.preferred_employment_types?.join('; ') || '',
        entry.salary_expectation_min && entry.salary_expectation_max
          ? `${entry.salary_currency}${entry.salary_expectation_min} - ${entry.salary_currency}${entry.salary_expectation_max}`
          : 'Not specified',
        entry.willing_to_relocate ? 'Yes' : 'No',
        entry.is_verified ? 'Yes' : 'No',
        entry.is_active ? 'Yes' : 'No',
        new Date(entry.last_updated).toLocaleDateString(),
      ]);

      const csv = [headers.join(','), ...rows.map(row => row.join(','))].join('\n');
      const blob = new Blob([csv], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `talent-pool-${new Date().toISOString().split('T')[0]}.csv`;
      a.click();
      window.URL.revokeObjectURL(url);
      addSuccess('Export successful');
    } catch (error) {
      addError('Failed to export talent pool');
    } finally {
      setIsExporting(false);
    }
  };

  const handleBulkAction = async (action: 'activate' | 'deactivate' | 'delete' | 'email') => {
    if (selectedEntries.length === 0) return;

    const actionLabels = {
      activate: 'activate',
      deactivate: 'deactivate',
      delete: 'delete',
      email: 'email',
    };

    if (action !== 'email' && !confirm(`Are you sure you want to ${actionLabels[action]} ${selectedEntries.length} entries?`)) {
      return;
    }

    setIsBulkAction(true);
    try {
      let operation;

      switch (action) {
        case 'activate':
          operation = supabase
            .from('talent_pool_entries')
            .update({ is_active: true, last_updated: new Date().toISOString() })
            .in('id', selectedEntries);
          break;
        case 'deactivate':
          operation = supabase
            .from('talent_pool_entries')
            .update({ is_active: false, last_updated: new Date().toISOString() })
            .in('id', selectedEntries);
          break;
        case 'delete':
          operation = supabase
            .from('talent_pool_entries')
            .delete()
            .in('id', selectedEntries);
          break;
        case 'email':
          // Get emails of selected entries
          const emails = entries
            .filter(e => selectedEntries.includes(e.id))
            .map(e => e.email)
            .filter(Boolean);

          if (emails.length > 0) {
            // Copy emails to clipboard
            await navigator.clipboard.writeText(emails.join(', '));
            addSuccess(`${emails.length} email addresses copied to clipboard`);
          }
          setIsBulkAction(false);
          return;
      }

      if (operation) {
        const { error } = await operation;
        if (error) throw error;
      }

      setSelectedEntries([]);
      fetchTalentPool();
      fetchStats();
      addSuccess(`${selectedEntries.length} entries ${actionLabels[action]}d successfully`);
    } catch (error: any) {
      console.error('Error performing bulk action:', error);
      addError(`Failed to ${actionLabels[action]} entries`);
    } finally {
      setIsBulkAction(false);
    }
  };

  const toggleSelection = (id: string) => {
    setSelectedEntries(prev =>
      prev.includes(id)
        ? prev.filter(selectedId => selectedId !== id)
        : [...prev, id]
    );
  };

  const toggleSelectAll = () => {
    if (selectedEntries.length === entries.length) {
      setSelectedEntries([]);
    } else {
      setSelectedEntries(entries.map(e => e.id));
    }
  };

  const getStatusBadge = (entry: TalentPoolEntry) => {
    if (entry.is_active) {
      return <Badge className="bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30">Active</Badge>;
    }
    return <Badge variant="outline" className="text-muted-foreground">Inactive</Badge>;
  };

  const getAvailabilityBadge = (status: string) => {
    const className = AVAILABILITY_COLORS[status] || AVAILABILITY_COLORS['not_looking'];
    return <Badge className={cn('text-[10px] font-semibold', className)}>{AVAILABILITY_LABELS[status] || status}</Badge>;
  };

  // Loading skeleton
  if (isLoading || authLoading) {
    return (
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <Skeleton className="h-8 w-48 rounded-xl" />
          <div className="flex gap-2">
            <Skeleton className="h-10 w-28 rounded-xl" />
            <Skeleton className="h-10 w-36 rounded-xl" />
          </div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-24 w-full rounded-2xl" />
          ))}
        </div>
        <Skeleton className="h-20 w-full rounded-2xl" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => (
            <Skeleton key={i} className="h-64 w-full rounded-2xl" />
          ))}
        </div>
      </div>
    );
  }

  if (!isAdmin) return null;

  return (
    <TooltipProvider>
      <div className="space-y-6 pb-12">

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Talent Pool</h1>
            <p className="text-muted-foreground text-sm font-medium mt-1">
              Manage AI talent pool entries • <span className="text-foreground font-semibold">{totalCount} total entries</span>
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleExportCSV}
              disabled={isExporting}
              className="gap-2 rounded-xl border-border/60 hover:bg-primary/10 hover:text-primary transition-colors text-xs font-semibold h-9"
            >
              {isExporting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Download className="h-3.5 w-3.5" />}
              Export CSV
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleRefresh}
              disabled={isRefreshing}
              className="gap-2 rounded-xl border-border/60 hover:bg-primary/10 hover:text-primary transition-colors text-xs font-semibold h-9"
            >
              <RefreshCw className={cn('h-3.5 w-3.5', isRefreshing && 'animate-spin')} />
              Refresh
            </Button>
          </div>
        </div>

        {/* Stats */}
        {stats && (
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3 sm:gap-4">
            <Card className="p-4 bg-card/60 backdrop-blur-xl border border-border/40 rounded-2xl shadow-xl shadow-black/5 flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold text-muted-foreground">Total</p>
                <UsersIcon className="h-4 w-4 text-muted-foreground" />
              </div>
              <p className="text-xl sm:text-2xl font-extrabold mt-2">{stats.total}</p>
            </Card>
            <Card className="p-4 bg-emerald-500/5 border-emerald-500/20 backdrop-blur-xl rounded-2xl shadow-xl shadow-emerald-500/5 flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">Active</p>
                <Check className="h-4 w-4 text-emerald-500" />
              </div>
              <p className="text-xl sm:text-2xl font-extrabold text-emerald-600 dark:text-emerald-400 mt-2">{stats.active}</p>
            </Card>
            <Card className="p-4 bg-amber-500/5 border-amber-500/20 backdrop-blur-xl rounded-2xl shadow-xl shadow-amber-500/5 flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold text-amber-600 dark:text-amber-400">Available Now</p>
                <Zap className="h-4 w-4 text-amber-500" />
              </div>
              <p className="text-xl sm:text-2xl font-extrabold text-amber-600 dark:text-amber-400 mt-2">{stats.available_now}</p>
            </Card>
            <Card className="p-4 bg-blue-500/5 border-blue-500/20 backdrop-blur-xl rounded-2xl shadow-xl shadow-blue-500/5 flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold text-blue-600 dark:text-blue-400">Open to Work</p>
                <Target className="h-4 w-4 text-blue-500" />
              </div>
              <p className="text-xl sm:text-2xl font-extrabold text-blue-600 dark:text-blue-400 mt-2">{stats.open_to_work}</p>
            </Card>
            <Card className="p-4 bg-purple-500/5 border-purple-500/20 backdrop-blur-xl rounded-2xl shadow-xl shadow-purple-500/5 flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold text-purple-600 dark:text-purple-400">Verified</p>
                <BadgeCheck className="h-4 w-4 text-purple-500" />
              </div>
              <p className="text-xl sm:text-2xl font-extrabold text-purple-600 dark:text-purple-400 mt-2">{stats.verified_count}</p>
            </Card>
            <Card className="p-4 bg-sky-500/5 border-sky-500/20 backdrop-blur-xl rounded-2xl shadow-xl shadow-sky-500/5 flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold text-sky-600 dark:text-sky-400">Avg Salary</p>
                <DollarSign className="h-4 w-4 text-sky-500" />
              </div>
              <p className="text-xl sm:text-2xl font-extrabold text-sky-600 dark:text-sky-400 mt-2">
                ${stats.avg_salary_expectation.toLocaleString()}
              </p>
            </Card>
          </div>
        )}

        {/* Bulk Actions */}
        {selectedEntries.length > 0 && (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-4 rounded-2xl bg-primary/10 border border-primary/20 backdrop-blur-xl">
            <span className="text-xs sm:text-sm font-semibold text-primary">
              {selectedEntries.length} entr{selectedEntries.length > 1 ? 'ies' : 'y'} selected
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setSelectedEntries([])}
                className="h-9 text-xs font-semibold rounded-xl border-primary/20 bg-background/50"
              >
                <X className="h-3.5 w-3.5 mr-1" />
                Deselect All
              </Button>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button size="sm" className="h-9 text-xs font-semibold rounded-xl gap-1.5 shadow-md">
                    <MoreVertical className="h-3.5 w-3.5" />
                    Bulk Actions
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48 rounded-2xl bg-card/90 backdrop-blur-2xl border-border/40 shadow-xl p-1.5">
                  <DropdownMenuItem onClick={() => handleBulkAction('activate')} className="rounded-xl text-xs font-medium cursor-pointer">
                    <Check className="h-3.5 w-3.5 mr-2 text-emerald-500" />
                    Activate
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => handleBulkAction('deactivate')} className="rounded-xl text-xs font-medium cursor-pointer">
                    <EyeOff className="h-3.5 w-3.5 mr-2 text-amber-500" />
                    Deactivate
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => handleBulkAction('email')} className="rounded-xl text-xs font-medium cursor-pointer">
                    <Mail className="h-3.5 w-3.5 mr-2 text-blue-500" />
                    Copy Emails
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => handleBulkAction('delete')}
                    className="rounded-xl text-xs font-semibold text-destructive focus:text-destructive focus:bg-destructive/10 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5 mr-2" />
                    Delete
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        )}

        {/* Filters */}
        <Card className="p-4 bg-card/60 backdrop-blur-2xl border border-border/40 rounded-2xl shadow-xl">
          <div className="flex flex-col gap-4">
            <div className="flex flex-col md:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search by name, username, or email..."
                  value={filters.search}
                  onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
                  className="pl-10 h-11 bg-background/50 border-border/60 rounded-xl text-sm"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Select
                  value={filters.status}
                  onValueChange={(value: any) => setFilters(prev => ({ ...prev, status: value }))}
                >
                  <SelectTrigger className="h-11 w-[130px] rounded-xl border-border/60 bg-background/50 text-xs font-semibold">
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="inactive">Inactive</SelectItem>
                  </SelectContent>
                </Select>

                <Select
                  value={filters.availability}
                  onValueChange={(value: any) => setFilters(prev => ({ ...prev, availability: value }))}
                >
                  <SelectTrigger className="h-11 w-[140px] rounded-xl border-border/60 bg-background/50 text-xs font-semibold">
                    <SelectValue placeholder="Availability" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All</SelectItem>
                    <SelectItem value="available_now">Available Now</SelectItem>
                    <SelectItem value="open_to_work">Open to Work</SelectItem>
                    <SelectItem value="actively_looking">Actively Looking</SelectItem>
                    <SelectItem value="not_looking">Not Looking</SelectItem>
                  </SelectContent>
                </Select>

                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
                  className="h-11 w-11 rounded-xl border-border/60"
                >
                  <Filter className="h-4 w-4" />
                </Button>

                <div className="flex border border-border/60 rounded-xl overflow-hidden bg-background/50">
                  <button
                    onClick={() => setViewMode('table')}
                    className={cn(
                      'p-2.5 transition-all',
                      viewMode === 'table' ? 'bg-primary text-primary-foreground' : 'hover:bg-muted text-muted-foreground'
                    )}
                  >
                    <List className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => setViewMode('grid')}
                    className={cn(
                      'p-2.5 transition-all',
                      viewMode === 'grid' ? 'bg-primary text-primary-foreground' : 'hover:bg-muted text-muted-foreground'
                    )}
                  >
                    <Grid3x3 className="h-4 w-4" />
                  </button>
                </div>

                <Select value={sortBy} onValueChange={setSortBy}>
                  <SelectTrigger className="h-11 w-[140px] rounded-xl border-border/60 bg-background/50 text-xs font-semibold">
                    <SelectValue placeholder="Sort by" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="last_updated">Last Updated</SelectItem>
                    <SelectItem value="full_name">Name</SelectItem>
                    <SelectItem value="availability">Availability</SelectItem>
                    <SelectItem value="salary">Salary</SelectItem>
                    <SelectItem value="created_at">Created At</SelectItem>
                  </SelectContent>
                </Select>

                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc')}
                  className="h-11 w-11 rounded-xl border-border/60"
                >
                  {sortOrder === 'asc' ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                </Button>
              </div>
            </div>

            {/* Advanced Filters */}
            {showAdvancedFilters && (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 pt-4 border-t border-border/40 animate-in fade-in-50 duration-200">
                <Select
                  value={filters.experience}
                  onValueChange={(value) => setFilters(prev => ({ ...prev, experience: value }))}
                >
                  <SelectTrigger className="h-10 rounded-xl border-border/60 bg-background/50 text-xs">
                    <SelectValue placeholder="Experience" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">All</SelectItem>
                    {EXPERIENCE_LEVELS.map((level) => (
                      <SelectItem key={level.value} value={level.value}>{level.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Select
                  value={filters.role}
                  onValueChange={(value) => setFilters(prev => ({ ...prev, role: value }))}
                >
                  <SelectTrigger className="h-10 rounded-xl border-border/60 bg-background/50 text-xs">
                    <SelectValue placeholder="Role" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">All</SelectItem>
                    {ROLES.slice(0, 15).map((role) => (
                      <SelectItem key={role} value={role}>{role}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Select
                  value={filters.country}
                  onValueChange={(value) => setFilters(prev => ({ ...prev, country: value }))}
                >
                  <SelectTrigger className="h-10 rounded-xl border-border/60 bg-background/50 text-xs">
                    <SelectValue placeholder="Country" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">All</SelectItem>
                    {COUNTRIES.map((country) => (
                      <SelectItem key={country} value={country}>{country}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Select
                  value={filters.verified}
                  onValueChange={(value: any) => setFilters(prev => ({ ...prev, verified: value }))}
                >
                  <SelectTrigger className="h-10 rounded-xl border-border/60 bg-background/50 text-xs">
                    <SelectValue placeholder="Verification" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All</SelectItem>
                    <SelectItem value="verified">Verified Only</SelectItem>
                    <SelectItem value="unverified">Unverified Only</SelectItem>
                  </SelectContent>
                </Select>

                <Select
                  value={filters.willingToRelocate}
                  onValueChange={(value: any) => setFilters(prev => ({ ...prev, willingToRelocate: value }))}
                >
                  <SelectTrigger className="h-10 rounded-xl border-border/60 bg-background/50 text-xs">
                    <SelectValue placeholder="Relocate" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All</SelectItem>
                    <SelectItem value="yes">Willing to Relocate</SelectItem>
                    <SelectItem value="no">Not Willing</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}
          </div>
        </Card>

        {/* Main Content */}
        {viewMode === 'table' ? (
          <TalentPoolTableView
            entries={entries}
            selectedEntries={selectedEntries}
            onSelect={toggleSelection}
            onSelectAll={toggleSelectAll}
            onView={setViewingEntry}
            onViewModal={setIsViewModalOpen}
            getStatusBadge={getStatusBadge}
            getAvailabilityBadge={getAvailabilityBadge}
            getTimeAgo={getTimeAgo}
            formatSalary={formatSalary}
          />
        ) : (
          <TalentPoolGridView
            entries={entries}
            selectedEntries={selectedEntries}
            onSelect={toggleSelection}
            onView={setViewingEntry}
            onViewModal={setIsViewModalOpen}
            getStatusBadge={getStatusBadge}
            getAvailabilityBadge={getAvailabilityBadge}
            getTimeAgo={getTimeAgo}
            formatSalary={formatSalary}
          />
        )}

        {/* Pagination */}
        {totalCount > ITEMS_PER_PAGE && (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-border/40">
            <p className="text-xs sm:text-sm font-medium text-muted-foreground">
              Showing <span className="text-foreground font-semibold">{(currentPage - 1) * ITEMS_PER_PAGE + 1}</span> to{' '}
              <span className="text-foreground font-semibold">{Math.min(currentPage * ITEMS_PER_PAGE, totalCount)}</span> of{' '}
              <span className="text-foreground font-semibold">{totalCount}</span> entries
            </p>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="rounded-xl text-xs font-semibold"
              >
                Previous
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage(p => p + 1)}
                disabled={currentPage * ITEMS_PER_PAGE >= totalCount}
                className="rounded-xl text-xs font-semibold"
              >
                Next
              </Button>
            </div>
          </div>
        )}

        {/* View Modal */}
        <Dialog open={isViewModalOpen} onOpenChange={setIsViewModalOpen}>
          <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto rounded-3xl bg-card/95 backdrop-blur-2xl border-border/40 p-6 shadow-2xl">
            {viewingEntry && (
              <>
                <DialogHeader>
                  <div className="flex items-center gap-3 mb-2">
                    <div className="relative w-12 h-12 rounded-2xl bg-gradient-to-br from-primary/20 to-primary/5 border border-primary/30 flex items-center justify-center text-lg font-bold text-primary overflow-hidden shrink-0">
                      {viewingEntry.avatar_url ? (
                        <Image
                          src={viewingEntry.avatar_url}
                          alt={viewingEntry.full_name || 'User'}
                          fill
                          className="object-cover"
                          sizes="48px"
                        />
                      ) : (
                        (viewingEntry.full_name || 'U').charAt(0)
                      )}
                    </div>
                    <div>
                      <DialogTitle className="text-lg font-bold">{viewingEntry.full_name || 'Anonymous'}</DialogTitle>
                      <DialogDescription className="text-xs text-muted-foreground font-medium flex items-center gap-1.5 mt-0.5">
                        @{viewingEntry.username || 'user'}
                        {viewingEntry.is_verified && (
                          <BadgeCheck className="h-3.5 w-3.5 text-emerald-500" />
                        )}
                      </DialogDescription>
                    </div>
                  </div>
                </DialogHeader>

                <div className="space-y-4 pt-2">
                  <div className="grid grid-cols-2 gap-3 p-4 rounded-2xl bg-background/50 border border-border/40 text-xs font-medium">
                    <div>
                      <p className="text-muted-foreground">Email</p>
                      <p className="font-semibold text-foreground mt-0.5">{viewingEntry.email || 'Not provided'}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Location</p>
                      <p className="font-semibold text-foreground mt-0.5">
                        {viewingEntry.country || 'Unknown'}
                        {viewingEntry.city && `, ${viewingEntry.city}`}
                      </p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Experience</p>
                      <p className="font-semibold text-foreground mt-0.5 capitalize">
                        {viewingEntry.experience_level || 'Not specified'}
                      </p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Availability</p>
                      <div className="mt-0.5">{getAvailabilityBadge(viewingEntry.availability_status)}</div>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Salary Expectation</p>
                      <p className="font-semibold text-emerald-600 dark:text-emerald-400 mt-0.5">
                        {formatSalary(
                          viewingEntry.salary_expectation_min,
                          viewingEntry.salary_expectation_max,
                          viewingEntry.salary_currency || '$'
                        )}
                      </p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Status</p>
                      <div className="mt-0.5">{getStatusBadge(viewingEntry)}</div>
                    </div>
                  </div>

                  {viewingEntry.skills && viewingEntry.skills.length > 0 && (
                    <div>
                      <p className="text-xs font-semibold text-muted-foreground mb-1.5">Skills</p>
                      <div className="flex flex-wrap gap-1.5">
                        {viewingEntry.skills.map((skill) => (
                          <Badge key={skill} className="rounded-lg text-[10px] font-semibold bg-primary/10 text-primary border-primary/20">
                            {skill}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}

                  {viewingEntry.preferred_roles && viewingEntry.preferred_roles.length > 0 && (
                    <div>
                      <p className="text-xs font-semibold text-muted-foreground mb-1.5">Preferred Roles</p>
                      <div className="flex flex-wrap gap-1.5">
                        {viewingEntry.preferred_roles.map((role) => (
                          <Badge key={role} variant="outline" className="rounded-lg text-[10px] font-semibold">
                            {role}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}

                  {viewingEntry.preferred_countries && viewingEntry.preferred_countries.length > 0 && (
                    <div>
                      <p className="text-xs font-semibold text-muted-foreground mb-1.5">Preferred Countries</p>
                      <div className="flex flex-wrap gap-1.5">
                        {viewingEntry.preferred_countries.map((country) => (
                          <Badge key={country} variant="outline" className="rounded-lg text-[10px] font-semibold">
                            {country}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}

                  {viewingEntry.bio && (
                    <div>
                      <p className="text-xs font-semibold text-muted-foreground mb-1.5">Bio</p>
                      <p className="text-xs text-muted-foreground leading-relaxed p-3 rounded-xl bg-background/30 border border-border/30">
                        {viewingEntry.bio}
                      </p>
                    </div>
                  )}

                  <div className="flex items-center gap-2 pt-4 border-t border-border/40">
                    {viewingEntry.linkedin_url && (
                      <Button asChild size="sm" variant="outline" className="rounded-xl text-xs font-semibold border-border/60">
                        <Link href={viewingEntry.linkedin_url} target="_blank">
                          LinkedIn
                        </Link>
                      </Button>
                    )}
                    {viewingEntry.github_url && (
                      <Button asChild size="sm" variant="outline" className="rounded-xl text-xs font-semibold border-border/60">
                        <Link href={viewingEntry.github_url} target="_blank">
                          GitHub
                        </Link>
                      </Button>
                    )}
                    {viewingEntry.email && (
                      <Button asChild size="sm" variant="outline" className="rounded-xl text-xs font-semibold border-border/60">
                        <Link href={`mailto:${viewingEntry.email}`}>
                          <Mail className="h-3.5 w-3.5 mr-1.5" />
                          Email
                        </Link>
                      </Button>
                    )}
                    <div className="flex-1" />
                    <Button
                      size="sm"
                      variant="destructive"
                      className="rounded-xl text-xs font-semibold"
                      onClick={() => {
                        setEntryToDelete(viewingEntry.id);
                        setShowDeleteDialog(true);
                        setIsViewModalOpen(false);
                      }}
                    >
                      <Trash2 className="h-3.5 w-3.5 mr-1.5" />
                      Delete
                    </Button>
                  </div>
                </div>
              </>
            )}
          </DialogContent>
        </Dialog>

        {/* Delete Confirmation Dialog */}
        <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
          <DialogContent className="rounded-3xl bg-card/95 backdrop-blur-2xl border-border/40 p-6 shadow-2xl">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <AlertCircle className="h-5 w-5 text-destructive" />
                Confirm Deletion
              </DialogTitle>
              <DialogDescription>
                Are you sure you want to delete this talent pool entry? This action cannot be undone.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter className="gap-2">
              <Button variant="outline" onClick={() => setShowDeleteDialog(false)}>
                Cancel
              </Button>
              <Button
                variant="destructive"
                onClick={async () => {
                  if (entryToDelete) {
                    try {
                      const { error } = await supabase
                        .from('talent_pool_entries')
                        .delete()
                        .eq('id', entryToDelete);

                      if (error) throw error;

                      setEntries(prev => prev.filter(e => e.id !== entryToDelete));
                      fetchStats();
                      addSuccess('Entry deleted successfully');
                    } catch (error) {
                      addError('Failed to delete entry');
                    } finally {
                      setShowDeleteDialog(false);
                      setEntryToDelete(null);
                    }
                  }
                }}
              >
                Delete
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </TooltipProvider>
  );
}

// ============================================
// TABLE VIEW COMPONENT
// ============================================

function TalentPoolTableView({
  entries,
  selectedEntries,
  onSelect,
  onSelectAll,
  onView,
  onViewModal,
  getStatusBadge,
  getAvailabilityBadge,
  getTimeAgo,
  formatSalary,
}: any) {
  return (
    <Card className="overflow-hidden bg-card/60 backdrop-blur-2xl border border-border/40 rounded-2xl shadow-xl">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs sm:text-sm">
          <thead>
            <tr className="border-b border-border/40 bg-muted/30 font-semibold text-muted-foreground">
              <th className="w-10 px-4 py-3.5">
                <input
                  type="checkbox"
                  checked={selectedEntries.length === entries.length && entries.length > 0}
                  onChange={onSelectAll}
                  className="rounded border-border text-primary focus:ring-primary/40 h-4 w-4"
                />
              </th>
              <th className="px-4 py-3.5 uppercase tracking-wider text-[10px]">Name</th>
              <th className="px-4 py-3.5 uppercase tracking-wider text-[10px]">Location</th>
              <th className="px-4 py-3.5 uppercase tracking-wider text-[10px]">Experience</th>
              <th className="px-4 py-3.5 uppercase tracking-wider text-[10px]">Availability</th>
              <th className="px-4 py-3.5 uppercase tracking-wider text-[10px]">Salary</th>
              <th className="px-4 py-3.5 uppercase tracking-wider text-[10px]">Status</th>
              <th className="px-4 py-3.5 uppercase tracking-wider text-[10px]">Updated</th>
              <th className="px-4 py-3.5 text-right uppercase tracking-wider text-[10px]">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/30">
            {entries.length > 0 ? (
              entries.map((entry: any) => (
                <tr key={entry.id} className="hover:bg-muted/20 transition-colors group">
                  <td className="px-4 py-3.5">
                    <input
                      type="checkbox"
                      checked={selectedEntries.includes(entry.id)}
                      onChange={() => onSelect(entry.id)}
                      className="rounded border-border text-primary focus:ring-primary/40 h-4 w-4"
                    />
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-2">
                      <div className="relative w-8 h-8 rounded-xl bg-gradient-to-br from-primary/20 to-primary/5 border border-primary/30 flex items-center justify-center text-xs font-bold text-primary overflow-hidden shrink-0">
                        {entry.avatar_url ? (
                          <Image
                            src={entry.avatar_url}
                            alt={entry.full_name || 'User'}
                            fill
                            className="object-cover"
                            sizes="32px"
                          />
                        ) : (
                          (entry.full_name || 'U').charAt(0)
                        )}
                      </div>
                      <div>
                        <div className="font-medium text-foreground">{entry.full_name || 'Anonymous'}</div>
                        <div className="text-[10px] text-muted-foreground">@{entry.username || 'user'}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3.5">
                    <span className="text-xs font-medium">
                      {entry.country || 'Unknown'}
                      {entry.city && `, ${entry.city}`}
                    </span>
                  </td>
                  <td className="px-4 py-3.5">
                    <span className="text-xs font-medium capitalize">{entry.experience_level || 'N/A'}</span>
                  </td>
                  <td className="px-4 py-3.5">
                    {getAvailabilityBadge(entry.availability_status)}
                  </td>
                  <td className="px-4 py-3.5">
                    <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
                      {formatSalary(entry.salary_expectation_min, entry.salary_expectation_max, entry.salary_currency || '$')}
                    </span>
                  </td>
                  <td className="px-4 py-3.5">
                    {getStatusBadge(entry)}
                  </td>
                  <td className="px-4 py-3.5">
                    <span className="text-[11px] text-muted-foreground font-medium">{getTimeAgo(entry.last_updated)}</span>
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 rounded-lg hover:bg-primary/10 hover:text-primary"
                        onClick={() => { onView(entry); onViewModal(true); }}
                        title="View Details"
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={9} className="px-4 py-16 text-center">
                  <div className="flex flex-col items-center gap-2">
                    <UsersIcon className="h-10 w-10 text-muted-foreground/40" />
                    <p className="text-sm font-bold">No talent pool entries found</p>
                    <p className="text-xs text-muted-foreground">Try adjusting your filters or search criteria</p>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </Card>
  );
}

// ============================================
// GRID VIEW COMPONENT
// ============================================

function TalentPoolGridView({
  entries,
  selectedEntries,
  onSelect,
  onView,
  onViewModal,
  getStatusBadge,
  getAvailabilityBadge,
  getTimeAgo,
  formatSalary,
}: any) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {entries.length > 0 ? (
        entries.map((entry: any) => (
          <Card
            key={entry.id}
            className="p-5 bg-card/60 backdrop-blur-2xl border border-border/40 rounded-2xl shadow-xl hover:border-primary/40 transition-all flex flex-col justify-between"
          >
            <div>
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={selectedEntries.includes(entry.id)}
                    onChange={() => onSelect(entry.id)}
                    className="rounded border-border text-primary focus:ring-primary/40 h-4 w-4 mt-0.5"
                  />
                  <div className="relative w-10 h-10 rounded-xl bg-gradient-to-br from-primary/20 to-primary/5 border border-primary/30 flex items-center justify-center text-sm font-bold text-primary overflow-hidden shrink-0">
                    {entry.avatar_url ? (
                      <Image
                        src={entry.avatar_url}
                        alt={entry.full_name || 'User'}
                        fill
                        className="object-cover"
                        sizes="40px"
                      />
                    ) : (
                      (entry.full_name || 'U').charAt(0)
                    )}
                  </div>
                  <div>
                    <div className="font-bold text-sm text-foreground">{entry.full_name || 'Anonymous'}</div>
                    <p className="text-xs text-muted-foreground font-medium">@{entry.username || 'user'}</p>
                  </div>
                </div>
                {getStatusBadge(entry)}
              </div>

              <div className="mt-4 space-y-3">
                <div className="flex flex-wrap gap-1.5">
                  <Badge variant="outline" className="text-[10px] font-semibold">
                    <MapPin className="h-3 w-3 mr-1" />
                    {entry.country || 'Unknown'}
                  </Badge>
                  <Badge variant="outline" className="text-[10px] font-semibold capitalize">
                    <Briefcase className="h-3 w-3 mr-1" />
                    {entry.experience_level || 'N/A'}
                  </Badge>
                </div>

                <div className="grid grid-cols-2 gap-2 p-3 rounded-xl bg-background/50 border border-border/40 text-xs">
                  <div>
                    <p className="text-[10px] text-muted-foreground font-medium">Availability</p>
                    <div className="mt-0.5">{getAvailabilityBadge(entry.availability_status)}</div>
                  </div>
                  <div>
                    <p className="text-[10px] text-muted-foreground font-medium">Salary</p>
                    <p className="font-bold text-emerald-600 dark:text-emerald-400 mt-0.5 truncate">
                      {formatSalary(entry.salary_expectation_min, entry.salary_expectation_max, entry.salary_currency || '$')}
                    </p>
                  </div>
                </div>

                {entry.skills && entry.skills.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {entry.skills.slice(0, 3).map((skill: string) => (
                      <Badge key={skill} className="text-[9px] font-semibold bg-primary/10 text-primary border-primary/20">
                        {skill}
                      </Badge>
                    ))}
                    {entry.skills.length > 3 && (
                      <Badge className="text-[9px] font-semibold bg-muted text-muted-foreground border-border/40">
                        +{entry.skills.length - 3}
                      </Badge>
                    )}
                  </div>
                )}

                <div className="flex items-center justify-between text-xs text-muted-foreground px-1 font-medium">
                  <span className="flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" />
                    {getTimeAgo(entry.last_updated)}
                  </span>
                  {entry.is_verified && (
                    <span className="flex items-center gap-1 text-emerald-500">
                      <BadgeCheck className="h-3.5 w-3.5" />
                      Verified
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-border/40 flex items-center justify-end">
              <Button
                variant="ghost"
                size="sm"
                className="h-8 rounded-lg text-xs font-medium hover:bg-primary/10 hover:text-primary"
                onClick={() => { onView(entry); onViewModal(true); }}
              >
                <Eye className="h-3.5 w-3.5 mr-1.5" />
                View Details
              </Button>
            </div>
          </Card>
        ))
      ) : (
        <div className="col-span-full py-16 text-center">
          <UsersIcon className="h-10 w-10 text-muted-foreground/40 mx-auto" />
          <p className="text-sm font-bold mt-2">No entries found</p>
          <p className="text-xs text-muted-foreground">Try adjusting your filters or search terms</p>
        </div>
      )}
    </div>
  );
}

// ============================================
// MAIN EXPORT WITH ERROR BOUNDARY
// ============================================

export default function AdminTalentPoolPage() {
  return (
    <ErrorBoundary
      variant="hero"
      showReport={true}
      onError={(error, errorInfo) => {
        console.error('Admin talent pool page error:', error);
        if (typeof window !== 'undefined' && process.env.NODE_ENV === 'production') {
          // Send to your error tracking service
        }
      }}
      onReset={() => {
        window.location.reload();
      }}
    >
      <AdminTalentPoolContent />
    </ErrorBoundary>
  );
}