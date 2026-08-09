// app/(dashboard)/dashboard/settings/page.tsx

'use client';

import React, {
  useState,
  useEffect,
  useCallback,
  useMemo,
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
  ChevronRight,
  CheckCircle2,
  CircleUserRound,
  Mail,
  Sparkles,
  LayoutDashboard,
  GraduationCap,
  ExternalLink,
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

// ============================================================
// TYPES
// ============================================================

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

// ============================================================
// CONSTANTS
// ============================================================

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

// ============================================================
// REUSABLE COMPONENTS
// ============================================================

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
  const active = sections.find(
    (section) => section.id === activeSection
  );

  return (
    <div className="rounded-3xl border border-border/40 bg-card/60 p-2 shadow-xl shadow-black/5 backdrop-blur-2xl">
      <div className="mb-2 hidden px-3 py-3 lg:block">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Settings className="h-4 w-4" />
          </div>

          <div>
            <p className="text-xs font-bold">Account Settings</p>
            <p className="text-[10px] text-muted-foreground">
              Manage your preferences
            </p>
          </div>
        </div>
      </div>

      <div className="mb-2 flex items-center justify-between px-3 py-2 lg:hidden">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-muted-foreground">
            Settings
          </p>

          <p className="mt-0.5 text-xs font-medium">
            {active?.label}
          </p>
        </div>

        <Badge
          variant="outline"
          className="border-primary/20 bg-primary/5 text-primary"
        >
          Active
        </Badge>
      </div>

      <nav className="flex gap-2 overflow-x-auto scrollbar-hide lg:block lg:space-y-1">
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
                'group relative flex shrink-0 items-center gap-3 rounded-2xl border px-3 py-3 text-left transition-all duration-200 lg:w-full lg:border-transparent',
                isActive
                  ? 'border-primary/20 bg-primary/10 text-primary shadow-sm lg:border-primary/10'
                  : 'border-border/30 bg-background/20 text-muted-foreground hover:bg-muted/40 hover:text-foreground'
              )}
            >
              <div
                className={cn(
                  'flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-all',
                  isActive
                    ? 'bg-primary/15 text-primary'
                    : 'bg-muted/40 text-muted-foreground group-hover:bg-muted'
                )}
              >
                {section.icon}
              </div>

              <div className="min-w-0 flex-1">
                <p
                  className={cn(
                    'whitespace-nowrap text-xs font-semibold lg:text-sm',
                    isActive
                      ? 'text-primary'
                      : 'text-foreground'
                  )}
                >
                  {section.label}
                </p>

                <p className="mt-0.5 hidden truncate text-[10px] text-muted-foreground lg:block">
                  {section.description}
                </p>
              </div>

              <ChevronRight
                className={cn(
                  'hidden h-4 w-4 shrink-0 transition-transform lg:block',
                  isActive
                    ? 'text-primary'
                    : 'text-muted-foreground/40'
                )}
              />

              {isActive && (
                <span className="absolute bottom-1 left-1 right-1 h-0.5 rounded-full bg-primary lg:bottom-auto lg:left-auto lg:right-0 lg:top-1/2 lg:h-7 lg:w-0.5 lg:-translate-y-1/2" />
              )}
            </button>
          );
        })}
      </nav>
    </div>
  );
}

function GlassSwitch({
  checked,
  onChange,
  disabled = false,
}: {
  checked: boolean;
  onChange: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={onChange}
      disabled={disabled}
      className={cn(
        'relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-all duration-200',
        'focus:outline-none focus:ring-2 focus:ring-primary/40 focus:ring-offset-2 focus:ring-offset-background',
        checked
          ? 'bg-primary shadow-lg shadow-primary/25'
          : 'bg-muted/80',
        disabled &&
          'cursor-not-allowed opacity-50'
      )}
    >
      <span
        className={cn(
          'pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow-md transition-transform duration-200',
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
        'relative overflow-hidden rounded-3xl border border-border/40 bg-card/60 p-5 shadow-xl shadow-black/5 backdrop-blur-2xl sm:p-7',
        className
      )}
    >
      <div className="pointer-events-none absolute -right-24 -top-24 h-48 w-48 rounded-full bg-primary/10 blur-3xl" />

      <div className="relative mb-7 flex items-start gap-4 border-b border-border/30 pb-6">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-primary/15 bg-primary/10 text-primary shadow-sm">
          {icon}
        </div>

        <div className="min-w-0 flex-1">
          <h2 className="text-lg font-bold tracking-tight">
            {title}
          </h2>

          <p className="mt-1 max-w-2xl text-xs leading-relaxed text-muted-foreground sm:text-sm">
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
    <label className="text-[10px] font-bold uppercase tracking-[0.13em] text-muted-foreground">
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
    <div className="group flex flex-col gap-4 rounded-2xl border border-transparent px-3 py-4 transition-all hover:border-border/30 hover:bg-muted/20 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <p className="text-sm font-semibold">
          {title}
        </p>

        <p className="mt-1 max-w-2xl text-xs leading-relaxed text-muted-foreground">
          {description}
        </p>
      </div>

      <div className="shrink-0 self-end sm:self-auto">
        {children}
      </div>
    </div>
  );
}

