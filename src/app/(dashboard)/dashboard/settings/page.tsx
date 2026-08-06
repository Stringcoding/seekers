// app/(dashboard)/dashboard/settings/page.tsx

'use client';

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import {
  Settings,
  User,
  Bell,
  Shield,
  Lock,
  Globe,
  Moon,
  Sun,
  Monitor,
  Key,
  Save,
  Trash2,
  AlertTriangle,
  Loader2,
  Eye,
  EyeOff,
  Check,
  Languages,
  RefreshCw,
  Building2,
  Link as LinkIcon,
  ShieldCheck,
  Palette,
  AlertCircle,
  MapPin,
  Briefcase,
} from 'lucide-react';
import { FaGithub, FaLinkedin } from "react-icons/fa";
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
import { cn } from '@/lib/utils/cn';
import { useAuth } from '@/providers/auth-provider';
import { useTheme } from '@/providers/theme-provider';
import { useToast } from '@/providers/toast-provider';
import { createClient } from '@/lib/supabase/client';
// ✅ FIX 1: Fixed import - default import
import ErrorBoundary from '@/components/shared/error-boundary';

// ============================================
// TYPES
// ============================================

interface SettingsState {
  full_name: string;
  username: string;
  email: string;
  bio: string;
  country: string;
  city: string;
  experience_level: string;
  current_occupation: string;
  employer: string;
  highest_education: string;
  field_of_study: string;
  school: string;
  linkedin_url: string;
  github_url: string;
  website_url: string;
  languages: string[];
  skills: string[];
  interests: string[];
  email_notifications: boolean;
  job_alerts: boolean;
  marketing_emails: boolean;
  application_updates: boolean;
  saved_job_alerts: boolean;
  talent_pool_invites: boolean;
  academy_updates: boolean;
  is_public: boolean;
  opt_in_talent_pool: boolean;
  show_email: boolean;
  show_location: boolean;
  show_experience: boolean;
  show_skills: boolean;
  two_factor_enabled: boolean;
  session_timeout: string;
  login_alerts: boolean;
  device_management: boolean;
  theme_mode: 'light' | 'dark' | 'system';
  accent_color: string;
  font_size: 'small' | 'medium' | 'large';
  compact_view: boolean;
  language: string;
  timezone: string;
  date_format: string;
  currency: string;
}

interface Profile {
  id: string;
  full_name: string | null;
  username: string | null;
  bio: string | null;
  country: string | null;
  city: string | null;
  experience_level: string | null;
  current_occupation: string | null;
  employer: string | null;
  highest_education: string | null;
  field_of_study: string | null;
  school: string | null;
  linkedin_url: string | null;
  github_url: string | null;
  website_url: string | null;
  languages: string[];
  skills: string[];
  interests: string[];
  email_notifications: boolean;
  job_alerts: boolean;
  is_public: boolean;
  opt_in_talent_pool: boolean;
  created_at: string;
  updated_at: string;
}

interface PasswordData {
  current_password: string;
  new_password: string;
  confirm_password: string;
}

// ============================================
// CONSTANTS
// ============================================

const LANGUAGES = [
  { value: 'en', label: 'English (US)' },
  { value: 'es', label: 'Spanish' },
  { value: 'fr', label: 'French' },
  { value: 'de', label: 'German' },
  { value: 'pt', label: 'Portuguese' },
  { value: 'zh', label: 'Chinese' },
  { value: 'ja', label: 'Japanese' },
  { value: 'ar', label: 'Arabic' },
  { value: 'hi', label: 'Hindi' },
  { value: 'sw', label: 'Swahili' },
];

const TIMEZONES = [
  { value: 'UTC', label: 'UTC (Universal)' },
  { value: 'Africa/Lagos', label: 'Lagos (WAT, UTC+1)' },
  { value: 'America/New_York', label: 'New York (EST)' },
  { value: 'America/Los_Angeles', label: 'Los Angeles (PST)' },
  { value: 'Europe/London', label: 'London (GMT)' },
  { value: 'Europe/Paris', label: 'Paris (CET)' },
  { value: 'Asia/Dubai', label: 'Dubai (GST)' },
  { value: 'Asia/Tokyo', label: 'Tokyo (JST)' },
  { value: 'Australia/Sydney', label: 'Sydney (AEDT)' },
];

const DATE_FORMATS = [
  { value: 'MM/DD/YYYY', label: 'MM/DD/YYYY' },
  { value: 'DD/MM/YYYY', label: 'DD/MM/YYYY' },
  { value: 'YYYY-MM-DD', label: 'YYYY-MM-DD' },
];

const CURRENCIES = [
  { value: 'USD', label: 'USD ($)' },
  { value: 'NGN', label: 'NGN (₦)' },
  { value: 'EUR', label: 'EUR (€)' },
  { value: 'GBP', label: 'GBP (£)' },
  { value: 'CAD', label: 'CAD ($)' },
  { value: 'AUD', label: 'AUD ($)' },
  { value: 'KES', label: 'KES (KSh)' },
  { value: 'ZAR', label: 'ZAR (R)' },
];

// ============================================
// SUB-COMPONENTS
// ============================================

interface SectionNavProps {
  sections: { id: string; label: string; icon: React.ReactNode; description: string }[];
  activeSection: string;
  onSectionChange: (id: string) => void;
}

