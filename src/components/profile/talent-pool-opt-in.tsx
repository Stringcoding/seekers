'use client';

import { useState, useEffect } from 'react';
import {
  Users,
  Sparkles,
  CheckCircle,
  AlertCircle,
  Shield,
  Award,
  Star,
  TrendingUp,
  Zap,
  Rocket,
  Crown,
  Medal,
  Trophy,
  Briefcase,
  MapPin,
  DollarSign,
  Clock,
  Calendar,
  Building2,
  Globe,
  Mail,
  Phone,
  UserCheck,
  UserPlus,
  UserX,
  Eye,
  EyeOff,
  ChevronRight,
  ArrowRight,
  ArrowLeft,
  Check,
  X,
  Loader2,
  Info,
  HelpCircle,
  ThumbsUp,
  Heart,
  BarChart,
  PieChart,
  Activity,
  Settings,
  Edit,
  Save,
  Plus,
  Minus,
  Trash2,
  MoreVertical,
  Download,
  Upload,
  Printer,
  Copy,
  ExternalLink,
  AtSign,
  Link as LinkIcon,
  MessageSquare,
  Send,
  FileText,
  ListChecks,
  Target,
  Flag,
  Lightbulb,
  Sparkle,
  ShieldCheck
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils/cn';
import { useAuth } from '@/providers/auth-provider';
import { useToast } from '@/providers/toast-provider';
import { createClient } from '@/lib/supabase/client';

// Types with flexible any support
export interface TalentPoolOptInProps {
  className?: string;
  onOptIn?: () => void;
  onOptOut?: () => void;
  onUpdate?: (data: any) => void;
  loading?: boolean;
  variant?: 'default' | 'compact' | 'minimal';
  readOnly?: boolean;
  initialData?: {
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
    [key: string]: any;
  };
  [key: string]: any;
}

// Availability status options
const AVAILABILITY_STATUS = [
  { value: 'actively_looking', label: 'Actively Looking', icon: '🔍', description: 'Ready to interview and start immediately' },
  { value: 'open_to_offers', label: 'Open to Offers', icon: '💼', description: 'Open to hearing about opportunities' },
  { value: 'not_looking', label: 'Not Looking', icon: '⏸️', description: 'Not currently seeking new opportunities' },
];

// Employment types
const EMPLOYMENT_TYPES = [
  { value: 'contract', label: 'Contract' },
  { value: 'full-time', label: 'Full-Time' },
  { value: 'one-time-gig', label: 'One-Time Gig' },
  { value: 'part-time', label: 'Part-Time' },
  { value: 'freelance', label: 'Freelance' },
];

// Currency options
const CURRENCY_OPTIONS = [
  'USD', 'EUR', 'GBP', 'NGN', 'CAD', 'AUD', 'JPY', 'CNY', 'INR', 'BRL', 'ZAR'
];

export const TalentPoolOptIn = ({
  className,
  onOptIn,
  onOptOut,
  onUpdate,
  loading: initialLoading = false,
  variant = 'default',
  readOnly = false,
  initialData,
}: TalentPoolOptInProps) => {
  const { user, loading: authLoading } = useAuth();
  const { addSuccess, addError } = useToast();
  const supabase = createClient();

  const [isLoading, setIsLoading] = useState(initialLoading);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isOptedIn, setIsOptedIn] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [profile, setProfile] = useState<any>(null);

  // Form state
  const [formData, setFormData] = useState<any>({
    is_active: false,
    availability_status: 'actively_looking',
    preferred_roles: [] as string[],
    preferred_countries: [] as string[],
    preferred_employment_types: [] as string[],
    salary_expectation_min: null as number | null,
    salary_expectation_max: null as number | null,
    salary_currency: 'USD',
    willing_to_relocate: false,
    available_from: null as string | null,
  });

  // New input states for add fields
  const [newRole, setNewRole] = useState('');
  const [newCountry, setNewCountry] = useState('');
  const [newEmploymentType, setNewEmploymentType] = useState('');

  // Load talent pool data
  useEffect(() => {
    if (!user) return;

    const fetchData = async () => {
      setIsLoading(true);
      try {
        const { data: profileData, error: profileError } = await supabase
          .from('profiles')
          .select('opt_in_talent_pool')
          .eq('id', user.id)
          .single();

        if (profileError) throw profileError;
        setProfile(profileData);
        setIsOptedIn(profileData?.opt_in_talent_pool || false);

        const { data: talentData, error: talentError } = await supabase
          .from('talent_pool_entries')
          .select('*')
          .eq('user_id', user.id)
          .single();

        if (talentError && talentError.code !== 'PGRST116') throw talentError;

        if (talentData) {
          setFormData({
            is_active: talentData.is_active || false,
            availability_status: talentData.availability_status || 'actively_looking',
            preferred_roles: talentData.preferred_roles || [],
            preferred_countries: talentData.preferred_countries || [],
            preferred_employment_types: talentData.preferred_employment_types || [],
            salary_expectation_min: talentData.salary_expectation_min || null,
            salary_expectation_max: talentData.salary_expectation_max || null,
            salary_currency: talentData.salary_currency || 'USD',
            willing_to_relocate: talentData.willing_to_relocate || false,
            available_from: talentData.available_from || null,
          });
        }

        if (initialData) {
          setFormData((prev: any) => ({ ...prev, ...initialData }));
        }

      } catch (error) {
        console.error('Error fetching talent pool data:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [user, supabase, initialData]);

  // Add/remove tags
  const addTag = (type: 'preferred_roles' | 'preferred_countries' | 'preferred_employment_types', value: string) => {
    const trimmed = value.trim();
    if (!trimmed) return;
    if (formData[type].includes(trimmed)) return;

    setFormData((prev: any) => ({
      ...prev,
      [type]: [...prev[type], trimmed]
    }));

    if (type === 'preferred_roles') setNewRole('');
    if (type === 'preferred_countries') setNewCountry('');
    if (type === 'preferred_employment_types') setNewEmploymentType('');
  };

  const removeTag = (type: 'preferred_roles' | 'preferred_countries' | 'preferred_employment_types', value: string) => {
    setFormData((prev: any) => ({
      ...prev,
      [type]: prev[type].filter((item: string) => item !== value)
    }));
  };

  // Handle opt-in
  const handleOptIn = async () => {
    // ✅ FIXED: Check if user exists before proceeding
    if (!user) {
      addError('Please sign in to join the Talent Pool');
      return;
    }

    setIsSubmitting(true);

    try {
      const { error: talentError } = await supabase
        .from('talent_pool_entries')
        .upsert({
          user_id: user.id,
          is_active: true,
          availability_status: formData.availability_status,
          preferred_roles: formData.preferred_roles,
          preferred_countries: formData.preferred_countries,
          preferred_employment_types: formData.preferred_employment_types,
          salary_expectation_min: formData.salary_expectation_min,
          salary_expectation_max: formData.salary_expectation_max,
          salary_currency: formData.salary_currency,
          willing_to_relocate: formData.willing_to_relocate,
          available_from: formData.available_from,
        });

      if (talentError) throw talentError;

      const { error: profileError } = await supabase
        .from('profiles')
        .update({ opt_in_talent_pool: true })
        .eq('id', user.id);

      if (profileError) throw profileError;

      setIsOptedIn(true);
      setProfile((prev: any) => ({ ...prev, opt_in_talent_pool: true }));
      addSuccess('You have been added to the Talent Pool! 🎉');
      onOptIn?.();

    } catch (error: any) {
      console.error('Error opting in:', error);
      addError('Failed to opt in to Talent Pool');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle opt-out
  const handleOptOut = async () => {
    // ✅ FIXED: Check if user exists before proceeding
    if (!user) {
      addError('Please sign in to manage your Talent Pool status');
      return;
    }

    if (!confirm('Are you sure you want to opt out of the Talent Pool?')) return;

    setIsSubmitting(true);

    try {
      const { error: talentError } = await supabase
        .from('talent_pool_entries')
        .update({ is_active: false })
        .eq('user_id', user.id);

      if (talentError) throw talentError;

      const { error: profileError } = await supabase
        .from('profiles')
        .update({ opt_in_talent_pool: false })
        .eq('id', user.id);

      if (profileError) throw profileError;

      setIsOptedIn(false);
      setProfile((prev: any) => ({ ...prev, opt_in_talent_pool: false }));
      addSuccess('You have been removed from the Talent Pool');
      onOptOut?.();

    } catch (error: any) {
      console.error('Error opting out:', error);
      addError('Failed to opt out of Talent Pool');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle save preferences
  const handleSavePreferences = async () => {
    // ✅ FIXED: Check if user exists before proceeding
    if (!user) {
      addError('Please sign in to save your preferences');
      return;
    }

    setIsSubmitting(true);

    try {
      const { error } = await supabase
        .from('talent_pool_entries')
        .update({
          availability_status: formData.availability_status,
          preferred_roles: formData.preferred_roles,
          preferred_countries: formData.preferred_countries,
          preferred_employment_types: formData.preferred_employment_types,
          salary_expectation_min: formData.salary_expectation_min,
          salary_expectation_max: formData.salary_expectation_max,
          salary_currency: formData.salary_currency,
          willing_to_relocate: formData.willing_to_relocate,
          available_from: formData.available_from,
        })
        .eq('user_id', user.id);

      if (error) throw error;

      addSuccess('Preferences saved successfully!');
      onUpdate?.(formData);
      setShowSettings(false);

    } catch (error: any) {
      console.error('Error saving preferences:', error);
      addError('Failed to save preferences');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Loading state
  if (isLoading || authLoading) {
    return (
      <div className={cn('p-8 rounded-3xl bg-white/5 backdrop-blur-2xl border border-white/10 shadow-2xl space-y-4', className)}>
        <Skeleton className="h-10 w-full bg-white/10 rounded-2xl" />
        <div className="flex gap-2">
          <Skeleton className="h-9 w-28 bg-white/10 rounded-xl" />
          <Skeleton className="h-9 w-28 bg-white/10 rounded-xl" />
        </div>
      </div>
    );
  }

  // Minimal variant
  if (variant === 'minimal') {
    return (
      <div className={cn('flex items-center gap-3', className)}>
        <span className={cn(
          'inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-semibold backdrop-blur-md shadow-sm border',
          isOptedIn ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/20' : 'bg-white/5 text-muted-foreground border-white/10'
        )}>
          {isOptedIn ? <CheckCircle className="h-3 w-3 text-emerald-400" /> : <Users className="h-3 w-3" />}
          {isOptedIn ? 'Active Talent' : 'Inactive'}
        </span>
        {!readOnly && (
          <button
            type="button"
            onClick={() => setShowSettings(!showSettings)}
            className="text-xs text-primary hover:underline font-semibold transition-colors"
          >
            {showSettings ? 'Hide' : 'Manage'}
          </button>
        )}
      </div>
    );
  }

  // Compact variant
  if (variant === 'compact') {
    return (
      <div className={cn('p-5 rounded-3xl bg-white/5 backdrop-blur-2xl border border-white/10 shadow-xl space-y-3 relative overflow-hidden', className)}>
        <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 rounded-full blur-2xl pointer-events-none -mr-10 -mt-10" />
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-white/10 border border-white/20 text-primary shadow-sm backdrop-blur-md">
              <Users className="h-4 w-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-sm text-foreground">Talent Pool</span>
                <span className={cn(
                  'px-2 py-0.5 rounded-md text-[10px] font-bold border',
                  isOptedIn ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/20' : 'bg-white/10 text-muted-foreground border-white/15'
                )}>
                  {isOptedIn ? 'Active' : 'Inactive'}
                </span>
              </div>
              <p className="text-xs text-muted-foreground mt-0.5">
                {isOptedIn ? 'Companies can discover you' : 'Opt in to get discovered'}
              </p>
            </div>
          </div>
          {!readOnly && (
            <Button
              size="sm"
              variant={isOptedIn ? 'outline' : 'default'}
              onClick={isOptedIn ? handleOptOut : handleOptIn}
              disabled={isSubmitting}
              className={cn(
                'rounded-xl text-xs font-bold shadow-md transition-all h-9 px-4',
                isOptedIn ? 'bg-white/5 border-white/20 hover:bg-destructive/20 hover:text-destructive hover:border-destructive/30' : 'bg-primary text-white hover:bg-primary/90'
              )}
            >
              {isSubmitting ? <Loader2 className="h-3 w-3 animate-spin" /> : isOptedIn ? 'Opt Out' : 'Opt In'}
            </Button>
          )}
        </div>
      </div>
    );
  }

  // Default variant (Full Glassmorphism Concept)
  return (
    <div className={cn('p-8 rounded-3xl bg-white/5 backdrop-blur-2xl border border-white/10 shadow-2xl relative overflow-hidden space-y-6', className)}>
      <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20" />
      <div className="absolute bottom-0 left-0 w-64 h-64 bg-purple-500/10 rounded-full blur-3xl pointer-events-none -ml-20 -mb-20" />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="p-3 rounded-2xl bg-white/10 border border-white/20 text-primary shadow-sm backdrop-blur-md">
            <Users className="h-6 w-6" />
          </div>
          <div>
            <h3 className="font-bold text-xl text-foreground tracking-tight">Global Talent Pool</h3>
            <p className="text-xs text-muted-foreground mt-0.5">
              {isOptedIn
                ? 'Your profile is currently active and visible to hiring partners'
                : 'Opt in to get discovered by top AI companies and recruiters'}
            </p>
          </div>
        </div>
        <span className={cn(
          'px-4 py-1.5 rounded-full text-xs font-bold border backdrop-blur-md shadow-sm w-fit',
          isOptedIn ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/20' : 'bg-white/10 text-foreground border-white/20'
        )}>
          {isOptedIn ? '✨ Active Member' : 'Inactive Profile'}
        </span>
      </div>

      {/* Status banner when opted in */}
      {isOptedIn && (
        <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 backdrop-blur-md flex items-center gap-3.5 shadow-sm">
          <div className="p-2 rounded-xl bg-emerald-500/20 text-emerald-400">
            <CheckCircle className="h-5 w-5" />
          </div>
          <div>
            <h4 className="font-bold text-sm text-emerald-300">You're in the Talent Pool!</h4>
            <p className="text-xs text-emerald-400/80 mt-0.5">
              Companies can seamlessly discover you based on your verified skills, experience, and custom preferences.
            </p>
          </div>
        </div>
      )}

      {/* Opt-in CTA when inactive */}
      {!isOptedIn && !readOnly && (
        <div className="p-6 rounded-2xl bg-white/[0.02] border border-white/10 backdrop-blur-md space-y-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <h4 className="font-bold text-sm text-foreground">Ready to accelerate your career?</h4>
              <p className="text-xs text-muted-foreground">Unlock high-paying AI training, annotation, and engineering opportunities instantly.</p>
            </div>
            <Button
              onClick={handleOptIn}
              disabled={isSubmitting}
              className="rounded-2xl bg-primary hover:bg-primary/90 text-white font-bold h-12 px-6 shadow-xl shadow-primary/20 transition-all flex items-center gap-2"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Opting In...
                </>
              ) : (
                <>
                  <Users className="h-4 w-4" />
                  Join Talent Pool
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </Button>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground pt-2 border-t border-white/5">
            <Shield className="h-3.5 w-3.5 text-primary" />
            <span>Your personal data is encrypted and only shared with verified enterprise partners.</span>
          </div>
        </div>
      )}

      {/* Action buttons when opted in */}
      {isOptedIn && !readOnly && (
        <div className="flex flex-wrap gap-3">
          <Button
            variant="outline"
            onClick={() => setShowSettings(!showSettings)}
            className="rounded-2xl bg-white/5 border-white/20 hover:bg-white/15 text-foreground font-semibold h-11 px-5 backdrop-blur-md transition-all gap-2"
          >
            <Settings className="h-4 w-4 text-primary" />
            {showSettings ? 'Hide Preferences' : 'Manage Preferences'}
          </Button>
          <Button
            variant="outline"
            onClick={handleOptOut}
            disabled={isSubmitting}
            className="rounded-2xl bg-destructive/10 border-destructive/30 hover:bg-destructive/20 text-destructive font-semibold h-11 px-5 backdrop-blur-md transition-all gap-2"
          >
            {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <UserX className="h-4 w-4" />}
            Opt Out
          </Button>
        </div>
      )}

      {/* Settings Panel */}
      {showSettings && isOptedIn && !readOnly && (
        <div className="space-y-6 pt-6 border-t border-white/10 animate-in fade-in duration-300">
          <div className="space-y-2">
            <h4 className="font-bold text-base text-foreground tracking-tight">Talent Preferences</h4>
            <p className="text-xs text-muted-foreground">Fine-tune your job matching filters to receive only relevant contract offers.</p>
          </div>

          {/* Availability Status Selector */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-foreground uppercase tracking-wider">Availability Status</label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {AVAILABILITY_STATUS.map((status) => (
                <button
                  key={status.value}
                  type="button"
                  onClick={() => setFormData((prev: any) => ({ ...prev, availability_status: status.value }))}
                  className={cn(
                    'p-4 rounded-2xl border text-left transition-all backdrop-blur-md flex flex-col justify-between group shadow-sm',
                    formData.availability_status === status.value
                      ? 'border-primary bg-primary/10 shadow-primary/10 shadow-lg'
                      : 'border-white/10 bg-white/5 hover:border-white/30 hover:bg-white/10'
                  )}
                >
                  <div className="text-xl mb-2">{status.icon}</div>
                  <div>
                    <div className="font-bold text-sm text-foreground group-hover:text-primary transition-colors">{status.label}</div>
                    <div className="text-xs text-muted-foreground mt-0.5">{status.description}</div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Preferred Roles Tag Adder */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-foreground uppercase tracking-wider">Preferred Roles</label>
            <div className="flex gap-2">
              <Input
                value={newRole}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setNewRole(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addTag('preferred_roles', newRole);
                  }
                }}
                placeholder="e.g. AI Trainer, Frontend Engineer..."
                className="bg-white/5 border-white/15 text-foreground placeholder:text-muted-foreground rounded-2xl h-12 text-sm backdrop-blur-md shadow-inner focus-visible:ring-primary flex-1"
              />
              <Button
                type="button"
                onClick={() => addTag('preferred_roles', newRole)}
                className="rounded-2xl bg-primary hover:bg-primary/90 text-white font-bold h-12 px-5"
              >
                <Plus className="h-4 w-4" />
                Add
              </Button>
            </div>
            <div className="flex flex-wrap gap-2 pt-1">
              {formData.preferred_roles.map((role: string) => (
                <span key={role} className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-white/10 border border-white/20 text-xs font-bold text-foreground backdrop-blur-md shadow-sm">
                  <span>{role}</span>
                  <button
                    type="button"
                    onClick={() => removeTag('preferred_roles', role)}
                    className="hover:text-destructive transition-colors ml-1 p-0.5"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </span>
              ))}
            </div>
          </div>

          {/* Preferred Countries Tag Adder */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-foreground uppercase tracking-wider">Preferred Regions / Countries</label>
            <div className="flex gap-2">
              <Input
                value={newCountry}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setNewCountry(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addTag('preferred_countries', newCountry);
                  }
                }}
                placeholder="e.g. United States, Worldwide..."
                className="bg-white/5 border-white/15 text-foreground placeholder:text-muted-foreground rounded-2xl h-12 text-sm backdrop-blur-md shadow-inner focus-visible:ring-primary flex-1"
              />
              <Button
                type="button"
                onClick={() => addTag('preferred_countries', newCountry)}
                className="rounded-2xl bg-primary hover:bg-primary/90 text-white font-bold h-12 px-5"
              >
                <Plus className="h-4 w-4" />
                Add
              </Button>
            </div>
            <div className="flex flex-wrap gap-2 pt-1">
              {formData.preferred_countries.map((country: string) => (
                <span key={country} className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-white/10 border border-white/20 text-xs font-bold text-foreground backdrop-blur-md shadow-sm">
                  <span>{country}</span>
                  <button
                    type="button"
                    onClick={() => removeTag('preferred_countries', country)}
                    className="hover:text-destructive transition-colors ml-1 p-0.5"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </span>
              ))}
            </div>
          </div>

          {/* Employment Types Tag Adder */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-foreground uppercase tracking-wider">Employment Types</label>
            <div className="flex gap-2">
              <Input
                value={newEmploymentType}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setNewEmploymentType(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addTag('preferred_employment_types', newEmploymentType);
                  }
                }}
                placeholder="e.g. contract, full-time..."
                className="bg-white/5 border-white/15 text-foreground placeholder:text-muted-foreground rounded-2xl h-12 text-sm backdrop-blur-md shadow-inner focus-visible:ring-primary flex-1"
              />
              <Button
                type="button"
                onClick={() => addTag('preferred_employment_types', newEmploymentType)}
                className="rounded-2xl bg-primary hover:bg-primary/90 text-white font-bold h-12 px-5"
              >
                <Plus className="h-4 w-4" />
                Add
              </Button>
            </div>
            <div className="flex flex-wrap gap-2 pt-1">
              {formData.preferred_employment_types.map((type: string) => {
                const label = EMPLOYMENT_TYPES.find(t => t.value === type)?.label || type;
                return (
                  <span key={type} className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-white/10 border border-white/20 text-xs font-bold text-foreground backdrop-blur-md shadow-sm">
                    <span>{label}</span>
                    <button
                      type="button"
                      onClick={() => removeTag('preferred_employment_types', type)}
                      className="hover:text-destructive transition-colors ml-1 p-0.5"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </span>
                );
              })}
            </div>
          </div>

          {/* Salary Expectations */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-foreground uppercase tracking-wider">Min Salary / Rate</label>
              <Input
                type="number"
                value={formData.salary_expectation_min || ''}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData((prev: any) => ({ ...prev, salary_expectation_min: e.target.value ? Number(e.target.value) : null }))}
                placeholder="e.g. 50000"
                className="bg-white/5 border-white/15 text-foreground placeholder:text-muted-foreground rounded-2xl h-12 text-sm backdrop-blur-md shadow-inner focus-visible:ring-primary"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-foreground uppercase tracking-wider">Max Salary / Rate</label>
              <Input
                type="number"
                value={formData.salary_expectation_max || ''}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData((prev: any) => ({ ...prev, salary_expectation_max: e.target.value ? Number(e.target.value) : null }))}
                placeholder="e.g. 90000"
                className="bg-white/5 border-white/15 text-foreground placeholder:text-muted-foreground rounded-2xl h-12 text-sm backdrop-blur-md shadow-inner focus-visible:ring-primary"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-foreground uppercase tracking-wider">Currency</label>
              <div className="flex items-center bg-white/5 border border-white/15 px-4 rounded-2xl backdrop-blur-md h-12">
                <select
                  value={formData.salary_currency}
                  onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setFormData((prev: any) => ({ ...prev, salary_currency: e.target.value }))}
                  className="bg-transparent text-xs font-bold text-foreground focus:outline-none cursor-pointer w-full [&>option]:bg-slate-900 [&>option]:text-white"
                >
                  {CURRENCY_OPTIONS.map((currency) => (
                    <option key={currency} value={currency}>{currency}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Relocate & Available Date */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div className="flex items-center justify-between p-4 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md">
              <div>
                <div className="font-bold text-sm text-foreground">Willing to Relocate</div>
                <p className="text-xs text-muted-foreground mt-0.5">Open to physical relocation for top roles</p>
              </div>
              <button
                type="button"
                onClick={() => setFormData((prev: any) => ({ ...prev, willing_to_relocate: !prev.willing_to_relocate }))}
                className={cn(
                  'w-12 h-7 rounded-full transition-colors relative shadow-inner p-1',
                  formData.willing_to_relocate ? 'bg-primary' : 'bg-white/10'
                )}
              >
                <span className={cn(
                  'block w-5 h-5 rounded-full bg-white shadow-md transition-transform',
                  formData.willing_to_relocate ? 'translate-x-5' : 'translate-x-0'
                )} />
              </button>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-foreground uppercase tracking-wider">Available From Date</label>
              <Input
                type="date"
                value={formData.available_from || ''}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData((prev: any) => ({ ...prev, available_from: e.target.value || null }))}
                className="bg-white/5 border-white/15 text-foreground rounded-2xl h-12 text-sm backdrop-blur-md shadow-inner focus-visible:ring-primary cursor-pointer"
              />
            </div>
          </div>

          {/* Save Button */}
          <div className="pt-2">
            <Button
              onClick={handleSavePreferences}
              disabled={isSubmitting}
              className="w-full rounded-2xl bg-primary hover:bg-primary/90 text-white font-bold h-12 shadow-xl shadow-primary/20 transition-all gap-2"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Saving Preferences...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" />
                  Save Talent Preferences
                </>
              )}
            </Button>
          </div>
        </div>
      )}

      {/* Benefits Footer Highlight */}
      <div className="p-5 rounded-2xl bg-white/[0.02] border border-white/10 backdrop-blur-md space-y-3">
        <h4 className="font-bold text-xs uppercase tracking-wider text-muted-foreground">Why join our Talent Network?</h4>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
          <div className="flex items-start gap-2.5">
            <div className="p-1.5 rounded-lg bg-primary/10 text-primary mt-0.5">
              <UserCheck className="h-4 w-4" />
            </div>
            <div>
              <div className="font-bold text-xs text-foreground">Direct Discovery</div>
              <div className="text-xs text-muted-foreground mt-0.5">Recruiters find you proactively</div>
            </div>
          </div>
          <div className="flex items-start gap-2.5">
            <div className="p-1.5 rounded-lg bg-primary/10 text-primary mt-0.5">
              <Rocket className="h-4 w-4" />
            </div>
            <div>
              <div className="font-bold text-xs text-foreground">Exclusive Roles</div>
              <div className="text-xs text-muted-foreground mt-0.5">Access unlisted contract gigs</div>
            </div>
          </div>
          <div className="flex items-start gap-2.5">
            <div className="p-1.5 rounded-lg bg-primary/10 text-primary mt-0.5">
              <Star className="h-4 w-4" />
            </div>
            <div>
              <div className="font-bold text-xs text-foreground">Priority Matching</div>
              <div className="text-xs text-muted-foreground mt-0.5">Top-tier verified expert status</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TalentPoolOptIn;