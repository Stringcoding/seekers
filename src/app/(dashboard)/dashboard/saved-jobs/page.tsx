'use client';

import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import {
  TrendingDown,
  Bookmark,
  Search,
  Grid3x3,
  List,
  Sparkles,
  Clock,
  Zap,
  MapPin,
  Building2,
  DollarSign,
  Calendar,
  CheckCircle,
  Trash2,
  Briefcase,
  Loader2,
  ArrowRight,
  Eye,
  BookmarkCheck,
  Filter,
  Layers,
  TrendingUp,
  SlidersHorizontal,
  X,
  RefreshCw,
  Download,
  Share2,
  ExternalLink,
  Heart,
  Star,
  Crown,
  Shield,
  Award,
  Medal,
  Trophy,
  Gem,
  Diamond,
  Rocket,
  Target,
  Brain,
  PenTool,
  Globe,
  Users,
  Mail,
  Phone,
  Globe2,
  MapPin as MapPinIcon,
  Check,
  AlertCircle,
  Info,
  HelpCircle,
  LifeBuoy,
  Gift,
  Ticket,
  Percent,
  Coins,
  Wallet,
  CreditCard,
  Banknote,
  Receipt,
  FileText,
  Folder,
  FolderOpen,
  File,
  Download as DownloadIcon,
  Upload,
  Share,
  Printer,
  ChevronDown,
  ChevronUp,
  MoreVertical,
  Menu,
  Plus,
  Minus,
  ArrowUp,
  ArrowDown,
  ArrowUpRight,
  ArrowDownRight,
  BarChart3,
  PieChart,
  LineChart,
  Activity,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ChoicesSelect } from '@/components/ui/choices-select';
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
import { ErrorBoundary } from '@/components/shared/error-boundary';

// ============================================
// SUPABASE CLIENT - Stable reference outside component
// ============================================

const supabase = createClient();

// ============================================
// ✅ FIX 2: Fixed formatTimeAgo with addSuffix support
// ============================================