function SectionNav({ sections, activeSection, onSectionChange }: SectionNavProps) {
  return (
    <div className="sticky top-24 rounded-2xl border border-white/10 dark:border-white/5 bg-card/40 backdrop-blur-xl p-3 shadow-xl shadow-black/5">
      <div className="px-3 py-2 mb-2">
        <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Menu</span>
      </div>
      <nav className="space-y-1">
        {sections.map((section) => {
          const isActive = activeSection === section.id;
          return (
            <button
              key={section.id}
              onClick={() => onSectionChange(section.id)}
              className={cn(
                'w-full flex items-center gap-3.5 px-3.5 py-3 rounded-xl text-sm font-medium transition-all duration-200 group text-left relative overflow-hidden',
                isActive
                  ? 'bg-primary/15 text-primary border border-primary/20 shadow-lg shadow-primary/5 backdrop-blur-md font-semibold'
                  : 'text-muted-foreground hover:text-foreground hover:bg-muted/40'
              )}
            >
              <div className={cn(
                'p-2 rounded-lg transition-colors',
                isActive ? 'bg-primary/20 text-primary' : 'bg-muted/50 group-hover:bg-muted text-muted-foreground'
              )}>
                {section.icon}
              </div>
              <div className="flex-1 min-w-0">
                <p className="truncate leading-none">{section.label}</p>
                <p className="text-[11px] text-muted-foreground/70 truncate mt-1 font-normal">
                  {section.description}
                </p>
              </div>
              {isActive && (
                <div className="absolute right-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-primary rounded-l-full" />
              )}
            </button>
          );
        })}
      </nav>
    </div>
  );
}

interface GlassSwitchProps {
  checked: boolean;
  onChange: () => void;
  disabled?: boolean;
}

function GlassSwitch({ checked, onChange, disabled }: GlassSwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={onChange}
      disabled={disabled}
      className={cn(
        'relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-primary/40 focus:ring-offset-2 focus:ring-offset-background',
        checked ? 'bg-primary shadow-lg shadow-primary/25' : 'bg-muted/80 backdrop-blur-md',
        disabled && 'opacity-50 cursor-not-allowed'
      )}
    >
      <span
        className={cn(
          'pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-md ring-0 transition duration-200 ease-in-out',
          checked ? 'translate-x-5' : 'translate-x-0'
        )}
      />
    </button>
  );
}

// ============================================
// CONTENT COMPONENT
// ============================================

