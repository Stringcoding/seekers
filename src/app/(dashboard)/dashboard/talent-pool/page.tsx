'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

import {
  Users,
  CheckCircle2,
  ShieldCheck,
  Rocket,
  UserCheck,
  UserX,
  Edit3,
  Save,
  Plus,
  X,
  Loader2,
  Briefcase,
  Globe,
  ArrowRight,
  Zap,
  TrendingUp,
  Mail,
  Eye,
  ArrowUpRight,
  ArrowDownRight,
  RefreshCw,
  AlertCircle,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { ChoicesSelect } from '@/components/ui/choices-select';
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
import { TooltipProvider } from '@/components/ui/tooltip';
import { cn } from '@/lib/utils/cn';
import { useAuth } from '@/providers/auth-provider';
import { useToast } from '@/providers/toast-provider';
import { createClient } from '@/lib/supabase/client';
import { useCountry } from '@/providers/country-provider';
import { ErrorBoundary } from '@/components/shared/error-boundary';

// =============================================
// SUPABASE CLIENT - Stable reference outside component
// =============================================

const supabase = createClient();

// =============================================
// UTILITY FUNCTIONS
// =============================================

function getInitials(name: string | null | undefined): string {
  if (!name) return 'U';
  return name
    .split(' ')
    .map((word) => word[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

// =============================================
// TYPES
// =============================================

interface Profile {
  id: string;
  full_name: string | null;
  username: string | null;
  country: string | null;
  city: string | null;
  experience_level: string | null;
  current_occupation: string | null;
  employer: string | null;
  skills: string[];
  opt_in_talent_pool: boolean;
  created_at: string;
  updated_at: string;
}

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
}

interface FormData {
  is_active: boolean;
  availability_status: string;
  preferred_roles: string[];
  preferred_countries: string[];
  preferred_employment_types: string[];
  salary_expectation_min: string;
  salary_expectation_max: string;
  salary_currency: string;
  willing_to_relocate: boolean;
  available_from: string;
}

interface TalentPoolStats {
  total_views: number;
  total_invites: number;
  response_rate: number;
  active_since: string;
}

// =============================================
// CONSTANTS - For Choices.js
// =============================================

const AVAILABILITY_STATUS_OPTIONS = [
  { value: 'actively_looking', label: '🔍 Actively Looking' },
  { value: 'open_to_offers', label: '💼 Open to Offers' },
  { value: 'not_looking', label: '⏸️ Not Looking' },
];

const EXPERIENCE_LEVELS = [
  { value: 'entry', label: 'Entry Level' },
  { value: 'junior', label: 'Junior' },
  { value: 'mid', label: 'Mid Level' },
  { value: 'senior', label: 'Senior' },
  { value: 'lead', label: 'Lead' },
  { value: 'manager', label: 'Manager' },
  { value: 'director', label: 'Director' },
];

const EMPLOYMENT_TYPES = [
  { value: 'full-time', label: 'Full-Time' },
  { value: 'part-time', label: 'Part-Time' },
  { value: 'contract', label: 'Contract' },
  { value: 'freelance', label: 'Freelance' },
  { value: 'one-time-gig', label: 'One-Time Gig' },
  { value: 'internship', label: 'Internship' },
];

const ROLE_CATEGORIES = [
  'AI Training',
  'Data Annotation',
  'Prompt Engineering',
  'Machine Learning',
  'Software Engineering',
  'Data Science',
  'NLP',
  'Computer Vision',
  'AI Research',
  'AI Safety',
  'Quality Assurance',
  'UX/UI Design',
  'Content Writing',
  'Translation',
  'Project Management',
  'Product Management',
  'DevOps',
  'Cloud Architecture',
];

const CURRENCY_OPTIONS = [
  { value: 'USD', label: 'USD ($)' },
  { value: 'EUR', label: 'EUR (€)' },
  { value: 'GBP', label: 'GBP (£)' },
  { value: 'NGN', label: 'NGN (₦)' },
  { value: 'CAD', label: 'CAD ($)' },
  { value: 'AUD', label: 'AUD ($)' },
  { value: 'KES', label: 'KES (KSh)' },
  { value: 'ZAR', label: 'ZAR (R)' },
];

// =============================================
// SUB-COMPONENTS (DASHBOARD-ALIGNED)
// =============================================

interface StatsCardProps {
  label: string;
  value: string | number;
  icon: React.ReactNode;
  color: string;
  trend?: number;
  subValue?: string;
}

function StatsCard({ label, value, icon, color, trend, subValue }: StatsCardProps) {
  return (
    <Card
      className={cn(
        'group relative overflow-hidden rounded-2xl border border-border/50 bg-card/60 p-4 shadow-sm backdrop-blur-xl transition-all duration-300 sm:p-5',
        'hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-lg'
      )}
    >
      <div className="pointer-events-none absolute -right-12 -top-12 h-32 w-32 rounded-full bg-linear-to-br from-primary/10 to-transparent blur-2xl transition-transform duration-700 group-hover:scale-150" />

      <div className="relative z-10 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-[10px] font-bold uppercase tracking-[0.12em] text-muted-foreground sm:text-[11px]">
            {label}
          </p>
          <p className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">{value}</p>
          {subValue && (
            <p className="mt-1 truncate text-[11px] text-muted-foreground sm:text-xs">{subValue}</p>
          )}
          {trend !== undefined && (
            <div
              className={cn(
                'mt-1 flex items-center gap-0.5 text-xs font-semibold',
                trend > 0 ? 'text-emerald-500' : 'text-rose-500'
              )}
            >
              {trend > 0 ? (
                <ArrowUpRight className="h-3.5 w-3.5" />
              ) : (
                <ArrowDownRight className="h-3.5 w-3.5" />
              )}
              <span>{Math.abs(trend)}%</span>
            </div>
          )}
        </div>
        <div
          className={cn(
            'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border transition-transform duration-300 group-hover:scale-110',
            color
          )}
        >
          {icon}
        </div>
      </div>
    </Card>
  );
}

function SectionHeader({
  icon,
  title,
  description,
  action,
}: {
  icon: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-border/40 pb-4">
      <div className="flex min-w-0 items-start gap-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-primary/20 bg-primary/10 text-primary">
          {icon}
        </div>
        <div className="min-w-0">
          <h3 className="truncate text-sm font-bold tracking-tight sm:text-base">{title}</h3>
          {description && (
            <p className="mt-0.5 text-[11px] text-muted-foreground sm:text-xs">{description}</p>
          )}
        </div>
      </div>
      {action}
    </div>
  );
}

// =============================================
// CONTENT COMPONENT
// =============================================

function TalentPoolContent() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const { addError, addSuccess } = useToast();
  const { selectedCountry } = useCountry();

  // State
  const [profile, setProfile] = useState<Profile | null>(null);
  const [talentPoolEntry, setTalentPoolEntry] = useState<TalentPoolEntry | null>(null);
  const [stats, setStats] = useState<TalentPoolStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isOptingIn, setIsOptingIn] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [showOptOutDialog, setShowOptOutDialog] = useState(false);

  // Form state
  const [formData, setFormData] = useState<FormData>({
    is_active: false,
    availability_status: 'actively_looking',
    preferred_roles: [],
    preferred_countries: [],
    preferred_employment_types: [],
    salary_expectation_min: '',
    salary_expectation_max: '',
    salary_currency: 'USD',
    willing_to_relocate: false,
    available_from: '',
  });

  // Tag inputs state
  const [newRole, setNewRole] = useState('');
  const [newCountry, setNewCountry] = useState('');

  // Ref to track if data has been fetched
  const dataFetched = useRef(false);

  // ============================================
  // FETCH DATA
  // ============================================

  const fetchTalentPoolData = useCallback(async () => {
    if (!user) return;

    setIsLoading(true);

    try {
      // Fetch profile
      const { data: profileData, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();

      if (profileError) throw profileError;
      setProfile(profileData);

      // Fetch talent pool entry
      const { data: talentData, error: talentError } = await supabase
        .from('talent_pool_entries')
        .select('*')
        .eq('user_id', user.id)
        .single();

      if (talentError && talentError.code !== 'PGRST116') throw talentError;

      if (talentData) {
        setTalentPoolEntry(talentData);
        setFormData({
          is_active: talentData.is_active || false,
          availability_status: talentData.availability_status || 'actively_looking',
          preferred_roles: talentData.preferred_roles || [],
          preferred_countries: talentData.preferred_countries || [],
          preferred_employment_types: talentData.preferred_employment_types || [],
          salary_expectation_min: talentData.salary_expectation_min?.toString() || '',
          salary_expectation_max: talentData.salary_expectation_max?.toString() || '',
          salary_currency: talentData.salary_currency || 'USD',
          willing_to_relocate: talentData.willing_to_relocate || false,
          available_from: talentData.available_from || '',
        });
      } else {
        // Pre-fill country from profile
        setFormData((prev) => ({
          ...prev,
          preferred_countries: profileData?.country ? [profileData.country] : [],
        }));
      }

      // Fetch stats
      const { data: statsData, error: statsError } = await supabase
        .rpc('get_talent_pool_stats', { p_user_id: user.id });

      if (statsError) {
        console.warn('RPC stats error:', statsError);
        setStats({
          total_views: 0,
          total_invites: 0,
          response_rate: 0,
          active_since: talentData?.created_at || new Date().toISOString(),
        });
      } else if (statsData && statsData.length > 0) {
        setStats({
          total_views: statsData[0].total_views || 0,
          total_invites: statsData[0].total_invites || 0,
          response_rate: statsData[0].response_rate || 0,
          active_since: statsData[0].active_since || talentData?.created_at || new Date().toISOString(),
        });
      } else {
        setStats({
          total_views: 0,
          total_invites: 0,
          response_rate: 0,
          active_since: talentData?.created_at || new Date().toISOString(),
        });
      }

      dataFetched.current = true;
    } catch (error: any) {
      console.error('Error fetching talent pool data:', error);
      addError('Failed to load talent pool data');
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [user, addError]);

  useEffect(() => {
    if (user && !dataFetched.current) {
      fetchTalentPoolData();
    }
  }, [user, fetchTalentPoolData]);

  // ============================================
  // HANDLE OPT-IN
  // ============================================

  const handleOptIn = async () => {
    setIsOptingIn(true);

    try {
      const { data, error } = await supabase
        .rpc('upsert_talent_pool_entry', {
          p_user_id: user?.id,
          p_is_active: true,
          p_availability_status: formData.availability_status,
          p_preferred_roles: formData.preferred_roles,
          p_preferred_countries: formData.preferred_countries,
          p_preferred_employment_types: formData.preferred_employment_types,
          p_salary_expectation_min: formData.salary_expectation_min
            ? parseFloat(formData.salary_expectation_min)
            : null,
          p_salary_expectation_max: formData.salary_expectation_max
            ? parseFloat(formData.salary_expectation_max)
            : null,
          p_salary_currency: formData.salary_currency,
          p_willing_to_relocate: formData.willing_to_relocate,
          p_available_from: formData.available_from || null,
        });

      if (error) throw error;

      setProfile((prev) => (prev ? { ...prev, opt_in_talent_pool: true } : null));
      setFormData((prev) => ({ ...prev, is_active: true }));

      addSuccess('🎉 You are now live in the Talent Pool!');
      dataFetched.current = false;
      fetchTalentPoolData();
    } catch (error: any) {
      console.error('Error opting into talent pool:', error);
      addError('Failed to join talent pool');
    } finally {
      setIsOptingIn(false);
    }
  };

  // ============================================
  // HANDLE OPT-OUT
  // ============================================

  const handleOptOut = async () => {
    setIsSaving(true);

    try {
      const { data, error } = await supabase
        .rpc('upsert_talent_pool_entry', {
          p_user_id: user?.id,
          p_is_active: false,
          p_availability_status: formData.availability_status,
          p_preferred_roles: formData.preferred_roles,
          p_preferred_countries: formData.preferred_countries,
          p_preferred_employment_types: formData.preferred_employment_types,
          p_salary_expectation_min: formData.salary_expectation_min
            ? parseFloat(formData.salary_expectation_min)
            : null,
          p_salary_expectation_max: formData.salary_expectation_max
            ? parseFloat(formData.salary_expectation_max)
            : null,
          p_salary_currency: formData.salary_currency,
          p_willing_to_relocate: formData.willing_to_relocate,
          p_available_from: formData.available_from || null,
        });

      if (error) throw error;

      setProfile((prev) => (prev ? { ...prev, opt_in_talent_pool: false } : null));
      setFormData((prev) => ({ ...prev, is_active: false }));
      addSuccess('Your profile is now hidden from the Talent Pool');
      setShowOptOutDialog(false);
      dataFetched.current = false;
      fetchTalentPoolData();
    } catch (error: any) {
      console.error('Error opting out:', error);
      addError('Failed to update talent pool visibility');
    } finally {
      setIsSaving(false);
    }
  };

  // ============================================
  // HANDLE SAVE PREFERENCES
  // ============================================

  const handleSavePreferences = async () => {
    setIsSaving(true);

    try {
      const { data, error } = await supabase
        .rpc('upsert_talent_pool_entry', {
          p_user_id: user?.id,
          p_is_active: true,
          p_availability_status: formData.availability_status,
          p_preferred_roles: formData.preferred_roles,
          p_preferred_countries: formData.preferred_countries,
          p_preferred_employment_types: formData.preferred_employment_types,
          p_salary_expectation_min: formData.salary_expectation_min
            ? parseFloat(formData.salary_expectation_min)
            : null,
          p_salary_expectation_max: formData.salary_expectation_max
            ? parseFloat(formData.salary_expectation_max)
            : null,
          p_salary_currency: formData.salary_currency,
          p_willing_to_relocate: formData.willing_to_relocate,
          p_available_from: formData.available_from || null,
        });

      if (error) throw error;

      addSuccess('Preferences updated successfully!');
      setIsEditing(false);
      dataFetched.current = false;
      fetchTalentPoolData();
    } catch (error: any) {
      console.error('Error saving preferences:', error);
      addError('Failed to save preferences');
    } finally {
      setIsSaving(false);
    }
  };

  // ============================================
  // TAG HANDLERS
  // ============================================

  const addTag = (
    type: 'preferred_roles' | 'preferred_countries' | 'preferred_employment_types',
    value: string
  ) => {
    const trimmed = value.trim();
    if (!trimmed || formData[type]?.includes(trimmed)) return;

    setFormData((prev) => ({
      ...prev,
      [type]: [...(prev[type] || []), trimmed],
    }));

    if (type === 'preferred_roles') setNewRole('');
    if (type === 'preferred_countries') setNewCountry('');
  };

  const removeTag = (
    type: 'preferred_roles' | 'preferred_countries' | 'preferred_employment_types',
    value: string
  ) => {
    setFormData((prev) => ({
      ...prev,
      [type]: prev[type].filter((item: string) => item !== value),
    }));
  };

  const handleManualRefresh = () => {
    setIsRefreshing(true);
    dataFetched.current = false;
    fetchTalentPoolData();
    addSuccess('Refreshed');
  };

  // ============================================
  // LOADING STATE (DASHBOARD-ALIGNED)
  // ============================================

  if (isLoading || authLoading) {
    return (
      <div className="space-y-6 pb-12 animate-pulse">
        <Skeleton className="h-12 w-64 rounded-xl" />
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
          {[...Array(3)].map((_, i) => (
            <Skeleton key={i} className="h-32 rounded-2xl" />
          ))}
        </div>
        <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
          <Skeleton className="h-96 rounded-2xl" />
          <Skeleton className="h-96 rounded-2xl" />
        </div>
      </div>
    );
  }

  // ============================================
  // MAIN RENDER
  // ============================================

  return (
    <TooltipProvider>
      <div className="space-y-6 pb-12">
        {/* HEADER */}
        <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-1">
            <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl lg:text-4xl">
              Talent{' '}
              <span className="bg-linear-to-r from-primary to-purple-500 bg-clip-text text-transparent">
                Pool
              </span>
            </h1>
            <p className="text-xs text-muted-foreground sm:text-sm">
              Position yourself directly in front of hiring teams and inbound opportunities.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {profile?.opt_in_talent_pool && (
              <>
                <Badge className="h-10 gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/15 px-3.5 text-xs font-bold text-emerald-400">
                  <span className="relative flex h-2 w-2">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
                  </span>
                  Live in Pool
                </Badge>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowOptOutDialog(true)}
                  disabled={isSaving}
                  className="h-10 gap-2 rounded-xl border-border/60 hover:border-rose-500/40 hover:bg-rose-500/10 hover:text-rose-400"
                >
                  {isSaving ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <UserX className="h-4 w-4" />
                  )}
                  <span className="hidden sm:inline">Pause</span>
                </Button>
              </>
            )}

            <Button
              variant="outline"
              size="sm"
              onClick={handleManualRefresh}
              disabled={isRefreshing}
              className="h-10 gap-2 rounded-xl"
            >
              {isRefreshing ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <RefreshCw className="h-4 w-4" />
              )}
              <span className="hidden sm:inline">Refresh</span>
            </Button>
          </div>
        </header>

        {/* ================= OPT-IN VIEW (WHEN NOT IN POOL) ================= */}
        {!profile?.opt_in_talent_pool ? (
          <div className="space-y-6">
            {/* Value Proposition Row */}
            <section className="grid gap-4 md:grid-cols-3">
              <Card className="group relative overflow-hidden rounded-2xl border border-border/50 bg-card/60 p-5 shadow-sm backdrop-blur-xl transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-lg">
                <div className="pointer-events-none absolute -right-12 -top-12 h-32 w-32 rounded-full bg-linear-to-br from-primary/10 to-transparent blur-2xl transition-transform duration-700 group-hover:scale-150" />
                <div className="relative z-10">
                  <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl border border-primary/20 bg-primary/10 text-primary">
                    <UserCheck className="h-5 w-5" />
                  </div>
                  <h3 className="text-sm font-bold sm:text-base">Direct Inbound Offers</h3>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                    Companies query our talent base and invite you to roles directly without
                    traditional applications.
                  </p>
                </div>
              </Card>

              <Card className="group relative overflow-hidden rounded-2xl border border-border/50 bg-card/60 p-5 shadow-sm backdrop-blur-xl transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-lg">
                <div className="pointer-events-none absolute -right-12 -top-12 h-32 w-32 rounded-full bg-linear-to-br from-purple-500/10 to-transparent blur-2xl transition-transform duration-700 group-hover:scale-150" />
                <div className="relative z-10">
                  <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl border border-purple-500/20 bg-purple-500/10 text-purple-400">
                    <Rocket className="h-5 w-5" />
                  </div>
                  <h3 className="text-sm font-bold sm:text-base">Early &amp; Unlisted Roles</h3>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                    Get early consideration for urgent projects and roles before or alongside public
                    listings.
                  </p>
                </div>
              </Card>

              <Card className="group relative overflow-hidden rounded-2xl border border-border/50 bg-card/60 p-5 shadow-sm backdrop-blur-xl transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-lg">
                <div className="pointer-events-none absolute -right-12 -top-12 h-32 w-32 rounded-full bg-linear-to-br from-emerald-500/10 to-transparent blur-2xl transition-transform duration-700 group-hover:scale-150" />
                <div className="relative z-10">
                  <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-500/20 bg-emerald-500/10 text-emerald-400">
                    <ShieldCheck className="h-5 w-5" />
                  </div>
                  <h3 className="text-sm font-bold sm:text-base">Full Visibility Control</h3>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                    Set compensation targets, preferred engagement types, and pause visibility with
                    one click anytime.
                  </p>
                </div>
              </Card>
            </section>

            {/* Setup Grid */}
            <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
              <Card className="relative overflow-hidden rounded-2xl border border-border/50 bg-card/60 p-5 shadow-sm backdrop-blur-xl sm:p-6">
                <div className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-linear-to-br from-primary/10 to-transparent blur-2xl" />
                <div className="relative z-10 space-y-6">
                  <SectionHeader
                    icon={<Users className="h-4 w-4" />}
                    title="Set Up Talent Preferences"
                    description="Configure how you appear in hiring search results."
                  />

                  {/* Status Selection - Choices.js */}
                  <div>
                    <label className="mb-2 block text-[11px] font-bold uppercase tracking-[0.12em] text-muted-foreground">
                      Current Job Search Status
                    </label>
                    <ChoicesSelect
                      value={formData.availability_status}
                      onChange={(value) =>
                        setFormData((prev) => ({ ...prev, availability_status: value }))
                      }
                      options={AVAILABILITY_STATUS_OPTIONS}
                      placeholder="Select status..."
                      className="h-11 bg-background/60"
                    />
                  </div>

                  {/* Preferred Roles */}
                  <div>
                    <label className="mb-2 block text-[11px] font-bold uppercase tracking-[0.12em] text-muted-foreground">
                      Preferred Roles
                    </label>
                    <div className="mb-2 flex gap-2">
                      <Input
                        value={newRole}
                        onChange={(e) => setNewRole(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            addTag('preferred_roles', newRole);
                          }
                        }}
                        placeholder="e.g. Frontend Engineer, AI Trainer, Prompt Engineer"
                        className="h-10 rounded-xl border-border/60 bg-background/60 focus-visible:ring-primary/30"
                      />
                      <Button
                        type="button"
                        onClick={() => addTag('preferred_roles', newRole)}
                        size="sm"
                        className="h-10 gap-1 rounded-xl px-4"
                      >
                        <Plus className="h-4 w-4" /> Add
                      </Button>
                    </div>

                    <div className="mb-3 flex flex-wrap gap-1.5">
                      <span className="mr-1 self-center text-[11px] text-muted-foreground">
                        Quick Suggestions:
                      </span>
                      {ROLE_CATEGORIES.slice(0, 6).map((cat) => (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => addTag('preferred_roles', cat)}
                          className="rounded-lg border border-border/40 bg-muted/40 px-2 py-0.5 text-[11px] text-muted-foreground transition-colors hover:border-primary/30 hover:bg-primary/10 hover:text-primary"
                        >
                          + {cat}
                        </button>
                      ))}
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {formData.preferred_roles.map((role) => (
                        <Badge
                          key={role}
                          variant="secondary"
                          className="gap-1.5 rounded-xl border border-primary/20 bg-primary/10 px-2.5 py-1 text-primary"
                        >
                          {role}
                          <X
                            className="h-3 w-3 cursor-pointer transition-colors hover:text-rose-500"
                            onClick={() => removeTag('preferred_roles', role)}
                          />
                        </Badge>
                      ))}
                    </div>
                  </div>

                  {/* Countries & Employment */}
                  <div className="grid gap-6 sm:grid-cols-2">
                    <div>
                      <label className="mb-2 block text-[11px] font-bold uppercase tracking-[0.12em] text-muted-foreground">
                        Preferred Locations
                      </label>
                      <div className="mb-2 flex gap-2">
                        <Input
                          value={newCountry}
                          onChange={(e) => setNewCountry(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              addTag('preferred_countries', newCountry);
                            }
                          }}
                          placeholder="Add location..."
                          className="h-10 rounded-xl border-border/60 bg-background/60 text-sm"
                        />
                        <Button
                          type="button"
                          onClick={() => addTag('preferred_countries', newCountry)}
                          size="sm"
                          className="h-10 rounded-xl"
                        >
                          <Plus className="h-4 w-4" />
                        </Button>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {formData.preferred_countries.map((country) => (
                          <Badge
                            key={country}
                            variant="outline"
                            className="gap-1.5 rounded-xl bg-muted/30 px-2.5 py-1"
                          >
                            {country}
                            <X
                              className="h-3 w-3 cursor-pointer hover:text-rose-500"
                              onClick={() => removeTag('preferred_countries', country)}
                            />
                          </Badge>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="mb-2 block text-[11px] font-bold uppercase tracking-[0.12em] text-muted-foreground">
                        Engagement Model
                      </label>
                      <div className="flex flex-wrap gap-2">
                        {EMPLOYMENT_TYPES.map((type) => {
                          const isChecked = formData.preferred_employment_types.includes(type.value);
                          return (
                            <button
                              key={type.value}
                              type="button"
                              onClick={() => {
                                if (isChecked)
                                  removeTag('preferred_employment_types', type.value);
                                else addTag('preferred_employment_types', type.value);
                              }}
                              className={cn(
                                'rounded-xl border px-3 py-1.5 text-xs font-semibold transition-all',
                                isChecked
                                  ? 'border-primary/40 bg-primary/10 text-primary'
                                  : 'border-border/50 bg-muted/30 text-muted-foreground hover:bg-muted/50'
                              )}
                            >
                              {isChecked ? '✓ ' : '+ '}
                              {type.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Compensation - Choices.js */}
                  <div className="border-t border-border/40 pt-4">
                    <label className="mb-2 block text-[11px] font-bold uppercase tracking-[0.12em] text-muted-foreground">
                      Target Compensation (Optional)
                    </label>
                    <div className="grid gap-3 sm:grid-cols-3">
                      <div>
                        <span className="mb-1 block text-[11px] text-muted-foreground">
                          Min (Annual)
                        </span>
                        <Input
                          type="number"
                          value={formData.salary_expectation_min}
                          onChange={(e) =>
                            setFormData((prev) => ({
                              ...prev,
                              salary_expectation_min: e.target.value,
                            }))
                          }
                          placeholder="e.g. 15000"
                          className="h-10 rounded-xl border-border/60 bg-background/60"
                        />
                      </div>
                      <div>
                        <span className="mb-1 block text-[11px] text-muted-foreground">
                          Max (Annual)
                        </span>
                        <Input
                          type="number"
                          value={formData.salary_expectation_max}
                          onChange={(e) =>
                            setFormData((prev) => ({
                              ...prev,
                              salary_expectation_max: e.target.value,
                            }))
                          }
                          placeholder="e.g. 45000"
                          className="h-10 rounded-xl border-border/60 bg-background/60"
                        />
                      </div>
                      <div>
                        <span className="mb-1 block text-[11px] text-muted-foreground">
                          Currency
                        </span>
                        <ChoicesSelect
                          value={formData.salary_currency}
                          onChange={(value) =>
                            setFormData((prev) => ({ ...prev, salary_currency: value }))
                          }
                          options={CURRENCY_OPTIONS}
                          placeholder="Select currency"
                          className="h-11 bg-background/60"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Relocate Switch */}
                  <div className="flex items-center justify-between rounded-2xl border border-border/40 bg-background/60 p-4">
                    <div>
                      <div className="text-sm font-bold">Open to Relocation</div>
                      <div className="text-xs text-muted-foreground">
                        Indicate if you are willing to relocate for international roles.
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setFormData((prev) => ({
                          ...prev,
                          willing_to_relocate: !prev.willing_to_relocate,
                        }))
                      }
                      className={cn(
                        'relative flex h-6 w-12 items-center rounded-full px-0.5 transition-colors',
                        formData.willing_to_relocate ? 'bg-primary' : 'bg-muted-foreground/30'
                      )}
                    >
                      <span
                        className={cn(
                          'h-5 w-5 rounded-full bg-white shadow-md transition-transform',
                          formData.willing_to_relocate ? 'translate-x-6' : 'translate-x-0'
                        )}
                      />
                    </button>
                  </div>

                  <Button
                    onClick={handleOptIn}
                    disabled={isOptingIn}
                    className="h-11 w-full gap-2 rounded-xl font-bold shadow-lg shadow-primary/20 transition-all duration-300"
                  >
                    {isOptingIn ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Publishing Profile to Talent Pool...
                      </>
                    ) : (
                      <>
                        <Users className="h-4 w-4" />
                        Publish &amp; Activate Talent Profile
                        <ArrowRight className="h-4 w-4" />
                      </>
                    )}
                  </Button>
                </div>
              </Card>

              {/* Right Rail on Opt-In */}
              <aside className="min-w-0 space-y-6">
                <Card className="rounded-2xl border border-border/50 bg-background/60 p-5 shadow-sm">
                  <div className="flex items-center gap-4">
                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-primary/30 bg-linear-to-br from-primary/20 to-purple-500/20 text-base font-bold text-primary shadow-inner">
                      {getInitials(profile?.full_name)}
                    </div>
                    <div className="min-w-0">
                      <h3 className="truncate text-base font-bold">
                        {profile?.full_name || 'User'}
                      </h3>
                      <p className="truncate text-xs text-muted-foreground">
                        @{profile?.username || 'user'}
                      </p>
                    </div>
                  </div>
                  <div className="mt-4 space-y-2.5 border-t border-border/40 pt-4 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">Experience</span>
                      <span className="font-semibold capitalize">
                        {EXPERIENCE_LEVELS.find((l) => l.value === profile?.experience_level)
                          ?.label || 'Not set'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">Primary Country</span>
                      <span className="font-semibold">
                        {profile?.country || selectedCountry || 'Not set'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">Skills</span>
                      <Badge variant="secondary" className="text-[10px]">
                        {profile?.skills?.length || 0} Skills
                      </Badge>
                    </div>
                  </div>
                  <Link href="/dashboard/profile/edit" className="mt-4 block">
                    <Button variant="outline" size="sm" className="h-9 w-full gap-1.5 rounded-xl">
                      <Edit3 className="h-3.5 w-3.5" /> Edit Full Profile
                    </Button>
                  </Link>
                </Card>

                <Card className="rounded-2xl border border-border/50 bg-background/60 p-5 shadow-sm">
                  <SectionHeader
                    icon={<Zap className="h-4 w-4" />}
                    title="Profile Ranking Tips"
                    description="Boost discovery match quality"
                  />
                  <div className="space-y-2.5 pt-4 text-xs text-muted-foreground">
                    <div className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                      <span>Keep target compensation within realistic market bounds.</span>
                    </div>
                    <div className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                      <span>Tag specific domains and tools to rank higher in searches.</span>
                    </div>
                    <div className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                      <span>Ensure portfolio, GitHub, or LinkedIn links are up to date.</span>
                    </div>
                  </div>
                </Card>
              </aside>
            </div>
          </div>
        ) : (
          /* ================= ACTIVE DASHBOARD VIEW ================= */
          <div className="space-y-6">
            {/* Stats Row */}
            {stats && (
              <section className="grid grid-cols-1 gap-3 sm:grid-cols-3 lg:gap-4">
                <StatsCard
                  label="Profile Views"
                  value={stats.total_views}
                  icon={<Eye className="h-4 w-4 text-blue-400" />}
                  color="border-blue-500/20 bg-blue-500/10 text-blue-400"
                />
                <StatsCard
                  label="Invites Received"
                  value={stats.total_invites}
                  icon={<Mail className="h-4 w-4 text-purple-400" />}
                  color="border-purple-500/20 bg-purple-500/10 text-purple-400"
                />
                <StatsCard
                  label="Response Rate"
                  value={`${stats.response_rate}%`}
                  icon={<TrendingUp className="h-4 w-4 text-emerald-400" />}
                  color="border-emerald-500/20 bg-emerald-500/10 text-emerald-400"
                  subValue={
                    stats.active_since
                      ? `Active since ${new Date(stats.active_since).toLocaleDateString()}`
                      : undefined
                  }
                />
              </section>
            )}

            {/* Main Grid (Dashboard-Aligned) */}
            <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
              {/* Left Column */}
              <div className="min-w-0 space-y-6">
                {/* Active Status Card */}
                <Card className="relative overflow-hidden rounded-2xl border border-primary/20 bg-linear-to-br from-primary/10 via-background/60 to-purple-500/5 p-5 shadow-sm backdrop-blur-xl sm:p-6">
                  <div className="relative z-10 flex items-start gap-4">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-emerald-500/20 bg-emerald-500/10 text-emerald-400 sm:h-12 sm:w-12">
                      <UserCheck className="h-5 w-5 sm:h-6 sm:w-6" />
                    </div>
                    <div className="min-w-0 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-sm font-bold sm:text-base">Talent Profile Active</h3>
                        <Badge className="rounded-lg border border-emerald-500/20 bg-emerald-500/10 text-[10px] font-bold uppercase text-emerald-400">
                          Discoverable
                        </Badge>
                      </div>
                      <p className="text-xs leading-relaxed text-muted-foreground">
                        Your profile is indexed for hiring discovery based on your current
                        availability status:
                      </p>
                      <div className="mt-2 inline-flex items-center gap-2 rounded-xl border border-border/50 bg-background/60 px-3 py-1.5 text-xs font-semibold">
                        <span>
                          {AVAILABILITY_STATUS_OPTIONS.find(
                            (s) => s.value === formData.availability_status
                          )
                            ?.label?.split(' ')[0] || '🔍'}
                        </span>
                        <span>
                          {AVAILABILITY_STATUS_OPTIONS.find(
                            (s) => s.value === formData.availability_status
                          )?.label?.replace(/^[^\s]+\s/, '') || 'Actively Looking'}
                        </span>
                      </div>
                    </div>
                  </div>
                </Card>

                {/* Preferences Card */}
                <Card className="rounded-2xl border border-border/50 bg-background/60 p-5 shadow-sm sm:p-6">
                  <SectionHeader
                    icon={<Briefcase className="h-4 w-4" />}
                    title="Discovery Preferences"
                    description="Adjust target roles, salary, and relocation terms."
                    action={
                      <Button
                        variant={isEditing ? 'ghost' : 'outline'}
                        size="sm"
                        onClick={() => setIsEditing(!isEditing)}
                        className="h-9 gap-1.5 rounded-xl border-border/60 text-xs"
                      >
                        {isEditing ? (
                          <>
                            <X className="h-3.5 w-3.5" /> Cancel
                          </>
                        ) : (
                          <>
                            <Edit3 className="h-3.5 w-3.5" /> Edit Preferences
                          </>
                        )}
                      </Button>
                    }
                  />

                  <div className="pt-5">
                    {isEditing ? (
                      /* Edit Mode */
                      <div className="space-y-5">
                        <div>
                          <label className="mb-2 block text-[11px] font-bold uppercase tracking-[0.12em] text-muted-foreground">
                            Availability Status
                          </label>
                          <ChoicesSelect
                            value={formData.availability_status}
                            onChange={(value) =>
                              setFormData((prev) => ({ ...prev, availability_status: value }))
                            }
                            options={AVAILABILITY_STATUS_OPTIONS}
                            placeholder="Select status"
                            className="h-11 bg-background/60"
                          />
                        </div>

                        <div>
                          <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.12em] text-muted-foreground">
                            Preferred Roles
                          </label>
                          <div className="mb-2 flex gap-2">
                            <Input
                              value={newRole}
                              onChange={(e) => setNewRole(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                  e.preventDefault();
                                  addTag('preferred_roles', newRole);
                                }
                              }}
                              placeholder="Add role..."
                              className="h-10 rounded-xl border-border/60 bg-background/60"
                            />
                            <Button
                              type="button"
                              onClick={() => addTag('preferred_roles', newRole)}
                              size="sm"
                              className="h-10 rounded-xl"
                            >
                              <Plus className="h-4 w-4" />
                            </Button>
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {formData.preferred_roles.map((role) => (
                              <Badge
                                key={role}
                                variant="secondary"
                                className="gap-1.5 rounded-xl border border-primary/20 bg-primary/10 px-2.5 py-1 text-primary"
                              >
                                {role}
                                <X
                                  className="h-3 w-3 cursor-pointer hover:text-rose-500"
                                  onClick={() => removeTag('preferred_roles', role)}
                                />
                              </Badge>
                            ))}
                          </div>
                        </div>

                        <div>
                          <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.12em] text-muted-foreground">
                            Target Countries
                          </label>
                          <div className="mb-2 flex gap-2">
                            <Input
                              value={newCountry}
                              onChange={(e) => setNewCountry(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                  e.preventDefault();
                                  addTag('preferred_countries', newCountry);
                                }
                              }}
                              placeholder="Add country..."
                              className="h-10 rounded-xl border-border/60 bg-background/60"
                            />
                            <Button
                              type="button"
                              onClick={() => addTag('preferred_countries', newCountry)}
                              size="sm"
                              className="h-10 rounded-xl"
                            >
                              <Plus className="h-4 w-4" />
                            </Button>
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {formData.preferred_countries.map((country) => (
                              <Badge
                                key={country}
                                variant="outline"
                                className="gap-1.5 rounded-xl bg-muted/30 px-2.5 py-1"
                              >
                                {country}
                                <X
                                  className="h-3 w-3 cursor-pointer hover:text-rose-500"
                                  onClick={() => removeTag('preferred_countries', country)}
                                />
                              </Badge>
                            ))}
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.12em] text-muted-foreground">
                              Min Salary
                            </label>
                            <Input
                              type="number"
                              value={formData.salary_expectation_min}
                              onChange={(e) =>
                                setFormData((prev) => ({
                                  ...prev,
                                  salary_expectation_min: e.target.value,
                                }))
                              }
                              className="h-10 rounded-xl border-border/60 bg-background/60"
                            />
                          </div>
                          <div>
                            <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.12em] text-muted-foreground">
                              Max Salary
                            </label>
                            <Input
                              type="number"
                              value={formData.salary_expectation_max}
                              onChange={(e) =>
                                setFormData((prev) => ({
                                  ...prev,
                                  salary_expectation_max: e.target.value,
                                }))
                              }
                              className="h-10 rounded-xl border-border/60 bg-background/60"
                            />
                          </div>
                        </div>

                        <div className="flex items-center justify-between rounded-2xl border border-border/40 bg-background/60 p-3.5">
                          <span className="text-sm font-semibold">Open to Relocate</span>
                          <button
                            type="button"
                            onClick={() =>
                              setFormData((prev) => ({
                                ...prev,
                                willing_to_relocate: !prev.willing_to_relocate,
                              }))
                            }
                            className={cn(
                              'relative flex h-6 w-11 items-center rounded-full px-0.5 transition-colors',
                              formData.willing_to_relocate ? 'bg-primary' : 'bg-muted-foreground/30'
                            )}
                          >
                            <span
                              className={cn(
                                'h-5 w-5 rounded-full bg-white shadow-md transition-transform',
                                formData.willing_to_relocate ? 'translate-x-5' : 'translate-x-0'
                              )}
                            />
                          </button>
                        </div>

                        <Button
                          onClick={handleSavePreferences}
                          disabled={isSaving}
                          className="h-10 w-full gap-2 rounded-xl font-bold"
                        >
                          {isSaving ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <Save className="h-4 w-4" />
                          )}
                          Save Updates
                        </Button>
                      </div>
                    ) : (
                      /* Read Mode */
                      <div className="space-y-6">
                        <div className="grid gap-4 sm:grid-cols-2">
                          <div className="rounded-2xl border border-border/40 bg-background/60 p-3.5">
                            <span className="mb-0.5 block text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                              Target Salary
                            </span>
                            <span className="text-sm font-bold">
                              {formData.salary_expectation_min && formData.salary_expectation_max
                                ? `${formData.salary_currency} ${Number(
                                    formData.salary_expectation_min
                                  ).toLocaleString()} – ${Number(
                                    formData.salary_expectation_max
                                  ).toLocaleString()}`
                                : 'Not specified'}
                            </span>
                          </div>
                          <div className="rounded-2xl border border-border/40 bg-background/60 p-3.5">
                            <span className="mb-0.5 block text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                              Relocation
                            </span>
                            <span className="text-sm font-bold">
                              {formData.willing_to_relocate
                                ? 'Yes, open to options'
                                : 'No (Remote/Local only)'}
                            </span>
                          </div>
                        </div>

                        <div>
                          <span className="mb-2 block text-[11px] font-bold uppercase tracking-[0.12em] text-muted-foreground">
                            Preferred Roles ({formData.preferred_roles.length})
                          </span>
                          <div className="flex flex-wrap gap-2">
                            {formData.preferred_roles.length > 0 ? (
                              formData.preferred_roles.map((role) => (
                                <Badge
                                  key={role}
                                  variant="secondary"
                                  className="rounded-xl border border-primary/20 bg-primary/10 px-3 py-1 text-primary"
                                >
                                  {role}
                                </Badge>
                              ))
                            ) : (
                              <span className="text-xs text-muted-foreground">
                                No target roles specified yet.
                              </span>
                            )}
                          </div>
                        </div>

                        <div>
                          <span className="mb-2 block text-[11px] font-bold uppercase tracking-[0.12em] text-muted-foreground">
                            Target Locations ({formData.preferred_countries.length})
                          </span>
                          <div className="flex flex-wrap gap-2">
                            {formData.preferred_countries.length > 0 ? (
                              formData.preferred_countries.map((country) => (
                                <Badge
                                  key={country}
                                  variant="outline"
                                  className="rounded-xl bg-muted/30 px-3 py-1"
                                >
                                  <Globe className="mr-1 h-3 w-3 text-muted-foreground" />
                                  {country}
                                </Badge>
                              ))
                            ) : (
                              <span className="text-xs text-muted-foreground">
                                No specific locations targeted.
                              </span>
                            )}
                          </div>
                        </div>

                        <div>
                          <span className="mb-2 block text-[11px] font-bold uppercase tracking-[0.12em] text-muted-foreground">
                            Accepted Employment Models
                          </span>
                          <div className="flex flex-wrap gap-2">
                            {formData.preferred_employment_types.length > 0 ? (
                              formData.preferred_employment_types.map((type) => {
                                const label =
                                  EMPLOYMENT_TYPES.find((t) => t.value === type)?.label || type;
                                return (
                                  <Badge
                                    key={type}
                                    variant="outline"
                                    className="rounded-xl bg-muted/30 px-3 py-1"
                                  >
                                    <Briefcase className="mr-1 h-3 w-3 text-muted-foreground" />
                                    {label}
                                  </Badge>
                                );
                              })
                            ) : (
                              <span className="text-xs text-muted-foreground">
                                All engagement types accepted.
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </Card>
              </div>

              {/* Right Column (360px Rail) */}
              <aside className="min-w-0 space-y-6">
                <Card className="rounded-2xl border border-border/50 bg-background/60 p-5 shadow-sm">
                  <div className="flex items-center gap-4">
                    <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-primary/30 bg-linear-to-br from-primary/20 to-purple-500/20 text-lg font-bold text-primary shadow-inner">
                      {getInitials(profile?.full_name)}
                    </div>
                    <div className="min-w-0">
                      <h3 className="truncate text-base font-bold">
                        {profile?.full_name || 'User'}
                      </h3>
                      <p className="truncate text-xs text-muted-foreground">
                        @{profile?.username || 'user'}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 space-y-2.5 border-t border-border/40 pt-4 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">Experience</span>
                      <span className="font-semibold capitalize">
                        {EXPERIENCE_LEVELS.find((l) => l.value === profile?.experience_level)
                          ?.label || 'Not set'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">Primary Country</span>
                      <span className="font-semibold">{profile?.country || 'Not set'}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">Skills</span>
                      <Badge variant="secondary" className="text-[10px]">
                        {profile?.skills?.length || 0} Skills
                      </Badge>
                    </div>
                  </div>

                  <Link href="/dashboard/profile/edit" className="mt-4 block">
                    <Button variant="outline" size="sm" className="h-9 w-full gap-1.5 rounded-xl">
                      <Edit3 className="h-3.5 w-3.5" /> Edit Full Profile
                    </Button>
                  </Link>
                </Card>

                <Card className="rounded-2xl border border-border/50 bg-background/60 p-5 shadow-sm">
                  <SectionHeader
                    icon={<Zap className="h-4 w-4" />}
                    title="Profile Ranking Tips"
                    description="Improve inbound match relevance"
                  />

                  <div className="space-y-2.5 pt-4 text-xs text-muted-foreground">
                    <div className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                      <span>Keep target compensation within realistic market bounds.</span>
                    </div>
                    <div className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                      <span>Tag specific domains and tools to rank higher in searches.</span>
                    </div>
                    <div className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                      <span>Ensure GitHub/LinkedIn links are attached to your main profile.</span>
                    </div>
                  </div>
                </Card>
              </aside>
            </div>
          </div>
        )}

        {/* Opt-Out Confirmation Dialog */}
        <AlertDialog open={showOptOutDialog} onOpenChange={setShowOptOutDialog}>
          <AlertDialogContent className="rounded-3xl border border-border/40 bg-card/95 shadow-2xl backdrop-blur-2xl">
            <AlertDialogHeader>
              <AlertDialogTitle className="flex items-center gap-2">
                <AlertCircle className="h-5 w-5 text-amber-500" />
                Pause Talent Pool Visibility?
              </AlertDialogTitle>
              <AlertDialogDescription>
                Your profile will be hidden from employer searches. You can reactivate at any time.
                <br />
                <span className="text-sm text-muted-foreground">
                  This will not affect your existing applications or saved jobs.
                </span>
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel className="rounded-xl">Cancel</AlertDialogCancel>
              <AlertDialogAction
                onClick={handleOptOut}
                disabled={isSaving}
                className="rounded-xl bg-amber-500 text-white hover:bg-amber-600"
              >
                {isSaving ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Pausing...
                  </>
                ) : (
                  'Pause Visibility'
                )}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </TooltipProvider>
  );
}

// ============================================
// ✅ MAIN EXPORT WITH ERROR BOUNDARY
// ============================================

export default function TalentPoolPage() {
  return (
    <ErrorBoundary
      variant="hero"
      showReport={true}
      onError={(error, errorInfo) => {
        console.error('Talent Pool page error:', error);
        if (typeof window !== 'undefined' && process.env.NODE_ENV === 'production') {
          // Send to error tracking
        }
      }}
      onReset={() => {
        window.location.reload();
      }}
    >
      <TalentPoolContent />
    </ErrorBoundary>
  );
}
