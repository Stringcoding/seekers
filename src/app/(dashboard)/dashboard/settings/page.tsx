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
// TYPES
// ============================================

type ThemeMode = 'light' | 'dark' | 'system';
type FontSize = 'small' | 'medium' | 'large';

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

  theme_mode: ThemeMode;
  accent_color: string;
  font_size: FontSize;
  compact_view: boolean;

  language: string;
  timezone: string;
  date_format: string;
  currency: string;
}

interface Profile extends Omit<
  SettingsState,
  'email' | 'theme_mode' | 'accent_color' | 'font_size'
> {
  id: string;
  theme_mode?: ThemeMode | null;
  accent_color?: string | null;
  font_size?: FontSize | null;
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

const DEFAULT_SETTINGS: SettingsState = {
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
};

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

  const {
    addError,
    addSuccess,
  } = useToast();

  const {
    theme,
    color,
    setTheme,
    setColor,
  } = useTheme();

  const supabase = useMemo(
    () => createClient(),
    []
  );

  // ============================================
  // STATE
  // ============================================

  const [profile, setProfile] =
    useState<Profile | null>(null);

  const [settings, setSettings] =
    useState<SettingsState>(DEFAULT_SETTINGS);

  const [originalSettings, setOriginalSettings] =
    useState<SettingsState>(DEFAULT_SETTINGS);

  const [isLoading, setIsLoading] =
    useState(true);

  const [isSaving, setIsSaving] =
    useState(false);

  const [isRefreshing, setIsRefreshing] =
    useState(false);

  const [hasChanges, setHasChanges] =
    useState(false);

  const [activeSection, setActiveSection] =
    useState('profile');

  const [showPassword, setShowPassword] =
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

  const [showSaveDialog, setShowSaveDialog] =
    useState(false);

  // ============================================
  // NAVIGATION SECTIONS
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
    async (refresh = false) => {
      if (!user) {
        setIsLoading(false);
        setIsRefreshing(false);
        return;
      }

      if (refresh) {
        setIsRefreshing(true);
      } else {
        setIsLoading(true);
      }

      try {
        const {
          data,
          error,
        } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', user.id)
          .maybeSingle();

        if (error) {
          throw error;
        }

        if (!data) {
          console.warn(
            'No profile found for user:',
            user.id
          );

          setProfile(null);
          setIsLoading(false);
          setIsRefreshing(false);

          addError(
            'Your profile could not be found. Please complete your profile first.'
          );

          return;
        }

        const profileData =
          data as Profile;

        setProfile(profileData);

        const loadedSettings: SettingsState = {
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

          marketing_emails:
            profileData.marketing_emails === true,

          application_updates:
            profileData.application_updates !== false,

          saved_job_alerts:
            profileData.saved_job_alerts !== false,

          talent_pool_invites:
            profileData.talent_pool_invites !== false,

          academy_updates:
            profileData.academy_updates !== false,

          is_public:
            profileData.is_public !== false,

          opt_in_talent_pool:
            profileData.opt_in_talent_pool === true,

          show_email:
            profileData.show_email === true,

          show_location:
            profileData.show_location !== false,

          show_experience:
            profileData.show_experience !== false,

          show_skills:
            profileData.show_skills !== false,

          two_factor_enabled:
            profileData.two_factor_enabled === true,

          session_timeout:
            profileData.session_timeout ||
            '24h',

          login_alerts:
            profileData.login_alerts !== false,

          device_management:
            profileData.device_management !== false,

          theme_mode:
            profileData.theme_mode ||
            theme ||
            'system',

          accent_color:
            profileData.accent_color ||
            color ||
            'blue',

          font_size:
            profileData.font_size ||
            'medium',

          compact_view:
            profileData.compact_view === true,

          language:
            profileData.language ||
            'en',

          timezone:
            profileData.timezone ||
            'UTC',

          date_format:
            profileData.date_format ||
            'MM/DD/YYYY',

          currency:
            profileData.currency ||
            'USD',
        };

        setSettings(loadedSettings);
        setOriginalSettings(loadedSettings);
        setHasChanges(false);

        // Synchronize theme provider with saved profile settings.
        if (
          loadedSettings.theme_mode &&
          loadedSettings.theme_mode !== theme
        ) {
          setTheme(
            loadedSettings.theme_mode
          );
        }

        if (
          loadedSettings.accent_color &&
          loadedSettings.accent_color !== color &&
          typeof setColor === 'function'
        ) {
          setColor(
            loadedSettings.accent_color as any
          );
        }
      } catch (error: unknown) {
        console.error(
          'Error fetching profile:',
          error
        );

        addError(
          error instanceof Error
            ? error.message
            : 'Failed to load your settings.'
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
      theme,
      color,
      setTheme,
      setColor,
    ]
  );

  // ============================================
  // INITIAL FETCH
  // ============================================

  useEffect(() => {
    if (!authLoading) {
      fetchProfile();
    }
  }, [
    authLoading,
    fetchProfile,
  ]);

  // ============================================
  // TRACK CHANGES
  // ============================================

  useEffect(() => {
    if (isLoading) {
      return;
    }

    const changed =
      JSON.stringify(settings) !==
      JSON.stringify(originalSettings);

    setHasChanges(changed);
  }, [
    settings,
    originalSettings,
    isLoading,
  ]);

  // ============================================
  // HANDLE SETTINGS CHANGE
  // ============================================

  const handleChange = <
    K extends keyof SettingsState
  >(
    field: K,
    value: SettingsState[K]
  ) => {
    setSettings((previous) => ({
      ...previous,
      [field]: value,
    }));

    if (field === 'theme_mode') {
      setTheme(
        value as ThemeMode
      );
    }

    if (field === 'accent_color') {
      if (
        value &&
        typeof setColor === 'function'
      ) {
        setColor(value as any);
      }
    }
  };

  // ============================================
  // SAVE SETTINGS
  // ============================================

  const handleSaveSettings = async () => {
    if (!user) {
      addError(
        'You must be signed in to save settings.'
      );
      return;
    }

    setShowSaveDialog(false);
    setIsSaving(true);

    try {
      const updatePayload = {
        full_name:
          settings.full_name.trim(),

        username:
          settings.username.trim(),

        bio:
          settings.bio.trim(),

        country:
          settings.country.trim(),

        city:
          settings.city.trim(),

        experience_level:
          settings.experience_level,

        current_occupation:
          settings.current_occupation.trim(),

        employer:
          settings.employer.trim(),

        highest_education:
          settings.highest_education,

        field_of_study:
          settings.field_of_study.trim(),

        school:
          settings.school.trim(),

        linkedin_url:
          settings.linkedin_url.trim(),

        github_url:
          settings.github_url.trim(),

        website_url:
          settings.website_url.trim(),

        languages:
          settings.languages,

        skills:
          settings.skills,

        interests:
          settings.interests,

        // Notifications
        email_notifications:
          settings.email_notifications,

        job_alerts:
          settings.job_alerts,

        marketing_emails:
          settings.marketing_emails,

        application_updates:
          settings.application_updates,

        saved_job_alerts:
          settings.saved_job_alerts,

        talent_pool_invites:
          settings.talent_pool_invites,

        academy_updates:
          settings.academy_updates,

        // Privacy
        is_public:
          settings.is_public,

        opt_in_talent_pool:
          settings.opt_in_talent_pool,

        show_email:
          settings.show_email,

        show_location:
          settings.show_location,

        show_experience:
          settings.show_experience,

        show_skills:
          settings.show_skills,

        // Security
        two_factor_enabled:
          settings.two_factor_enabled,

        session_timeout:
          settings.session_timeout,

        login_alerts:
          settings.login_alerts,

        device_management:
          settings.device_management,

        // Appearance
        theme_mode:
          settings.theme_mode,

        accent_color:
          settings.accent_color,

        font_size:
          settings.font_size,

        compact_view:
          settings.compact_view,

        // Regional
        language:
          settings.language,

        timezone:
          settings.timezone,

        date_format:
          settings.date_format,

        currency:
          settings.currency,

        updated_at:
          new Date().toISOString(),
      };

      const {
        data,
        error,
      } = await supabase
        .from('profiles')
        .update(updatePayload)
        .eq('id', user.id)
        .select('*')
        .single();

      if (error) {
        throw error;
      }

      if (data) {
        setProfile(data as Profile);
      }

      setOriginalSettings({
        ...settings,
      });

      setHasChanges(false);

      // Keep theme provider synchronized.
      setTheme(settings.theme_mode);

      if (
        typeof setColor === 'function'
      ) {
        setColor(
          settings.accent_color as any
        );
      }

      addSuccess(
        'Settings updated successfully! 🎉'
      );
    } catch (error: unknown) {
      console.error(
        'Error updating settings:',
        error
      );

      addError(
        error instanceof Error
          ? error.message
          : 'Failed to update your settings.'
      );
    } finally {
      setIsSaving(false);
    }
  };

  // ============================================
  // PASSWORD CHANGE
  // ============================================

  const handlePasswordChange = async (
    event: React.FormEvent
  ) => {
    event.preventDefault();

    if (!user?.email) {
      addError(
        'Unable to identify your account email.'
      );
      return;
    }

    if (
      !passwordData.current_password ||
      !passwordData.new_password ||
      !passwordData.confirm_password
    ) {
      addError(
        'Please complete all password fields.'
      );
      return;
    }

    if (
      passwordData.new_password.length < 8
    ) {
      addError(
        'New password must be at least 8 characters.'
      );
      return;
    }

    if (
      passwordData.new_password !==
      passwordData.confirm_password
    ) {
      addError(
        'New passwords do not match.'
      );
      return;
    }

    if (
      passwordData.current_password ===
      passwordData.new_password
    ) {
      addError(
        'Your new password must be different from your current password.'
      );
      return;
    }

    setIsChangingPassword(true);

    try {
      // Verify the current password first.
      const {
        error: verifyError,
      } = await supabase.auth.signInWithPassword(
        {
          email: user.email,
          password:
            passwordData.current_password,
        }
      );

      if (verifyError) {
        throw new Error(
          'Current password is incorrect.'
        );
      }

      const {
        error: updateError,
      } = await supabase.auth.updateUser({
        password:
          passwordData.new_password,
      });

      if (updateError) {
        throw updateError;
      }

      addSuccess(
        'Password updated successfully!'
      );

      setPasswordData({
        current_password: '',
        new_password: '',
        confirm_password: '',
      });
    } catch (error: unknown) {
      console.error(
        'Error updating password:',
        error
      );

      addError(
        error instanceof Error
          ? error.message
          : 'Failed to update password.'
      );
    } finally {
      setIsChangingPassword(false);
    }
  };

  // ============================================
  // ACCOUNT DELETION
  // ============================================

  const handleDeleteAccount = async () => {
    if (!user) {
      addError(
        'You must be signed in to delete your account.'
      );
      return;
    }

    if (
      deleteConfirmText !== 'DELETE'
    ) {
      addError(
        'Please type DELETE to confirm.'
      );
      return;
    }

    setIsDeletingAccount(true);

    try {
      const {
        error: deleteError,
      } = await supabase
        .from('profiles')
        .delete()
        .eq('id', user.id);

      if (deleteError) {
        throw deleteError;
      }

      await signOut();

      addSuccess(
        'Account deleted successfully.'
      );

      router.push('/');
    } catch (error: unknown) {
      console.error(
        'Error deleting account:',
        error
      );

      addError(
        error instanceof Error
          ? error.message
          : 'Failed to delete account.'
      );

      setIsDeletingAccount(false);
    }
  };

  // ============================================
  // LOADING
  // ============================================

  if (isLoading || authLoading) {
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
            <Skeleton className="hidden h-[500px] rounded-2xl bg-card/40 lg:block" />

            <Skeleton className="h-[650px] rounded-2xl bg-card/40 lg:col-span-3" />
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

        <div className="absolute bottom-[-12rem] right-1/3 h-96 w-96 rounded-full bg-primary/5 blur-3xl" />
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
                  security, appearance,
                  and regional preferences.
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
                        fetchProfile(true);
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

        {/* MOBILE NAVIGATION */}
        <div className="mb-6 lg:hidden">
          <SectionNav
            sections={sections}
            activeSection={activeSection}
            onSectionChange={setActiveSection}
          />
        </div>

        {/* MAIN LAYOUT */}
        <div className="grid items-start gap-6 lg:grid-cols-4 xl:gap-8">
          {/* SIDEBAR */}
          <aside className="hidden lg:col-span-1 lg:block">
            <SectionNav
              sections={sections}
              activeSection={activeSection}
              onSectionChange={setActiveSection}
            />
          </aside>

          {/* MAIN */}
          <main className="min-w-0 lg:col-span-3">
            {/* ========================================
                PROFILE
            ======================================== */}

            {activeSection === 'profile' && (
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
                          onChange={(event) =>
                            handleChange(
                              'full_name',
                              event.target.value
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
                          onChange={(event) =>
                            handleChange(
                              'username',
                              event.target.value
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
                        value={settings.email}
                        disabled
                        className="h-11 cursor-not-allowed rounded-xl border-border/40 bg-muted/40 text-muted-foreground"
                      />

                      <p className="text-[11px] leading-relaxed text-muted-foreground/70">
                        Your email is managed by
                        your authentication
                        provider.
                      </p>
                    </div>

                    <div className="space-y-2">
                      <FieldLabel>
                        Bio
                      </FieldLabel>

                      <textarea
                        value={settings.bio}
                        onChange={(event) =>
                          handleChange(
                            'bio',
                            event.target.value
                          )
                        }
                        className="min-h-[120px] w-full resize-y rounded-xl border border-border/50 bg-background/50 px-3.5 py-3 text-sm outline-none transition-all placeholder:text-muted-foreground/50 focus:border-primary/50 focus:ring-2 focus:ring-primary/20"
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
                            onChange={(event) =>
                              handleChange(
                                'country',
                                event.target.value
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
                          onChange={(event) =>
                            handleChange(
                              'city',
                              event.target.value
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
                          onChange={(event) =>
                            handleChange(
                              'current_occupation',
                              event.target.value
                            )
                          }
                          placeholder="e.g. Frontend Engineer"
                          className="h-11 rounded-xl border-border/50 bg-background/50"
                        />
                      </div>

                      <div className="space-y-2">
                        <FieldLabel>
                          Employer /
                          Organization
                        </FieldLabel>

                        <div className="relative">
                          <Building2 className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

                          <Input
                            value={
                              settings.employer
                            }
                            onChange={(event) =>
                              handleChange(
                                'employer',
                                event.target.value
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
                            onChange={(event) =>
                              handleChange(
                                'linkedin_url',
                                event.target.value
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
                            onChange={(event) =>
                              handleChange(
                                'github_url',
                                event.target.value
                              )
                            }
                            placeholder="https://github.com/..."
                            className="h-11 rounded-xl border-border/50 bg-background/50 pl-9 text-xs"
                          />
                        </div>
                      </div>

                      <div className="space-y-2">
                        <FieldLabel>
                          Website /
                          Portfolio
                        </FieldLabel>

                        <div className="relative">
                          <LinkIcon className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

                          <Input
                            value={
                              settings.website_url
                            }
                            onChange={(event) =>
                              handleChange(
                                'website_url',
                                event.target.value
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

                <SettingsCard
                  icon={
                    <Briefcase className="h-5 w-5" />
                  }
                  title="Education"
                  description="Add your educational background and field of study."
                >
                  <div className="grid gap-4 md:grid-cols-3">
                    <div className="space-y-2">
                      <FieldLabel>
                        Highest Education
                      </FieldLabel>

                      <Input
                        value={
                          settings.highest_education
                        }
                        onChange={(event) =>
                          handleChange(
                            'highest_education',
                            event.target.value
                          )
                        }
                        placeholder="e.g. Bachelor's Degree"
                        className="h-11 rounded-xl border-border/50 bg-background/50"
                      />
                    </div>

                    <div className="space-y-2">
                      <FieldLabel>
                        Field of Study
                      </FieldLabel>

                      <Input
                        value={
                          settings.field_of_study
                        }
                        onChange={(event) =>
                          handleChange(
                            'field_of_study',
                            event.target.value
                          )
                        }
                        placeholder="e.g. Computer Science"
                        className="h-11 rounded-xl border-border/50 bg-background/50"
                      />
                    </div>

                    <div className="space-y-2">
                      <FieldLabel>
                        School
                      </FieldLabel>

                      <Input
                        value={
                          settings.school
                        }
                        onChange={(event) =>
                          handleChange(
                            'school',
                            event.target.value
                          )
                        }
                        placeholder="University / Institution"
                        className="h-11 rounded-xl border-border/50 bg-background/50"
                      />
                    </div>
                  </div>
                </SettingsCard>
              </div>
            )}

            {/* ========================================
                NOTIFICATIONS
            ======================================== */}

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
                        'Alerts when jobs matching your background are posted',
                    },
                    {
                      key: 'application_updates',
                      title:
                        'Application Status Updates',
                      desc:
                        'Updates regarding submitted job applications',
                    },
                    {
                      key: 'saved_job_alerts',
                      title:
                        'Saved Job Changes',
                      desc:
                        'Notifications when saved positions expire or change',
                    },
                    {
                      key: 'talent_pool_invites',
                      title:
                        'Talent Pool Invites',
                      desc:
                        'Alerts when recruiters or hiring managers reach out',
                    },
                    {
                      key: 'academy_updates',
                      title:
                        'Academy & Learning Content',
                      desc:
                        'Updates about courses, certifications, and workshops',
                    },
                    {
                      key: 'marketing_emails',
                      title:
                        'Marketing & Newsletter',
                      desc:
                        'Occasional product news and feature announcements',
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
                        description={desc}
                      >
                        <GlassSwitch
                          checked={
                            Boolean(
                              settings[
                                key as keyof SettingsState
                              ]
                            )
                          }
                          onChange={() =>
                            handleChange(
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

            {/* ========================================
                PRIVACY
            ======================================== */}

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
                        'Make your profile accessible through public profile pages',
                    },
                    {
                      key: 'opt_in_talent_pool',
                      title:
                        'Opt-in to Talent Pool',
                      desc:
                        'Allow verified employers to discover and contact you',
                    },
                    {
                      key: 'show_email',
                      title:
                        'Display Email Publicly',
                      desc:
                        'Show your email address on your public profile',
                    },
                    {
                      key: 'show_location',
                      title:
                        'Display Location',
                      desc:
                        'Show your city and country on your public profile',
                    },
                    {
                      key: 'show_experience',
                      title:
                        'Display Experience Level',
                      desc:
                        'Show your professional experience level',
                    },
                    {
                      key: 'show_skills',
                      title:
                        'Display Skills',
                      desc:
                        'Show your skills on recruiter searches and profile cards',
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
                        description={desc}
                      >
                        <GlassSwitch
                          checked={
                            Boolean(
                              settings[
                                key as keyof SettingsState
                              ]
                            )
                          }
                          onChange={() =>
                            handleChange(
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

            {/* ========================================
                SECURITY
            ======================================== */}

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
                      description="Enable an additional authentication layer for your account"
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
                      title="New Login Email Alerts"
                      description="Receive alerts when a new login is detected"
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
                      description="Allow account sessions and trusted devices to be managed"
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

                    <div className="border-t border-border/20 pt-5">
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
                            24 Hours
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
                            showPassword
                              ? 'text'
                              : 'password'
                          }
                          value={
                            passwordData.current_password
                          }
                          onChange={(
                            event
                          ) =>
                            setPasswordData(
                              (previous) => ({
                                ...previous,
                                current_password:
                                  event.target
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
                            setShowPassword(
                              (value) =>
                                !value
                            )
                          }
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                        >
                          {showPassword ? (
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
                            onChange={(
                              event
                            ) =>
                              setPasswordData(
                                (previous) => ({
                                  ...previous,
                                  new_password:
                                    event.target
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
                                (value) =>
                                  !value
                              )
                            }
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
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
                            onChange={(
                              event
                            ) =>
                              setPasswordData(
                                (previous) => ({
                                  ...previous,
                                  confirm_password:
                                    event.target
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
                                (value) =>
                                  !value
                              )
                            }
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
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

            {/* ========================================
                APPEARANCE
            ======================================== */}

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
                              handleChange(
                                'theme_mode',
                                mode.id as ThemeMode
                              )
                            }
                            className={cn(
                              'flex min-h-[90px] flex-col items-center justify-center rounded-xl border-2 bg-background/30 p-3 backdrop-blur-md transition-all',
                              settings.theme_mode ===
                                mode.id
                                ? 'border-primary bg-primary/10 text-primary shadow-md shadow-primary/10'
                                : 'border-border/40 text-muted-foreground hover:border-primary/40 hover:text-foreground'
                            )}
                          >
                            {mode.icon}

                            <span className="text-xs font-semibold">
                              {mode.label}
                            </span>
                          </button>
                        )
                      )}
                    </div>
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
                        ] as FontSize[]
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

                  <div className="flex flex-col gap-3 border-t border-border/20 pt-6 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="text-sm font-semibold">
                        Compact Dashboard
                        View
                      </p>

                      <p className="mt-0.5 text-xs text-muted-foreground">
                        Reduce spacing across
                        dashboard listings and
                        tables.
                      </p>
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

            {/* ========================================
                LANGUAGE
            ======================================== */}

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
                      onValueChange={(
                        value
                      ) =>
                        handleChange(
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
                          (language) => (
                            <SelectItem
                              key={
                                language.value
                              }
                              value={
                                language.value
                              }
                            >
                              {
                                language.label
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
                      onValueChange={(
                        value
                      ) =>
                        handleChange(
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
                          (timezone) => (
                            <SelectItem
                              key={
                                timezone.value
                              }
                              value={
                                timezone.value
                              }
                            >
                              {
                                timezone.label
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
                      onValueChange={(
                        value
                      ) =>
                        handleChange(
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
                      onValueChange={(
                        value
                      ) =>
                        handleChange(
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
                          (currency) => (
                            <SelectItem
                              key={
                                currency.value
                              }
                              value={
                                currency.value
                              }
                            >
                              {
                                currency.label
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

            {/* ========================================
                DANGER ZONE
            ======================================== */}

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
                        Permanently remove
                        your profile and
                        associated account
                        data.
                      </p>
                    </div>

                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() =>
                        setShowDeleteConfirm(
                          (value) =>
                            !value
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

                      <div className="space-y-3 border-t border-border/20 pt-3">
                        <Input
                          value={
                            deleteConfirmText
                          }
                          onChange={(event) =>
                            setDeleteConfirmText(
                              event.target
                                .value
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
                              Permanently Delete
                              Account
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
          SAVE DIALOG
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
              Are you sure you want to save
              your settings changes?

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
// PAGE EXPORT
// ============================================

export default function SettingsPage() {
  return (
    <ErrorBoundary
      variant="hero"
      showReport={true}
      onError={(error) => {
        console.error(
          'Settings page error:',
          error
        );
      }}
      onReset={() => {
        if (
          typeof window !==
          'undefined'
        ) {
          window.location.reload();
        }
      }}
    >
      <SettingsContent />
    </ErrorBoundary>
  );
}