function SettingsContent() {
  const router = useRouter();
  const { user, signOut, loading: authLoading } = useAuth();
  const { addError, addSuccess } = useToast();
  const { theme, color, setTheme, setColor, isDark } = useTheme();

  // Memoize Supabase client to prevent unnecessary re-instantiations
  const supabase = useMemo(() => createClient(), []);

  // State
  const [profile, setProfile] = useState<Profile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [activeSection, setActiveSection] = useState('profile');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [passwordData, setPasswordData] = useState<PasswordData>({
    current_password: '',
    new_password: '',
    confirm_password: '',
  });
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [isDeletingAccount, setIsDeletingAccount] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState('');
  const [hasChanges, setHasChanges] = useState(false);
  const [showSaveDialog, setShowSaveDialog] = useState(false);
  // ✅ FIX 4: Track original settings for comparison - properly initialized
  const [originalSettings, setOriginalSettings] = useState<Partial<SettingsState>>({
    full_name: '',
    username: '',
    bio: '',
    country: '',
    city: '',
    experience_level: '',
    current_occupation: '',
    employer: '',
    highest_education: '',
    field_of_study: '',
    school: '',
    linkedin_url: '',
    github_url: '',
    website_url: '',
    languages: [],
    skills: [],
    interests: [],
    email_notifications: true,
    job_alerts: true,
    is_public: true,
    opt_in_talent_pool: false,
    theme_mode: 'system',
    accent_color: 'blue',
  });

  // Settings state
  const [settings, setSettings] = useState<SettingsState>({
    full_name: '',
    username: '',
    email: '',
    bio: '',
    country: '',
    city: '',
    experience_level: '',
    current_occupation: '',
    employer: '',
    highest_education: '',
    field_of_study: '',
    school: '',
    linkedin_url: '',
    github_url: '',
    website_url: '',
    languages: [],
    skills: [],
    interests: [],
    email_notifications: true,
    job_alerts: true,
    marketing_emails: false,
    application_updates: true,
    saved_job_alerts: true,
    talent_pool_invites: true,
    academy_updates: true,
    is_public: true,
    opt_in_talent_pool: false,
    show_email: false,
    show_location: true,
    show_experience: true,
    show_skills: true,
    two_factor_enabled: false,
    session_timeout: '24h',
    login_alerts: true,
    device_management: true,
    theme_mode: 'system',
    accent_color: 'blue',
    font_size: 'medium',
    compact_view: false,
    language: 'en',
    timezone: 'UTC',
    date_format: 'MM/DD/YYYY',
    currency: 'USD',
  });

  // Navigation sections definition
  const sections = useMemo(() => [
    { id: 'profile', label: 'Profile', icon: <User className="h-4 w-4" />, description: 'Personal details & links' },
    { id: 'notifications', label: 'Notifications', icon: <Bell className="h-4 w-4" />, description: 'Alerts & communications' },
    { id: 'privacy', label: 'Privacy', icon: <Shield className="h-4 w-4" />, description: 'Visibility & talent pool' },
    { id: 'security', label: 'Security', icon: <Lock className="h-4 w-4" />, description: 'Password & authentication' },
    { id: 'appearance', label: 'Appearance', icon: <Palette className="h-4 w-4" />, description: 'Themes & layouts' },
    { id: 'language', label: 'Language & Region', icon: <Globe className="h-4 w-4" />, description: 'Timezone & formatting' },
    { id: 'danger', label: 'Danger Zone', icon: <AlertTriangle className="h-4 w-4 text-destructive" />, description: 'Account deletion' },
  ], []);

  // ============================================
  // FETCH PROFILE
  // ============================================

  const fetchProfile = useCallback(async () => {
    if (!user) return;

    setIsLoading(true);

    try {
      const { data: profileData, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();

      if (profileError) throw profileError;
      setProfile(profileData);

      if (profileData) {
        const newSettings = {
          ...settings,
          full_name: profileData.full_name || '',
          username: profileData.username || '',
          email: user.email || '',
          bio: profileData.bio || '',
          country: profileData.country || '',
          city: profileData.city || '',
          experience_level: profileData.experience_level || '',
          current_occupation: profileData.current_occupation || '',
          employer: profileData.employer || '',
          highest_education: profileData.highest_education || '',
          field_of_study: profileData.field_of_study || '',
          school: profileData.school || '',
          linkedin_url: profileData.linkedin_url || '',
          github_url: profileData.github_url || '',
          website_url: profileData.website_url || '',
          languages: profileData.languages || [],
          skills: profileData.skills || [],
          interests: profileData.interests || [],
          email_notifications: profileData.email_notifications !== false,
          job_alerts: profileData.job_alerts !== false,
          is_public: profileData.is_public !== false,
          opt_in_talent_pool: profileData.opt_in_talent_pool || false,
          theme_mode: theme || 'system',
          accent_color: color || 'blue',
        };
        setSettings(prev => ({ ...prev, ...newSettings }));
        // ✅ FIX 4: Store original settings for comparison after fetch
        setOriginalSettings(newSettings);
      }

    } catch (error: unknown) {
      console.error('Error fetching profile:', error);
      addError('Failed to load settings');
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [user, supabase, addError, settings, theme, color]);

  useEffect(() => {
    if (user) {
      fetchProfile();
    }
  }, [user, fetchProfile]);

  // ============================================
  // ✅ FIX 3: TRACK CHANGES - Fixed comparison
  // ============================================

  useEffect(() => {
    if (profile && originalSettings && Object.keys(originalSettings).length > 0) {
      // Compare current settings with original saved settings
      const currentProfileSettings = {
        full_name: settings.full_name,
        username: settings.username,
        bio: settings.bio,
        country: settings.country,
        city: settings.city,
        experience_level: settings.experience_level,
        current_occupation: settings.current_occupation,
        employer: settings.employer,
        highest_education: settings.highest_education,
        field_of_study: settings.field_of_study,
        school: settings.school,
        linkedin_url: settings.linkedin_url,
        github_url: settings.github_url,
        website_url: settings.website_url,
        languages: settings.languages,
        skills: settings.skills,
        interests: settings.interests,
        email_notifications: settings.email_notifications,
        job_alerts: settings.job_alerts,
        is_public: settings.is_public,
        opt_in_talent_pool: settings.opt_in_talent_pool,
        theme_mode: settings.theme_mode,
        accent_color: settings.accent_color,
      };

      const originalProfileSettings = {
        full_name: originalSettings.full_name || '',
        username: originalSettings.username || '',
        bio: originalSettings.bio || '',
        country: originalSettings.country || '',
        city: originalSettings.city || '',
        experience_level: originalSettings.experience_level || '',
        current_occupation: originalSettings.current_occupation || '',
        employer: originalSettings.employer || '',
        highest_education: originalSettings.highest_education || '',
        field_of_study: originalSettings.field_of_study || '',
        school: originalSettings.school || '',
        linkedin_url: originalSettings.linkedin_url || '',
        github_url: originalSettings.github_url || '',
        website_url: originalSettings.website_url || '',
        languages: originalSettings.languages || [],
        skills: originalSettings.skills || [],
        interests: originalSettings.interests || [],
        email_notifications: originalSettings.email_notifications ?? true,
        job_alerts: originalSettings.job_alerts ?? true,
        is_public: originalSettings.is_public ?? true,
        opt_in_talent_pool: originalSettings.opt_in_talent_pool ?? false,
        theme_mode: originalSettings.theme_mode || 'system',
        accent_color: originalSettings.accent_color || 'blue',
      };

      const hasChanges = JSON.stringify(currentProfileSettings) !== JSON.stringify(originalProfileSettings);
      setHasChanges(hasChanges);
    }
  }, [settings, profile, originalSettings]);

  // ============================================
  // HANDLE CHANGES
  // ============================================

  const handleChange = <K extends keyof SettingsState>(field: K, value: SettingsState[K]) => {
    setSettings((prev) => ({ ...prev, [field]: value }));

    // ✅ FIX 2: Sync theme changes to provider - with proper type checking
    if (field === 'theme_mode') {
      const themeMode = value as 'light' | 'dark' | 'system';
      setTheme(themeMode);
    }
    if (field === 'accent_color') {
      const accentColor = value as string;
      // Only call setColor if it's a valid accent color
      if (accentColor && typeof setColor === 'function') {
        setColor(accentColor as any);
      }
    }
  };

  // ============================================
  // SAVE SETTINGS
  // ============================================

  const handleSaveSettings = async () => {
    if (!user) return;
    setShowSaveDialog(false);
    setIsSaving(true);

    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          full_name: settings.full_name,
          username: settings.username,
          bio: settings.bio,
          country: settings.country,
          city: settings.city,
          experience_level: settings.experience_level,
          current_occupation: settings.current_occupation,
          employer: settings.employer,
          highest_education: settings.highest_education,
          field_of_study: settings.field_of_study,
          school: settings.school,
          linkedin_url: settings.linkedin_url,
          github_url: settings.github_url,
          website_url: settings.website_url,
          languages: settings.languages,
          skills: settings.skills,
          interests: settings.interests,
          email_notifications: settings.email_notifications,
          job_alerts: settings.job_alerts,
          is_public: settings.is_public,
          opt_in_talent_pool: settings.opt_in_talent_pool,
          updated_at: new Date().toISOString(),
        })
        .eq('id', user.id);

      if (error) throw error;

      // ✅ FIX 2: Theme and color already synced via handleChange
      // But ensure they're saved to originalSettings
      setOriginalSettings({
        full_name: settings.full_name,
        username: settings.username,
        bio: settings.bio,
        country: settings.country,
        city: settings.city,
        experience_level: settings.experience_level,
        current_occupation: settings.current_occupation,
        employer: settings.employer,
        highest_education: settings.highest_education,
        field_of_study: settings.field_of_study,
        school: settings.school,
        linkedin_url: settings.linkedin_url,
        github_url: settings.github_url,
        website_url: settings.website_url,
        languages: settings.languages,
        skills: settings.skills,
        interests: settings.interests,
        email_notifications: settings.email_notifications,
        job_alerts: settings.job_alerts,
        is_public: settings.is_public,
        opt_in_talent_pool: settings.opt_in_talent_pool,
        theme_mode: settings.theme_mode,
        accent_color: settings.accent_color,
      });

      setProfile({ ...profile, ...settings } as Profile);
      setHasChanges(false);
      addSuccess('Settings updated successfully! 🎉');

    } catch (error: unknown) {
      console.error('Error updating settings:', error);
      addError('Failed to update settings');
    } finally {
      setIsSaving(false);
    }
  };

  // ============================================
  // PASSWORD CHANGE
  // ============================================

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();

    if (passwordData.new_password !== passwordData.confirm_password) {
      addError('New passwords do not match');
      return;
    }

    if (passwordData.new_password.length < 8) {
      addError('Password must be at least 8 characters');
      return;
    }

    setIsChangingPassword(true);

    try {
      const { error } = await supabase.auth.updateUser({
        password: passwordData.new_password,
      });

      if (error) throw error;

      addSuccess('Password updated successfully!');
      setPasswordData({
        current_password: '',
        new_password: '',
        confirm_password: '',
      });

    } catch (error: unknown) {
      console.error('Error updating password:', error);
      addError('Failed to update password');
    } finally {
      setIsChangingPassword(false);
    }
  };

  // ============================================
  // ACCOUNT DELETION
  // ============================================

  const handleDeleteAccount = async () => {
    if (deleteConfirmText !== 'DELETE') {
      addError('Please type DELETE to confirm');
      return;
    }

    setIsDeletingAccount(true);

    try {
      const { error: deleteError } = await supabase
        .from('profiles')
        .delete()
        .eq('id', user?.id);

      if (deleteError) throw deleteError;

      await signOut();
      addSuccess('Account deleted successfully');

      setTimeout(() => {
        router.push('/');
      }, 1500);

    } catch (error: unknown) {
      console.error('Error deleting account:', error);
      addError('Failed to delete account');
      setIsDeletingAccount(false);
    }
  };

  // ============================================
  // LOADING STATE
  // ============================================

  if (isLoading || authLoading) {
    return (
      <div className="relative min-h-screen py-10 px-4 md:px-8 max-w-7xl mx-auto space-y-8">
        <div className="flex justify-between items-center">
          <div className="space-y-2">
            <Skeleton className="h-9 w-48 rounded-xl bg-card/60" />
            <Skeleton className="h-4 w-72 rounded-lg bg-card/40" />
          </div>
          <Skeleton className="h-10 w-32 rounded-xl bg-card/60" />
        </div>

        <div className="grid lg:grid-cols-4 gap-8">
          <Skeleton className="h-96 rounded-2xl bg-card/40 backdrop-blur-xl border border-white/10 lg:col-span-1" />
          <Skeleton className="h-[600px] rounded-2xl bg-card/40 backdrop-blur-xl border border-white/10 lg:col-span-3" />
        </div>
      </div>
    );
  }

  // ============================================
  // MAIN RENDER
  // ============================================

  return (
    <div className="relative min-h-screen pb-16">
      {/* Ambient Glowing Background Elements */}
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute -top-40 -right-40 h-96 w-96 rounded-full bg-primary/10 blur-3xl" />
        <div className="absolute top-1/3 -left-40 h-96 w-96 rounded-full bg-accent/10 blur-3xl" />
        <div className="absolute -bottom-40 right-1/3 h-96 w-96 rounded-full bg-primary/5 blur-3xl" />
      </div>

      <div className="container mx-auto px-4 md:px-8 py-8 max-w-7xl">
        {/* Header */}
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8 pb-6 border-b border-border/40 backdrop-blur-md">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-xl bg-primary/10 border border-primary/20 text-primary">
                <Settings className="h-5 w-5" />
              </div>
              <h1 className="text-2xl md:text-3xl font-bold font-heading tracking-tight">Account Settings</h1>
            </div>
            <p className="text-muted-foreground text-sm pl-11">
              Customize your experience, security, and public preference controls
            </p>
          </div>

          <div className="flex items-center gap-3">
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setIsRefreshing(true);
                      fetchProfile();
                      addSuccess('Settings refreshed');
                    }}
                    disabled={isRefreshing}
                    className="gap-2"
                  >
                    {isRefreshing ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <RefreshCw className="h-4 w-4" />
                    )}
                    Refresh
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Refresh settings</TooltipContent>
              </Tooltip>
            </TooltipProvider>

            {hasChanges && (
              <Badge variant="outline" className="text-amber-500 border-amber-500/30 animate-pulse">
                Unsaved changes
              </Badge>
            )}

            <Button
              onClick={() => setShowSaveDialog(true)}
              disabled={isSaving || !hasChanges}
              className="relative group overflow-hidden shadow-lg shadow-primary/20 transition-all duration-300 hover:shadow-primary/30 rounded-xl px-5"
            >
              {isSaving ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4 mr-2 group-hover:scale-110 transition-transform duration-200" />
                  Save Settings
                </>
              )}
            </Button>
          </div>
        </div>

        {/* Main Grid */}
        <div className="grid lg:grid-cols-4 gap-8">
          {/* Sidebar Nav */}
          <div className="lg:col-span-1">
            <SectionNav
              sections={sections}
              activeSection={activeSection}
              onSectionChange={setActiveSection}
            />
          </div>

          {/* Content */}
          <div className="lg:col-span-3 space-y-6">
            {/* Profile Section */}
            {activeSection === 'profile' && (
              <div className="space-y-6">
                <Card className="relative overflow-hidden rounded-2xl border border-border/40 bg-card/40 backdrop-blur-xl p-6 shadow-xl shadow-black/5">
                  <div className="flex items-center gap-3 pb-4 mb-6 border-b border-border/30">
                    <User className="h-5 w-5 text-primary" />
                    <div>
                      <h2 className="text-lg font-bold">Personal Information</h2>
                      <p className="text-xs text-muted-foreground">Manage your identity and bio details visible across the platform</p>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Full Name</label>
                        <Input
                          value={settings.full_name}
                          onChange={(e) => handleChange('full_name', e.target.value)}
                          placeholder="Your full name"
                          className="bg-background/50 backdrop-blur-md border-border/50 focus:border-primary/50 focus:ring-2 focus:ring-primary/20 transition-all rounded-xl"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Username</label>
                        <Input
                          value={settings.username}
                          onChange={(e) => handleChange('username', e.target.value)}
                          placeholder="username"
                          className="bg-background/50 backdrop-blur-md border-border/50 focus:border-primary/50 focus:ring-2 focus:ring-primary/20 transition-all rounded-xl"
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Email Address</label>
                      <Input
                        value={settings.email}
                        disabled
                        className="bg-muted/40 backdrop-blur-md border-border/40 text-muted-foreground rounded-xl cursor-not-allowed"
                      />
                      <p className="text-[11px] text-muted-foreground/70">Email addresses are tied to your primary authentication provider.</p>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Bio</label>
                      <textarea
                        value={settings.bio}
                        onChange={(e) => handleChange('bio', e.target.value)}
                        className="w-full min-h-[100px] rounded-xl border border-border/50 bg-background/50 backdrop-blur-md px-3.5 py-2.5 text-sm outline-none focus:border-primary/50 focus:ring-2 focus:ring-primary/20 transition-all resize-y"
                        placeholder="Share a short bio about your professional focus and achievements..."
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Country</label>
                        <div className="relative">
                          <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                          <Input
                            value={settings.country}
                            onChange={(e) => handleChange('country', e.target.value)}
                            placeholder="e.g. Nigeria"
                            className="pl-9 bg-background/50 backdrop-blur-md border-border/50 focus:border-primary/50 focus:ring-2 focus:ring-primary/20 transition-all rounded-xl"
                          />
                        </div>
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">City</label>
                        <Input
                          value={settings.city}
                          onChange={(e) => handleChange('city', e.target.value)}
                          placeholder="e.g. Lagos"
                          className="bg-background/50 backdrop-blur-md border-border/50 focus:border-primary/50 focus:ring-2 focus:ring-primary/20 transition-all rounded-xl"
                        />
                      </div>
                    </div>
                  </div>
                </Card>

                <Card className="relative overflow-hidden rounded-2xl border border-border/40 bg-card/40 backdrop-blur-xl p-6 shadow-xl shadow-black/5">
                  <div className="flex items-center gap-3 pb-4 mb-6 border-b border-border/30">
                    <Briefcase className="h-5 w-5 text-primary" />
                    <div>
                      <h2 className="text-lg font-bold">Professional Experience & Links</h2>
                      <p className="text-xs text-muted-foreground">Detail your current career role and personal web presences</p>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Current Role</label>
                        <Input
                          value={settings.current_occupation}
                          onChange={(e) => handleChange('current_occupation', e.target.value)}
                          placeholder="e.g. Frontend Engineer"
                          className="bg-background/50 backdrop-blur-md border-border/50 focus:border-primary/50 focus:ring-2 focus:ring-primary/20 transition-all rounded-xl"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Employer / Organization</label>
                        <div className="relative">
                          <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                          <Input
                            value={settings.employer}
                            onChange={(e) => handleChange('employer', e.target.value)}
                            placeholder="e.g. Tech Corp"
                            className="pl-9 bg-background/50 backdrop-blur-md border-border/50 focus:border-primary/50 focus:ring-2 focus:ring-primary/20 transition-all rounded-xl"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">LinkedIn</label>
                        <div className="relative">
                          <FaLinkedin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                          <Input
                            value={settings.linkedin_url}
                            onChange={(e) => handleChange('linkedin_url', e.target.value)}
                            placeholder="https://linkedin.com/in/..."
                            className="pl-9 bg-background/50 backdrop-blur-md border-border/50 focus:border-primary/50 focus:ring-2 focus:ring-primary/20 transition-all rounded-xl text-xs"
                          />
                        </div>
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">GitHub</label>
                        <div className="relative">
                          <FaGithub className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                          <Input
                            value={settings.github_url}
                            onChange={(e) => handleChange('github_url', e.target.value)}
                            placeholder="https://github.com/..."
                            className="pl-9 bg-background/50 backdrop-blur-md border-border/50 focus:border-primary/50 focus:ring-2 focus:ring-primary/20 transition-all rounded-xl text-xs"
                          />
                        </div>
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Website / Portfolio</label>
                        <div className="relative">
                          <LinkIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                          <Input
                            value={settings.website_url}
                            onChange={(e) => handleChange('website_url', e.target.value)}
                            placeholder="https://yourportfolio.com"
                            className="pl-9 bg-background/50 backdrop-blur-md border-border/50 focus:border-primary/50 focus:ring-2 focus:ring-primary/20 transition-all rounded-xl text-xs"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </Card>
              </div>
            )}

            {/* Notifications Section */}
            {activeSection === 'notifications' && (
              <Card className="relative overflow-hidden rounded-2xl border border-border/40 bg-card/40 backdrop-blur-xl p-6 shadow-xl shadow-black/5">
                <div className="flex items-center gap-3 pb-4 mb-6 border-b border-border/30">
                  <Bell className="h-5 w-5 text-primary" />
                  <div>
                    <h2 className="text-lg font-bold">Notification Preferences</h2>
                    <p className="text-xs text-muted-foreground">Control how and when you receive automated platform emails</p>
                  </div>
                </div>

                <div className="divide-y divide-border/20 space-y-1">
                  {[
                    { key: 'email_notifications', title: 'Global Email Notifications', desc: 'Master toggle for all outbound platform email updates' },
                    { key: 'job_alerts', title: 'Job Alerts & Matches', desc: 'Direct alerts when jobs matching your background are posted' },
                    { key: 'application_updates', title: 'Application Status Updates', desc: 'Real-time updates regarding submitted job applications' },
                    { key: 'saved_job_alerts', title: 'Saved Job Changes', desc: 'Notifications when saved positions expire or change details' },
                    { key: 'talent_pool_invites', title: 'Talent Pool Invites', desc: 'Alerts when recruiters or hiring managers reach out to you' },
                    { key: 'academy_updates', title: 'Academy & Learning Content', desc: 'Digest of new course materials, certifications, and workshops' },
                    { key: 'marketing_emails', title: 'Marketing & Newsletter', desc: 'Occasional emails regarding product feature releases' },
                  ].map(({ key, title, desc }) => (
                    <div key={key} className="flex items-center justify-between py-3.5 first:pt-0 last:pb-0 hover:bg-muted/20 px-3 rounded-xl transition-colors">
                      <div className="space-y-0.5">
                        <p className="font-medium text-sm">{title}</p>
                        <p className="text-xs text-muted-foreground">{desc}</p>
                      </div>
                      <GlassSwitch
                        checked={!!settings[key as keyof SettingsState]}
                        onChange={() => handleChange(key as keyof SettingsState, !settings[key as keyof SettingsState])}
                      />
                    </div>
                  ))}
                </div>
              </Card>
            )}

            {/* Privacy Section */}
            {activeSection === 'privacy' && (
              <Card className="relative overflow-hidden rounded-2xl border border-border/40 bg-card/40 backdrop-blur-xl p-6 shadow-xl shadow-black/5">
                <div className="flex items-center gap-3 pb-4 mb-6 border-b border-border/30">
                  <Shield className="h-5 w-5 text-primary" />
                  <div>
                    <h2 className="text-lg font-bold">Privacy & Visibility</h2>
                    <p className="text-xs text-muted-foreground">Manage profile publicness and what recruiters are allowed to view</p>
                  </div>
                </div>

                <div className="divide-y divide-border/20 space-y-1">
                  {[
                    { key: 'is_public', title: 'Public Profile Visibility', desc: 'Make your profile indexed and accessible via public link' },
                    { key: 'opt_in_talent_pool', title: 'Opt-in to Talent Pool', desc: 'Allow verified employers to discover and message your profile directly' },
                    { key: 'show_email', title: 'Display Email Publicly', desc: 'Render your email address on your public profile card' },
                    { key: 'show_location', title: 'Display Location', desc: 'Show your city and country details on public cards' },
                    { key: 'show_experience', title: 'Display Experience Level', desc: 'Show career duration and senior status' },
                    { key: 'show_skills', title: 'Display Skills Badges', desc: 'List vetted technical skills on profile searches' },
                  ].map(({ key, title, desc }) => (
                    <div key={key} className="flex items-center justify-between py-3.5 first:pt-0 last:pb-0 hover:bg-muted/20 px-3 rounded-xl transition-colors">
                      <div className="space-y-0.5">
                        <p className="font-medium text-sm">{title}</p>
                        <p className="text-xs text-muted-foreground">{desc}</p>
                      </div>
                      <GlassSwitch
                        checked={!!settings[key as keyof SettingsState]}
                        onChange={() => handleChange(key as keyof SettingsState, !settings[key as keyof SettingsState])}
                      />
                    </div>
                  ))}
                </div>
              </Card>
            )}

            {/* Security Section */}
            {activeSection === 'security' && (
              <div className="space-y-6">
                <Card className="relative overflow-hidden rounded-2xl border border-border/40 bg-card/40 backdrop-blur-xl p-6 shadow-xl shadow-black/5">
                  <div className="flex items-center gap-3 pb-4 mb-6 border-b border-border/30">
                    <ShieldCheck className="h-5 w-5 text-primary" />
                    <div>
                      <h2 className="text-lg font-bold">Account Security</h2>
                      <p className="text-xs text-muted-foreground">Manage multi-factor authentication and session controls</p>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-3.5 rounded-xl hover:bg-muted/20 transition-colors">
                      <div>
                        <p className="font-medium text-sm">Two-Factor Authentication (2FA)</p>
                        <p className="text-xs text-muted-foreground">Secure your login with TOTP authenticator apps</p>
                      </div>
                      <GlassSwitch
                        checked={settings.two_factor_enabled}
                        onChange={() => handleChange('two_factor_enabled', !settings.two_factor_enabled)}
                      />
                    </div>

                    <div className="flex items-center justify-between p-3.5 rounded-xl hover:bg-muted/20 transition-colors">
                      <div>
                        <p className="font-medium text-sm">New Login Email Alerts</p>
                        <p className="text-xs text-muted-foreground">Receive instant alerts when a login occurs from an unfamiliar device</p>
                      </div>
                      <GlassSwitch
                        checked={settings.login_alerts}
                        onChange={() => handleChange('login_alerts', !settings.login_alerts)}
                      />
                    </div>

                    <div className="pt-2 border-t border-border/20">
                      <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Session Timeout Duration</label>
                      <Select
                        value={settings.session_timeout}
                        onValueChange={(value) => handleChange('session_timeout', value)}
                      >
                        <SelectTrigger className="mt-1.5">
                          <SelectValue placeholder="Select timeout" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="1h">1 Hour</SelectItem>
                          <SelectItem value="6h">6 Hours</SelectItem>
                          <SelectItem value="12h">12 Hours</SelectItem>
                          <SelectItem value="24h">24 Hours (Default)</SelectItem>
                          <SelectItem value="7d">7 Days</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </Card>

                <Card className="relative overflow-hidden rounded-2xl border border-border/40 bg-card/40 backdrop-blur-xl p-6 shadow-xl shadow-black/5">
                  <div className="flex items-center gap-3 pb-4 mb-6 border-b border-border/30">
                    <Key className="h-5 w-5 text-primary" />
                    <div>
                      <h2 className="text-lg font-bold">Update Password</h2>
                      <p className="text-xs text-muted-foreground">Ensure your password is strong and unique</p>
                    </div>
                  </div>

                  <form onSubmit={handlePasswordChange} className="space-y-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Current Password</label>
                      <div className="relative">
                        <Input
                          type={showPassword ? 'text' : 'password'}
                          value={passwordData.current_password}
                          onChange={(e) => setPasswordData(prev => ({ ...prev, current_password: e.target.value }))}
                          placeholder="••••••••"
                          className="pr-10 bg-background/50 backdrop-blur-md border-border/50 focus:border-primary/50 focus:ring-2 focus:ring-primary/20 transition-all rounded-xl"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                        >
                          {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">New Password</label>
                        <div className="relative">
                          <Input
                            type={showConfirmPassword ? 'text' : 'password'}
                            value={passwordData.new_password}
                            onChange={(e) => setPasswordData(prev => ({ ...prev, new_password: e.target.value }))}
                            placeholder="At least 8 characters"
                            className="pr-10 bg-background/50 backdrop-blur-md border-border/50 focus:border-primary/50 focus:ring-2 focus:ring-primary/20 transition-all rounded-xl"
                          />
                          <button
                            type="button"
                            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                          >
                            {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                          </button>
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Confirm New Password</label>
                        <Input
                          type="password"
                          value={passwordData.confirm_password}
                          onChange={(e) => setPasswordData(prev => ({ ...prev, confirm_password: e.target.value }))}
                          placeholder="Re-enter new password"
                          className="bg-background/50 backdrop-blur-md border-border/50 focus:border-primary/50 focus:ring-2 focus:ring-primary/20 transition-all rounded-xl"
                        />
                      </div>
                    </div>

                    <Button type="submit" disabled={isChangingPassword} variant="outline" className="rounded-xl border-primary/30 text-primary hover:bg-primary/10">
                      {isChangingPassword ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin mr-2" />
                          Updating...
                        </>
                      ) : (
                        <>
                          <Key className="h-4 w-4 mr-2" />
                          Update Password
                        </>
                      )}
                    </Button>
                  </form>
                </Card>
              </div>
            )}

            {/* Appearance Section */}
            {activeSection === 'appearance' && (
              <Card className="relative overflow-hidden rounded-2xl border border-border/40 bg-card/40 backdrop-blur-xl p-6 shadow-xl shadow-black/5">
                <div className="flex items-center gap-3 pb-4 mb-6 border-b border-border/30">
                  <Palette className="h-5 w-5 text-primary" />
                  <div>
                    <h2 className="text-lg font-bold">Appearance Preferences</h2>
                    <p className="text-xs text-muted-foreground">Customize color themes, sizing, and interface density</p>
                  </div>
                </div>

                <div className="space-y-6">
                  <div>
                    <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Theme Mode</label>
                    <div className="grid grid-cols-3 gap-3 mt-2">
                      {[
                        { id: 'light', label: 'Light', icon: <Sun className="h-5 w-5 mb-1.5" /> },
                        { id: 'dark', label: 'Dark', icon: <Moon className="h-5 w-5 mb-1.5" /> },
                        { id: 'system', label: 'System', icon: <Monitor className="h-5 w-5 mb-1.5" /> },
                      ].map((mode) => (
                        <button
                          key={mode.id}
                          type="button"
                          onClick={() => handleChange('theme_mode', mode.id as 'light' | 'dark' | 'system')}
                          className={cn(
                            'flex flex-col items-center justify-center p-4 rounded-xl border-2 transition-all duration-200 bg-background/30 backdrop-blur-md',
                            settings.theme_mode === mode.id
                              ? 'border-primary bg-primary/10 text-primary shadow-md shadow-primary/10'
                              : 'border-border/40 text-muted-foreground hover:border-primary/40 hover:text-foreground'
                          )}
                        >
                          {mode.icon}
                          <span className="text-xs font-medium">{mode.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Accent Color</label>
                    <div className="flex items-center gap-3 mt-2">
                      {[
                        { name: 'blue', color: '#3b82f6' },
                        { name: 'purple', color: '#a855f7' },
                        { name: 'green', color: '#22c55e' },
                        { name: 'red', color: '#ef4444' },
                        { name: 'orange', color: '#f97316' },
                        { name: 'pink', color: '#ec4899' },
                      ].map((accent) => (
                        <button
                          key={accent.name}
                          type="button"
                          onClick={() => handleChange('accent_color', accent.name)}
                          className={cn(
                            'h-8 w-8 rounded-full transition-all flex items-center justify-center shadow-md',
                            settings.accent_color === accent.name ? 'ring-2 ring-primary ring-offset-2 ring-offset-background scale-110' : 'hover:scale-105 opacity-80'
                          )}
                          style={{ backgroundColor: accent.color }}
                        >
                          {settings.accent_color === accent.name && <Check className="h-4 w-4 text-white" />}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Font Size</label>
                    <div className="grid grid-cols-3 gap-3 mt-2">
                      {(['small', 'medium', 'large'] as const).map((size) => (
                        <button
                          key={size}
                          type="button"
                          onClick={() => handleChange('font_size', size)}
                          className={cn(
                            'p-3 rounded-xl border-2 transition-all text-center capitalize bg-background/30 backdrop-blur-md text-xs font-medium',
                            settings.font_size === size
                              ? 'border-primary bg-primary/10 text-primary shadow-md shadow-primary/10'
                              : 'border-border/40 text-muted-foreground hover:border-primary/40 hover:text-foreground'
                          )}
                        >
                          {size}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-border/20">
                    <div>
                      <p className="font-medium text-sm">Compact Dashboard View</p>
                      <p className="text-xs text-muted-foreground">Reduce margin paddings across listing tables</p>
                    </div>
                    <GlassSwitch
                      checked={settings.compact_view}
                      onChange={() => handleChange('compact_view', !settings.compact_view)}
                    />
                  </div>
                </div>
              </Card>
            )}

            {/* Language & Region Section */}
            {activeSection === 'language' && (
              <Card className="relative overflow-hidden rounded-2xl border border-border/40 bg-card/40 backdrop-blur-xl p-6 shadow-xl shadow-black/5">
                <div className="flex items-center gap-3 pb-4 mb-6 border-b border-border/30">
                  <Languages className="h-5 w-5 text-primary" />
                  <div>
                    <h2 className="text-lg font-bold">Language & Region</h2>
                    <p className="text-xs text-muted-foreground">Set default interface localization and currency preferences</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Language</label>
                    <Select
                      value={settings.language}
                      onValueChange={(value) => handleChange('language', value)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select language" />
                      </SelectTrigger>
                      <SelectContent>
                        {LANGUAGES.map((lang) => (
                          <SelectItem key={lang.value} value={lang.value}>
                            {lang.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Timezone</label>
                    <Select
                      value={settings.timezone}
                      onValueChange={(value) => handleChange('timezone', value)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select timezone" />
                      </SelectTrigger>
                      <SelectContent>
                        {TIMEZONES.map((tz) => (
                          <SelectItem key={tz.value} value={tz.value}>
                            {tz.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Date Format</label>
                    <Select
                      value={settings.date_format}
                      onValueChange={(value) => handleChange('date_format', value)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select date format" />
                      </SelectTrigger>
                      <SelectContent>
                        {DATE_FORMATS.map((format) => (
                          <SelectItem key={format.value} value={format.value}>
                            {format.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Currency</label>
                    <Select
                      value={settings.currency}
                      onValueChange={(value) => handleChange('currency', value)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select currency" />
                      </SelectTrigger>
                      <SelectContent>
                        {CURRENCIES.map((curr) => (
                          <SelectItem key={curr.value} value={curr.value}>
                            {curr.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </Card>
            )}

            {/* Danger Zone Section */}
            {activeSection === 'danger' && (
              <Card className="relative overflow-hidden rounded-2xl border border-destructive/30 bg-destructive/5 backdrop-blur-xl p-6 shadow-xl shadow-destructive/5">
                <div className="flex items-center gap-3 pb-4 mb-6 border-b border-destructive/20">
                  <AlertTriangle className="h-5 w-5 text-destructive" />
                  <div>
                    <h2 className="text-lg font-bold text-destructive">Danger Zone</h2>
                    <p className="text-xs text-destructive/80">Irreversible account actions and data purges</p>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl bg-background/40 backdrop-blur-md border border-destructive/20">
                    <div>
                      <h4 className="font-semibold text-sm text-foreground">Delete Account</h4>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        Permanently purge your profile, applications, saved jobs, and account data.
                      </p>
                    </div>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => setShowDeleteConfirm(!showDeleteConfirm)}
                      className="rounded-xl shadow-md shadow-destructive/20"
                    >
                      {showDeleteConfirm ? 'Cancel' : 'Delete Account'}
                    </Button>
                  </div>

                  {showDeleteConfirm && (
                    <div className="p-4 rounded-xl bg-background/80 backdrop-blur-md border border-destructive/30 space-y-4 animate-in fade-in slide-in-from-top-2 duration-200">
                      <div className="flex items-start gap-3">
                        <AlertCircle className="h-5 w-5 text-destructive flex-shrink-0 mt-0.5" />
                        <div className="space-y-1">
                          <p className="text-sm font-semibold">Are you completely sure?</p>
                          <p className="text-xs text-muted-foreground">
                            This action cannot be undone. Type <span className="font-bold text-destructive">DELETE</span> below to authorize account erasure.
                          </p>
                        </div>
                      </div>

                      <div className="space-y-3 pt-2">
                        <Input
                          value={deleteConfirmText}
                          onChange={(e) => setDeleteConfirmText(e.target.value)}
                          placeholder="Type DELETE to confirm"
                          className="bg-background border-destructive/40 focus:border-destructive rounded-xl text-sm"
                        />
                        <Button
                          variant="destructive"
                          onClick={handleDeleteAccount}
                          disabled={isDeletingAccount || deleteConfirmText !== 'DELETE'}
                          className="w-full rounded-xl gap-2 shadow-lg shadow-destructive/20"
                        >
                          {isDeletingAccount ? (
                            <>
                              <Loader2 className="h-4 w-4 animate-spin" />
                              Deleting...
                            </>
                          ) : (
                            <>
                              <Trash2 className="h-4 w-4" />
                              Permanently Delete Account
                            </>
                          )}
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              </Card>
            )}
          </div>
        </div>
      </div>

      {/* Save Confirmation Dialog */}
      <AlertDialog open={showSaveDialog} onOpenChange={setShowSaveDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <Save className="h-5 w-5 text-primary" />
              Save Changes?
            </AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to save your settings changes?
              <br />
              <span className="text-muted-foreground text-sm">
                Your updated settings will be applied immediately.
              </span>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleSaveSettings}
              disabled={isSaving}
              className="bg-primary text-primary-foreground hover:bg-primary/90"
            >
              {isSaving ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4 mr-2" />
                  Save Changes
                </>
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

// ============================================
// ✅ FIX 1: MAIN EXPORT WITH ERROR BOUNDARY
// ============================================

export default function SettingsPage() {
  return (
    <ErrorBoundary
      variant="hero"
      showReport={true}
      onError={(error, errorInfo) => {
        console.error('Settings page error:', error);
        if (typeof window !== 'undefined' && process.env.NODE_ENV === 'production') {
          // Send to error tracking
        }
      }}
      onReset={() => {
        window.location.reload();
      }}
    >
      <SettingsContent />
    </ErrorBoundary>
  );
}