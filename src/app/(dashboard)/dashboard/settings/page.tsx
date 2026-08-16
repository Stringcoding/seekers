// app/(dashboard)/dashboard/settings/page.tsx

'use client';

import React, {
  useState,
  useEffect,
  useCallback,
  useMemo,
  useRef,
} from 'react';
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
import { FaGithub, FaLinkedin } from 'react-icons/fa';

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

import ErrorBoundary from '@/components/shared/error-boundary';

// ============================================
// SUPABASE CLIENT - Stable reference outside component
// ============================================

const supabase = createClient();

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
// REUSABLE UI COMPONENTS
// ============================================

interface SectionNavProps {
  sections: {
    id: string;
    label: string;
    icon: React.ReactNode;
    description: string;
  }[];
  activeSection: string;
  onSectionChange: (id: string) => void;
}

function SectionNav({
  sections,
  activeSection,
  onSectionChange,
}: SectionNavProps) {
  return (
    <>
      {/* Desktop Navigation */}
      <div className="hidden lg:block lg:sticky lg:top-24">
        <div className="rounded-2xl border border-border/40 bg-card/50 p-2.5 shadow-xl shadow-black/5 backdrop-blur-xl">
          <div className="px-3.5 py-3">
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-muted-foreground">
              Settings
            </p>

            <p className="mt-1 text-xs text-muted-foreground/70">
              Manage your account
            </p>
          </div>

          <nav className="space-y-1">
            {sections.map((section) => {
              const isActive =
                activeSection === section.id;

              return (
                <button
                  key={section.id}
                  type="button"
                  onClick={() =>
                    onSectionChange(section.id)
                  }
                  className={cn(
                    'group relative flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left transition-all duration-200',
                    isActive
                      ? 'bg-primary/10 text-primary shadow-sm'
                      : 'text-muted-foreground hover:bg-muted/40 hover:text-foreground'
                  )}
                >
                  <div
                    className={cn(
                      'flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition-all',
                      isActive
                        ? 'bg-primary/15 text-primary'
                        : 'bg-muted/50 text-muted-foreground group-hover:bg-muted'
                    )}
                  >
                    {section.icon}
                  </div>

                  <div className="min-w-0 flex-1">
                    <p
                      className={cn(
                        'truncate text-sm',
                        isActive
                          ? 'font-semibold'
                          : 'font-medium'
                      )}
                    >
                      {section.label}
                    </p>

                    <p className="mt-0.5 truncate text-[10px] text-muted-foreground/70">
                      {section.description}
                    </p>
                  </div>

                  {isActive && (
                    <span className="absolute right-0 top-1/2 h-7 w-0.5 -translate-y-1/2 rounded-l-full bg-primary" />
                  )}
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Mobile Navigation */}
      <div className="lg:hidden">
        <div className="rounded-2xl border border-border/40 bg-card/50 p-2.5 shadow-lg shadow-black/5 backdrop-blur-xl">
          <div className="mb-2 flex items-center justify-between px-2">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-muted-foreground">
                Settings
              </p>

              <p className="mt-0.5 text-[11px] text-muted-foreground/70">
                Choose a section
              </p>
            </div>

            <Badge
              variant="outline"
              className="border-primary/20 bg-primary/5 text-primary"
            >
              {
                sections.find(
                  (section) =>
                    section.id === activeSection
                )?.label
              }
            </Badge>
          </div>

          <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
            {sections.map((section) => {
              const isActive =
                activeSection === section.id;

              return (
                <button
                  key={section.id}
                  type="button"
                  onClick={() =>
                    onSectionChange(section.id)
                  }
                  className={cn(
                    'flex shrink-0 items-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-medium transition-all',
                    isActive
                      ? 'border-primary/30 bg-primary/10 text-primary shadow-sm'
                      : 'border-border/40 bg-background/30 text-muted-foreground hover:text-foreground'
                  )}
                >
                  {section.icon}
                  <span>{section.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </>
  );
}

interface GlassSwitchProps {
  checked: boolean;
  onChange: () => void;
  disabled?: boolean;
}

function GlassSwitch({
  checked,
  onChange,
  disabled = false,
}: GlassSwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={onChange}
      disabled={disabled}
      className={cn(
        'relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out',
        'focus:outline-none focus:ring-2 focus:ring-primary/40 focus:ring-offset-2 focus:ring-offset-background',
        checked
          ? 'bg-primary shadow-lg shadow-primary/25'
          : 'bg-muted/80 backdrop-blur-md',
        disabled &&
          'cursor-not-allowed opacity-50'
      )}
    >
      <span
        className={cn(
          'pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-md ring-0 transition duration-200 ease-in-out',
          checked
            ? 'translate-x-5'
            : 'translate-x-0'
        )}
      />
    </button>
  );
}

function SettingsCard({
  icon,
  title,
  description,
  children,
  className,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <Card
      className={cn(
        'relative overflow-hidden rounded-2xl border border-border/40 bg-card/50 p-5 shadow-xl shadow-black/5 backdrop-blur-xl sm:p-6',
        className
      )}
    >
      <div className="pointer-events-none absolute -right-16 -top-16 h-32 w-32 rounded-full bg-primary/5 blur-3xl" />

      <div className="relative mb-6 flex items-start gap-3 border-b border-border/30 pb-5">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-primary/15 bg-primary/10 text-primary">
          {icon}
        </div>

        <div className="min-w-0">
          <h2 className="text-base font-bold sm:text-lg">
            {title}
          </h2>

          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
            {description}
          </p>
        </div>
      </div>

      <div className="relative">{children}</div>
    </Card>
  );
}

function FieldLabel({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <label className="text-[10px] font-bold uppercase tracking-[0.12em] text-muted-foreground">
      {children}
    </label>
  );
}

function SettingRow({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-3 rounded-xl px-2 py-4 transition-colors hover:bg-muted/20 sm:flex-row sm:items-center sm:justify-between sm:px-3">
      <div className="min-w-0">
        <p className="text-sm font-semibold">
          {title}
        </p>

        <p className="mt-0.5 max-w-2xl text-xs leading-relaxed text-muted-foreground">
          {description}
        </p>
      </div>

      <div className="shrink-0 self-end sm:self-auto">
        {children}
      </div>
    </div>
  );
}

// ============================================
// CONTENT
// ============================================

function SettingsContent() {
  const router = useRouter();

  const {
    user,
    signOut,
    loading: authLoading,
  } = useAuth();

  const { addError, addSuccess } =
    useToast();

  /*
   * IMPORTANT:
   *
   * We intentionally do NOT use the current `theme`
   * or `color` values to initialize the settings after
   * fetching the profile.
   *
   * This prevents this page from forcing the application
   * into dark mode during page initialization.
   *
   * Theme/color are only changed when the user explicitly
   * clicks a theme or accent option.
   */
  const {
    setTheme,
    setColor,
  } = useTheme();

  // ============================================
  // STATE
  // ============================================

  const [profile, setProfile] =
    useState<Profile | null>(null);

  const [isLoading, setIsLoading] =
    useState(true);

  const [isSaving, setIsSaving] =
    useState(false);

  const [isRefreshing, setIsRefreshing] =
    useState(false);

  const [activeSection, setActiveSection] =
    useState('profile');

  const [showCurrentPassword, setShowCurrentPassword] =
    useState(false);

  const [showNewPassword, setShowNewPassword] =
    useState(false);

  const [showConfirmPassword, setShowConfirmPassword] =
    useState(false);

  const [passwordData, setPasswordData] =
    useState<PasswordData>({
      current_password: '',
      new_password: '',
      confirm_password: '',
    });

  const [isChangingPassword, setIsChangingPassword] =
    useState(false);

  const [isDeletingAccount, setIsDeletingAccount] =
    useState(false);

  const [showDeleteConfirm, setShowDeleteConfirm] =
    useState(false);

  const [deleteConfirmText, setDeleteConfirmText] =
    useState('');

  const [hasChanges, setHasChanges] =
    useState(false);

  const [showSaveDialog, setShowSaveDialog] =
    useState(false);

  const [originalSettings, setOriginalSettings] =
    useState<Partial<SettingsState>>({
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

      /*
       * IMPORTANT:
       * These are local UI defaults only.
       * They do NOT automatically change the global theme.
       */
      theme_mode: 'system',
      accent_color: 'blue',
    });

  const [settings, setSettings] =
    useState<SettingsState>({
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

      /*
       * These are intentionally neutral defaults.
       * No theme is applied here.
       */
      theme_mode: 'system',
      accent_color: 'blue',

      font_size: 'medium',
      compact_view: false,

      language: 'en',
      timezone: 'UTC',
      date_format: 'MM/DD/YYYY',
      currency: 'USD',
    });

  // Ref to track if initial load has been done
  const initialLoadDone = useRef(false);

  // Ref to track the previous settings for change detection
  const prevSettingsRef = useRef<Partial<SettingsState>>({});

  // ============================================
  // NAVIGATION
  // ============================================

  const sections = useMemo(
    () => [
      {
        id: 'profile',
        label: 'Profile',
        icon: <User className="h-4 w-4" />,
        description: 'Personal details & links',
      },
      {
        id: 'notifications',
        label: 'Notifications',
        icon: <Bell className="h-4 w-4" />,
        description: 'Alerts & communications',
      },
      {
        id: 'privacy',
        label: 'Privacy',
        icon: <Shield className="h-4 w-4" />,
        description: 'Visibility & talent pool',
      },
      {
        id: 'security',
        label: 'Security',
        icon: <Lock className="h-4 w-4" />,
        description: 'Password & authentication',
      },
      {
        id: 'appearance',
        label: 'Appearance',
        icon: <Palette className="h-4 w-4" />,
        description: 'Themes & layouts',
      },
      {
        id: 'language',
        label: 'Language & Region',
        icon: <Globe className="h-4 w-4" />,
        description: 'Timezone & formatting',
      },
      {
        id: 'danger',
        label: 'Danger Zone',
        icon: (
          <AlertTriangle className="h-4 w-4 text-destructive" />
        ),
        description: 'Account deletion',
      },
    ],
    []
  );

  // ============================================
  // FETCH PROFILE
  // ============================================

  const fetchProfile = useCallback(
    async () => {
      if (!user) return;

      setIsLoading(true);

      try {
        const {
          data: profileData,
          error: profileError,
        } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', user.id)
          .single();

        if (profileError) {
          throw profileError;
        }

        setProfile(profileData);

        if (profileData) {
          /*
           * IMPORTANT FIX:
           *
           * Do NOT use `theme` or `color` from the theme
           * provider here.
           *
           * Previously:
           *
           * theme_mode: theme || 'system'
           * accent_color: color || 'blue'
           *
           * That could cause the settings page to adopt
           * the provider's dark state while loading.
           *
           * We now preserve the current local settings
           * for theme/accent.
           */

          setSettings((prev) => ({
            ...prev,

            full_name:
              profileData.full_name || '',

            username:
              profileData.username || '',

            email:
              user.email || '',

            bio:
              profileData.bio || '',

            country:
              profileData.country || '',

            city:
              profileData.city || '',

            experience_level:
              profileData.experience_level || '',

            current_occupation:
              profileData.current_occupation || '',

            employer:
              profileData.employer || '',

            highest_education:
              profileData.highest_education || '',

            field_of_study:
              profileData.field_of_study || '',

            school:
              profileData.school || '',

            linkedin_url:
              profileData.linkedin_url || '',

            github_url:
              profileData.github_url || '',

            website_url:
              profileData.website_url || '',

            languages:
              Array.isArray(profileData.languages)
                ? profileData.languages
                : [],

            skills:
              Array.isArray(profileData.skills)
                ? profileData.skills
                : [],

            interests:
              Array.isArray(profileData.interests)
                ? profileData.interests
                : [],

            email_notifications:
              profileData.email_notifications !== false,

            job_alerts:
              profileData.job_alerts !== false,

            is_public:
              profileData.is_public !== false,

            opt_in_talent_pool:
              profileData.opt_in_talent_pool === true,
          }));

          /*
           * Only store actual profile data in the
           * original snapshot.
           *
           * Theme/accent are deliberately NOT included
           * here because they belong to the UI/theme
           * provider rather than profile data.
           */
          setOriginalSettings({
            full_name:
              profileData.full_name || '',

            username:
              profileData.username || '',

            bio:
              profileData.bio || '',

            country:
              profileData.country || '',

            city:
              profileData.city || '',

            experience_level:
              profileData.experience_level || '',

            current_occupation:
              profileData.current_occupation || '',

            employer:
              profileData.employer || '',

            highest_education:
              profileData.highest_education || '',

            field_of_study:
              profileData.field_of_study || '',

            school:
              profileData.school || '',

            linkedin_url:
              profileData.linkedin_url || '',

            github_url:
              profileData.github_url || '',

            website_url:
              profileData.website_url || '',

            languages:
              Array.isArray(profileData.languages)
                ? profileData.languages
                : [],

            skills:
              Array.isArray(profileData.skills)
                ? profileData.skills
                : [],

            interests:
              Array.isArray(profileData.interests)
                ? profileData.interests
                : [],

            email_notifications:
              profileData.email_notifications !== false,

            job_alerts:
              profileData.job_alerts !== false,

            is_public:
              profileData.is_public !== false,

            opt_in_talent_pool:
              profileData.opt_in_talent_pool === true,
          });

          // Update the ref for change detection
          prevSettingsRef.current = {
            full_name: profileData.full_name || '',
            username: profileData.username || '',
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
            languages: Array.isArray(profileData.languages) ? profileData.languages : [],
            skills: Array.isArray(profileData.skills) ? profileData.skills : [],
            interests: Array.isArray(profileData.interests) ? profileData.interests : [],
            email_notifications: profileData.email_notifications !== false,
            job_alerts: profileData.job_alerts !== false,
            is_public: profileData.is_public !== false,
            opt_in_talent_pool: profileData.opt_in_talent_pool === true,
          };
        }
      } catch (error: unknown) {
        console.error(
          'Error fetching profile:',
          error
        );

        addError(
          'Failed to load settings'
        );
      } finally {
        setIsLoading(false);
        setIsRefreshing(false);
      }
    },
    [
      user,
      addError,
    ]
  );

  /*
   * IMPORTANT:
   *
   * fetchProfile has a stable dependency list.
   *
   * We deliberately do NOT include:
   *
   * theme
   * color
   *
   * This prevents theme changes from causing
   * profile refetches and reinitialization.
   */
  useEffect(() => {
    if (user && !initialLoadDone.current) {
      initialLoadDone.current = true;
      fetchProfile();
    }
  }, [user, fetchProfile]);

  // ============================================
  // TRACK CHANGES - Using event handlers instead of effect
  // ============================================

  // Instead of using a useEffect to detect changes,
  // we compute changes directly when settings update
  const checkForChanges = useCallback(() => {
    if (
      !profile ||
      !originalSettings ||
      Object.keys(originalSettings).length === 0
    ) {
      return;
    }

    const currentProfileSettings = {
      full_name: settings.full_name,
      username: settings.username,
      bio: settings.bio,
      country: settings.country,
      city: settings.city,
      experience_level:
        settings.experience_level,
      current_occupation:
        settings.current_occupation,
      employer: settings.employer,
      highest_education:
        settings.highest_education,
      field_of_study:
        settings.field_of_study,
      school: settings.school,
      linkedin_url:
        settings.linkedin_url,
      github_url:
        settings.github_url,
      website_url:
        settings.website_url,
      languages: settings.languages,
      skills: settings.skills,
      interests: settings.interests,
      email_notifications:
        settings.email_notifications,
      job_alerts:
        settings.job_alerts,
      is_public:
        settings.is_public,
      opt_in_talent_pool:
        settings.opt_in_talent_pool,
    };

    const originalProfileSettings = {
      full_name:
        originalSettings.full_name || '',

      username:
        originalSettings.username || '',

      bio:
        originalSettings.bio || '',

      country:
        originalSettings.country || '',

      city:
        originalSettings.city || '',

      experience_level:
        originalSettings.experience_level || '',

      current_occupation:
        originalSettings.current_occupation || '',

      employer:
        originalSettings.employer || '',

      highest_education:
        originalSettings.highest_education || '',

      field_of_study:
        originalSettings.field_of_study || '',

      school:
        originalSettings.school || '',

      linkedin_url:
        originalSettings.linkedin_url || '',

      github_url:
        originalSettings.github_url || '',

      website_url:
        originalSettings.website_url || '',

      languages:
        originalSettings.languages || [],

      skills:
        originalSettings.skills || [],

      interests:
        originalSettings.interests || [],

      email_notifications:
        originalSettings.email_notifications ??
        true,

      job_alerts:
        originalSettings.job_alerts ??
        true,

      is_public:
        originalSettings.is_public ??
        true,

      opt_in_talent_pool:
        originalSettings.opt_in_talent_pool ??
        false,
    };

    const changes =
      JSON.stringify(
        currentProfileSettings
      ) !==
      JSON.stringify(
        originalProfileSettings
      );

    setHasChanges(changes);
  }, [
    settings,
    profile,
    originalSettings,
  ]);

  // Call checkForChanges whenever settings change
  // This is called from handleChange
  const handleChangeWithTracking = <
    K extends keyof SettingsState
  >(
    field: K,
    value: SettingsState[K]
  ) => {
    setSettings((prev) => ({
      ...prev,
      [field]: value,
    }));

    /*
     * Theme is changed ONLY after the user
     * explicitly selects a theme.
     */
    if (field === 'theme_mode') {
      const themeMode =
        value as
          | 'light'
          | 'dark'
          | 'system';

      setTheme(themeMode);
    }

    /*
     * Accent is changed ONLY after the user
     * explicitly selects an accent.
     */
    if (field === 'accent_color') {
      const accentColor =
        value as string;

      if (
        accentColor &&
        typeof setColor === 'function'
      ) {
        setColor(accentColor as any);
      }
    }

    // Check for changes after updating
    requestAnimationFrame(() => {
      checkForChanges();
    });
  };

  // ============================================
  // SAVE SETTINGS
  // ============================================

  const handleSaveSettings =
    async () => {
      if (!user) return;

      setShowSaveDialog(false);
      setIsSaving(true);

      try {
        const { error } =
          await supabase
            .from('profiles')
            .update({
              full_name:
                settings.full_name,

              username:
                settings.username,

              bio:
                settings.bio,

              country:
                settings.country,

              city:
                settings.city,

              experience_level:
                settings.experience_level,

              current_occupation:
                settings.current_occupation,

              employer:
                settings.employer,

              highest_education:
                settings.highest_education,

              field_of_study:
                settings.field_of_study,

              school:
                settings.school,

              linkedin_url:
                settings.linkedin_url,

              github_url:
                settings.github_url,

              website_url:
                settings.website_url,

              languages:
                settings.languages,

              skills:
                settings.skills,

              interests:
                settings.interests,

              email_notifications:
                settings.email_notifications,

              job_alerts:
                settings.job_alerts,

              is_public:
                settings.is_public,

              opt_in_talent_pool:
                settings.opt_in_talent_pool,

              updated_at:
                new Date().toISOString(),
            })
            .eq('id', user.id);

        if (error) {
          throw error;
        }

        /*
         * Update only the profile snapshot.
         *
         * Theme/accent are managed separately by
         * the theme provider.
         */
        setOriginalSettings({
          full_name:
            settings.full_name,

          username:
            settings.username,

          bio:
            settings.bio,

          country:
            settings.country,

          city:
            settings.city,

          experience_level:
            settings.experience_level,

          current_occupation:
            settings.current_occupation,

          employer:
            settings.employer,

          highest_education:
            settings.highest_education,

          field_of_study:
            settings.field_of_study,

          school:
            settings.school,

          linkedin_url:
            settings.linkedin_url,

          github_url:
            settings.github_url,

          website_url:
            settings.website_url,

          languages:
            settings.languages,

          skills:
            settings.skills,

          interests:
            settings.interests,

          email_notifications:
            settings.email_notifications,

          job_alerts:
            settings.job_alerts,

          is_public:
            settings.is_public,

          opt_in_talent_pool:
            settings.opt_in_talent_pool,
        });

        if (profile) {
          setProfile({
            ...profile,

            full_name:
              settings.full_name,

            username:
              settings.username,

            bio:
              settings.bio,

            country:
              settings.country,

            city:
              settings.city,

            experience_level:
              settings.experience_level,

            current_occupation:
              settings.current_occupation,

            employer:
              settings.employer,

            highest_education:
              settings.highest_education,

            field_of_study:
              settings.field_of_study,

            school:
              settings.school,

            linkedin_url:
              settings.linkedin_url,

            github_url:
              settings.github_url,

            website_url:
              settings.website_url,

            languages:
              settings.languages,

            skills:
              settings.skills,

            interests:
              settings.interests,

            email_notifications:
              settings.email_notifications,

            job_alerts:
              settings.job_alerts,

            is_public:
              settings.is_public,

            opt_in_talent_pool:
              settings.opt_in_talent_pool,

            updated_at:
              new Date().toISOString(),
          });
        }

        setHasChanges(false);

        addSuccess(
          'Settings updated successfully! 🎉'
        );
      } catch (error: unknown) {
        console.error(
          'Error updating settings:',
          error
        );

        addError(
          'Failed to update settings'
        );
      } finally {
        setIsSaving(false);
      }
    };

  // ============================================
  // PASSWORD CHANGE
  // ============================================

  const handlePasswordChange =
    async (
      e: React.FormEvent
    ) => {
      e.preventDefault();

      if (
        passwordData.new_password !==
        passwordData.confirm_password
      ) {
        addError(
          'New passwords do not match'
        );
        return;
      }

      if (
        passwordData.new_password.length <
        8
      ) {
        addError(
          'Password must be at least 8 characters'
        );
        return;
      }

      setIsChangingPassword(true);

      try {
        const { error } =
          await supabase.auth.updateUser({
            password:
              passwordData.new_password,
          });

        if (error) {
          throw error;
        }

        addSuccess(
          'Password updated successfully!'
        );

        setPasswordData({
          current_password: '',
          new_password: '',
          confirm_password: '',
        });

        setShowCurrentPassword(false);
        setShowNewPassword(false);
        setShowConfirmPassword(false);
      } catch (error: unknown) {
        console.error(
          'Error updating password:',
          error
        );

        addError(
          'Failed to update password'
        );
      } finally {
        setIsChangingPassword(false);
      }
    };

  // ============================================
  // ACCOUNT DELETION
  // ============================================

  const handleDeleteAccount =
    async () => {
      if (
        deleteConfirmText !== 'DELETE'
      ) {
        addError(
          'Please type DELETE to confirm'
        );
        return;
      }

      setIsDeletingAccount(true);

      try {
        const { error: deleteError } =
          await supabase
            .from('profiles')
            .delete()
            .eq('id', user?.id);

        if (deleteError) {
          throw deleteError;
        }

        await signOut();

        addSuccess(
          'Account deleted successfully'
        );

        setTimeout(() => {
          router.push('/');
        }, 1500);
      } catch (error: unknown) {
        console.error(
          'Error deleting account:',
          error
        );

        addError(
          'Failed to delete account'
        );

        setIsDeletingAccount(false);
      }
    };

  // ============================================
  // LOADING STATE
  // ============================================

  if (
    isLoading ||
    authLoading
  ) {
    return (
      <div className="min-h-screen px-4 py-8 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl space-y-6">
          <div className="flex flex-col gap-4 border-b border-border/30 pb-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-3">
              <Skeleton className="h-9 w-56 rounded-xl bg-card/60" />

              <Skeleton className="h-4 w-80 rounded-lg bg-card/40" />
            </div>

            <Skeleton className="h-10 w-32 rounded-xl bg-card/60" />
          </div>

          <div className="grid gap-6 lg:grid-cols-4">
            <Skeleton className="hidden h-125 rounded-2xl bg-card/40 lg:block" />

            <Skeleton className="h-162.5 rounded-2xl bg-card/40 lg:col-span-3" />
          </div>
        </div>
      </div>
    );
  }

  // ============================================
  // MAIN RENDER
  // ============================================

  return (
    <div className="relative min-h-screen overflow-hidden pb-16">
      {/* Ambient background */}
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute -right-40 -top-40 h-96 w-96 rounded-full bg-primary/10 blur-3xl" />

        <div className="absolute -left-40 top-1/3 h-96 w-96 rounded-full bg-accent/10 blur-3xl" />

        <div className="absolute -bottom-48 right-1/3 h-96 w-96 rounded-full bg-primary/5 blur-3xl" />
      </div>

      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        {/* HEADER */}
        <header className="relative mb-6 rounded-2xl border border-border/30 bg-card/30 p-5 backdrop-blur-xl sm:mb-8 sm:p-6">
          <div className="flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">
            <div className="flex items-start gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-primary/20 bg-primary/10 text-primary shadow-lg shadow-primary/5">
                <Settings className="h-5 w-5" />
              </div>

              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="font-heading text-2xl font-bold tracking-tight sm:text-3xl">
                    Account Settings
                  </h1>

                  {hasChanges && (
                    <Badge
                      variant="outline"
                      className="border-amber-500/30 bg-amber-500/5 text-amber-500"
                    >
                      Unsaved changes
                    </Badge>
                  )}
                </div>

                <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted-foreground">
                  Customize your profile,
                  notifications, privacy,
                  security, appearance, and
                  regional preferences.
                </p>
              </div>
            </div>

            <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:items-center">
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setIsRefreshing(true);
                        setIsLoading(true);
                        fetchProfile();
                        addSuccess(
                          'Settings refreshed'
                        );
                      }}
                      disabled={isRefreshing}
                      className="h-10 w-full gap-2 rounded-xl sm:w-auto"
                    >
                      {isRefreshing ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <RefreshCw className="h-4 w-4" />
                      )}

                      Refresh
                    </Button>
                  </TooltipTrigger>

                  <TooltipContent>
                    Refresh settings
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>

              <Button
                onClick={() =>
                  setShowSaveDialog(true)
                }
                disabled={
                  isSaving ||
                  !hasChanges
                }
                className="h-10 w-full rounded-xl px-5 shadow-lg shadow-primary/20 transition-all hover:shadow-primary/30 sm:w-auto"
              >
                {isSaving ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save className="mr-2 h-4 w-4" />
                    Save Settings
                  </>
                )}
              </Button>
            </div>
          </div>
        </header>

        {/* MOBILE NAV */}
        <div className="mb-6 lg:hidden">
          <SectionNav
            sections={sections}
            activeSection={activeSection}
            onSectionChange={
              setActiveSection
            }
          />
        </div>

        {/* MAIN LAYOUT */}
        <div className="grid items-start gap-6 lg:grid-cols-4 xl:gap-8">
          {/* DESKTOP SIDEBAR */}
          <aside className="hidden lg:col-span-1 lg:block">
            <SectionNav
              sections={sections}
              activeSection={activeSection}
              onSectionChange={
                setActiveSection
              }
            />
          </aside>

          {/* MAIN CONTENT */}
          <main className="min-w-0 lg:col-span-3">
            {/* ============================================
                PROFILE
            ============================================ */}

            {activeSection ===
              'profile' && (
              <div className="space-y-6">
                <SettingsCard
                  icon={
                    <User className="h-5 w-5" />
                  }
                  title="Personal Information"
                  description="Manage your identity and the professional information associated with your account."
                >
                  <div className="space-y-5">
                    <div className="grid gap-4 md:grid-cols-2">
                      <div className="space-y-2">
                        <FieldLabel>
                          Full Name
                        </FieldLabel>

                        <Input
                          value={
                            settings.full_name
                          }
                          onChange={(e) =>
                            handleChangeWithTracking(
                              'full_name',
                              e.target.value
                            )
                          }
                          placeholder="Your full name"
                          className="h-11 rounded-xl border-border/50 bg-background/50 backdrop-blur-md"
                        />
                      </div>

                      <div className="space-y-2">
                        <FieldLabel>
                          Username
                        </FieldLabel>

                        <Input
                          value={
                            settings.username
                          }
                          onChange={(e) =>
                            handleChangeWithTracking(
                              'username',
                              e.target.value
                            )
                          }
                          placeholder="username"
                          className="h-11 rounded-xl border-border/50 bg-background/50 backdrop-blur-md"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <FieldLabel>
                        Email Address
                      </FieldLabel>

                      <Input
                        value={
                          settings.email
                        }
                        disabled
                        className="h-11 cursor-not-allowed rounded-xl border-border/40 bg-muted/40 text-muted-foreground"
                      />

                      <p className="text-[11px] leading-relaxed text-muted-foreground/70">
                        Email addresses are tied
                        to your primary
                        authentication provider.
                      </p>
                    </div>

                    <div className="space-y-2">
                      <FieldLabel>
                        Bio
                      </FieldLabel>

                      <textarea
                        value={
                          settings.bio
                        }
                        onChange={(e) =>
                          handleChangeWithTracking(
                            'bio',
                            e.target.value
                          )
                        }
                        className="min-h-30 w-full resize-y rounded-xl border border-border/50 bg-background/50 px-3.5 py-3 text-sm outline-none transition-all placeholder:text-muted-foreground/50 focus:border-primary/50 focus:ring-2 focus:ring-primary/20"
                        placeholder="Share a short bio about your professional focus and achievements..."
                      />
                    </div>

                    <div className="grid gap-4 md:grid-cols-2">
                      <div className="space-y-2">
                        <FieldLabel>
                          Country
                        </FieldLabel>

                        <div className="relative">
                          <MapPin className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

                          <Input
                            value={
                              settings.country
                            }
                            onChange={(e) =>
                              handleChangeWithTracking(
                                'country',
                                e.target.value
                              )
                            }
                            placeholder="e.g. Nigeria"
                            className="h-11 rounded-xl border-border/50 bg-background/50 pl-9"
                          />
                        </div>
                      </div>

                      <div className="space-y-2">
                        <FieldLabel>
                          City
                        </FieldLabel>

                        <Input
                          value={
                            settings.city
                          }
                          onChange={(e) =>
                            handleChangeWithTracking(
                              'city',
                              e.target.value
                            )
                          }
                          placeholder="e.g. Lagos"
                          className="h-11 rounded-xl border-border/50 bg-background/50"
                        />
                      </div>
                    </div>
                  </div>
                </SettingsCard>

                <SettingsCard
                  icon={
                    <Briefcase className="h-5 w-5" />
                  }
                  title="Professional Experience & Links"
                  description="Detail your current career role, organization, and professional web presence."
                >
                  <div className="space-y-5">
                    <div className="grid gap-4 md:grid-cols-2">
                      <div className="space-y-2">
                        <FieldLabel>
                          Current Role
                        </FieldLabel>

                        <Input
                          value={
                            settings.current_occupation
                          }
                          onChange={(e) =>
                            handleChangeWithTracking(
                              'current_occupation',
                              e.target.value
                            )
                          }
                          placeholder="e.g. Frontend Engineer"
                          className="h-11 rounded-xl border-border/50 bg-background/50"
                        />
                      </div>

                      <div className="space-y-2">
                        <FieldLabel>
                          Employer / Organization
                        </FieldLabel>

                        <div className="relative">
                          <Building2 className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

                          <Input
                            value={
                              settings.employer
                            }
                            onChange={(e) =>
                              handleChangeWithTracking(
                                'employer',
                                e.target.value
                              )
                            }
                            placeholder="e.g. Tech Corp"
                            className="h-11 rounded-xl border-border/50 bg-background/50 pl-9"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="grid gap-4 md:grid-cols-3">
                      <div className="space-y-2">
                        <FieldLabel>
                          LinkedIn
                        </FieldLabel>

                        <div className="relative">
                          <FaLinkedin className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

                          <Input
                            value={
                              settings.linkedin_url
                            }
                            onChange={(e) =>
                              handleChangeWithTracking(
                                'linkedin_url',
                                e.target.value
                              )
                            }
                            placeholder="https://linkedin.com/in/..."
                            className="h-11 rounded-xl border-border/50 bg-background/50 pl-9 text-xs"
                          />
                        </div>
                      </div>

                      <div className="space-y-2">
                        <FieldLabel>
                          GitHub
                        </FieldLabel>

                        <div className="relative">
                          <FaGithub className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

                          <Input
                            value={
                              settings.github_url
                            }
                            onChange={(e) =>
                              handleChangeWithTracking(
                                'github_url',
                                e.target.value
                              )
                            }
                            placeholder="https://github.com/..."
                            className="h-11 rounded-xl border-border/50 bg-background/50 pl-9 text-xs"
                          />
                        </div>
                      </div>

                      <div className="space-y-2">
                        <FieldLabel>
                          Website / Portfolio
                        </FieldLabel>

                        <div className="relative">
                          <LinkIcon className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

                          <Input
                            value={
                              settings.website_url
                            }
                            onChange={(e) =>
                              handleChangeWithTracking(
                                'website_url',
                                e.target.value
                              )
                            }
                            placeholder="https://yourportfolio.com"
                            className="h-11 rounded-xl border-border/50 bg-background/50 pl-9 text-xs"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </SettingsCard>
              </div>
            )}

            {/* ============================================
                NOTIFICATIONS
            ============================================ */}

            {activeSection ===
              'notifications' && (
              <SettingsCard
                icon={
                  <Bell className="h-5 w-5" />
                }
                title="Notification Preferences"
                description="Control how and when you receive automated platform communications."
              >
                <div className="divide-y divide-border/20">
                  {[
                    {
                      key: 'email_notifications',
                      title:
                        'Global Email Notifications',
                      desc:
                        'Master toggle for all outbound platform email updates',
                    },
                    {
                      key: 'job_alerts',
                      title:
                        'Job Alerts & Matches',
                      desc:
                        'Direct alerts when jobs matching your background are posted',
                    },
                    {
                      key: 'application_updates',
                      title:
                        'Application Status Updates',
                      desc:
                        'Real-time updates regarding submitted job applications',
                    },
                    {
                      key: 'saved_job_alerts',
                      title:
                        'Saved Job Changes',
                      desc:
                        'Notifications when saved positions expire or change details',
                    },
                    {
                      key: 'talent_pool_invites',
                      title:
                        'Talent Pool Invites',
                      desc:
                        'Alerts when recruiters or hiring managers reach out to you',
                    },
                    {
                      key: 'academy_updates',
                      title:
                        'Academy & Learning Content',
                      desc:
                        'Digest of new course materials, certifications, and workshops',
                    },
                    {
                      key: 'marketing_emails',
                      title:
                        'Marketing & Newsletter',
                      desc:
                        'Occasional emails regarding product feature releases',
                    },
                  ].map(
                    ({
                      key,
                      title,
                      desc,
                    }) => (
                      <SettingRow
                        key={key}
                        title={title}
                        description={
                          desc
                        }
                      >
                        <GlassSwitch
                          checked={
                            !!settings[
                              key as keyof SettingsState
                            ]
                          }
                          onChange={() =>
                            handleChangeWithTracking(
                              key as keyof SettingsState,
                              !settings[
                                key as keyof SettingsState
                              ]
                            )
                          }
                        />
                      </SettingRow>
                    )
                  )}
                </div>
              </SettingsCard>
            )}

            {/* ============================================
                PRIVACY
            ============================================ */}

            {activeSection ===
              'privacy' && (
              <SettingsCard
                icon={
                  <Shield className="h-5 w-5" />
                }
                title="Privacy & Visibility"
                description="Control how your profile appears and what information can be discovered by recruiters."
              >
                <div className="divide-y divide-border/20">
                  {[
                    {
                      key: 'is_public',
                      title:
                        'Public Profile Visibility',
                      desc:
                        'Make your profile indexed and accessible via public link',
                    },
                    {
                      key: 'opt_in_talent_pool',
                      title:
                        'Opt-in to Talent Pool',
                      desc:
                        'Allow verified employers to discover and message your profile directly',
                    },
                    {
                      key: 'show_email',
                      title:
                        'Display Email Publicly',
                      desc:
                        'Render your email address on your public profile card',
                    },
                    {
                      key: 'show_location',
                      title:
                        'Display Location',
                      desc:
                        'Show your city and country details on public cards',
                    },
                    {
                      key: 'show_experience',
                      title:
                        'Display Experience Level',
                      desc:
                        'Show career duration and senior status',
                    },
                    {
                      key: 'show_skills',
                      title:
                        'Display Skills Badges',
                      desc:
                        'List vetted technical skills on profile searches',
                    },
                  ].map(
                    ({
                      key,
                      title,
                      desc,
                    }) => (
                      <SettingRow
                        key={key}
                        title={title}
                        description={
                          desc
                        }
                      >
                        <GlassSwitch
                          checked={
                            !!settings[
                              key as keyof SettingsState
                            ]
                          }
                          onChange={() =>
                            handleChangeWithTracking(
                              key as keyof SettingsState,
                              !settings[
                                key as keyof SettingsState
                              ]
                            )
                          }
                        />
                      </SettingRow>
                    )
                  )}
                </div>
              </SettingsCard>
            )}

            {/* ============================================
                SECURITY
            ============================================ */}

            {activeSection ===
              'security' && (
              <div className="space-y-6">
                <SettingsCard
                  icon={
                    <ShieldCheck className="h-5 w-5" />
                  }
                  title="Account Security"
                  description="Manage authentication preferences and session controls."
                >
                  <div className="space-y-2">
                    <SettingRow
                      title="Two-Factor Authentication (2FA)"
                      description="Secure your login with TOTP authenticator apps"
                    >
                      <GlassSwitch
                        checked={
                          settings.two_factor_enabled
                        }
                        onChange={() =>
                          handleChangeWithTracking(
                            'two_factor_enabled',
                            !settings.two_factor_enabled
                          )
                        }
                      />
                    </SettingRow>

                    <SettingRow
                      title="New Login Email Alerts"
                      description="Receive instant alerts when a login occurs from an unfamiliar device"
                    >
                      <GlassSwitch
                        checked={
                          settings.login_alerts
                        }
                        onChange={() =>
                          handleChangeWithTracking(
                            'login_alerts',
                            !settings.login_alerts
                          )
                        }
                      />
                    </SettingRow>

                    <div className="border-t border-border/20 pt-5">
                      <FieldLabel>
                        Session Timeout Duration
                      </FieldLabel>

                      <Select
                        value={
                          settings.session_timeout
                        }
                        onValueChange={(value) =>
                          handleChangeWithTracking(
                            'session_timeout',
                            value
                          )
                        }
                      >
                        <SelectTrigger className="mt-2 h-11 rounded-xl">
                          <SelectValue placeholder="Select timeout" />
                        </SelectTrigger>

                        <SelectContent>
                          <SelectItem value="1h">
                            1 Hour
                          </SelectItem>

                          <SelectItem value="6h">
                            6 Hours
                          </SelectItem>

                          <SelectItem value="12h">
                            12 Hours
                          </SelectItem>

                          <SelectItem value="24h">
                            24 Hours (Default)
                          </SelectItem>

                          <SelectItem value="7d">
                            7 Days
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </SettingsCard>

                <SettingsCard
                  icon={
                    <Key className="h-5 w-5" />
                  }
                  title="Update Password"
                  description="Keep your account protected with a strong and unique password."
                >
                  <form
                    onSubmit={
                      handlePasswordChange
                    }
                    className="space-y-5"
                  >
                    <div className="space-y-2">
                      <FieldLabel>
                        Current Password
                      </FieldLabel>

                      <div className="relative">
                        <Input
                          type={
                            showCurrentPassword
                              ? 'text'
                              : 'password'
                          }
                          value={
                            passwordData.current_password
                          }
                          onChange={(e) =>
                            setPasswordData(
                              (prev) => ({
                                ...prev,
                                current_password:
                                  e.target
                                    .value,
                              })
                            )
                          }
                          placeholder="••••••••"
                          className="h-11 rounded-xl border-border/50 bg-background/50 pr-10"
                        />

                        <button
                          type="button"
                          onClick={() =>
                            setShowCurrentPassword(
                              (prev) =>
                                !prev
                            )
                          }
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground transition-colors hover:text-foreground"
                          aria-label={
                            showCurrentPassword
                              ? 'Hide current password'
                              : 'Show current password'
                          }
                        >
                          {showCurrentPassword ? (
                            <EyeOff className="h-4 w-4" />
                          ) : (
                            <Eye className="h-4 w-4" />
                          )}
                        </button>
                      </div>
                    </div>

                    <div className="grid gap-4 md:grid-cols-2">
                      <div className="space-y-2">
                        <FieldLabel>
                          New Password
                        </FieldLabel>

                        <div className="relative">
                          <Input
                            type={
                              showNewPassword
                                ? 'text'
                                : 'password'
                            }
                            value={
                              passwordData.new_password
                            }
                            onChange={(e) =>
                              setPasswordData(
                                (prev) => ({
                                  ...prev,
                                  new_password:
                                    e.target
                                      .value,
                                })
                              )
                            }
                            placeholder="At least 8 characters"
                            className="h-11 rounded-xl border-border/50 bg-background/50 pr-10"
                          />

                          <button
                            type="button"
                            onClick={() =>
                              setShowNewPassword(
                                (prev) =>
                                  !prev
                              )
                            }
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground transition-colors hover:text-foreground"
                            aria-label={
                              showNewPassword
                                ? 'Hide new password'
                                : 'Show new password'
                            }
                          >
                            {showNewPassword ? (
                              <EyeOff className="h-4 w-4" />
                            ) : (
                              <Eye className="h-4 w-4" />
                            )}
                          </button>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <FieldLabel>
                          Confirm New Password
                        </FieldLabel>

                        <div className="relative">
                          <Input
                            type={
                              showConfirmPassword
                                ? 'text'
                                : 'password'
                            }
                            value={
                              passwordData.confirm_password
                            }
                            onChange={(e) =>
                              setPasswordData(
                                (prev) => ({
                                  ...prev,
                                  confirm_password:
                                    e.target
                                      .value,
                                })
                              )
                            }
                            placeholder="Re-enter new password"
                            className="h-11 rounded-xl border-border/50 bg-background/50 pr-10"
                          />

                          <button
                            type="button"
                            onClick={() =>
                              setShowConfirmPassword(
                                (prev) =>
                                  !prev
                              )
                            }
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground transition-colors hover:text-foreground"
                            aria-label={
                              showConfirmPassword
                                ? 'Hide password confirmation'
                                : 'Show password confirmation'
                            }
                          >
                            {showConfirmPassword ? (
                              <EyeOff className="h-4 w-4" />
                            ) : (
                              <Eye className="h-4 w-4" />
                            )}
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="flex justify-end pt-1">
                      <Button
                        type="submit"
                        disabled={
                          isChangingPassword
                        }
                        variant="outline"
                        className="w-full rounded-xl border-primary/30 text-primary hover:bg-primary/10 sm:w-auto"
                      >
                        {isChangingPassword ? (
                          <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Updating...
                          </>
                        ) : (
                          <>
                            <Key className="mr-2 h-4 w-4" />
                            Update Password
                          </>
                        )}
                      </Button>
                    </div>
                  </form>
                </SettingsCard>
              </div>
            )}

            {/* ============================================
                APPEARANCE
            ============================================ */}

            {activeSection ===
              'appearance' && (
              <SettingsCard
                icon={
                  <Palette className="h-5 w-5" />
                }
                title="Appearance Preferences"
                description="Customize color themes, typography sizing, and interface density."
              >
                <div className="space-y-7">
                  {/* Theme */}
                  <div>
                    <FieldLabel>
                      Theme Mode
                    </FieldLabel>

                    <div className="mt-3 grid grid-cols-3 gap-2 sm:gap-3">
                      {[
                        {
                          id: 'light',
                          label: 'Light',
                          icon: (
                            <Sun className="mb-1.5 h-5 w-5" />
                          ),
                        },
                        {
                          id: 'dark',
                          label: 'Dark',
                          icon: (
                            <Moon className="mb-1.5 h-5 w-5" />
                          ),
                        },
                        {
                          id: 'system',
                          label: 'System',
                          icon: (
                            <Monitor className="mb-1.5 h-5 w-5" />
                          ),
                        },
                      ].map(
                        (mode) => (
                          <button
                            key={mode.id}
                            type="button"
                            onClick={() =>
                              handleChangeWithTracking(
                                'theme_mode',
                                mode.id as
                                  | 'light'
                                  | 'dark'
                                  | 'system'
                              )
                            }
                            className={cn(
                              'flex min-h-22.5 flex-col items-center justify-center rounded-xl border-2 bg-background/30 p-3 backdrop-blur-md transition-all',

                              settings.theme_mode ===
                                mode.id
                                ? 'border-primary bg-primary/10 text-primary shadow-md shadow-primary/10'
                                : 'border-border/40 text-muted-foreground hover:border-primary/40 hover:text-foreground'
                            )}
                          >
                            {mode.icon}

                            <span className="text-xs font-semibold">
                              {
                                mode.label
                              }
                            </span>
                          </button>
                        )
                      )}
                    </div>
                  </div>

                  {/* Accent */}
                  <div className="border-t border-border/20 pt-6">
                    <FieldLabel>
                      Accent Color
                    </FieldLabel>

                    <div className="mt-4 flex flex-wrap gap-4">
                      {[
                        {
                          name: 'blue',
                          color: '#3b82f6',
                        },
                        {
                          name: 'purple',
                          color: '#a855f7',
                        },
                        {
                          name: 'green',
                          color: '#22c55e',
                        },
                        {
                          name: 'red',
                          color: '#ef4444',
                        },
                        {
                          name: 'orange',
                          color: '#f97316',
                        },
                        {
                          name: 'pink',
                          color: '#ec4899',
                        },
                      ].map(
                        (accent) => (
                          <button
                            key={
                              accent.name
                            }
                            type="button"
                            aria-label={`Use ${accent.name} accent`}
                            onClick={() =>
                              handleChangeWithTracking(
                                'accent_color',
                                accent.name
                              )
                            }
                            className={cn(
                              'flex h-10 w-10 items-center justify-center rounded-full transition-all',

                              settings.accent_color ===
                                accent.name
                                ? 'scale-110 ring-2 ring-primary ring-offset-2 ring-offset-background'
                                : 'opacity-80 hover:scale-105 hover:opacity-100'
                            )}
                            style={{
                              backgroundColor:
                                accent.color,
                            }}
                          >
                            {settings.accent_color ===
                              accent.name && (
                              <Check className="h-4 w-4 text-white" />
                            )}
                          </button>
                        )
                      )}
                    </div>
                  </div>

                  {/* Font */}
                  <div className="border-t border-border/20 pt-6">
                    <FieldLabel>
                      Font Size
                    </FieldLabel>

                    <div className="mt-3 grid grid-cols-3 gap-2 sm:gap-3">
                      {(
                        [
                          'small',
                          'medium',
                          'large',
                        ] as const
                      ).map(
                        (size) => (
                          <button
                            key={size}
                            type="button"
                            onClick={() =>
                              handleChangeWithTracking(
                                'font_size',
                                size
                              )
                            }
                            className={cn(
                              'rounded-xl border-2 bg-background/30 p-3 text-center text-xs font-semibold capitalize transition-all',

                              settings.font_size ===
                                size
                                ? 'border-primary bg-primary/10 text-primary shadow-md shadow-primary/10'
                                : 'border-border/40 text-muted-foreground hover:border-primary/40 hover:text-foreground'
                            )}
                          >
                            {size}
                          </button>
                        )
                      )}
                    </div>
                  </div>

                  {/* Compact */}
                  <div className="flex flex-col gap-3 border-t border-border/20 pt-6 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="text-sm font-semibold">
                        Compact Dashboard
                        View
                      </p>

                      <p className="mt-0.5 text-xs text-muted-foreground">
                        Reduce margin paddings
                        across listing tables
                      </p>
                    </div>

                    <GlassSwitch
                      checked={
                        settings.compact_view
                      }
                      onChange={() =>
                        handleChangeWithTracking(
                          'compact_view',
                          !settings.compact_view
                        )
                      }
                    />
                  </div>
                </div>
              </SettingsCard>
            )}

            {/* ============================================
                LANGUAGE
            ============================================ */}

            {activeSection ===
              'language' && (
              <SettingsCard
                icon={
                  <Languages className="h-5 w-5" />
                }
                title="Language & Region"
                description="Set your preferred interface language, timezone, date formatting, and currency."
              >
                <div className="grid gap-5 md:grid-cols-2">
                  <div className="space-y-2">
                    <FieldLabel>
                      Language
                    </FieldLabel>

                    <Select
                      value={
                        settings.language
                      }
                      onValueChange={(value) =>
                        handleChangeWithTracking(
                          'language',
                          value
                        )
                      }
                    >
                      <SelectTrigger className="h-11 rounded-xl">
                        <SelectValue placeholder="Select language" />
                      </SelectTrigger>

                      <SelectContent>
                        {LANGUAGES.map(
                          (lang) => (
                            <SelectItem
                              key={
                                lang.value
                              }
                              value={
                                lang.value
                              }
                            >
                              {
                                lang.label
                              }
                            </SelectItem>
                          )
                        )}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <FieldLabel>
                      Timezone
                    </FieldLabel>

                    <Select
                      value={
                        settings.timezone
                      }
                      onValueChange={(value) =>
                        handleChangeWithTracking(
                          'timezone',
                          value
                        )
                      }
                    >
                      <SelectTrigger className="h-11 rounded-xl">
                        <SelectValue placeholder="Select timezone" />
                      </SelectTrigger>

                      <SelectContent>
                        {TIMEZONES.map(
                          (tz) => (
                            <SelectItem
                              key={
                                tz.value
                              }
                              value={
                                tz.value
                              }
                            >
                              {
                                tz.label
                              }
                            </SelectItem>
                          )
                        )}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <FieldLabel>
                      Date Format
                    </FieldLabel>

                    <Select
                      value={
                        settings.date_format
                      }
                      onValueChange={(value) =>
                        handleChangeWithTracking(
                          'date_format',
                          value
                        )
                      }
                    >
                      <SelectTrigger className="h-11 rounded-xl">
                        <SelectValue placeholder="Select date format" />
                      </SelectTrigger>

                      <SelectContent>
                        {DATE_FORMATS.map(
                          (format) => (
                            <SelectItem
                              key={
                                format.value
                              }
                              value={
                                format.value
                              }
                            >
                              {
                                format.label
                              }
                            </SelectItem>
                          )
                        )}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <FieldLabel>
                      Currency
                    </FieldLabel>

                    <Select
                      value={
                        settings.currency
                      }
                      onValueChange={(value) =>
                        handleChangeWithTracking(
                          'currency',
                          value
                        )
                      }
                    >
                      <SelectTrigger className="h-11 rounded-xl">
                        <SelectValue placeholder="Select currency" />
                      </SelectTrigger>

                      <SelectContent>
                        {CURRENCIES.map(
                          (curr) => (
                            <SelectItem
                              key={
                                curr.value
                              }
                              value={
                                curr.value
                              }
                            >
                              {
                                curr.label
                              }
                            </SelectItem>
                          )
                        )}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </SettingsCard>
            )}

            {/* ============================================
                DANGER ZONE
            ============================================ */}

            {activeSection ===
              'danger' && (
              <Card className="relative overflow-hidden rounded-2xl border border-destructive/30 bg-destructive/5 p-5 shadow-xl shadow-destructive/5 backdrop-blur-xl sm:p-6">
                <div className="pointer-events-none absolute -right-20 -top-20 h-48 w-48 rounded-full bg-destructive/10 blur-3xl" />

                <div className="relative mb-6 flex items-start gap-3 border-b border-destructive/20 pb-5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-destructive/20 bg-destructive/10 text-destructive">
                    <AlertTriangle className="h-5 w-5" />
                  </div>

                  <div>
                    <h2 className="text-base font-bold text-destructive sm:text-lg">
                      Danger Zone
                    </h2>

                    <p className="mt-1 text-xs leading-relaxed text-destructive/80">
                      Irreversible account
                      actions and data
                      purges.
                    </p>
                  </div>
                </div>

                <div className="relative">
                  <div className="flex flex-col gap-4 rounded-xl border border-destructive/20 bg-background/40 p-4 backdrop-blur-md sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <h4 className="text-sm font-semibold">
                        Delete Account
                      </h4>

                      <p className="mt-1 max-w-2xl text-xs leading-relaxed text-muted-foreground">
                        Permanently purge your
                        profile, applications,
                        saved jobs, and account
                        data.
                      </p>
                    </div>

                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() =>
                        setShowDeleteConfirm(
                          !showDeleteConfirm
                        )
                      }
                      className="w-full shrink-0 rounded-xl shadow-md shadow-destructive/20 sm:w-auto"
                    >
                      {showDeleteConfirm
                        ? 'Cancel'
                        : 'Delete Account'}
                    </Button>
                  </div>

                  {showDeleteConfirm && (
                    <div className="mt-4 space-y-4 rounded-xl border border-destructive/30 bg-background/80 p-4 backdrop-blur-md">
                      <div className="flex items-start gap-3">
                        <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-destructive" />

                        <div>
                          <p className="text-sm font-semibold">
                            Are you completely sure?
                          </p>

                          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                            This action cannot
                            be undone. Type{' '}
                            <span className="font-bold text-destructive">
                              DELETE
                            </span>{' '}
                            below to authorize
                            account erasure.
                          </p>
                        </div>
                      </div>

                      <div className="space-y-3 border-t border-border/20 pt-3">
                        <Input
                          value={
                            deleteConfirmText
                          }
                          onChange={(e) =>
                            setDeleteConfirmText(
                              e.target.value
                            )
                          }
                          placeholder="Type DELETE to confirm"
                          className="h-11 rounded-xl border-destructive/40 bg-background focus:border-destructive"
                        />

                        <Button
                          variant="destructive"
                          onClick={
                            handleDeleteAccount
                          }
                          disabled={
                            isDeletingAccount ||
                            deleteConfirmText !==
                              'DELETE'
                          }
                          className="w-full gap-2 rounded-xl shadow-lg shadow-destructive/20"
                        >
                          {isDeletingAccount ? (
                            <>
                              <Loader2 className="h-4 w-4 animate-spin" />
                              Deleting...
                            </>
                          ) : (
                            <>
                              <Trash2 className="h-4 w-4" />
                              Permanently
                              Delete Account
                            </>
                          )}
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              </Card>
            )}
          </main>
        </div>
      </div>

      {/* ============================================
          SAVE CONFIRMATION
      ============================================ */}

      <AlertDialog
        open={showSaveDialog}
        onOpenChange={
          setShowSaveDialog
        }
      >
        <AlertDialogContent className="max-w-md rounded-2xl border-border/40 bg-card/95 backdrop-blur-xl">
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Save className="h-4 w-4" />
              </span>

              Save Changes?
            </AlertDialogTitle>

            <AlertDialogDescription className="leading-relaxed">
              Are you sure you want to
              save your settings
              changes?

              <br />

              <span className="text-xs text-muted-foreground">
                Your updated settings will
                be applied immediately.
              </span>
            </AlertDialogDescription>
          </AlertDialogHeader>

          <AlertDialogFooter className="flex-col gap-2 sm:flex-row">
            <AlertDialogCancel className="w-full rounded-xl sm:w-auto">
              Cancel
            </AlertDialogCancel>

            <AlertDialogAction
              onClick={
                handleSaveSettings
              }
              disabled={isSaving}
              className="w-full rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 sm:w-auto"
            >
              {isSaving ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="mr-2 h-4 w-4" />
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
// MAIN EXPORT
// ============================================

export default function SettingsPage() {
  return (
    <ErrorBoundary
      variant="hero"
      showReport={true}
      onError={(
        error,
        errorInfo
      ) => {
        console.error(
          'Settings page error:',
          error,
          errorInfo
        );

        if (
          typeof window !==
            'undefined' &&
          process.env.NODE_ENV ===
            'production'
        ) {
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