function ProfileField({
  label,
  children,
  className,
}: {
  label: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn('space-y-2', className)}>
      <FieldLabel>{label}</FieldLabel>
      {children}
    </div>
  );
}

// ============================================================
// MAIN CONTENT
// ============================================================

function SettingsContent() {
  const router = useRouter();

  const {
    user,
    signOut,
    loading: authLoading,
  } = useAuth();

  const { addError, addSuccess } =
    useToast();

  const {
    setTheme,
    setColor,
  } = useTheme();

  const supabase = useMemo(
    () => createClient(),
    []
  );

  // ==========================================================
  // STATE
  // ==========================================================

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

      theme_mode: 'system',
      accent_color: 'blue',

      font_size: 'medium',
      compact_view: false,

      language: 'en',
      timezone: 'UTC',
      date_format: 'MM/DD/YYYY',
      currency: 'USD',
    });

  // ==========================================================
  // NAVIGATION
  // ==========================================================

  const sections = useMemo(
    () => [
      {
        id: 'profile',
        label: 'Profile',
        icon: <User className="h-4 w-4" />,
        description: 'Personal details & professional links',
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
        description: 'Theme & interface',
      },
      {
        id: 'language',
        label: 'Language',
        icon: <Globe className="h-4 w-4" />,
        description: 'Language & regional settings',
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

  // ==========================================================
  // FETCH PROFILE
  // ==========================================================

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
              Array.isArray(
                profileData.languages
              )
                ? profileData.languages
                : [],

            skills:
              Array.isArray(profileData.skills)
                ? profileData.skills
                : [],

            interests:
              Array.isArray(
                profileData.interests
              )
                ? profileData.interests
                : [],

            email_notifications:
              profileData.email_notifications !==
              false,

            job_alerts:
              profileData.job_alerts !==
              false,

            is_public:
              profileData.is_public !==
              false,

            opt_in_talent_pool:
              profileData.opt_in_talent_pool ===
              true,
          }));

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
              Array.isArray(
                profileData.languages
              )
                ? profileData.languages
                : [],

            skills:
              Array.isArray(profileData.skills)
                ? profileData.skills
                : [],

            interests:
              Array.isArray(
                profileData.interests
              )
                ? profileData.interests
                : [],

            email_notifications:
              profileData.email_notifications !==
              false,

            job_alerts:
              profileData.job_alerts !==
              false,

            is_public:
              profileData.is_public !==
              false,

            opt_in_talent_pool:
              profileData.opt_in_talent_pool ===
              true,
          });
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
      supabase,
      addError,
    ]
  );

  useEffect(() => {
    if (user) {
      fetchProfile();
    }
  }, [user, fetchProfile]);

  // ==========================================================
  // TRACK CHANGES
  // ==========================================================

  useEffect(() => {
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

    setHasChanges(
      JSON.stringify(
        currentProfileSettings
      ) !==
        JSON.stringify(
          originalProfileSettings
        )
    );
  }, [
    settings,
    profile,
    originalSettings,
  ]);

  // ==========================================================
  // HANDLE CHANGES
  // ==========================================================

  const handleChange = <
    K extends keyof SettingsState
  >(
    field: K,
    value: SettingsState[K]
  ) => {
    setSettings((prev) => ({
      ...prev,
      [field]: value,
    }));

    if (field === 'theme_mode') {
      const themeMode =
        value as
          | 'light'
          | 'dark'
          | 'system';

      setTheme(themeMode);
    }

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
  };

  // ==========================================================
  // SAVE SETTINGS
  // ==========================================================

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

  // ==========================================================
  // PASSWORD
  // ==========================================================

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

  // ==========================================================
  // DELETE ACCOUNT
  // ==========================================================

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

  // ==========================================================
  // LOADING
  // ==========================================================

  if (
    isLoading ||
    authLoading
  ) {
    return (
      <div className="min-h-screen px-4 py-6 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl space-y-6">
          <div className="rounded-3xl border border-border/30 bg-card/40 p-6 backdrop-blur-xl">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-4">
                <Skeleton className="h-12 w-12 rounded-2xl" />

                <div className="space-y-2">
                  <Skeleton className="h-8 w-56 rounded-xl" />
                  <Skeleton className="h-4 w-80 rounded-lg" />
                </div>
              </div>

              <Skeleton className="h-10 w-32 rounded-xl" />
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-4">
            <Skeleton className="hidden h-[620px] rounded-3xl lg:block" />
            <Skeleton className="h-[700px] rounded-3xl lg:col-span-3" />
          </div>
        </div>
      </div>
    );
  }

  // ==========================================================
  // RENDER
  // ==========================================================

  return (
    <div className="relative min-h-screen overflow-hidden pb-20">
      {/* Background */}
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute -right-48 -top-48 h-[34rem] w-[34rem] rounded-full bg-primary/10 blur-3xl" />

        <div className="absolute -left-48 top-1/3 h-[30rem] w-[30rem] rounded-full bg-accent/10 blur-3xl" />

        <div className="absolute bottom-[-18rem] right-1/4 h-[34rem] w-[34rem] rounded-full bg-primary/5 blur-3xl" />
      </div>

      <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6 sm:py-8 lg:px-8">
        {/* ====================================================
            HEADER
        ==================================================== */}

        <header className="relative mb-6 overflow-hidden rounded-3xl border border-border/40 bg-card/60 p-5 shadow-xl shadow-black/5 backdrop-blur-2xl sm:mb-8 sm:p-7">
          <div className="pointer-events-none absolute -right-20 -top-20 h-56 w-56 rounded-full bg-primary/10 blur-3xl" />

          <div className="relative flex flex-col gap-6 xl:flex-row xl:items-center xl:justify-between">
            <div className="flex min-w-0 items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-primary/20 bg-primary/10 text-primary shadow-lg shadow-primary/10">
                <Settings className="h-6 w-6" />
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
                      <span className="mr-1.5 h-1.5 w-1.5 rounded-full bg-amber-500" />
                      Unsaved changes
                    </Badge>
                  )}
                </div>

                <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
                  Manage your profile,
                  notifications, privacy,
                  security, appearance,
                  and regional preferences
                  from one place.
                </p>
              </div>
            </div>

            <div className="flex w-full flex-col gap-2 sm:flex-row xl:w-auto">
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setIsRefreshing(true);
                        fetchProfile();
                        addSuccess(
                          'Settings refreshed'
                        );
                      }}
                      disabled={isRefreshing}
                      className="h-11 w-full gap-2 rounded-xl bg-background/30 sm:w-auto"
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
                className="h-11 w-full rounded-xl px-6 shadow-lg shadow-primary/20 sm:w-auto"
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

          {/* Quick account summary */}
          <div className="relative mt-6 grid gap-3 border-t border-border/30 pt-5 sm:grid-cols-3">
            <div className="flex items-center gap-3 rounded-2xl border border-border/30 bg-background/20 p-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <CircleUserRound className="h-4 w-4" />
              </div>

              <div className="min-w-0">
                <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
                  Account
                </p>

                <p className="truncate text-xs font-semibold">
                  {settings.full_name ||
                    settings.username ||
                    'Your Profile'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 rounded-2xl border border-border/30 bg-background/20 p-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Mail className="h-4 w-4" />
              </div>

              <div className="min-w-0">
                <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
                  Email
                </p>

                <p className="truncate text-xs font-semibold">
                  {settings.email ||
                    'Not available'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 rounded-2xl border border-border/30 bg-background/20 p-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Sparkles className="h-4 w-4" />
              </div>

              <div>
                <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
                  Preferences
                </p>

                <p className="text-xs font-semibold">
                  {settings.theme_mode ===
                  'system'
                    ? 'System theme'
                    : settings.theme_mode ===
                      'dark'
                    ? 'Dark theme'
                    : 'Light theme'}
                </p>
              </div>
            </div>
          </div>
        </header>

        {/* ====================================================
            LAYOUT
        ==================================================== */}

        <div className="grid items-start gap-6 lg:grid-cols-4 xl:gap-8">
          {/* SIDEBAR */}
          <aside className="lg:sticky lg:top-24">
            <SectionNav
              sections={sections}
              activeSection={activeSection}
              onSectionChange={
                setActiveSection
              }
            />
          </aside>

          {/* CONTENT */}
          <main className="min-w-0 lg:col-span-3">
            {/* =================================================
                PROFILE
            ================================================= */}

            {activeSection ===
              'profile' && (
              <div className="space-y-6">
                <SettingsCard
                  icon={
                    <CircleUserRound className="h-5 w-5" />
                  }
                  title="Personal Information"
                  description="Keep your identity and professional profile information up to date."
                >
                  <div className="space-y-5">
                    <div className="grid gap-4 md:grid-cols-2">
                      <ProfileField label="Full Name">
                        <Input
                          value={
                            settings.full_name
                          }
                          onChange={(e) =>
                            handleChange(
                              'full_name',
                              e.target.value
                            )
                          }
                          placeholder="Your full name"
                          className="h-11 rounded-xl border-border/50 bg-background/50"
                        />
                      </ProfileField>

                      <ProfileField label="Username">
                        <Input
                          value={
                            settings.username
                          }
                          onChange={(e) =>
                            handleChange(
                              'username',
                              e.target.value
                            )
                          }
                          placeholder="username"
                          className="h-11 rounded-xl border-border/50 bg-background/50"
                        />
                      </ProfileField>
                    </div>

                    <ProfileField label="Email Address">
                      <div className="relative">
                        <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

                        <Input
                          value={
                            settings.email
                          }
                          disabled
                          className="h-11 cursor-not-allowed rounded-xl border-border/40 bg-muted/40 pl-9 text-muted-foreground"
                        />
                      </div>

                      <p className="text-[11px] text-muted-foreground/70">
                        Your email is managed
                        through your
                        authentication
                        provider.
                      </p>
                    </ProfileField>

                    <ProfileField label="Professional Bio">
                      <textarea
                        value={
                          settings.bio
                        }
                        onChange={(e) =>
                          handleChange(
                            'bio',
                            e.target.value
                          )
                        }
                        className="min-h-[130px] w-full resize-y rounded-2xl border border-border/50 bg-background/50 px-4 py-3 text-sm outline-none transition-all placeholder:text-muted-foreground/50 focus:border-primary/50 focus:ring-2 focus:ring-primary/20"
                        placeholder="Tell employers and recruiters about your professional background, strengths, and career goals..."
                      />
                    </ProfileField>

                    <div className="grid gap-4 md:grid-cols-2">
                      <ProfileField label="Country">
                        <div className="relative">
                          <MapPin className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

                          <Input
                            value={
                              settings.country
                            }
                            onChange={(e) =>
                              handleChange(
                                'country',
                                e.target.value
                              )
                            }
                            placeholder="e.g. Nigeria"
                            className="h-11 rounded-xl border-border/50 bg-background/50 pl-9"
                          />
                        </div>
                      </ProfileField>

                      <ProfileField label="City">
                        <Input
                          value={
                            settings.city
                          }
                          onChange={(e) =>
                            handleChange(
                              'city',
                              e.target.value
                            )
                          }
                          placeholder="e.g. Lagos"
                          className="h-11 rounded-xl border-border/50 bg-background/50"
                        />
                      </ProfileField>
                    </div>
                  </div>
                </SettingsCard>

                <SettingsCard
                  icon={
                    <Briefcase className="h-5 w-5" />
                  }
                  title="Professional Experience"
                  description="Tell recruiters where you are professionally and connect your external profiles."
                >
                  <div className="space-y-5">
                    <div className="grid gap-4 md:grid-cols-2">
                      <ProfileField label="Current Role">
                        <Input
                          value={
                            settings.current_occupation
                          }
                          onChange={(e) =>
                            handleChange(
                              'current_occupation',
                              e.target.value
                            )
                          }
                          placeholder="e.g. Frontend Engineer"
                          className="h-11 rounded-xl border-border/50 bg-background/50"
                        />
                      </ProfileField>

                      <ProfileField label="Employer / Organization">
                        <div className="relative">
                          <Building2 className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

                          <Input
                            value={
                              settings.employer
                            }
                            onChange={(e) =>
                              handleChange(
                                'employer',
                                e.target.value
                              )
                            }
                            placeholder="e.g. Tech Corp"
                            className="h-11 rounded-xl border-border/50 bg-background/50 pl-9"
                          />
                        </div>
                      </ProfileField>
                    </div>

                    <div className="grid gap-4 md:grid-cols-3">
                      <ProfileField label="LinkedIn">
                        <div className="relative">
                          <FaLinkedin className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

                          <Input
                            value={
                              settings.linkedin_url
                            }
                            onChange={(e) =>
                              handleChange(
                                'linkedin_url',
                                e.target.value
                              )
                            }
                            placeholder="https://linkedin.com/in/..."
                            className="h-11 rounded-xl border-border/50 bg-background/50 pl-9 text-xs"
                          />
                        </div>
                      </ProfileField>

                      <ProfileField label="GitHub">
                        <div className="relative">
                          <FaGithub className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

                          <Input
                            value={
                              settings.github_url
                            }
                            onChange={(e) =>
                              handleChange(
                                'github_url',
                                e.target.value
                              )
                            }
                            placeholder="https://github.com/..."
                            className="h-11 rounded-xl border-border/50 bg-background/50 pl-9 text-xs"
                          />
                        </div>
                      </ProfileField>

                      <ProfileField label="Website / Portfolio">
                        <div className="relative">
                          <LinkIcon className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

                          <Input
                            value={
                              settings.website_url
                            }
                            onChange={(e) =>
                              handleChange(
                                'website_url',
                                e.target.value
                              )
                            }
                            placeholder="https://yourportfolio.com"
                            className="h-11 rounded-xl border-border/50 bg-background/50 pl-9 text-xs"
                          />
                        </div>
                      </ProfileField>
                    </div>
                  </div>
                </SettingsCard>

                <Card className="rounded-3xl border border-primary/15 bg-primary/5 p-5 backdrop-blur-xl sm:p-6">
                  <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                      <CheckCircle2 className="h-5 w-5" />
                    </div>

                    <div>
                      <h3 className="text-sm font-bold">
                        Keep your profile
                        current
                      </h3>

                      <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                        Complete and accurate
                        information helps
                        employers understand
                        your background and
                        discover relevant
                        opportunities.
                      </p>
                    </div>
                  </div>
                </Card>
              </div>
            )}

            {/* =================================================
                NOTIFICATIONS
            ================================================= */}

            {activeSection ===
              'notifications' && (
              <SettingsCard
                icon={
                  <Bell className="h-5 w-5" />
                }
                title="Notification Preferences"
                description="Choose which communications and opportunity alerts you want to receive."
              >
                <div className="space-y-1">
                  <SettingRow
                    title="Global Email Notifications"
                    description="Master toggle for platform email communications."
                  >
                    <GlassSwitch
                      checked={
                        settings.email_notifications
                      }
                      onChange={() =>
                        handleChange(
                          'email_notifications',
                          !settings.email_notifications
                        )
                      }
                    />
                  </SettingRow>

                  <SettingRow
                    title="Job Alerts & Matches"
                    description="Receive alerts when opportunities matching your background are posted."
                  >
                    <GlassSwitch
                      checked={
                        settings.job_alerts
                      }
                      onChange={() =>
                        handleChange(
                          'job_alerts',
                          !settings.job_alerts
                        )
                      }
                    />
                  </SettingRow>

                  <SettingRow
                    title="Application Status Updates"
                    description="Stay informed about applications you have submitted."
                  >
                    <GlassSwitch
                      checked={
                        settings.application_updates
                      }
                      onChange={() =>
                        handleChange(
                          'application_updates',
                          !settings.application_updates
                        )
                      }
                    />
                  </SettingRow>

                  <SettingRow
                    title="Saved Job Changes"
                    description="Get notified when saved positions expire or change."
                  >
                    <GlassSwitch
                      checked={
                        settings.saved_job_alerts
                      }
                      onChange={() =>
                        handleChange(
                          'saved_job_alerts',
                          !settings.saved_job_alerts
                        )
                      }
                    />
                  </SettingRow>

                  <SettingRow
                    title="Talent Pool Invites"
                    description="Receive notifications when recruiters want to connect with you."
                  >
                    <GlassSwitch
                      checked={
                        settings.talent_pool_invites
                      }
                      onChange={() =>
                        handleChange(
                          'talent_pool_invites',
                          !settings.talent_pool_invites
                        )
                      }
                    />
                  </SettingRow>

                  <SettingRow
                    title="Academy & Learning"
                    description="Receive updates about courses, certifications, and workshops."
                  >
                    <GlassSwitch
                      checked={
                        settings.academy_updates
                      }
                      onChange={() =>
                        handleChange(
                          'academy_updates',
                          !settings.academy_updates
                        )
                      }
                    />
                  </SettingRow>

                  <SettingRow
                    title="Marketing & Newsletter"
                    description="Occasional product announcements and feature updates."
                  >
                    <GlassSwitch
                      checked={
                        settings.marketing_emails
                      }
                      onChange={() =>
                        handleChange(
                          'marketing_emails',
                          !settings.marketing_emails
                        )
                      }
                    />
                  </SettingRow>
                </div>
              </SettingsCard>
            )}

            {/* =================================================
                PRIVACY
            ================================================= */}

            {activeSection ===
              'privacy' && (
              <SettingsCard
                icon={
                  <Shield className="h-5 w-5" />
                }
                title="Privacy & Visibility"
                description="Control how your profile is discovered and which information is visible to others."
              >
                <div className="space-y-1">
                  <SettingRow
                    title="Public Profile Visibility"
                    description="Make your profile accessible through public profile links."
                  >
                    <GlassSwitch
                      checked={
                        settings.is_public
                      }
                      onChange={() =>
                        handleChange(
                          'is_public',
                          !settings.is_public
                        )
                      }
                    />
                  </SettingRow>

                  <SettingRow
                    title="Talent Pool"
                    description="Allow verified employers to discover and contact your profile."
                  >
                    <GlassSwitch
                      checked={
                        settings.opt_in_talent_pool
                      }
                      onChange={() =>
                        handleChange(
                          'opt_in_talent_pool',
                          !settings.opt_in_talent_pool
                        )
                      }
                    />
                  </SettingRow>

                  <SettingRow
                    title="Display Email"
                    description="Show your email address on your public profile."
                  >
                    <GlassSwitch
                      checked={
                        settings.show_email
                      }
                      onChange={() =>
                        handleChange(
                          'show_email',
                          !settings.show_email
                        )
                      }
                    />
                  </SettingRow>

                  <SettingRow
                    title="Display Location"
                    description="Show your city and country on public profile cards."
                  >
                    <GlassSwitch
                      checked={
                        settings.show_location
                      }
                      onChange={() =>
                        handleChange(
                          'show_location',
                          !settings.show_location
                        )
                      }
                    />
                  </SettingRow>

                  <SettingRow
                    title="Display Experience Level"
                    description="Show your experience level on profile searches."
                  >
                    <GlassSwitch
                      checked={
                        settings.show_experience
                      }
                      onChange={() =>
                        handleChange(
                          'show_experience',
                          !settings.show_experience
                        )
                      }
                    />
                  </SettingRow>

                  <SettingRow
                    title="Display Skills"
                    description="Show your technical and professional skills publicly."
                  >
                    <GlassSwitch
                      checked={
                        settings.show_skills
                      }
                      onChange={() =>
                        handleChange(
                          'show_skills',
                          !settings.show_skills
                        )
                      }
                    />
                  </SettingRow>
                </div>
              </SettingsCard>
            )}

            {/* =================================================
                SECURITY
            ================================================= */}

            {activeSection ===
              'security' && (
              <div className="space-y-6">
                <SettingsCard
                  icon={
                    <ShieldCheck className="h-5 w-5" />
                  }
                  title="Account Security"
                  description="Manage authentication preferences and account session controls."
                >
                  <div className="space-y-1">
                    <SettingRow
                      title="Two-Factor Authentication"
                      description="Add an extra layer of protection using an authenticator app."
                    >
                      <GlassSwitch
                        checked={
                          settings.two_factor_enabled
                        }
                        onChange={() =>
                          handleChange(
                            'two_factor_enabled',
                            !settings.two_factor_enabled
                          )
                        }
                      />
                    </SettingRow>

                    <SettingRow
                      title="New Login Alerts"
                      description="Receive alerts when a login occurs from an unfamiliar device."
                    >
                      <GlassSwitch
                        checked={
                          settings.login_alerts
                        }
                        onChange={() =>
                          handleChange(
                            'login_alerts',
                            !settings.login_alerts
                          )
                        }
                      />
                    </SettingRow>

                    <SettingRow
                      title="Device Management"
                      description="Allow device and session management for your account."
                    >
                      <GlassSwitch
                        checked={
                          settings.device_management
                        }
                        onChange={() =>
                          handleChange(
                            'device_management',
                            !settings.device_management
                          )
                        }
                      />
                    </SettingRow>
                  </div>

                  <div className="mt-5 rounded-2xl border border-border/30 bg-background/30 p-4">
                    <FieldLabel>
                      Session Timeout
                    </FieldLabel>

                    <Select
                      value={
                        settings.session_timeout
                      }
                      onValueChange={(
                        value
                      ) =>
                        handleChange(
                          'session_timeout',
                          value
                        )
                      }
                    >
                      <SelectTrigger className="mt-2 h-11 rounded-xl bg-background/50">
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
                </SettingsCard>

                <SettingsCard
                  icon={
                    <Key className="h-5 w-5" />
                  }
                  title="Update Password"
                  description="Use a strong and unique password to protect your account."
                >
                  <form
                    onSubmit={
                      handlePasswordChange
                    }
                    className="space-y-5"
                  >
                    <ProfileField label="Current Password">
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
                          className="h-11 rounded-xl border-border/50 bg-background/50 pr-11"
                        />

                        <button
                          type="button"
                          onClick={() =>
                            setShowCurrentPassword(
                              (prev) =>
                                !prev
                            )
                          }
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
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
                    </ProfileField>

                    <div className="grid gap-4 md:grid-cols-2">
                      <ProfileField label="New Password">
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
                            className="h-11 rounded-xl border-border/50 bg-background/50 pr-11"
                          />

                          <button
                            type="button"
                            onClick={() =>
                              setShowNewPassword(
                                (prev) =>
                                  !prev
                              )
                            }
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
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
                      </ProfileField>

                      <ProfileField label="Confirm New Password">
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
                            className="h-11 rounded-xl border-border/50 bg-background/50 pr-11"
                          />

                          <button
                            type="button"
                            onClick={() =>
                              setShowConfirmPassword(
                                (prev) =>
                                  !prev
                              )
                            }
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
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
                      </ProfileField>
                    </div>

                    <div className="flex justify-end pt-2">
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

            {/* =================================================
                APPEARANCE
            ================================================= */}

            {activeSection ===
              'appearance' && (
              <SettingsCard
                icon={
                  <Palette className="h-5 w-5" />
                }
                title="Appearance"
                description="Customize the visual experience of your dashboard without affecting your profile data."
              >
                <div className="space-y-7">
                  <div>
                    <FieldLabel>
                      Theme Mode
                    </FieldLabel>

                    <div className="mt-3 grid grid-cols-3 gap-3">
                      {[
                        {
                          id: 'light',
                          label: 'Light',
                          icon: (
                            <Sun className="h-5 w-5" />
                          ),
                        },
                        {
                          id: 'dark',
                          label: 'Dark',
                          icon: (
                            <Moon className="h-5 w-5" />
                          ),
                        },
                        {
                          id: 'system',
                          label: 'System',
                          icon: (
                            <Monitor className="h-5 w-5" />
                          ),
                        },
                      ].map(
                        (mode) => (
                          <button
                            key={
                              mode.id
                            }
                            type="button"
                            onClick={() =>
                              handleChange(
                                'theme_mode',
                                mode.id as
                                  | 'light'
                                  | 'dark'
                                  | 'system'
                              )
                            }
                            className={cn(
                              'flex min-h-[100px] flex-col items-center justify-center gap-2 rounded-2xl border-2 bg-background/30 p-4 transition-all',
                              settings.theme_mode ===
                                mode.id
                                ? 'border-primary bg-primary/10 text-primary shadow-lg shadow-primary/10'
                                : 'border-border/40 text-muted-foreground hover:border-primary/30 hover:text-foreground'
                            )}
                          >
                            {mode.icon}

                            <span className="text-xs font-bold">
                              {
                                mode.label
                              }
                            </span>

                            {settings.theme_mode ===
                              mode.id && (
                              <Check className="h-3.5 w-3.5" />
                            )}
                          </button>
                        )
                      )}
                    </div>

                    <p className="mt-3 text-[11px] leading-relaxed text-muted-foreground">
                      System follows your
                      device operating
                      system preference
                      automatically.
                    </p>
                  </div>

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
                              handleChange(
                                'accent_color',
                                accent.name
                              )
                            }
                            className={cn(
                              'flex h-11 w-11 items-center justify-center rounded-full transition-all',
                              settings.accent_color ===
                                accent.name
                                ? 'scale-110 ring-2 ring-primary ring-offset-2 ring-offset-background'
                                : 'opacity-75 hover:scale-105 hover:opacity-100'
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

                  <div className="border-t border-border/20 pt-6">
                    <FieldLabel>
                      Font Size
                    </FieldLabel>

                    <div className="mt-3 grid grid-cols-3 gap-3">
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
                              handleChange(
                                'font_size',
                                size
                              )
                            }
                            className={cn(
                              'rounded-2xl border-2 bg-background/30 p-3 text-center text-xs font-bold capitalize transition-all',
                              settings.font_size ===
                                size
                                ? 'border-primary bg-primary/10 text-primary'
                                : 'border-border/40 text-muted-foreground hover:border-primary/30'
                            )}
                          >
                            {size}
                          </button>
                        )
                      )}
                    </div>
                  </div>

                  <div className="flex flex-col gap-4 border-t border-border/20 pt-6 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-start gap-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-muted/50">
                        <LayoutDashboard className="h-4 w-4 text-muted-foreground" />
                      </div>

                      <div>
                        <p className="text-sm font-semibold">
                          Compact Dashboard
                          View
                        </p>

                        <p className="mt-1 text-xs text-muted-foreground">
                          Reduce spacing and
                          padding across
                          dashboard
                          interfaces.
                        </p>
                      </div>
                    </div>

                    <GlassSwitch
                      checked={
                        settings.compact_view
                      }
                      onChange={() =>
                        handleChange(
                          'compact_view',
                          !settings.compact_view
                        )
                      }
                    />
                  </div>
                </div>
              </SettingsCard>
            )}

            {/* =================================================
                LANGUAGE
            ================================================= */}

            {activeSection ===
              'language' && (
              <SettingsCard
                icon={
                  <Languages className="h-5 w-5" />
                }
                title="Language & Region"
                description="Configure language, timezone, date formatting, and currency preferences."
              >
                <div className="grid gap-5 md:grid-cols-2">
                  <ProfileField label="Language">
                    <Select
                      value={
                        settings.language
                      }
                      onValueChange={(
                        value
                      ) =>
                        handleChange(
                          'language',
                          value
                        )
                      }
                    >
                      <SelectTrigger className="h-11 rounded-xl bg-background/50">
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
                  </ProfileField>

                  <ProfileField label="Timezone">
                    <Select
                      value={
                        settings.timezone
                      }
                      onValueChange={(
                        value
                      ) =>
                        handleChange(
                          'timezone',
                          value
                        )
                      }
                    >
                      <SelectTrigger className="h-11 rounded-xl bg-background/50">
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
                  </ProfileField>

                  <ProfileField label="Date Format">
                    <Select
                      value={
                        settings.date_format
                      }
                      onValueChange={(
                        value
                      ) =>
                        handleChange(
                          'date_format',
                          value
                        )
                      }
                    >
                      <SelectTrigger className="h-11 rounded-xl bg-background/50">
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
                  </ProfileField>

                  <ProfileField label="Currency">
                    <Select
                      value={
                        settings.currency
                      }
                      onValueChange={(
                        value
                      ) =>
                        handleChange(
                          'currency',
                          value
                        )
                      }
                    >
                      <SelectTrigger className="h-11 rounded-xl bg-background/50">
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
                  </ProfileField>
                </div>

                <div className="mt-6 rounded-2xl border border-primary/15 bg-primary/5 p-4">
                  <div className="flex items-start gap-3">
                    <Globe className="mt-0.5 h-4 w-4 shrink-0 text-primary" />

                    <div>
                      <p className="text-xs font-semibold">
                        Regional preferences
                      </p>

                      <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">
                        These preferences
                        control how
                        regional information
                        should be presented
                        throughout the
                        application.
                      </p>
                    </div>
                  </div>
                </div>
              </SettingsCard>
            )}

            {/* =================================================
                DANGER ZONE
            ================================================= */}

            {activeSection ===
              'danger' && (
              <Card className="relative overflow-hidden rounded-3xl border border-destructive/30 bg-destructive/5 p-5 shadow-xl shadow-destructive/5 backdrop-blur-2xl sm:p-7">
                <div className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-destructive/10 blur-3xl" />

                <div className="relative">
                  <div className="mb-7 flex items-start gap-4 border-b border-destructive/20 pb-6">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-destructive/20 bg-destructive/10 text-destructive">
                      <AlertTriangle className="h-5 w-5" />
                    </div>

                    <div>
                      <h2 className="text-lg font-bold text-destructive">
                        Danger Zone
                      </h2>

                      <p className="mt-1 text-xs leading-relaxed text-destructive/75">
                        Permanent account
                        actions and data
                        deletion.
                      </p>
                    </div>
                  </div>

                  <div className="rounded-2xl border border-destructive/20 bg-background/40 p-5 backdrop-blur-md">
                    <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex items-start gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-destructive/10 text-destructive">
                          <Trash2 className="h-4 w-4" />
                        </div>

                        <div>
                          <h3 className="text-sm font-bold">
                            Delete Account
                          </h3>

                          <p className="mt-1 max-w-xl text-xs leading-relaxed text-muted-foreground">
                            Permanently remove
                            your profile,
                            applications,
                            saved jobs, and
                            account data.
                          </p>
                        </div>
                      </div>

                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() =>
                          setShowDeleteConfirm(
                            !showDeleteConfirm
                          )
                        }
                        className="w-full shrink-0 rounded-xl sm:w-auto"
                      >
                        {showDeleteConfirm
                          ? 'Cancel'
                          : 'Delete Account'}
                      </Button>
                    </div>

                    {showDeleteConfirm && (
                      <div className="mt-5 space-y-4 border-t border-destructive/20 pt-5">
                        <div className="flex items-start gap-3">
                          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-destructive" />

                          <div>
                            <p className="text-sm font-bold">
                              Are you completely
                              sure?
                            </p>

                            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                              This action cannot
                              be undone. Type{' '}
                              <span className="font-bold text-destructive">
                                DELETE
                              </span>{' '}
                              below to authorize
                              account deletion.
                            </p>
                          </div>
                        </div>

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
                          className="h-11 rounded-xl border-destructive/40 bg-background"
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
                          className="w-full gap-2 rounded-xl"
                        >
                          {isDeletingAccount ? (
                            <>
                              <Loader2 className="h-4 w-4 animate-spin" />
                              Deleting...
                            </>
                          ) : (
                            <>
                              <Trash2 className="h-4 w-4" />
                              Permanently Delete
                              Account
                            </>
                          )}
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              </Card>
            )}
          </main>
        </div>
      </div>

      {/* ======================================================
          SAVE DIALOG
      ====================================================== */}

      <AlertDialog
        open={showSaveDialog}
        onOpenChange={
          setShowSaveDialog
        }
      >
        <AlertDialogContent className="max-w-md rounded-3xl border-border/40 bg-card/95 backdrop-blur-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Save className="h-4 w-4" />
              </span>

              Save Changes?
            </AlertDialogTitle>

            <AlertDialogDescription className="pt-2 leading-relaxed">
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

// ============================================================
// EXPORT
// ============================================================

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