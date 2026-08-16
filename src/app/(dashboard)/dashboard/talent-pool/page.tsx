'use client';

import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Users,
  Sparkles,
  CheckCircle2,
  ShieldCheck,
  Star,
  Rocket,
  UserCheck,
  UserX,
  Edit3,
  Save,
  Plus,
  X,
  Loader2,
  MapPin,
  DollarSign,
  Briefcase,
  Globe,
  Calendar,
  Check,
  Search,
  ArrowRight,
  Zap,
  TrendingUp,
  Info,
  Award,
  Medal,
  Trophy,
  Crown,
  Diamond,
  Gem,
  Target,
  Brain,
  PenTool,
  BookOpen,
  Mail,
  Phone,
  Globe2,
  MapPin as MapPinIcon,
  AtSign,
  Hash,
  Heart,
  Shield,
  Lock,
  Key,
  Eye,
  EyeOff,
  Copy,
  Share2,
  ExternalLink,
  Download,
  Upload,
  Printer,
  ChevronDown,
  ChevronUp,
  MoreVertical,
  Menu,
  Sliders,
  Filter,
  BarChart3,
  PieChart,
  LineChart,
  Activity,
  ArrowUpRight,
  ArrowDownRight,
  RefreshCw,
  AlertCircle,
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
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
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
    .map(word => word[0])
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