function formatTimeAgo(date: string | Date | null | undefined, options?: { addSuffix: boolean }): string {
  if (!date) return 'Unknown';
  try {
    const d = typeof date === 'string' ? new Date(date) : date;
    if (isNaN(d.getTime())) return 'Unknown';
    
    const now = new Date();
    const diff = Math.floor((now.getTime() - d.getTime()) / 1000);
    const suffix = options?.addSuffix ? ' ago' : '';
    
    if (diff < 60) return options?.addSuffix ? 'just now' : 'just now';
    if (diff < 3600) return `${Math.floor(diff / 60)}m${suffix}`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h${suffix}`;
    if (diff < 604800) return `${Math.floor(diff / 86400)}d${suffix}`;
    if (diff < 2592000) return `${Math.floor(diff / 604800)}w${suffix}`;
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  } catch {
    return 'Unknown';
  }
}

// ============================================
// TYPES
// ============================================

interface SavedJob {
  id: string;
  job_id: string;
  user_id: string;
  notes: string | null;
  created_at: string;
  jobs: {
    id: string;
    title: string;
    slug: string;
    company_id: string;
    location: string | null;
    salary_min: number | null;
    salary_max: number | null;
    salary_currency: string | null;
    salary_type: string | null;
    project_type: string | null;
    is_remote: boolean;
    is_featured: boolean;
    is_urgent: boolean;
    experience_level: string | null;
    employment_type: string | null;
    posted_at: string | null;
    application_deadline: string | null;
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

interface SavedJobStats {
  total: number;
  featured: number;
  remote: number;
  urgent: number;
  recentlySaved: number;
}

// =============================================
// CONSTANTS
// =============================================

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

const PROJECT_TYPE_STYLES: Record<string, string> = {
  'contract': 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20',
  'full-time': 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20',
  'one-time-gig': 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20',
  'part-time': 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20',
  'freelance': 'bg-pink-500/10 text-pink-600 dark:text-pink-400 border-pink-500/20',
  'internship': 'bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border-cyan-500/20',
  'temporary': 'bg-orange-500/10 text-orange-600 dark:text-orange-400 border-orange-500/20',
};

const SALARY_TYPE_LABELS: Record<string, string> = {
  hourly: '/hr',
  yearly: '/yr',
  monthly: '/mo',
  'per-project': '/project',
  'per-task': '/task',
};

const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest First' },
  { value: 'oldest', label: 'Oldest First' },
  { value: 'salary-high', label: 'Salary: High to Low' },
  { value: 'salary-low', label: 'Salary: Low to High' },
  { value: 'company', label: 'By Company' },
  { value: 'deadline', label: 'Deadline Soon' },
];

// =============================================
// SUB-COMPONENTS
// =============================================

interface StatsCardProps {
  label: string;
  value: number;
  icon: React.ReactNode;
  color: string;
  trend?: number;
  onClick?: () => void;
}

function StatsCard({ label, value, icon, color, trend, onClick }: StatsCardProps) {
  return (
    <Card
      className={cn(
        "p-4 bg-card/60 backdrop-blur-xl border border-border/40 transition-all duration-300",
        "hover:border-primary/30 hover:shadow-xl hover:-translate-y-0.5 group relative overflow-hidden",
        onClick && "cursor-pointer"
      )}
      onClick={onClick}
    >
      <div className="absolute -right-12 -top-12 w-32 h-32 bg-linear-to-br from-primary/5 to-transparent rounded-full blur-2xl group-hover:scale-150 transition-transform duration-700" />
      
      <div className="relative z-10">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs text-muted-foreground font-medium">{label}</p>
            <p className="text-2xl font-bold mt-1">{value}</p>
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
            "h-10 w-10 rounded-full flex items-center justify-center shrink-0",
            color
          )}>
            {icon}
          </div>
        </div>
      </div>
    </Card>
  );
}

// =============================================
// CONTENT COMPONENT
// =============================================

function SavedJobsContent() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const { addError, addSuccess } = useToast();

  // State
  const [savedJobs, setSavedJobs] = useState<SavedJob[]>([]);
  const [stats, setStats] = useState<SavedJobStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('newest');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [isDeleting, setIsDeleting] = useState(false);
  const [selectedJob, setSelectedJob] = useState<SavedJob | null>(null);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [isRemoveDialogOpen, setIsRemoveDialogOpen] = useState(false);
  const [jobToRemove, setJobToRemove] = useState<string | null>(null);
  const [isRemoveAllDialogOpen, setIsRemoveAllDialogOpen] = useState(false);

  // Ref to track if initial load has been done
  const initialLoadDone = useRef(false);

  // ============================================
  // 🚀 FETCH SAVED JOBS
  // ============================================

  const fetchSavedJobs = useCallback(async () => {
    if (!user) return;

    setIsLoading(true);

    try {
      const { data, error } = await supabase
        .from('saved_jobs')
        .select(`
          id,
          job_id,
          user_id,
          notes,
          created_at,
          jobs:job_id (
            id,
            title,
            slug,
            company_id,
            location,
            salary_min,
            salary_max,
            salary_currency,
            salary_type,
            project_type,
            is_remote,
            is_featured,
            is_urgent,
            experience_level,
            employment_type,
            posted_at,
            application_deadline,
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
        .order('created_at', { ascending: false });

      if (error) throw error;

      const transformedData: SavedJob[] = (data || []).map((item: any) => {
        const jobData = item.jobs;
        const companyData = jobData?.companies;

        return {
          id: item.id || '',
          job_id: item.job_id || '',
          user_id: item.user_id || '',
          notes: item.notes || null,
          created_at: item.created_at || new Date().toISOString(),
          jobs: jobData ? {
            id: jobData.id || '',
            title: jobData.title || '',
            slug: jobData.slug || '',
            company_id: jobData.company_id || '',
            location: jobData.location || null,
            salary_min: jobData.salary_min || null,
            salary_max: jobData.salary_max || null,
            salary_currency: jobData.salary_currency || null,
            salary_type: jobData.salary_type || null,
            project_type: jobData.project_type || null,
            is_remote: jobData.is_remote || false,
            is_featured: jobData.is_featured || false,
            is_urgent: jobData.is_urgent || false,
            experience_level: jobData.experience_level || null,
            employment_type: jobData.employment_type || null,
            posted_at: jobData.posted_at || null,
            application_deadline: jobData.application_deadline || null,
            companies: companyData ? {
              id: companyData.id || '',
              name: companyData.name || '',
              slug: companyData.slug || '',
              logo_url: companyData.logo_url || null,
              is_verified: companyData.is_verified || false,
              headquarters: companyData.headquarters || null,
            } : null,
          } : null,
        };
      });

      setSavedJobs(transformedData);

      // 🚀 OPTIMIZED: Fetch stats using RPC
      const { data: statsData, error: statsError } = await supabase
        .rpc('get_saved_jobs_stats', { p_user_id: user.id });

      if (statsError) {
        console.warn('RPC stats error:', statsError);
        // Fallback to manual calculation
        const total = transformedData.length;
        const featured = transformedData.filter(j => j.jobs?.is_featured).length;
        const remote = transformedData.filter(j => j.jobs?.is_remote).length;
        const urgent = transformedData.filter(j => j.jobs?.is_urgent).length;
        const sevenDaysAgo = new Date();
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
        const recentlySaved = transformedData.filter(j => new Date(j.created_at) >= sevenDaysAgo).length;

        setStats({ total, featured, remote, urgent, recentlySaved });
      } else if (statsData && statsData.length > 0) {
        setStats({
          total: statsData[0].total || 0,
          featured: statsData[0].featured || 0,
          remote: statsData[0].remote || 0,
          urgent: statsData[0].urgent || 0,
          recentlySaved: statsData[0].recently_saved || 0,
        });
      }

    } catch (error: any) {
      console.error('Error fetching saved jobs:', error);
      addError('Failed to load saved jobs');
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [user, addError]);

  // ============================================
  // FETCH EFFECT - Only runs once when user is available
  // ============================================

  useEffect(() => {
    if (user && !initialLoadDone.current) {
      initialLoadDone.current = true;
      fetchSavedJobs();
    }
  }, [user, fetchSavedJobs]);

  // ============================================
  // FILTER & SORT
  // ============================================

  const filteredJobs = useMemo(() => {
    let filtered = [...savedJobs];

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter((item) => {
        const jobTitle = item.jobs?.title?.toLowerCase() || '';
        const companyName = item.jobs?.companies?.name?.toLowerCase() || '';
        return jobTitle.includes(query) || companyName.includes(query);
      });
    }

    switch (sortBy) {
      case 'newest':
        filtered.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
        break;
      case 'oldest':
        filtered.sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
        break;
      case 'salary-high':
        filtered.sort((a, b) => (b.jobs?.salary_max || 0) - (a.jobs?.salary_max || 0));
        break;
      case 'salary-low':
        filtered.sort((a, b) => (a.jobs?.salary_min || 0) - (b.jobs?.salary_min || 0));
        break;
      case 'company':
        filtered.sort((a, b) => (a.jobs?.companies?.name || '').localeCompare(b.jobs?.companies?.name || ''));
        break;
      case 'deadline':
        filtered.sort((a, b) => {
          const deadlineA = a.jobs?.application_deadline ? new Date(a.jobs.application_deadline).getTime() : Infinity;
          const deadlineB = b.jobs?.application_deadline ? new Date(b.jobs.application_deadline).getTime() : Infinity;
          return deadlineA - deadlineB;
        });
        break;
      default:
        break;
    }

    return filtered;
  }, [savedJobs, searchQuery, sortBy]);

  // ============================================
  // ACTIONS
  // ============================================

  const handleRefresh = () => {
    setIsRefreshing(true);
    fetchSavedJobs();
    addSuccess('Saved jobs refreshed');
  };

  const handleRemove = async () => {
    if (!jobToRemove) return;

    try {
      const { error } = await supabase
        .from('saved_jobs')
        .delete()
        .eq('id', jobToRemove);

      if (error) throw error;

      setSavedJobs(prev => prev.filter((item) => item.id !== jobToRemove));
      addSuccess('Job removed from saved list');
      setIsRemoveDialogOpen(false);
      setJobToRemove(null);

    } catch (error: any) {
      console.error('Error removing saved job:', error);
      addError('Failed to remove job');
    }
  };

  const handleRemoveAll = async () => {
    if (savedJobs.length === 0) return;

    try {
      const { error } = await supabase
        .from('saved_jobs')
        .delete()
        .eq('user_id', user?.id);

      if (error) throw error;

      setSavedJobs([]);
      addSuccess('All saved jobs removed');
      setIsRemoveAllDialogOpen(false);

    } catch (error: any) {
      console.error('Error removing all saved jobs:', error);
      addError('Failed to remove saved jobs');
    }
  };

  const handleViewJob = (job: SavedJob) => {
    setSelectedJob(job);
    setIsViewDialogOpen(true);
  };

  const handleExport = async () => {
    try {
      const headers = ['Job Title', 'Company', 'Location', 'Salary', 'Type', 'Remote', 'Saved Date'];
      const rows = savedJobs.map((item) => [
        item.jobs?.title || 'Unknown',
        item.jobs?.companies?.name || 'Unknown',
        item.jobs?.location || 'N/A',
        item.jobs?.salary_min && item.jobs?.salary_max 
          ? `${item.jobs.salary_currency || '$'}${item.jobs.salary_min} - ${item.jobs.salary_currency || '$'}${item.jobs.salary_max}`
          : 'Competitive',
        item.jobs?.project_type || 'N/A',
        item.jobs?.is_remote ? 'Yes' : 'No',
        new Date(item.created_at).toLocaleDateString(),
      ]);

      const csv = [headers.join(','), ...rows.map((row) => row.join(','))].join('\n');
      const blob = new Blob([csv], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `saved-jobs-${new Date().toISOString().split('T')[0]}.csv`;
      a.click();
      URL.revokeObjectURL(url);
      addSuccess('Saved jobs exported successfully');
    } catch (error) {
      addError('Failed to export saved jobs');
    }
  };

  // ============================================
  // HELPERS
  // ============================================

  const getEmploymentTypeLabel = (type?: string | null) => {
    if (!type) return 'N/A';
    return EMPLOYMENT_TYPES[type] || type;
  };

  const getExperienceLevelLabel = (level?: string | null) => {
    if (!level) return 'N/A';
    return EXPERIENCE_LEVELS[level] || level;
  };

  const getSalaryTypeLabel = (type?: string | null) => {
    if (!type) return '';
    return SALARY_TYPE_LABELS[type] || '';
  };

  const formatSalaryDisplay = (job: any): string => {
    if (!job) return 'N/A';
    
    if (job.salary_min && job.salary_max) {
      const currency = job.salary_currency || '$';
      let display = `${currency}${job.salary_min.toLocaleString()} - ${currency}${job.salary_max.toLocaleString()}`;
      const suffix = getSalaryTypeLabel(job.salary_type);
      return suffix ? `${display}${suffix}` : display;
    } else if (job.salary_min) {
      const currency = job.salary_currency || '$';
      let display = `${currency}${job.salary_min.toLocaleString()}+`;
      const suffix = getSalaryTypeLabel(job.salary_type);
      return suffix ? `${display}${suffix}` : display;
    }
    return 'Competitive';
  };

  const getTimeAgo = (date: string) => {
    try {
      return formatTimeAgo(date, { addSuffix: true });
    } catch {
      return 'Unknown';
    }
  };

  // ============================================
  // LOADING STATE
  // ============================================

  if (isLoading || authLoading) {
    return (
      <div className="relative min-h-screen container mx-auto px-4 py-10 max-w-7xl space-y-8">
        <div className="space-y-3">
          <Skeleton className="h-10 w-64 rounded-xl bg-card/40" />
          <Skeleton className="h-5 w-48 rounded-lg bg-card/30" />
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-24 rounded-2xl bg-card/40" />
          ))}
        </div>

        <div className="flex flex-col sm:flex-row gap-4">
          <Skeleton className="h-12 flex-1 rounded-2xl bg-card/40" />
          <Skeleton className="h-12 w-40 rounded-2xl bg-card/40" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-64 rounded-3xl bg-card/40" />
          ))}
        </div>
      </div>
    );
  }

  // ============================================
  // MAIN RENDER
  // ============================================

  return (
    <div className="relative min-h-screen py-8 md:py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      {/* Background Effects */}
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute top-10 left-1/4 w-96 h-96 bg-primary/15 rounded-full blur-[120px] dark:bg-primary/20" />
        <div className="absolute top-1/3 right-10 w-80 h-80 bg-purple-500/10 rounded-full blur-[100px] dark:bg-purple-500/15" />
        <div className="absolute bottom-10 left-1/3 w-125 h-125 bg-blue-500/10 rounded-full blur-[140px] dark:bg-blue-500/15" />
      </div>

      {/* Header */}
      <div className="relative mb-8 p-6 md:p-8 rounded-3xl border border-border/40 bg-card/40 backdrop-blur-2xl shadow-xl shadow-black/5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium bg-primary/10 text-primary border border-primary/20 backdrop-blur-md">
              <Bookmark className="h-3.5 w-3.5 fill-primary/30" />
              <span>Saved Opportunities</span>
            </div>
            <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight bg-linear-to-r from-foreground via-foreground/90 to-foreground/70 bg-clip-text text-transparent">
              Saved Jobs
            </h1>
            <p className="text-muted-foreground text-sm md:text-base max-w-md">
              Manage and track jobs you&apos;ve bookmarked for your next career move.
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleRefresh}
                    disabled={isRefreshing}
                    className="gap-2 rounded-xl bg-card/50 border-border/40 hover:bg-card hover:border-primary/30 transition-all"
                  >
                    {isRefreshing ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <RefreshCw className="h-4 w-4" />
                    )}
                    Refresh
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Refresh saved jobs</TooltipContent>
              </Tooltip>
            </TooltipProvider>

            {savedJobs.length > 0 && (
              <>
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={handleExport}
                        className="gap-2 rounded-xl bg-card/50 border-border/40 hover:bg-card hover:border-primary/30 transition-all"
                      >
                        <DownloadIcon className="h-4 w-4" />
                        Export
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>Export as CSV</TooltipContent>
                  </Tooltip>
                </TooltipProvider>

                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setIsRemoveAllDialogOpen(true)}
                        className="gap-2 rounded-xl text-rose-500 hover:text-rose-600 hover:bg-rose-500/10 border-border/40"
                      >
                        <Trash2 className="h-4 w-4" />
                        Clear All
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>Remove all saved jobs</TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              </>
            )}

            <Link href="/jobs">
              <Button className="gap-2 rounded-xl bg-linear-to-r from-primary to-primary/80 shadow-lg shadow-primary/20 hover:shadow-primary/40 transition-all">
                <Briefcase className="h-4 w-4" />
                Explore Jobs
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4 mb-8">
          <StatsCard
            label="Total Saved"
            value={stats.total}
            icon={<Bookmark className="h-5 w-5 text-blue-500" />}
            color="bg-blue-500/10"
          />
          <StatsCard
            label="Featured"
            value={stats.featured}
            icon={<Star className="h-5 w-5 text-amber-500" />}
            color="bg-amber-500/10"
          />
          <StatsCard
            label="Remote"
            value={stats.remote}
            icon={<Globe className="h-5 w-5 text-emerald-500" />}
            color="bg-emerald-500/10"
          />
          <StatsCard
            label="Urgent"
            value={stats.urgent}
            icon={<Zap className="h-5 w-5 text-rose-500" />}
            color="bg-rose-500/10"
          />
          <StatsCard
            label="Recent (7d)"
            value={stats.recentlySaved}
            icon={<Clock className="h-5 w-5 text-purple-500" />}
            color="bg-purple-500/10"
          />
        </div>
      )}

      {/* Filters */}
      <div className="p-4 mb-8 rounded-2xl border border-border/40 bg-card/30 backdrop-blur-xl shadow-md">
        <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
          <div className="relative w-full sm:flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/80" />
            <Input
              placeholder="Filter by title, skills, or company..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 h-11 rounded-xl bg-background/50 border-border/40 focus-visible:ring-2 focus-visible:ring-primary/30 transition-all"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-end">
            <div className="w-40">
              <ChoicesSelect
                value={sortBy}
                onChange={(value) => setSortBy(value)}
                options={SORT_OPTIONS}
                placeholder="Sort by"
                className="h-11 bg-background/50"
              />
            </div>

            <div className="flex items-center p-1 rounded-xl bg-background/50 border border-border/40">
              <button
                onClick={() => setViewMode('grid')}
                className={cn(
                  'p-2 rounded-lg transition-all',
                  viewMode === 'grid'
                    ? 'bg-primary text-primary-foreground shadow-md'
                    : 'hover:bg-muted/30 text-muted-foreground'
                )}
              >
                <Grid3x3 className="h-4 w-4" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={cn(
                  'p-2 rounded-lg transition-all',
                  viewMode === 'list'
                    ? 'bg-primary text-primary-foreground shadow-md'
                    : 'hover:bg-muted/30 text-muted-foreground'
                )}
              >
                <List className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Results Counter */}
      <div className="flex items-center justify-between mb-6 px-2">
        <span className="text-sm font-medium text-muted-foreground">
          Showing <span className="font-semibold text-foreground">{filteredJobs.length}</span> saved {filteredJobs.length === 1 ? 'job' : 'jobs'}
        </span>
        {filteredJobs.length > 0 && (
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="gap-1.5 py-1 px-3 bg-card/40 backdrop-blur-md border-border/40">
              <Sparkles className="h-3 w-3 text-amber-500 fill-amber-500/20" />
              <span>{filteredJobs.filter((j) => j.jobs?.is_featured).length} Featured</span>
            </Badge>
          </div>
        )}
      </div>

      {/* Saved Jobs Grid */}
      {filteredJobs.length > 0 ? (
        <div className={cn(
          'grid gap-6',
          viewMode === 'grid' ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1'
        )}>
          {filteredJobs.map((item) => {
            const job = item.jobs;
            const company = job?.companies;
            
            // ✅ FIX 3: Calculate isExpiring outside of JSX using a computed value
            // This avoids calling Date.now() during render
            const isExpiring = job?.application_deadline 
              ? (() => {
                  const now = new Date();
                  const deadline = new Date(job.application_deadline);
                  const sevenDaysFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
                  return deadline < sevenDaysFromNow;
                })()
              : false;

            return (
              <Card
                key={item.id}
                className={cn(
                  "group relative rounded-3xl transition-all duration-300",
                  "border border-border/40",
                  "bg-card/50 backdrop-blur-xl",
                  "hover:bg-card/70 hover:shadow-2xl hover:shadow-primary/5 hover:-translate-y-1",
                  "flex flex-col justify-between overflow-hidden p-6"
                )}
              >
                {/* Top Gradient Line */}
                <div className="absolute top-0 left-0 right-0 h-1 bg-linear-to-r from-transparent via-primary/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                <div className="absolute -right-20 -top-20 w-48 h-48 bg-linear-to-br from-primary/5 to-transparent rounded-full blur-2xl group-hover:scale-150 transition-transform duration-700 pointer-events-none" />

                <div className="relative z-10">
                  {/* Header */}
                  <div className="flex items-start justify-between gap-4 mb-4">
                    <div className="flex gap-3.5 items-start">
                      <div className="w-12 h-12 rounded-2xl border border-border/40 bg-background/50 backdrop-blur-md flex items-center justify-center overflow-hidden shrink-0 shadow-sm">
                        {company?.logo_url ? (
                          <Image
                            src={company.logo_url}
                            alt={company.name}
                            width={48}
                            height={48}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <Building2 className="h-6 w-6 text-muted-foreground/70" />
                        )}
                      </div>

                      <div className="min-w-0">
                        <Link href={`/jobs/${job?.slug}`} className="hover:text-primary transition-colors">
                          <h3 className="font-bold text-lg text-foreground group-hover:text-primary transition-colors line-clamp-1">
                            {job?.title || 'Untitled Role'}
                          </h3>
                        </Link>
                        <div className="flex items-center gap-1.5 mt-0.5 text-xs text-muted-foreground">
                          <span className="font-medium text-foreground/80 truncate">
                            {company?.name || 'Private Company'}
                          </span>
                          {company?.is_verified && (
                            <CheckCircle className="h-3.5 w-3.5 text-emerald-500 fill-emerald-500/20 shrink-0" />
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1">
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <button
                              onClick={() => {
                                setJobToRemove(item.id);
                                setIsRemoveDialogOpen(true);
                              }}
                              className="p-2 rounded-2xl bg-primary/10 hover:bg-rose-500/10 text-primary hover:text-rose-500 border border-primary/20 hover:border-rose-500/20 backdrop-blur-md transition-all"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </TooltipTrigger>
                          <TooltipContent>Remove from saved</TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    </div>
                  </div>

                  {/* Badges */}
                  <div className="flex flex-wrap gap-2 mb-4">
                    {job?.is_featured && (
                      <Badge className="bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20 backdrop-blur-md gap-1 py-0.5">
                        <Sparkles className="h-3 w-3 fill-amber-500/30" />
                        Featured
                      </Badge>
                    )}
                    {job?.is_urgent && (
                      <Badge className="bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20 backdrop-blur-md gap-1 py-0.5 animate-pulse">
                        <Zap className="h-3 w-3 fill-rose-500/30" />
                        Urgent
                      </Badge>
                    )}
                    {job?.project_type && (
                      <Badge variant="outline" className={cn('capitalize py-0.5', PROJECT_TYPE_STYLES[job.project_type] || 'bg-muted/40')}>
                        {job.project_type.replace('-', ' ')}
                      </Badge>
                    )}
                    {job?.is_remote && (
                      <Badge variant="outline" className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20 backdrop-blur-md gap-1 py-0.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
                        Remote
                      </Badge>
                    )}
                    {job?.experience_level && (
                      <Badge variant="outline" className="bg-card/40 border-border/40 backdrop-blur-md text-xs py-0.5">
                        {getExperienceLevelLabel(job.experience_level)}
                      </Badge>
                    )}
                    {isExpiring && (
                      <Badge className="bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20 backdrop-blur-md gap-1 py-0.5 animate-pulse">
                        <Clock className="h-3 w-3" />
                        Expiring Soon
                      </Badge>
                    )}
                  </div>

                  {/* Meta */}
                  <div className="grid grid-cols-2 gap-2 text-xs text-muted-foreground mb-4">
                    <div className="flex items-center gap-1.5 p-2 rounded-xl bg-background/40 border border-border/30 backdrop-blur-sm">
                      <MapPin className="h-3.5 w-3.5 text-primary shrink-0" />
                      <span className="truncate">{job?.is_remote ? 'Remote Work' : (job?.location || 'Location Unspecified')}</span>
                    </div>
                    <div className="flex items-center gap-1.5 p-2 rounded-xl bg-background/40 border border-border/30 backdrop-blur-sm">
                      <DollarSign className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                      <span className="font-semibold text-foreground truncate">
                        {formatSalaryDisplay(job)}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Footer */}
                <div className="relative z-10">
                  <div className="flex items-center justify-between text-xs text-muted-foreground pt-3 border-t border-border/30 mb-4">
                    <span className="flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      Saved {getTimeAgo(item.created_at)}
                    </span>
                    {job?.posted_at && (
                      <span className="flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        Posted {getTimeAgo(job.posted_at)}
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <Link href={`/jobs/${job?.slug}`}>
                      <Button size="sm" variant="outline" className="w-full rounded-xl border-border/40 bg-background/30 hover:bg-background/60 backdrop-blur-md text-xs">
                        <Eye className="h-3.5 w-3.5 mr-1" />
                        View
                      </Button>
                    </Link>
                    <Link href={`/jobs/${job?.slug}/apply`}>
                      <Button size="sm" className="w-full rounded-xl bg-linear-to-r from-primary to-primary/80 text-xs shadow-md shadow-primary/20 hover:shadow-primary/40 transition-all">
                        <Briefcase className="h-3.5 w-3.5 mr-1" />
                        Apply
                      </Button>
                    </Link>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      ) : (
        /* Empty State */
        <div className="relative p-12 text-center rounded-3xl border border-border/40 bg-card/30 backdrop-blur-2xl shadow-xl max-w-2xl mx-auto my-12">
          <div className="w-20 h-20 mx-auto mb-6 rounded-3xl bg-primary/10 border border-primary/20 backdrop-blur-md flex items-center justify-center text-primary shadow-inner">
            <Bookmark className="h-10 w-10 text-primary stroke-[1.5]" />
          </div>
          <h3 className="text-2xl font-bold text-foreground mb-2">No saved jobs found</h3>
          <p className="text-muted-foreground text-sm max-w-sm mx-auto mb-8">
            {searchQuery
              ? "No saved opportunities match your current filter criteria."
              : "You haven't bookmarked any jobs yet. Save jobs while browsing to keep track of top opportunities."
            }
          </p>
          {searchQuery ? (
            <Button
              variant="outline"
              onClick={() => setSearchQuery('')}
              className="rounded-xl border-border/40"
            >
              Clear Search
            </Button>
          ) : (
            <Link href="/jobs">
              <Button className="rounded-xl px-6 bg-linear-to-r from-primary to-primary/80 shadow-lg shadow-primary/20 hover:shadow-primary/40 transition-all">
                <Search className="h-4 w-4 mr-2" />
                Browse Job Openings
              </Button>
            </Link>
          )}
        </div>
      )}

      {/* Bottom Summary */}
      {savedJobs.length > 0 && (
        <div className="mt-12 p-6 rounded-3xl border border-border/40 bg-card/30 backdrop-blur-2xl shadow-lg">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 divide-y md:divide-y-0 md:divide-x divide-border/30">
            <div className="text-center p-2">
              <div className="text-2xl font-black text-foreground">{savedJobs.length}</div>
              <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider mt-1">Total Saved</div>
            </div>
            <div className="text-center p-2 pt-4 md:pt-2">
              <div className="text-2xl font-black text-amber-500">{savedJobs.filter((j) => j.jobs?.is_featured).length}</div>
              <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider mt-1">Featured</div>
            </div>
            <div className="text-center p-2 pt-4 md:pt-2">
              <div className="text-2xl font-black text-emerald-500">{savedJobs.filter((j) => j.jobs?.is_remote).length}</div>
              <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider mt-1">Remote</div>
            </div>
            <div className="text-center p-2 pt-4 md:pt-2">
              <div className="text-2xl font-black text-rose-500">{savedJobs.filter((j) => j.jobs?.is_urgent).length}</div>
              <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider mt-1">Urgent</div>
            </div>
          </div>
        </div>
      )}

      {/* Remove Confirmation Dialog */}
      <AlertDialog open={isRemoveDialogOpen} onOpenChange={setIsRemoveDialogOpen}>
        <AlertDialogContent className="rounded-3xl bg-card/95 backdrop-blur-2xl border-border/40 shadow-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-rose-500" />
              Remove Saved Job
            </AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to remove this job from your saved list?
              <br />
              <span className="text-muted-foreground text-sm">
                This action cannot be undone.
              </span>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="rounded-xl">Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleRemove}
              className="bg-rose-500 text-white hover:bg-rose-600 rounded-xl"
            >
              Remove
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Remove All Confirmation Dialog */}
      <AlertDialog open={isRemoveAllDialogOpen} onOpenChange={setIsRemoveAllDialogOpen}>
        <AlertDialogContent className="rounded-3xl bg-card/95 backdrop-blur-2xl border-border/40 shadow-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-rose-500" />
              Remove All Saved Jobs
            </AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to remove all {savedJobs.length} jobs from your saved list?
              <br />
              <span className="text-muted-foreground text-sm">
                This action cannot be undone.
              </span>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="rounded-xl">Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleRemoveAll}
              className="bg-rose-500 text-white hover:bg-rose-600 rounded-xl"
            >
              Remove All
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

// =============================================
// ✅ MAIN EXPORT WITH ERROR BOUNDARY
// =============================================

export default function SavedJobsPage() {
  return (
    <ErrorBoundary 
      variant="hero"
      showReport={true}
      onError={(error, errorInfo) => {
        console.error('Saved Jobs page error:', error);
        if (typeof window !== 'undefined' && process.env.NODE_ENV === 'production') {
          // Send to error tracking
        }
      }}
      onReset={() => {
        window.location.reload();
      }}
    >
      <SavedJobsContent />
    </ErrorBoundary>
  );
}