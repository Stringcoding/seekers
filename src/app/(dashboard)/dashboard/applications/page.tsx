// app/(dashboard)/dashboard/applications/page.tsx

'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import Link from 'next/link';
import {
  TrendingDown,
  Briefcase,
  Search,
  Grid3x3,
  List,
  Sparkles,
  Clock,
  X,
  Eye,
  MapPin,
  Building2,
  DollarSign,
  Calendar,
  CheckCircle,
  Star,
  Users,
  ArrowRight,
  FileText,
  UserCheck,
  Clock as ClockIcon,
  XCircle,
  Printer,
  ChevronRight,
  TrendingUp,
  Filter,
  SlidersHorizontal,
  Download,
  RefreshCw,
  Loader2,
  AlertCircle,
  Check,
  Copy,
  Share2,
  ExternalLink,
  Award,
  Medal,
  Trophy,
  Crown,
  Shield,
  Zap,
  Target,
  Brain,
  Globe,
  Mail,
  Phone,
  MessageCircle,
  LifeBuoy,
  Gift,
  Rocket,
  Gem,
  Diamond,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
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
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils/cn';
import { useAuth } from '@/providers/auth-provider';
import { useToast } from '@/providers/toast-provider';
import { createClient } from '@/lib/supabase/client';

// ============================================
// TYPES
// ============================================

interface Application {
  id: string;
  job_id: string;
  user_id: string;
  status: 'pending' | 'reviewed' | 'shortlisted' | 'rejected' | 'hired' | 'withdrawn';
  referred: boolean;
  referral_code: string | null;
  cover_letter: string | null;
  notes: string | null;
  applied_at: string;
  updated_at: string;
  jobs: {
    id: string;
    title: string;
    slug: string;
    company_id: string;
    location: string | null;
    salary: string | null;
    salary_min: number | null;
    salary_max: number | null;
    salary_currency: string | null;
    salary_type: string | null;
    type: string | null;
    is_remote: boolean;
    countries: string[] | null;
    experience_level: string | null;
    employment_type: string | null;
    companies: {
      id: string;
      name: string;
      slug: string;
      logo_url: string | null;
      is_verified: boolean;
      headquarters: string | null;
    } | null;
  } | null;
}

interface ApplicationStats {
  total: number;
  pending: number;
  reviewed: number;
  shortlisted: number;
  rejected: number;
  hired: number;
  withdrawn: number;
  success_rate: number;
  response_rate: number;
  average_response_time: string | null;
}

// ============================================
// CONSTANTS
// ============================================

const STATUS_CONFIG: Record<string, { label: string; color: string; icon: React.ReactNode; order: number }> = {
  pending: {
    label: 'Pending',
    color: 'bg-amber-500/10 text-amber-500 border-amber-500/20',
    icon: <ClockIcon className="h-3.5 w-3.5" />,
    order: 1,
  },
  reviewed: {
    label: 'Reviewed',
    color: 'bg-blue-500/10 text-blue-500 border-blue-500/20',
    icon: <UserCheck className="h-3.5 w-3.5" />,
    order: 2,
  },
  shortlisted: {
    label: 'Shortlisted',
    color: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
    icon: <Star className="h-3.5 w-3.5" />,
    order: 3,
  },
  rejected: {
    label: 'Rejected',
    color: 'bg-rose-500/10 text-rose-500 border-rose-500/20',
    icon: <XCircle className="h-3.5 w-3.5" />,
    order: 4,
  },
  hired: {
    label: 'Hired!',
    color: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
    icon: <CheckCircle className="h-3.5 w-3.5" />,
    order: 5,
  },
  withdrawn: {
    label: 'Withdrawn',
    color: 'bg-muted/40 text-muted-foreground border-border/50',
    icon: <X className="h-3.5 w-3.5" />,
    order: 6,
  },
};

const STATUS_FILTERS = [
  { value: 'all', label: 'All Applications' },
  { value: 'pending', label: 'Pending' },
  { value: 'reviewed', label: 'Reviewed' },
  { value: 'shortlisted', label: 'Shortlisted' },
  { value: 'rejected', label: 'Rejected' },
  { value: 'hired', label: 'Hired' },
  { value: 'withdrawn', label: 'Withdrawn' },
];

const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest First' },
  { value: 'oldest', label: 'Oldest First' },
  { value: 'status', label: 'By Status' },
  { value: 'company', label: 'By Company' },
  { value: 'updated', label: 'Recently Updated' },
];