const COUNTRY_OPTIONS = [
  'Nigeria', 'United States', 'United Kingdom', 'Canada', 'India',
  'Germany', 'Philippines', 'Brazil', 'Australia', 'Kenya',
  'South Africa', 'France', 'United Arab Emirates', 'Worldwide',
  'Spain', 'Italy', 'Netherlands', 'Sweden', 'Norway',
  'Denmark', 'Finland', 'Poland', 'Ukraine', 'Romania',
  'Turkey', 'Israel', 'Singapore', 'Malaysia', 'Indonesia',
  'Vietnam', 'Thailand', 'Pakistan', 'Bangladesh', 'Egypt',
  'Morocco', 'Tunisia', 'Algeria', 'Ghana', 'Cameroon',
  'Uganda', 'Tanzania', 'Zimbabwe', 'New Zealand', 'Ireland',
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
// SUB-COMPONENTS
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
    <Card className={cn(
      "p-4 bg-card/60 backdrop-blur-xl border border-border/40 transition-all duration-300",
      "hover:border-primary/30 hover:shadow-xl hover:-translate-y-0.5 group relative overflow-hidden"
    )}>
      <div className="absolute -right-12 -top-12 w-32 h-32 bg-linear-to-br from-primary/5 to-transparent rounded-full blur-2xl group-hover:scale-150 transition-transform duration-700" />
      
      <div className="relative z-10">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs text-muted-foreground font-medium">{label}</p>
            <p className="text-2xl font-bold mt-1">{value}</p>
            {subValue && <p className="text-xs text-muted-foreground mt-1">{subValue}</p>}
            {trend !== undefined && (
              <div className={cn(
                "flex items-center gap-0.5 text-xs mt-1",
                trend > 0 ? "text-emerald-500" : "text-rose-500"
              )}>
                {trend > 0 ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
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
  const [activeTab, setActiveTab] = useState('preferences');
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
  const [newEmploymentType, setNewEmploymentType] = useState('');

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
          p_salary_expectation_min: formData.salary_expectation_min ? parseFloat(formData.salary_expectation_min) : null,
          p_salary_expectation_max: formData.salary_expectation_max ? parseFloat(formData.salary_expectation_max) : null,
          p_salary_currency: formData.salary_currency,
          p_willing_to_relocate: formData.willing_to_relocate,
          p_available_from: formData.available_from || null,
        });

      if (error) throw error;

      setProfile((prev) => prev ? { ...prev, opt_in_talent_pool: true } : null);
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
          p_salary_expectation_min: formData.salary_expectation_min ? parseFloat(formData.salary_expectation_min) : null,
          p_salary_expectation_max: formData.salary_expectation_max ? parseFloat(formData.salary_expectation_max) : null,
          p_salary_currency: formData.salary_currency,
          p_willing_to_relocate: formData.willing_to_relocate,
          p_available_from: formData.available_from || null,
        });

      if (error) throw error;

      setProfile((prev) => prev ? { ...prev, opt_in_talent_pool: false } : null);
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
          p_salary_expectation_min: formData.salary_expectation_min ? parseFloat(formData.salary_expectation_min) : null,
          p_salary_expectation_max: formData.salary_expectation_max ? parseFloat(formData.salary_expectation_max) : null,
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

  const addTag = (type: 'preferred_roles' | 'preferred_countries' | 'preferred_employment_types', value: string) => {
    const trimmed = value.trim();
    if (!trimmed || formData[type]?.includes(trimmed)) return;

    setFormData((prev) => ({
      ...prev,
      [type]: [...(prev[type] || []), trimmed]
    }));

    if (type === 'preferred_roles') setNewRole('');
    if (type === 'preferred_countries') setNewCountry('');
    if (type === 'preferred_employment_types') setNewEmploymentType('');
  };

  const removeTag = (type: 'preferred_roles' | 'preferred_countries' | 'preferred_employment_types', value: string) => {
    setFormData((prev) => ({
      ...prev,
      [type]: prev[type].filter((item: string) => item !== value)
    }));
  };

  // ============================================
  // LOADING STATE
  // ============================================

  if (isLoading || authLoading) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-6xl space-y-6">
        <Skeleton className="h-10 w-64 bg-muted/40 rounded-xl" />
        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <Skeleton className="h-48 w-full bg-muted/40 rounded-2xl" />
            <Skeleton className="h-96 w-full bg-muted/40 rounded-2xl" />
          </div>
          <div className="lg:col-span-1 space-y-6">
            <Skeleton className="h-64 w-full bg-muted/40 rounded-2xl" />
            <Skeleton className="h-48 w-full bg-muted/40 rounded-2xl" />
          </div>
        </div>
      </div>
    );
  }

  // ============================================
  // MAIN RENDER
  // ============================================

  return (
    <TooltipProvider>
      <div className="relative min-h-screen pb-16">
        {/* Background Decorative Ambient Glows */}
        <div className="absolute top-10 left-1/2 -translate-x-1/2 w-full max-w-7xl h-96 bg-linear-to-tr from-primary/15 via-indigo-500/10 to-purple-500/15 blur-[120px] pointer-events-none -z-10 rounded-full" />

        <div className="container mx-auto px-4 py-8 max-w-6xl space-y-8">

          {/* Page Header */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-border/40">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-xs font-medium text-primary mb-2">
                <Sparkles className="h-3.5 w-3.5" />
                <span>Talent Discovery Hub</span>
              </div>
              <h1 className="text-3xl font-extrabold tracking-tight bg-clip-text text-transparent bg-linear-to-r from-foreground via-foreground/90 to-foreground/70">
                Talent Pool Visibility
              </h1>
              <p className="text-muted-foreground text-sm mt-1">
                Position yourself directly in front of top AI engineering &amp; annotation hiring teams.
              </p>
            </div>

            {profile?.opt_in_talent_pool && (
              <div className="flex items-center gap-3">
                <Badge className="px-3 py-1.5 text-xs font-semibold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 gap-1.5 backdrop-blur-md">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
                  </span>
                  Live in Talent Pool
                </Badge>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowOptOutDialog(true)}
                  disabled={isSaving}
                  className="hover:bg-destructive/10 hover:text-destructive hover:border-destructive/30 border-border/60 transition-all duration-200"
                >
                  {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <UserX className="h-4 w-4 mr-1.5" />}
                  Pause Visibility
                </Button>
              </div>
            )}
          </div>

          {/* ================= OPT-IN VIEW (WHEN NOT IN POOL) ================= */}
          {!profile?.opt_in_talent_pool ? (
            <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in-50 duration-500">
              {/* Value Proposition Cards */}
              <div className="grid md:grid-cols-3 gap-4">
                <Card className="p-5 bg-card/60 backdrop-blur-xl border border-border/40 hover:border-primary/30 transition-all duration-300 rounded-2xl shadow-lg group relative overflow-hidden">
                  <div className="absolute -right-12 -top-12 w-32 h-32 bg-linear-to-br from-primary/5 to-transparent rounded-full blur-2xl group-hover:scale-150 transition-transform duration-700" />
                  <div className="relative z-10">
                    <div className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center mb-3 text-primary">
                      <UserCheck className="h-5 w-5" />
                    </div>
                    <h3 className="font-semibold text-base mb-1">Direct Inbound Offers</h3>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      Companies query our vetted talent base and invite you to roles directly without traditional applications.
                    </p>
                  </div>
                </Card>

                <Card className="p-5 bg-card/60 backdrop-blur-xl border border-border/40 hover:border-primary/30 transition-all duration-300 rounded-2xl shadow-lg group relative overflow-hidden">
                  <div className="absolute -right-12 -top-12 w-32 h-32 bg-linear-to-br from-purple-500/5 to-transparent rounded-full blur-2xl group-hover:scale-150 transition-transform duration-700" />
                  <div className="relative z-10">
                    <div className="w-10 h-10 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center mb-3 text-purple-400">
                      <Rocket className="h-5 w-5" />
                    </div>
                    <h3 className="font-semibold text-base mb-1">Unlisted Roles</h3>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      Get immediate early consideration for urgent AI annotation &amp; engineering projects before public posting.
                    </p>
                  </div>
                </Card>

                <Card className="p-5 bg-card/60 backdrop-blur-xl border border-border/40 hover:border-primary/30 transition-all duration-300 rounded-2xl shadow-lg group relative overflow-hidden">
                  <div className="absolute -right-12 -top-12 w-32 h-32 bg-linear-to-br from-emerald-500/5 to-transparent rounded-full blur-2xl group-hover:scale-150 transition-transform duration-700" />
                  <div className="relative z-10">
                    <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center mb-3 text-emerald-400">
                      <ShieldCheck className="h-5 w-5" />
                    </div>
                    <h3 className="font-semibold text-base mb-1">You Stay in Control</h3>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      Set your minimum salary floor, desired engagement types, and pause your profile visibility with one click anytime.
                    </p>
                  </div>
                </Card>
              </div>

              {/* Setup Form */}
              <Card className="p-6 md:p-8 bg-card/70 backdrop-blur-2xl border border-border/60 shadow-2xl rounded-3xl relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-3xl pointer-events-none" />
                <div className="absolute -bottom-20 -left-20 w-48 h-48 bg-purple-500/5 rounded-full blur-3xl pointer-events-none" />

                <div className="relative z-10">
                  <div className="mb-6">
                    <h2 className="text-xl font-bold tracking-tight">Set Up Talent Preferences</h2>
                    <p className="text-sm text-muted-foreground mt-0.5">
                      Configure how you appear in employer search results.
                    </p>
                  </div>

                  <div className="space-y-6">
                    {/* Status Selection - Choices.js */}
                    <div>
                      <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2 block">
                        Current Job Search Status
                      </label>
                      <ChoicesSelect
                        value={formData.availability_status}
                        onChange={(value) => setFormData((prev) => ({ ...prev, availability_status: value }))}
                        options={AVAILABILITY_STATUS_OPTIONS}
                        placeholder="Select status..."
                        className="h-11 bg-background/50"
                      />
                    </div>

                    {/* Preferred Roles */}
                    <div>
                      <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2 block">
                        Preferred Roles
                      </label>
                      <div className="flex gap-2 mb-2">
                        <Input
                          value={newRole}
                          onChange={(e) => setNewRole(e.target.value)}
                          onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addTag('preferred_roles', newRole); } }}
                          placeholder="e.g. AI Trainer, Data Annotator, Prompt Engineer"
                          className="bg-background/80 border-border/60 focus-visible:ring-primary/30 rounded-xl"
                        />
                        <Button type="button" onClick={() => addTag('preferred_roles', newRole)} size="sm" className="rounded-xl px-4 gap-1">
                          <Plus className="h-4 w-4" /> Add
                        </Button>
                      </div>

                      <div className="flex flex-wrap gap-1.5 mb-3">
                        <span className="text-[11px] text-muted-foreground self-center mr-1">Quick Suggestions:</span>
                        {ROLE_CATEGORIES.slice(0, 6).map((cat) => (
                          <button
                            key={cat}
                            type="button"
                            onClick={() => addTag('preferred_roles', cat)}
                            className="text-[11px] px-2 py-0.5 rounded-lg bg-muted/50 hover:bg-muted border border-border/40 text-muted-foreground transition-colors"
                          >
                            + {cat}
                          </button>
                        ))}
                      </div>

                      <div className="flex flex-wrap gap-2">
                        {formData.preferred_roles.map((role) => (
                          <Badge key={role} variant="secondary" className="px-2.5 py-1 rounded-lg border border-primary/20 bg-primary/10 text-primary gap-1.5">
                            {role}
                            <X className="h-3 w-3 cursor-pointer hover:text-destructive transition-colors" onClick={() => removeTag('preferred_roles', role)} />
                          </Badge>
                        ))}
                      </div>
                    </div>

                    {/* Countries & Employment */}
                    <div className="grid sm:grid-cols-2 gap-6">
                      <div>
                        <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2 block">
                          Preferred Locations
                        </label>
                        <div className="flex gap-2 mb-2">
                          <Input
                            value={newCountry}
                            onChange={(e) => setNewCountry(e.target.value)}
                            onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addTag('preferred_countries', newCountry); } }}
                            placeholder="Add location..."
                            className="bg-background/80 border-border/60 rounded-xl text-sm"
                          />
                          <Button type="button" onClick={() => addTag('preferred_countries', newCountry)} size="sm" className="rounded-xl">
                            <Plus className="h-4 w-4" />
                          </Button>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {formData.preferred_countries.map((country) => (
                            <Badge key={country} variant="outline" className="px-2.5 py-1 rounded-lg bg-muted/40 gap-1.5">
                              {country}
                              <X className="h-3 w-3 cursor-pointer hover:text-destructive" onClick={() => removeTag('preferred_countries', country)} />
                            </Badge>
                          ))}
                        </div>
                      </div>

                      <div>
                        <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2 block">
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
                                  if (isChecked) removeTag('preferred_employment_types', type.value);
                                  else addTag('preferred_employment_types', type.value);
                                }}
                                className={cn(
                                  'text-xs px-3 py-1.5 rounded-xl border font-medium transition-all',
                                  isChecked
                                    ? 'bg-primary/10 border-primary/40 text-primary'
                                    : 'bg-muted/30 border-border/50 text-muted-foreground hover:bg-muted/50'
                                )}
                              >
                                {isChecked ? '✓ ' : '+ '}{type.label}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>

                    {/* Compensation - Choices.js */}
                    <div className="pt-2 border-t border-border/40">
                      <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2 block">
                        Target Compensation (Optional)
                      </label>
                      <div className="grid sm:grid-cols-3 gap-3">
                        <div>
                          <span className="text-[11px] text-muted-foreground mb-1 block">Min (Annual)</span>
                          <Input
                            type="number"
                            value={formData.salary_expectation_min}
                            onChange={(e) => setFormData((prev) => ({ ...prev, salary_expectation_min: e.target.value }))}
                            placeholder="e.g. 15000"
                            className="bg-background/80 border-border/60 rounded-xl"
                          />
                        </div>
                        <div>
                          <span className="text-[11px] text-muted-foreground mb-1 block">Max (Annual)</span>
                          <Input
                            type="number"
                            value={formData.salary_expectation_max}
                            onChange={(e) => setFormData((prev) => ({ ...prev, salary_expectation_max: e.target.value }))}
                            placeholder="e.g. 45000"
                            className="bg-background/80 border-border/60 rounded-xl"
                          />
                        </div>
                        <div>
                          <span className="text-[11px] text-muted-foreground mb-1 block">Currency</span>
                          <ChoicesSelect
                            value={formData.salary_currency}
                            onChange={(value) => setFormData((prev) => ({ ...prev, salary_currency: value }))}
                            options={CURRENCY_OPTIONS}
                            placeholder="Select currency"
                            className="h-11 bg-background/50"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Relocate Switch */}
                    <div className="flex items-center justify-between p-4 rounded-2xl bg-muted/20 border border-border/40">
                      <div>
                        <div className="text-sm font-semibold">Open to Relocation</div>
                        <div className="text-xs text-muted-foreground">Indicate if you are willing to relocate for international contracts.</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setFormData((prev) => ({ ...prev, willing_to_relocate: !prev.willing_to_relocate }))}
                        className={cn(
                          'w-12 h-6 rounded-full transition-colors relative flex items-center px-0.5',
                          formData.willing_to_relocate ? 'bg-primary' : 'bg-muted-foreground/30'
                        )}
                      >
                        <span className={cn(
                          'w-5 h-5 rounded-full bg-white shadow-md transition-transform',
                          formData.willing_to_relocate ? 'translate-x-6' : 'translate-x-0'
                        )} />
                      </button>
                    </div>

                    <Button
                      onClick={handleOptIn}
                      disabled={isOptingIn}
                      className="w-full h-12 text-base font-semibold rounded-2xl bg-linear-to-r from-primary to-purple-600 hover:from-primary/90 hover:to-purple-600/90 shadow-lg shadow-primary/20 gap-2 transition-all duration-300"
                    >
                      {isOptingIn ? (
                        <>
                          <Loader2 className="h-5 w-5 animate-spin" />
                          Publishing Profile to Talent Pool...
                        </>
                      ) : (
                        <>
                          <Users className="h-5 w-5" />
                          Publish &amp; Activate Talent Profile
                          <ArrowRight className="h-4 w-4 ml-1" />
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              </Card>
            </div>
          ) : (
            /* ================= ACTIVE DASHBOARD VIEW ================= */
            <div className="grid lg:grid-cols-3 gap-6 animate-in fade-in-50 duration-500">

              {/* Left Main Column */}
              <div className="lg:col-span-2 space-y-6">

                {/* Active Status Card */}
                <Card className="p-6 bg-card/60 backdrop-blur-xl border border-border/40 shadow-lg rounded-2xl relative overflow-hidden">
                  <div className="absolute -right-20 -top-20 w-48 h-48 bg-linear-to-br from-emerald-500/5 to-transparent rounded-full blur-2xl" />
                  <div className="relative z-10">
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 shrink-0">
                        <UserCheck className="h-6 w-6" />
                      </div>
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <h3 className="font-bold text-lg">Talent Profile Active</h3>
                          <Badge className="bg-emerald-500/10 text-emerald-400 border-emerald-500/20 text-[10px]">
                            DISCOVERABLE
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground leading-relaxed">
                          Your profile is indexed for employer discovery. Matching algorithms prioritize your profile based on your current status:
                        </p>
                        <div className="mt-3 inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-muted/40 border border-border/50 text-xs font-semibold">
                          <span>{AVAILABILITY_STATUS_OPTIONS.find(s => s.value === formData.availability_status)?.label?.split(' ')[0] || '🔍'}</span>
                          <span>{AVAILABILITY_STATUS_OPTIONS.find(s => s.value === formData.availability_status)?.label?.replace(/^[^\s]+\s/, '') || 'Actively Looking'}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </Card>

                {/* Stats Cards */}
                {stats && (
                  <div className="grid grid-cols-3 gap-4">
                    <StatsCard
                      label="Profile Views"
                      value={stats.total_views}
                      icon={<Eye className="h-5 w-5 text-blue-500" />}
                      color="bg-blue-500/10"
                    />
                    <StatsCard
                      label="Invites Received"
                      value={stats.total_invites}
                      icon={<Mail className="h-5 w-5 text-purple-500" />}
                      color="bg-purple-500/10"
                    />
                    <StatsCard
                      label="Response Rate"
                      value={`${stats.response_rate}%`}
                      icon={<TrendingUp className="h-5 w-5 text-emerald-500" />}
                      color="bg-emerald-500/10"
                      subValue={stats.active_since ? `Active since ${new Date(stats.active_since).toLocaleDateString()}` : ''}
                    />
                  </div>
                )}

                {/* Preferences Card */}
                <Card className="p-6 bg-card/60 backdrop-blur-xl border border-border/40 shadow-lg rounded-2xl space-y-6">
                  <div className="flex items-center justify-between pb-4 border-b border-border/40">
                    <div>
                      <h3 className="font-bold text-lg">Discovery Preferences</h3>
                      <p className="text-xs text-muted-foreground">Adjust target roles, salary, and relocation terms.</p>
                    </div>
                    <Button
                      variant={isEditing ? "ghost" : "outline"}
                      size="sm"
                      onClick={() => setIsEditing(!isEditing)}
                      className="rounded-xl border-border/60 gap-1.5"
                    >
                      {isEditing ? (
                        <>
                          <X className="h-4 w-4" /> Cancel
                        </>
                      ) : (
                        <>
                          <Edit3 className="h-4 w-4" /> Edit Preferences
                        </>
                      )}
                    </Button>
                  </div>

                  {isEditing ? (
                    /* Edit Mode */
                    <div className="space-y-5">
                      <div>
                        <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2 block">
                          Availability Status
                        </label>
                        <ChoicesSelect
                          value={formData.availability_status}
                          onChange={(value) => setFormData((prev) => ({ ...prev, availability_status: value }))}
                          options={AVAILABILITY_STATUS_OPTIONS}
                          placeholder="Select status"
                          className="h-11 bg-background/50"
                        />
                      </div>

                      <div>
                        <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1 block">Preferred Roles</label>
                        <div className="flex gap-2 mb-2">
                          <Input
                            value={newRole}
                            onChange={(e) => setNewRole(e.target.value)}
                            onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addTag('preferred_roles', newRole); } }}
                            placeholder="Add role..."
                            className="bg-background/80 border-border/60 rounded-xl"
                          />
                          <Button type="button" onClick={() => addTag('preferred_roles', newRole)} size="sm" className="rounded-xl">
                            <Plus className="h-4 w-4" />
                          </Button>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {formData.preferred_roles.map((role) => (
                            <Badge key={role} variant="secondary" className="px-2.5 py-1 rounded-lg bg-primary/10 text-primary border border-primary/20 gap-1.5">
                              {role}
                              <X className="h-3 w-3 cursor-pointer hover:text-destructive" onClick={() => removeTag('preferred_roles', role)} />
                            </Badge>
                          ))}
                        </div>
                      </div>

                      <div>
                        <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1 block">Target Countries</label>
                        <div className="flex gap-2 mb-2">
                          <Input
                            value={newCountry}
                            onChange={(e) => setNewCountry(e.target.value)}
                            onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addTag('preferred_countries', newCountry); } }}
                            placeholder="Add country..."
                            className="bg-background/80 border-border/60 rounded-xl"
                          />
                          <Button type="button" onClick={() => addTag('preferred_countries', newCountry)} size="sm" className="rounded-xl">
                            <Plus className="h-4 w-4" />
                          </Button>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {formData.preferred_countries.map((country) => (
                            <Badge key={country} variant="outline" className="px-2.5 py-1 rounded-lg bg-muted/40 gap-1.5">
                              {country}
                              <X className="h-3 w-3 cursor-pointer hover:text-destructive" onClick={() => removeTag('preferred_countries', country)} />
                            </Badge>
                          ))}
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1 block">Min Salary</label>
                          <Input
                            type="number"
                            value={formData.salary_expectation_min}
                            onChange={(e) => setFormData((prev) => ({ ...prev, salary_expectation_min: e.target.value }))}
                            className="bg-background/80 border-border/60 rounded-xl"
                          />
                        </div>
                        <div>
                          <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1 block">Max Salary</label>
                          <Input
                            type="number"
                            value={formData.salary_expectation_max}
                            onChange={(e) => setFormData((prev) => ({ ...prev, salary_expectation_max: e.target.value }))}
                            className="bg-background/80 border-border/60 rounded-xl"
                          />
                        </div>
                      </div>

                      <div className="flex items-center justify-between p-3.5 rounded-xl bg-muted/30 border border-border/40">
                        <span className="text-sm font-medium">Open to Relocate</span>
                        <button
                          type="button"
                          onClick={() => setFormData((prev) => ({ ...prev, willing_to_relocate: !prev.willing_to_relocate }))}
                          className={cn(
                            'w-11 h-6 rounded-full transition-colors relative flex items-center px-0.5',
                            formData.willing_to_relocate ? 'bg-primary' : 'bg-muted-foreground/30'
                          )}
                        >
                          <span className={cn(
                            'w-5 h-5 rounded-full bg-white shadow-md transition-transform',
                            formData.willing_to_relocate ? 'translate-x-5' : 'translate-x-0'
                          )} />
                        </button>
                      </div>

                      <Button onClick={handleSavePreferences} disabled={isSaving} className="w-full rounded-xl gap-2">
                        {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                        Save Updates
                      </Button>
                    </div>
                  ) : (
                    /* Read Mode */
                    <div className="space-y-6">
                      <div className="grid sm:grid-cols-2 gap-4">
                        <div className="p-3.5 rounded-xl bg-muted/20 border border-border/30">
                          <span className="text-xs text-muted-foreground block mb-0.5">Target Salary</span>
                          <span className="text-sm font-semibold">
                            {formData.salary_expectation_min && formData.salary_expectation_max
                              ? `${formData.salary_currency} ${Number(formData.salary_expectation_min).toLocaleString()} – ${Number(formData.salary_expectation_max).toLocaleString()}`
                              : 'Not specified'}
                          </span>
                        </div>
                        <div className="p-3.5 rounded-xl bg-muted/20 border border-border/30">
                          <span className="text-xs text-muted-foreground block mb-0.5">Relocation</span>
                          <span className="text-sm font-semibold">{formData.willing_to_relocate ? 'Yes, open to options' : 'No (Remote/Local only)'}</span>
                        </div>
                      </div>

                      <div>
                        <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2 block">
                          Preferred Roles ({formData.preferred_roles.length})
                        </span>
                        <div className="flex flex-wrap gap-2">
                          {formData.preferred_roles.length > 0 ? (
                            formData.preferred_roles.map((role) => (
                              <Badge key={role} variant="secondary" className="px-3 py-1 rounded-xl bg-primary/10 text-primary border border-primary/20">
                                {role}
                              </Badge>
                            ))
                          ) : (
                            <span className="text-xs text-muted-foreground">No target roles specified yet.</span>
                          )}
                        </div>
                      </div>

                      <div>
                        <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2 block">
                          Target Locations ({formData.preferred_countries.length})
                        </span>
                        <div className="flex flex-wrap gap-2">
                          {formData.preferred_countries.length > 0 ? (
                            formData.preferred_countries.map((country) => (
                              <Badge key={country} variant="outline" className="px-3 py-1 rounded-xl bg-muted/30">
                                <Globe className="h-3 w-3 mr-1 text-muted-foreground" />
                                {country}
                              </Badge>
                            ))
                          ) : (
                            <span className="text-xs text-muted-foreground">No specific locations targeted.</span>
                          )}
                        </div>
                      </div>

                      <div>
                        <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2 block">
                          Accepted Employment Models
                        </span>
                        <div className="flex flex-wrap gap-2">
                          {formData.preferred_employment_types.length > 0 ? (
                            formData.preferred_employment_types.map((type) => {
                              const label = EMPLOYMENT_TYPES.find(t => t.value === type)?.label || type;
                              return (
                                <Badge key={type} variant="outline" className="px-3 py-1 rounded-xl bg-muted/30">
                                  <Briefcase className="h-3 w-3 mr-1 text-muted-foreground" />
                                  {label}
                                </Badge>
                              );
                            })
                          ) : (
                            <span className="text-xs text-muted-foreground">All engagement types accepted.</span>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </Card>
              </div>

              {/* Right Sidebar */}
              <div className="space-y-6">

                {/* Profile Card */}
                <Card className="p-6 bg-card/60 backdrop-blur-xl border border-border/40 shadow-lg rounded-2xl space-y-4">
                  <h4 className="font-bold text-sm tracking-wide uppercase text-muted-foreground">Linked Profile</h4>

                  <div className="space-y-3 text-sm">
                    <div className="flex justify-between items-center py-1 border-b border-border/30">
                      <span className="text-muted-foreground text-xs">Full Name</span>
                      <span className="font-semibold text-xs">{profile?.full_name || 'Not configured'}</span>
                    </div>
                    <div className="flex justify-between items-center py-1 border-b border-border/30">
                      <span className="text-muted-foreground text-xs">Experience</span>
                      <span className="font-semibold text-xs capitalize">
                        {EXPERIENCE_LEVELS.find(l => l.value === profile?.experience_level)?.label || 'Not set'}
                      </span>
                    </div>
                    <div className="flex justify-between items-center py-1 border-b border-border/30">
                      <span className="text-muted-foreground text-xs">Primary Country</span>
                      <span className="font-semibold text-xs">{profile?.country || 'Not set'}</span>
                    </div>
                    <div className="flex justify-between items-center py-1">
                      <span className="text-muted-foreground text-xs">Skills</span>
                      <Badge variant="secondary" className="text-[10px]">{profile?.skills?.length || 0} Skills</Badge>
                    </div>
                  </div>

                  <Link href="/dashboard/profile/edit" className="block pt-2">
                    <Button variant="outline" size="sm" className="w-full rounded-xl border-border/60 gap-1.5 text-xs">
                      <Edit3 className="h-3.5 w-3.5" /> Edit Full Profile
                    </Button>
                  </Link>
                </Card>

                {/* Tips Card */}
                <Card className="p-6 bg-card/60 backdrop-blur-xl border border-border/40 shadow-lg rounded-2xl space-y-3">
                  <div className="flex items-center gap-2">
                    <Zap className="h-4 w-4 text-amber-400" />
                    <h4 className="font-bold text-sm">Profile Ranking Tips</h4>
                  </div>

                  <div className="space-y-2.5 text-xs text-muted-foreground">
                    <div className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                      <span>Keep target compensation within realistic market bounds.</span>
                    </div>
                    <div className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                      <span>Tag specific AI subfields like NLP or RLHF to rank higher.</span>
                    </div>
                    <div className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                      <span>Ensure GitHub/LinkedIn links are attached to your main profile.</span>
                    </div>
                  </div>
                </Card>
              </div>
            </div>
          )}
        </div>

        {/* Opt-Out Confirmation Dialog */}
        <AlertDialog open={showOptOutDialog} onOpenChange={setShowOptOutDialog}>
          <AlertDialogContent className="rounded-3xl bg-card/95 backdrop-blur-2xl border-border/40 shadow-2xl">
            <AlertDialogHeader>
              <AlertDialogTitle className="flex items-center gap-2">
                <AlertCircle className="h-5 w-5 text-amber-500" />
                Pause Talent Pool Visibility?
              </AlertDialogTitle>
              <AlertDialogDescription>
                Your profile will be hidden from employer searches. You can reactivate at any time.
                <br />
                <span className="text-muted-foreground text-sm">
                  This will not affect your existing applications or saved jobs.
                </span>
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel className="rounded-xl">Cancel</AlertDialogCancel>
              <AlertDialogAction
                onClick={handleOptOut}
                disabled={isSaving}
                className="bg-amber-500 text-white hover:bg-amber-600 rounded-xl"
              >
                {isSaving ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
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