const EMPLOYMENT_TYPES: Record<string, string> = {
  'full-time': 'Full Time',
  'part-time': 'Part Time',
  'contract': 'Contract',
  'freelance': 'Freelance',
  'internship': 'Internship',
  'temporary': 'Temporary',
};

const EXPERIENCE_LEVELS: Record<string, string> = {
  'entry': 'Entry Level',
  'junior': 'Junior',
  'mid': 'Mid Level',
  'senior': 'Senior',
  'lead': 'Lead',
  'manager': 'Manager',
  'director': 'Director',
};

// ============================================
// UTILITY FUNCTIONS
// ============================================

function format(date: Date | string | null | undefined, formatStr: string): string {
  if (!date) return 'N/A';
  try {
    const d = typeof date === 'string' ? new Date(date) : date;
    if (isNaN(d.getTime())) return 'N/A';
    
    const options: Intl.DateTimeFormatOptions = {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    };
    return new Intl.DateTimeFormat('en-US', options).format(d);
  } catch {
    return 'N/A';
  }
}

function formatDistanceToNow(date: string | Date | null | undefined, options?: { addSuffix: boolean }): string {
  if (!date) return 'Unknown';
  try {
    const d = typeof date === 'string' ? new Date(date) : date;
    if (isNaN(d.getTime())) return 'Unknown';
    
    const now = new Date();
    const diff = Math.floor((now.getTime() - d.getTime()) / 1000);
    
    if (diff < 60) return options?.addSuffix ? 'just now' : 'just now';
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    if (diff < 604800) return `${Math.floor(diff / 86400)}d ago`;
    if (diff < 2592000) return `${Math.floor(diff / 604800)}w ago`;
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  } catch {
    return 'Unknown';
  }
}

// ============================================
// SUB-COMPONENTS
// ============================================

interface StatsCardProps {
  label: string;
  value: number;
  icon: React.ReactNode;
  color: string;
  trend?: number;
  onClick?: () => void;
  isActive?: boolean;
}

function StatsCard({ label, value, icon, color, trend, onClick, isActive }: StatsCardProps) {
  return (
    <button
      onClick={onClick}
      className={cn(
        'group relative p-4 text-left rounded-2xl backdrop-blur-xl border transition-all duration-300',
        'bg-card/30 hover:bg-card/60 border-border/40 hover:border-border/80 shadow-sm',
        isActive && 'bg-card/70 border-primary/50 ring-1 ring-primary/30 shadow-md shadow-primary/5',
        onClick && 'cursor-pointer'
      )}
    >
      <div className="flex items-start justify-between">
        <div>
          <div className={cn('text-2xl font-black group-hover:scale-105 transition-transform', color)}>
            {value}
          </div>
          <div className="text-xs font-medium text-muted-foreground mt-0.5">{label}</div>
          {trend !== undefined && (
            <div className={cn(
              "flex items-center gap-0.5 text-xs mt-1",
              trend > 0 ? "text-emerald-500" : "text-rose-500"
            )}>
              {trend > 0 ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
              <span>{Math.abs(trend)}%</span>
            </div>
          )}
        </div>
        <div className={cn(
          "h-9 w-9 rounded-full flex items-center justify-center flex-shrink-0 transition-colors group-hover:scale-110",
          color.replace('text-', 'bg-').replace('-500', '-500/10')
        )}>
          {icon}
        </div>
      </div>
    </button>
  );
}

// ============================================
// MAIN COMPONENT
// ============================================

export default function ApplicationsPage() {
  const { user, loading: authLoading } = useAuth();
  const { addError, addSuccess } = useToast();
  const supabase = createClient();

  // State
  const [applications, setApplications] = useState<Application[]>([]);
  const [stats, setStats] = useState<ApplicationStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState('newest');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [selectedApplication, setSelectedApplication] = useState<Application | null>(null);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [isWithdrawDialogOpen, setIsWithdrawDialogOpen] = useState(false);
  const [applicationToWithdraw, setApplicationToWithdraw] = useState<string | null>(null);
  const [isExporting, setIsExporting] = useState(false);

  // ============================================
  // FETCH APPLICATIONS
  // ============================================

  const fetchApplications = useCallback(async () => {
    if (!user) return;

    setIsLoading(true);

    try {
      const { data, error } = await supabase
        .from('applications')
        .select(`
          id,
          job_id,
          user_id,
          status,
          referred,
          referral_code,
          cover_letter,
          notes,
          applied_at,
          updated_at,
          jobs:job_id (
            id,
            title,
            slug,
            company_id,
            location,
            salary,
            salary_min,
            salary_max,
            salary_currency,
            salary_type,
            type,
            is_remote,
            countries,
            experience_level,
            employment_type,
            companies:company_id (
              id,
              name,
              slug,
              logo_url,
              is_verified,
              headquarters
            )
          )
        `)
        .eq('user_id', user.id)
        .order('applied_at', { ascending: false });

      if (error) throw error;

      const transformedData: Application[] = (data || []).map((item: any) => {
        const jobData = item.jobs;
        const job = jobData ? {
          id: jobData.id || '',
          title: jobData.title || '',
          slug: jobData.slug || '',
          company_id: jobData.company_id || '',
          location: jobData.location || null,
          salary: jobData.salary || null,
          salary_min: jobData.salary_min || null,
          salary_max: jobData.salary_max || null,
          salary_currency: jobData.salary_currency || null,
          salary_type: jobData.salary_type || null,
          type: jobData.type || null,
          is_remote: jobData.is_remote || false,
          countries: jobData.countries || null,
          experience_level: jobData.experience_level || null,
          employment_type: jobData.employment_type || null,
          companies: jobData.companies ? {
            id: jobData.companies.id || '',
            name: jobData.companies.name || '',
            slug: jobData.companies.slug || '',
            logo_url: jobData.companies.logo_url || null,
            is_verified: jobData.companies.is_verified || false,
            headquarters: jobData.companies.headquarters || null,
          } : null,
        } : null;

        return {
          id: item.id || '',
          job_id: item.job_id || '',
          user_id: item.user_id || '',
          status: item.status || 'pending',
          referred: item.referred || false,
          referral_code: item.referral_code || null,
          cover_letter: item.cover_letter || null,
          notes: item.notes || null,
          applied_at: item.applied_at || new Date().toISOString(),
          updated_at: item.updated_at || new Date().toISOString(),
          jobs: job,
        };
      });

      setApplications(transformedData);

      // Calculate stats
      const total = transformedData.length;
      const pending = transformedData.filter(a => a.status === 'pending').length;
      const reviewed = transformedData.filter(a => a.status === 'reviewed').length;
      const shortlisted = transformedData.filter(a => a.status === 'shortlisted').length;
      const rejected = transformedData.filter(a => a.status === 'rejected').length;
      const hired = transformedData.filter(a => a.status === 'hired').length;
      const withdrawn = transformedData.filter(a => a.status === 'withdrawn').length;

      const responded = reviewed + shortlisted + rejected + hired;
      const response_rate = total > 0 ? (responded / total) * 100 : 0;
      const success_rate = total > 0 ? ((hired + shortlisted) / total) * 100 : 0;

      setStats({
        total,
        pending,
        reviewed,
        shortlisted,
        rejected,
        hired,
        withdrawn,
        success_rate,
        response_rate,
        average_response_time: null,
      });

    } catch (error: any) {
      console.error('Error fetching applications:', error);
      addError('Failed to load applications');
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [user, supabase, addError]);

  useEffect(() => {
    if (user) {
      fetchApplications();
    }
  }, [user, fetchApplications]);

  // ============================================
  // FILTER & SORT APPLICATIONS
  // ============================================

  const filteredApplications = useMemo(() => {
    let filtered = [...applications];

    // Search
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter((app) => {
        const jobTitle = app.jobs?.title?.toLowerCase() || '';
        const companyName = app.jobs?.companies?.name?.toLowerCase() || '';
        return jobTitle.includes(query) || companyName.includes(query);
      });
    }

    // Status filter
    if (statusFilter !== 'all') {
      filtered = filtered.filter((app) => app.status === statusFilter);
    }

    // Sort
    switch (sortBy) {
      case 'newest':
        filtered.sort((a, b) => new Date(b.applied_at).getTime() - new Date(a.applied_at).getTime());
        break;
      case 'oldest':
        filtered.sort((a, b) => new Date(a.applied_at).getTime() - new Date(b.applied_at).getTime());
        break;
      case 'updated':
        filtered.sort((a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime());
        break;
      case 'status':
        filtered.sort((a, b) => STATUS_CONFIG[a.status]?.order - STATUS_CONFIG[b.status]?.order);
        break;
      case 'company':
        filtered.sort((a, b) => (a.jobs?.companies?.name || '').localeCompare(b.jobs?.companies?.name || ''));
        break;
      default:
        break;
    }

    return filtered;
  }, [applications, searchQuery, statusFilter, sortBy]);

  // ============================================
  // APPLICATION ACTIONS
  // ============================================

  const handleWithdraw = async () => {
    if (!applicationToWithdraw) return;

    try {
      const { error } = await supabase
        .from('applications')
        .update({
          status: 'withdrawn',
          updated_at: new Date().toISOString()
        })
        .eq('id', applicationToWithdraw);

      if (error) throw error;

      setApplications((prev) =>
        prev.map((app) =>
          app.id === applicationToWithdraw ? { ...app, status: 'withdrawn' } : app
        )
      );

      addSuccess('Application withdrawn successfully');
      setIsWithdrawDialogOpen(false);
      setApplicationToWithdraw(null);

    } catch (error: any) {
      console.error('Error withdrawing application:', error);
      addError('Failed to withdraw application');
    }
  };

  const handleViewApplication = (application: Application) => {
    setSelectedApplication(application);
    setIsViewDialogOpen(true);
  };

  const handleExportData = async () => {
    setIsExporting(true);

    try {
      const headers = ['Job Title', 'Company', 'Status', 'Applied Date', 'Updated Date', 'Referred', 'Notes'];
      const rows = applications.map((app) => [
        app.jobs?.title || 'Unknown',
        app.jobs?.companies?.name || 'Unknown',
        app.status,
        new Date(app.applied_at).toLocaleDateString(),
        new Date(app.updated_at).toLocaleDateString(),
        app.referred ? 'Yes' : 'No',
        app.notes || '',
      ]);

      const csv = [headers.join(','), ...rows.map((row) => row.join(','))].join('\n');
      const blob = new Blob([csv], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `applications-${new Date().toISOString().split('T')[0]}.csv`;
      a.click();
      URL.revokeObjectURL(url);
      addSuccess('Applications exported successfully');
    } catch (error) {
      addError('Failed to export applications');
    } finally {
      setIsExporting(false);
    }
  };

  // ============================================
  // HELPER FUNCTIONS
  // ============================================

  const formatSalary = (job: any) => {
    if (!job) return 'N/A';
    if (job.salary) return job.salary;
    if (job.salary_min && job.salary_max) {
      const currency = job.salary_currency || '$';
      return `${currency}${job.salary_min.toLocaleString()} - ${currency}${job.salary_max.toLocaleString()}`;
    }
    return 'Competitive';
  };

  const getEmploymentTypeLabel = (type: string | null | undefined) => {
    if (!type) return 'N/A';
    return EMPLOYMENT_TYPES[type] || type;
  };

  const getExperienceLevelLabel = (level: string | null | undefined) => {
    if (!level) return 'N/A';
    return EXPERIENCE_LEVELS[level] || level;
  };

  const getTimeAgo = (date: string) => {
    try {
      return formatDistanceToNow(date, { addSuffix: true });
    } catch {
      return 'Unknown';
    }
  };

  // ============================================
  // LOADING STATE
  // ============================================

  if (isLoading || authLoading) {
    return (
      <div className="container mx-auto px-4 py-8 space-y-8 max-w-7xl">
        <div className="flex justify-between items-center">
          <div className="space-y-2">
            <Skeleton className="h-9 w-64 rounded-xl bg-card/40" />
            <Skeleton className="h-4 w-80 rounded-lg bg-card/30" />
          </div>
          <Skeleton className="h-10 w-36 rounded-xl bg-card/40" />
        </div>

        <div className="grid grid-cols-2 md:grid-cols-6 gap-3">
          {[...Array(6)].map((_, i) => (
            <Skeleton key={i} className="h-20 rounded-2xl bg-card/40 border border-border/20" />
          ))}
        </div>

        <Skeleton className="h-14 w-full rounded-2xl bg-card/40 border border-border/20" />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-56 rounded-2xl bg-card/40 border border-border/20" />
          ))}
        </div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  // ============================================
  // MAIN RENDER
  // ============================================

  return (
    <div className="container mx-auto px-4 py-8 max-w-7xl relative min-h-screen">
      {/* Background Effects */}
      <div className="absolute top-10 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl -z-10 pointer-events-none" />
      <div className="absolute top-1/3 right-10 w-80 h-80 bg-blue-500/10 rounded-full blur-3xl -z-10 pointer-events-none" />
      <div className="absolute bottom-10 left-1/3 w-72 h-72 bg-emerald-500/10 rounded-full blur-3xl -z-10 pointer-events-none" />

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium bg-primary/10 text-primary border border-primary/20 backdrop-blur-md mb-2">
            <Briefcase className="h-3.5 w-3.5" /> Career Portal
          </div>
          <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight bg-gradient-to-r from-foreground via-foreground/90 to-muted-foreground bg-clip-text text-transparent">
            My Applications
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            Track and manage all your job applications in one place
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setIsRefreshing(true);
                    fetchApplications();
                    addSuccess('Applications refreshed');
                  }}
                  disabled={isRefreshing}
                  className="gap-2 backdrop-blur-md bg-card/40 border-border/50"
                >
                  {isRefreshing ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <RefreshCw className="h-4 w-4" />
                  )}
                  Refresh
                </Button>
              </TooltipTrigger>
              <TooltipContent>Refresh application data</TooltipContent>
            </Tooltip>
          </TooltipProvider>

          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleExportData}
                  disabled={isExporting || applications.length === 0}
                  className="gap-2 backdrop-blur-md bg-card/40 border-border/50"
                >
                  {isExporting ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Download className="h-4 w-4" />
                  )}
                  Export
                </Button>
              </TooltipTrigger>
              <TooltipContent>Export applications as CSV</TooltipContent>
            </Tooltip>
          </TooltipProvider>

          <Link href="/jobs">
            <Button className="gap-2 shadow-lg shadow-primary/20 backdrop-blur-md transition-all duration-300 hover:shadow-primary/30">
              <Search className="h-4 w-4" />
              Find More Jobs
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </div>

      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 mb-8">
          <StatsCard
            label="Total"
            value={stats.total}
            icon={<Briefcase className="h-4 w-4" />}
            color="text-foreground"
            onClick={() => setStatusFilter('all')}
            isActive={statusFilter === 'all'}
          />
          <StatsCard
            label="Pending"
            value={stats.pending}
            icon={<ClockIcon className="h-4 w-4" />}
            color="text-amber-500"
            onClick={() => setStatusFilter('pending')}
            isActive={statusFilter === 'pending'}
          />
          <StatsCard
            label="Reviewed"
            value={stats.reviewed}
            icon={<UserCheck className="h-4 w-4" />}
            color="text-blue-500"
            onClick={() => setStatusFilter('reviewed')}
            isActive={statusFilter === 'reviewed'}
          />
          <StatsCard
            label="Shortlisted"
            value={stats.shortlisted}
            icon={<Star className="h-4 w-4" />}
            color="text-emerald-500"
            onClick={() => setStatusFilter('shortlisted')}
            isActive={statusFilter === 'shortlisted'}
          />
          <StatsCard
            label="Rejected"
            value={stats.rejected}
            icon={<XCircle className="h-4 w-4" />}
            color="text-rose-500"
            onClick={() => setStatusFilter('rejected')}
            isActive={statusFilter === 'rejected'}
          />
          <StatsCard
            label="Hired"
            value={stats.hired}
            icon={<CheckCircle className="h-4 w-4" />}
            color="text-emerald-400"
            onClick={() => setStatusFilter('hired')}
            isActive={statusFilter === 'hired'}
          />
        </div>
      )}

      {/* Success Rate Bar */}
      {stats && stats.total > 0 && (
        <div className="mb-6 p-4 rounded-2xl bg-card/30 backdrop-blur-xl border border-border/40">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium">Application Success Rate</span>
            <span className="text-sm font-bold text-emerald-500">{stats.success_rate.toFixed(0)}%</span>
          </div>
          <Progress value={stats.success_rate} className="h-2" />
          <div className="flex items-center justify-between mt-2 text-xs text-muted-foreground">
            <span>{stats.shortlisted + stats.hired} positive responses</span>
            <span>{stats.response_rate.toFixed(0)}% response rate</span>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="p-3 mb-6 rounded-2xl bg-card/40 backdrop-blur-xl border border-border/40 shadow-lg shadow-black/5 flex flex-col md:flex-row gap-3 items-center justify-between">
        <div className="relative w-full md:w-96">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by role or company..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 h-10 bg-background/50 border-border/40 backdrop-blur-md rounded-xl focus:bg-background/80 transition-all"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto justify-end flex-wrap">
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="h-10 w-[150px] rounded-xl border-border/40 bg-background/50 backdrop-blur-md">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              {STATUS_FILTERS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={sortBy} onValueChange={setSortBy}>
            <SelectTrigger className="h-10 w-[150px] rounded-xl border-border/40 bg-background/50 backdrop-blur-md">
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

          <div className="h-6 w-px bg-border/50 mx-1 hidden sm:block" />

          <div className="flex items-center gap-1 p-1 bg-background/50 border border-border/40 rounded-xl backdrop-blur-md">
            <button
              onClick={() => setViewMode('grid')}
              className={cn(
                'p-2 rounded-lg transition-all text-xs font-medium flex items-center justify-center',
                viewMode === 'grid'
                  ? 'bg-primary text-primary-foreground shadow-md shadow-primary/20'
                  : 'text-muted-foreground hover:text-foreground hover:bg-muted/30'
              )}
            >
              <Grid3x3 className="h-4 w-4" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={cn(
                'p-2 rounded-lg transition-all text-xs font-medium flex items-center justify-center',
                viewMode === 'list'
                  ? 'bg-primary text-primary-foreground shadow-md shadow-primary/20'
                  : 'text-muted-foreground hover:text-foreground hover:bg-muted/30'
              )}
            >
              <List className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Results Counter */}
      <div className="flex items-center justify-between px-1 mb-4">
        <span className="text-xs font-medium text-muted-foreground">
          Showing <strong className="text-foreground font-semibold">{filteredApplications.length}</strong>{' '}
          {filteredApplications.length === 1 ? 'application' : 'applications'}
        </span>
        {stats?.shortlisted ? (
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 backdrop-blur-md">
            <Sparkles className="h-3 w-3" />
            {stats.shortlisted} shortlisted
          </div>
        ) : null}
      </div>

      {/* Applications Grid */}
      {filteredApplications.length > 0 ? (
        <div className={cn(
          'grid gap-4',
          viewMode === 'grid' ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1'
        )}>
          {filteredApplications.map((application) => {
            const job = application.jobs;
            const company = job?.companies;
            const isWithdrawn = application.status === 'withdrawn';
            const statusConfig = STATUS_CONFIG[application.status] || STATUS_CONFIG.pending;

            return (
              <Card
                key={application.id}
                className={cn(
                  'overflow-hidden rounded-2xl backdrop-blur-xl border transition-all duration-300',
                  'bg-card/40 hover:bg-card/60 border-border/40 hover:border-primary/40 hover:shadow-xl hover:shadow-primary/5',
                  isWithdrawn && 'opacity-60 bg-card/20'
                )}
              >
                <div className="p-5">
                  {/* Header */}
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div className="flex items-start gap-3.5 min-w-0">
                      <div className="h-11 w-11 rounded-xl border border-border/50 bg-background/60 backdrop-blur-md flex items-center justify-center shrink-0 overflow-hidden">
                        {company?.logo_url ? (
                          <img
                            src={company.logo_url}
                            alt={company.name || 'Company'}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <Building2 className="h-5 w-5 text-muted-foreground/70" />
                        )}
                      </div>

                      <div className="min-w-0">
                        <Link
                          href={`/jobs/${job?.slug || '#'}`}
                          className="font-bold text-base tracking-tight hover:text-primary transition-colors line-clamp-1 block"
                        >
                          {job?.title || 'Untitled Role'}
                        </Link>
                        <div className="text-xs text-muted-foreground font-medium flex items-center gap-1.5 mt-0.5">
                          <span>{company?.name || 'Company Confidential'}</span>
                          {company?.is_verified && (
                            <Badge variant="outline" className="text-[10px] border-emerald-500/30 text-emerald-500 bg-emerald-500/5">
                              <Check className="h-2.5 w-2.5 mr-0.5" />
                              Verified
                            </Badge>
                          )}
                        </div>
                      </div>
                    </div>

                    <Badge
                      className={cn(
                        'px-2.5 py-1 text-xs font-semibold rounded-full border backdrop-blur-md flex items-center gap-1.5 shrink-0 shadow-sm capitalize',
                        statusConfig.color
                      )}
                    >
                      {statusConfig.icon}
                      {statusConfig.label}
                    </Badge>
                  </div>

                  {/* Metadata */}
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted-foreground/90 font-medium my-3 pt-2 border-t border-border/30">
                    <span className="flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-primary/70" />
                      {job?.is_remote ? 'Remote' : job?.location || 'Location Unspecified'}
                    </span>
                    <span className="flex items-center gap-1">
                      <DollarSign className="h-3.5 w-3.5 text-emerald-500/70" />
                      {formatSalary(job)}
                      {job?.salary_type && ` ${job.salary_type}`}
                    </span>
                    <span className="flex items-center gap-1">
                      <Briefcase className="h-3.5 w-3.5 text-blue-500/70" />
                      {getEmploymentTypeLabel(job?.employment_type)}
                    </span>
                    {job?.experience_level && (
                      <span className="flex items-center gap-1">
                        <Target className="h-3.5 w-3.5 text-purple-500/70" />
                        {getExperienceLevelLabel(job.experience_level)}
                      </span>
                    )}
                  </div>

                  {/* Referral & Notes */}
                  {(application.referred || application.notes || application.cover_letter) && (
                    <div className="flex items-center gap-2 mt-2">
                      {application.referred && (
                        <Badge variant="outline" className="text-[11px] border-primary/20 bg-primary/5">
                          <Users className="h-3 w-3 mr-1" /> Referred
                        </Badge>
                      )}
                      {application.notes && (
                        <Badge variant="outline" className="text-[11px]">
                          <FileText className="h-3 w-3 mr-1" /> Notes
                        </Badge>
                      )}
                      {application.cover_letter && (
                        <Badge variant="outline" className="text-[11px]">
                          <Mail className="h-3 w-3 mr-1" /> Cover Letter
                        </Badge>
                      )}
                    </div>
                  )}

                  {/* Footer */}
                  <div className="flex items-center justify-between gap-2 pt-4 mt-4 border-t border-border/30">
                    <div className="flex flex-col">
                      <span className="text-[11px] text-muted-foreground/70 flex items-center gap-1">
                        <Clock className="h-3 w-3" /> Applied {getTimeAgo(application.applied_at)}
                      </span>
                      <span className="text-[10px] text-muted-foreground/50">
                        Updated {getTimeAgo(application.updated_at)}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      {!isWithdrawn && application.status !== 'hired' && application.status !== 'rejected' && (
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-8 text-xs text-rose-500 hover:text-rose-600 hover:bg-rose-500/10 rounded-xl"
                          onClick={() => {
                            setApplicationToWithdraw(application.id);
                            setIsWithdrawDialogOpen(true);
                          }}
                        >
                          Withdraw
                        </Button>
                      )}
                      <Button
                        size="sm"
                        variant="secondary"
                        className="h-8 text-xs gap-1.5 rounded-xl bg-background/60 hover:bg-background border border-border/50 backdrop-blur-md"
                        onClick={() => handleViewApplication(application)}
                      >
                        <Eye className="h-3.5 w-3.5" />
                        Details
                      </Button>
                    </div>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      ) : (
        /* Empty State */
        <div className="p-12 text-center rounded-3xl bg-card/30 backdrop-blur-2xl border border-border/40 shadow-xl max-w-lg mx-auto my-12">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-primary/10 border border-primary/20 backdrop-blur-md flex items-center justify-center mb-4 text-primary">
            <Briefcase className="h-8 w-8" />
          </div>
          <h3 className="text-xl font-bold tracking-tight mb-2">No applications found</h3>
          <p className="text-sm text-muted-foreground max-w-sm mx-auto mb-6">
            {searchQuery || statusFilter !== 'all'
              ? 'No applications match your active filter parameters. Try clearing your filters.'
              : 'You haven\'t submitted any applications yet. Explore available roles and launch your career.'}
          </p>
          {searchQuery || statusFilter !== 'all' ? (
            <Button
              variant="outline"
              onClick={() => {
                setSearchQuery('');
                setStatusFilter('all');
              }}
              className="rounded-xl border-border/50 bg-background/50 backdrop-blur-md"
            >
              Reset Filters
            </Button>
          ) : (
            <Link href="/jobs">
              <Button className="gap-2 shadow-lg shadow-primary/20 rounded-xl">
                <Search className="h-4 w-4" />
                Browse Open Positions
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          )}
        </div>
      )}

      {/* View Application Dialog */}
      <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
        <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
          {selectedApplication && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2 text-xl">
                  <Briefcase className="h-5 w-5 text-primary" />
                  Application Details
                </DialogTitle>
                <DialogDescription>
                  Review your application status and details
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-6 py-4">
                {/* Job & Company */}
                <div className="flex items-start gap-4">
                  <div className="h-14 w-14 rounded-xl border border-border/50 bg-background/60 flex items-center justify-center shrink-0 overflow-hidden">
                    {selectedApplication.jobs?.companies?.logo_url ? (
                      <img
                        src={selectedApplication.jobs.companies.logo_url}
                        alt={selectedApplication.jobs.companies.name || 'Company'}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <Building2 className="h-6 w-6 text-muted-foreground/70" />
                    )}
                  </div>
                  <div>
                    <h3 className="font-bold text-lg">{selectedApplication.jobs?.title || 'Untitled Role'}</h3>
                    <p className="text-sm text-muted-foreground flex items-center gap-1">
                      {selectedApplication.jobs?.companies?.name || 'Unknown Company'}
                      {selectedApplication.jobs?.companies?.is_verified && (
                        <Badge variant="outline" className="text-[10px] border-emerald-500/30 text-emerald-500">
                          <Check className="h-2.5 w-2.5 mr-0.5" />
                          Verified
                        </Badge>
                      )}
                    </p>
                  </div>
                </div>

                <Separator />

                {/* Status & Dates */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs text-muted-foreground">Status</p>
                    <Badge className={cn("mt-1 flex items-center gap-1", STATUS_CONFIG[selectedApplication.status]?.color)}>
                      {STATUS_CONFIG[selectedApplication.status]?.icon}
                      {STATUS_CONFIG[selectedApplication.status]?.label}
                    </Badge>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Applied</p>
                    <p className="font-medium text-sm">
                      {format(selectedApplication.applied_at, 'PPP')}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {getTimeAgo(selectedApplication.applied_at)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Last Updated</p>
                    <p className="font-medium text-sm">
                      {format(selectedApplication.updated_at, 'PPP')}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {getTimeAgo(selectedApplication.updated_at)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Referral</p>
                    <p className="font-medium text-sm">
                      {selectedApplication.referred ? 'Yes' : 'No'}
                    </p>
                    {selectedApplication.referral_code && (
                      <p className="text-xs text-muted-foreground font-mono">
                        Code: {selectedApplication.referral_code}
                      </p>
                    )}
                  </div>
                </div>

                {/* Job Details */}
                <Separator />
                <div>
                  <h4 className="font-semibold text-sm mb-2">Job Details</h4>
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div>
                      <p className="text-xs text-muted-foreground">Location</p>
                      <p>{selectedApplication.jobs?.is_remote ? 'Remote' : selectedApplication.jobs?.location || 'N/A'}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Salary</p>
                      <p>{formatSalary(selectedApplication.jobs)}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Employment Type</p>
                      <p>{getEmploymentTypeLabel(selectedApplication.jobs?.employment_type)}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Experience Level</p>
                      <p>{getExperienceLevelLabel(selectedApplication.jobs?.experience_level)}</p>
                    </div>
                  </div>
                </div>

                {/* Notes & Cover Letter */}
                {(selectedApplication.notes || selectedApplication.cover_letter) && (
                  <>
                    <Separator />
                    <div className="space-y-3">
                      {selectedApplication.notes && (
                        <div>
                          <p className="text-xs text-muted-foreground font-medium">Notes</p>
                          <p className="text-sm p-3 bg-muted/20 rounded-lg border border-border/30">
                            {selectedApplication.notes}
                          </p>
                        </div>
                      )}
                      {selectedApplication.cover_letter && (
                        <div>
                          <p className="text-xs text-muted-foreground font-medium">Cover Letter</p>
                          <div className="text-sm p-3 bg-muted/20 rounded-lg border border-border/30 max-h-32 overflow-y-auto">
                            {selectedApplication.cover_letter}
                          </div>
                        </div>
                      )}
                    </div>
                  </>
                )}
              </div>

              <DialogFooter className="gap-2">
                <Button variant="outline" onClick={() => setIsViewDialogOpen(false)}>
                  Close
                </Button>
                {selectedApplication.status !== 'withdrawn' &&
                  selectedApplication.status !== 'hired' &&
                  selectedApplication.status !== 'rejected' && (
                    <Button
                      variant="destructive"
                      onClick={() => {
                        setIsViewDialogOpen(false);
                        setApplicationToWithdraw(selectedApplication.id);
                        setIsWithdrawDialogOpen(true);
                      }}
                    >
                      Withdraw Application
                    </Button>
                  )}
                <Link href={`/jobs/${selectedApplication.jobs?.slug}`} target="_blank">
                  <Button className="gap-2">
                    <ExternalLink className="h-4 w-4" />
                    View Job
                  </Button>
                </Link>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Withdraw Confirmation Dialog */}
      <AlertDialog open={isWithdrawDialogOpen} onOpenChange={setIsWithdrawDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-rose-500" />
              Withdraw Application
            </AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to withdraw this application? This action cannot be undone.
              <br />
              <span className="text-muted-foreground text-sm">
                Your application will be moved to the withdrawn status.
              </span>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleWithdraw}
              className="bg-rose-500 text-white hover:bg-rose-600"
            >
              Withdraw Application
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}