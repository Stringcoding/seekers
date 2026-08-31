'use client';

import {
  useState,
  useEffect,
  useCallback,
  useMemo,
  useRef,
  type ReactNode,
  type ChangeEvent,
} from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';

import {
  Bookmark,
  User,
  MapPin,
  Briefcase,
  Globe,
  Edit3,
  Save,
  X,
  Sparkles,
  Shield,
  Clock,
  Calendar,
  Loader2,
  Share2,
  CheckCircle2,
  Code2,
  Languages,
  Plus,
  ExternalLink,
  Sliders,
  Award,
  Target,
  Copy,
  Check,
  Camera,
  GraduationCap,
  Mail,
} from 'lucide-react';

import {
  FaGithub,
  FaLinkedin,
  FaTwitter,
} from 'react-icons/fa';

import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { Separator } from '@/components/ui/separator';

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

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
import { useCountry } from '@/providers/country-provider';
import { ErrorBoundary } from '@/components/shared/error-boundary';

// ============================================================
// SUPABASE CLIENT - Stable reference outside component
// ============================================================

const supabase = createClient();

/* =========================================================
   TYPES
========================================================= */

interface Profile {
  id: string;
  full_name: string | null;
  username: string | null;
  avatar_url: string | null;
  bio: string | null;
  country: string | null;
  city: string | null;
  timezone: string | null;
  experience_level: string | null;
  current_occupation: string | null;
  employer: string | null;
  highest_education: string | null;
  field_of_study: string | null;
  school: string | null;
  linkedin_url: string | null;
  github_url: string | null;
  website_url: string | null;
  resume_url: string | null;
  languages: string[];
  skills: string[];
  interests: string[];
  opt_in_talent_pool: boolean;
  is_public: boolean;
  is_verified: boolean;
  email_notifications: boolean;
  job_alerts: boolean;
  last_active_at: string | null;
  created_at: string;
  updated_at: string;
  role: string;
}

interface ProfileStats {
  total_applications: number;
  total_saved_jobs: number;
  total_certificates: number;
  profile_completion: number;
  experience_years: number;
  skills_count: number;
  languages_count: number;
}

interface RpcProfileStats {
  total_applications?: number | string | null;
  total_saved_jobs?: number | string | null;
  total_certificates?: number | string | null;
  profile_completion?: number | string | null;
  experience_years?: number | string | null;
  skills_count?: number | string | null;
  languages_count?: number | string | null;
}

type TabKey =
  | 'overview'
  | 'professional'
  | 'skills'
  | 'settings';

interface FormData {
  full_name: string;
  username: string;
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
  is_public: boolean;
  opt_in_talent_pool: boolean;
}

/* =========================================================
   CONSTANTS
========================================================= */

const EXPERIENCE_LEVEL_OPTIONS = [
  { value: 'entry', label: 'Entry Level' },
  { value: 'mid', label: 'Mid Level' },
  { value: 'senior', label: 'Senior Level' },
  { value: 'lead', label: 'Team Lead' },
  {
    value: 'director',
    label: 'Director / Executive',
  },
];

const EDUCATION_OPTIONS = [
  {
    value: 'high_school',
    label: 'High School Diploma',
  },
  {
    value: 'associate',
    label: 'Associate Degree',
  },
  {
    value: 'bachelor',
    label: 'Bachelor&apos;s Degree',
  },
  {
    value: 'master',
    label: 'Master&apos;s Degree',
  },
  {
    value: 'phd',
    label: 'PhD / Doctorate',
  },
  {
    value: 'certification',
    label: 'Professional Certification',
  },
];

const COUNTRY_OPTIONS = [
  'Nigeria',
  'United States',
  'United Kingdom',
  'Canada',
  'India',
  'Germany',
  'Philippines',
  'Brazil',
  'Australia',
  'Kenya',
  'South Africa',
  'Mexico',
  'Spain',
  'France',
  'Italy',
  'Netherlands',
  'Sweden',
  'Norway',
  'Denmark',
  'Finland',
  'Poland',
  'Ukraine',
  'Romania',
  'Bulgaria',
  'Greece',
  'Turkey',
  'Israel',
  'United Arab Emirates',
  'Saudi Arabia',
  'Singapore',
  'Malaysia',
  'Indonesia',
  'Vietnam',
  'Thailand',
  'Pakistan',
  'Bangladesh',
  'Egypt',
  'Morocco',
  'Tunisia',
  'Algeria',
  'Ghana',
  'Cameroon',
  'Uganda',
  'Tanzania',
  'Zimbabwe',
  'New Zealand',
  'Ireland',
  'Portugal',
  'Switzerland',
  'Austria',
  'Belgium',
  'Czech Republic',
  'Hungary',
  'Slovakia',
];

/* =========================================================
   HELPERS
========================================================= */

function createEmptyFormData(
  defaultCountry = ''
): FormData {
  return {
    full_name: '',
    username: '',
    bio: '',
    country: defaultCountry,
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
  };
}

function profileToFormData(
  profile: Profile,
  defaultCountry = ''
): FormData {
  return {
    full_name: profile.full_name || '',
    username: profile.username || '',
    bio: profile.bio || '',
    country:
      profile.country ||
      defaultCountry ||
      '',
    city: profile.city || '',
    experience_level:
      profile.experience_level || '',
    current_occupation:
      profile.current_occupation || '',
    employer: profile.employer || '',
    highest_education:
      profile.highest_education || '',
    field_of_study:
      profile.field_of_study || '',
    school: profile.school || '',
    linkedin_url:
      profile.linkedin_url || '',
    github_url:
      profile.github_url || '',
    website_url:
      profile.website_url || '',
    languages: Array.isArray(profile.languages)
      ? profile.languages
      : [],
    skills: Array.isArray(profile.skills)
      ? profile.skills
      : [],
    interests: Array.isArray(profile.interests)
      ? profile.interests
      : [],
    email_notifications:
      profile.email_notifications !== false,
    job_alerts:
      profile.job_alerts !== false,
    is_public:
      profile.is_public !== false,
    opt_in_talent_pool:
      profile.opt_in_talent_pool === true,
  };
}

function formatDate(
  date: string | Date | null | undefined
): string {
  if (!date) return 'Recently';

  try {
    const parsed =
      typeof date === 'string'
        ? new Date(date)
        : date;

    if (Number.isNaN(parsed.getTime())) {
      return 'Recently';
    }

    return new Intl.DateTimeFormat(
      'en-US',
      {
        year: 'numeric',
        month: 'long',
      }
    ).format(parsed);
  } catch {
    return 'Recently';
  }
}

function getInitials(
  name: string | null | undefined
): string {
  if (!name) return 'U';

  return name
    .split(' ')
    .filter(Boolean)
    .map((word) => word[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

function getExperienceYears(
  experienceLevel:
    | string
    | null
    | undefined
): number {
  const map: Record<string, number> = {
    entry: 1,
    mid: 3,
    senior: 6,
    lead: 9,
    director: 12,
  };

  if (!experienceLevel) return 0;

  return map[experienceLevel] || 0;
}

function calculateProfileCompletion(
  profile: Profile | null
): number {
  if (!profile) return 0;

  const fields = [
    profile.full_name,
    profile.username,
    profile.bio,
    profile.country,
    profile.city,
    profile.experience_level,
    profile.current_occupation,
    profile.highest_education,
    profile.linkedin_url ||
      profile.github_url ||
      profile.website_url,
  ];

  const filled = fields.filter(
    (field) =>
      typeof field === 'string'
        ? field.trim().length > 0
        : Boolean(field)
  ).length;

  return Math.round(
    (filled / fields.length) * 100
  );
}

function normalizeCountryName(
  country: unknown
): string {
  if (typeof country === 'string') {
    return country;
  }

  if (
    country &&
    typeof country === 'object' &&
    'name' in country
  ) {
    const name = (
      country as {
        name?: unknown;
      }
    ).name;

    return typeof name === 'string'
      ? name
      : '';
  }

  return '';
}

/* =========================================================
   REUSABLE COMPONENTS
========================================================= */

interface SectionHeaderProps {
  icon: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
}

function SectionHeader({
  icon,
  title,
  description,
  action,
}: SectionHeaderProps) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
          {icon}
        </div>

        <div className="min-w-0">
          <h2 className="text-lg font-bold tracking-tight sm:text-xl">
            {title}
          </h2>

          {description && (
            <p className="mt-1 text-sm text-muted-foreground">
              {description}
            </p>
          )}
        </div>
      </div>

      {action}
    </div>
  );
}

interface StatCardProps {
  label: string;
  value: string | number;
  icon: ReactNode;
  color: string;
  onClick?: () => void;
}

function StatCard({
  label,
  value,
  icon,
  color,
  onClick,
}: StatCardProps) {
  return (
    <Card
      onClick={onClick}
      className={cn(
        'relative overflow-hidden p-4 sm:p-5',
        'bg-card/80 backdrop-blur-xl',
        'border-border/50',
        'shadow-sm transition-all duration-300',
        'hover:-translate-y-1 hover:border-primary/20 hover:shadow-lg',
        onClick && 'cursor-pointer'
      )}
    >
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-xs font-medium text-muted-foreground">
            {label}
          </p>

          <p className="mt-1 text-xl font-bold sm:text-2xl">
            {value}
          </p>
        </div>

        <div
          className={cn(
            'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl sm:h-11 sm:w-11',
            color
          )}
        >
          {icon}
        </div>
      </div>
    </Card>
  );
}

interface InfoRowProps {
  label: string;
  value: string | null | undefined;
  icon?: ReactNode;
}

function InfoRow({
  label,
  value,
  icon,
}: InfoRowProps) {
  if (!value) return null;

  return (
    <div className="flex items-center justify-between gap-4 border-b border-border/30 py-3 last:border-0">
      <span className="flex min-w-0 items-center gap-2 text-sm text-muted-foreground">
        {icon}
        <span className="truncate">
          {label}
        </span>
      </span>

      <span className="max-w-[55%] truncate text-right text-sm font-medium text-foreground">
        {value}
      </span>
    </div>
  );
}

interface TagListProps {
  items: string[];
  variant?: 'primary' | 'outline' | 'muted';
  icon?: ReactNode;
}

function TagList({
  items,
  variant = 'primary',
  icon,
}: TagListProps) {
  if (!items.length) {
    return (
      <p className="text-sm italic text-muted-foreground">
        Nothing added yet.
      </p>
    );
  }

  return (
    <div className="flex flex-wrap gap-2">
      {items.map((item) => (
        <Badge
          key={item}
          variant={
            variant === 'outline'
              ? 'outline'
              : 'secondary'
          }
          className={cn(
            'px-3 py-1.5 text-sm font-medium',
            variant === 'primary' &&
              'border-primary/20 bg-primary/10 text-primary',
            variant === 'muted' &&
              'bg-muted/50 text-foreground'
          )}
        >
          {icon}
          {item}
        </Badge>
      ))}
    </div>
  );
}

/* =========================================================
   PROFILE CONTENT
========================================================= */

function ProfileContent() {
  const router = useRouter();

  const {
    user,
    loading: authLoading,
  } = useAuth();

  const {
    addError,
    addSuccess,
  } = useToast();

  const countryContext = useCountry();

  /*
   * IMPORTANT:
   *
   * useCountry() returns a context with selectedCountry.
   * Normalize it to a string once.
   */
  const defaultCountryName = useMemo(
    () =>
      normalizeCountryName(
        countryContext?.selectedCountry
      ),
    [countryContext?.selectedCountry]
  );

  /*
   * Toast refs prevent provider function identity
   * changes from triggering profile fetches.
   */
  const addErrorRef =
    useRef(addError);

  const addSuccessRef =
    useRef(addSuccess);

  useEffect(() => {
    addErrorRef.current = addError;
  }, [addError]);

  useEffect(() => {
    addSuccessRef.current =
      addSuccess;
  }, [addSuccess]);

  /* =======================================================
     STATE
  ======================================================= */

  const [profile, setProfile] =
    useState<Profile | null>(null);

  const [userPlatforms, setUserPlatforms] =
    useState<string[]>([]);

  const [stats, setStats] =
    useState<ProfileStats | null>(null);

  const [isLoading, setIsLoading] =
    useState(true);

  const [isEditing, setIsEditing] =
    useState(false);

  const [isSaving, setIsSaving] =
    useState(false);

  const [activeTab, setActiveTab] =
    useState<TabKey>('overview');

  const [showShareDialog, setShowShareDialog] =
    useState(false);

  const [formData, setFormData] =
    useState<FormData>(() =>
      createEmptyFormData(
        defaultCountryName
      )
    );

  const [skillInput, setSkillInput] =
    useState('');

  const [languageInput, setLanguageInput] =
    useState('');

  const [interestInput, setInterestInput] =
    useState('');

  // Ref to track if initial load has been done
  const initialLoadDone = useRef(false);

  /* =======================================================
     AUTH REDIRECT
  ======================================================= */

  useEffect(() => {
    if (!authLoading && !user) {
      router.replace('/sign-in');
    }
  }, [
    authLoading,
    user,
    router,
  ]);

  /* =======================================================
     FETCH PROFILE
  ======================================================= */

  const fetchProfileData =
    useCallback(async () => {
      const userId = user?.id;

      // Guard: no user ID means we can't fetch
      if (!userId) {
        return;
      }

      setIsLoading(true);

      try {
        /* ---------------------------------------------------
           PROFILE
        --------------------------------------------------- */

        const {
          data: profileData,
          error: profileError,
        } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', userId)
          .maybeSingle();

        if (profileError) {
          throw profileError;
        }

        const normalizedProfile =
          profileData as Profile | null;

        setProfile(normalizedProfile);

        /* ---------------------------------------------------
           FORM
        --------------------------------------------------- */

        if (normalizedProfile) {
          setFormData(
            profileToFormData(
              normalizedProfile,
              defaultCountryName
            )
          );
        } else {
          setFormData(
            createEmptyFormData(
              defaultCountryName
            )
          );
        }

        /* ---------------------------------------------------
           USER PLATFORMS
        --------------------------------------------------- */

        const {
          data: platformsData,
          error: platformsError,
        } = await supabase
          .from('user_platforms')
          .select('platform_name')
          .eq('user_id', userId);

        if (platformsError) {
          console.warn(
            'Could not load user platforms:',
            platformsError
          );

          setUserPlatforms([]);
        } else {
          const platformNames =
            (platformsData || [])
              .map(
                (platform) =>
                  platform.platform_name
              )
              .filter(
                (
                  platform
                ): platform is string =>
                  typeof platform ===
                    'string' &&
                  platform.trim().length > 0
              );

          setUserPlatforms(
            platformNames
          );
        }

        /* ---------------------------------------------------
           PROFILE STATS RPC
        --------------------------------------------------- */

        const {
          data: statsData,
          error: statsError,
        } = await supabase.rpc(
          'get_profile_stats',
          {
            p_user_id: userId,
          }
        );

        /*
         * If RPC fails, use direct count queries.
         */
        if (
          statsError ||
          !statsData ||
          (Array.isArray(statsData) &&
            statsData.length === 0)
        ) {
          if (statsError) {
            console.warn(
              'get_profile_stats RPC failed. Using fallback:',
              statsError
            );
          }

          const [
            applicationsResult,
            savedJobsResult,
            certificatesResult,
          ] = await Promise.all([
            supabase
              .from('applications')
              .select('*', {
                count: 'exact',
                head: true,
              })
              .eq('user_id', userId),

            supabase
              .from('saved_jobs')
              .select('*', {
                count: 'exact',
                head: true,
              })
              .eq('user_id', userId),

            supabase
              .from(
                'academy_certificates'
              )
              .select('*', {
                count: 'exact',
                head: true,
              })
              .eq('user_id', userId),
          ]);

          const completion =
            calculateProfileCompletion(
              normalizedProfile
            );

          setStats({
            total_applications:
              applicationsResult.count ||
              0,

            total_saved_jobs:
              savedJobsResult.count || 0,

            total_certificates:
              certificatesResult.count ||
              0,

            profile_completion:
              completion,

            experience_years:
              getExperienceYears(
                normalizedProfile?.experience_level
              ),

            skills_count:
              normalizedProfile?.skills
                ?.length || 0,

            languages_count:
              normalizedProfile?.languages
                ?.length || 0,
          });
        } else {
          const rpcStats =
            (Array.isArray(statsData)
              ? statsData[0]
              : statsData) as RpcProfileStats | null;

          setStats({
            total_applications:
              Number(
                rpcStats?.total_applications ??
                  0
              ),

            total_saved_jobs:
              Number(
                rpcStats?.total_saved_jobs ??
                  0
              ),

            total_certificates:
              Number(
                rpcStats?.total_certificates ??
                  0
              ),

            profile_completion:
              Number(
                rpcStats?.profile_completion ??
                  calculateProfileCompletion(
                    normalizedProfile
                  )
              ),

            experience_years:
              Number(
                rpcStats?.experience_years ??
                  getExperienceYears(
                    normalizedProfile?.experience_level
                  )
              ),

            skills_count:
              Number(
                rpcStats?.skills_count ??
                  normalizedProfile?.skills
                    ?.length ??
                  0
              ),

            languages_count:
              Number(
                rpcStats?.languages_count ??
                  normalizedProfile?.languages
                    ?.length ??
                  0
              ),
          });
        }
      } catch (error) {
        console.error(
          'Error fetching profile:',
          error
        );

        addErrorRef.current(
          'Failed to load profile. Please try again.'
        );
      } finally {
        setIsLoading(false);
      }
    }, [
      user?.id,
      defaultCountryName,
    ]);

  /* =======================================================
     FETCH EFFECT
  ======================================================= */

  useEffect(() => {
    // Don't fetch if authentication is still loading
    if (authLoading) {
      return;
    }

    // No user - redirect is handled by the auth effect above
    if (!user?.id) {
      return;
    }

    // Only fetch profile data once
    if (!initialLoadDone.current) {
      initialLoadDone.current = true;
      void fetchProfileData();
    }
  }, [
    authLoading,
    user?.id,
    fetchProfileData,
  ]);

  /* =======================================================
     FORM HANDLERS
  ======================================================= */

  const handleInputChange = <
    K extends keyof FormData
  >(
    field: K,
    value: FormData[K]
  ) => {
    setFormData((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const handleAddTag = (
    field:
      | 'skills'
      | 'languages'
      | 'interests',
    inputValue: string,
    clearInput: (
      value: string
    ) => void
  ) => {
    const trimmed =
      inputValue.trim();

    if (!trimmed) {
      return;
    }

    setFormData((previous) => {
      const current =
        previous[field];

      const alreadyExists =
        current.some(
          (item) =>
            item.toLowerCase() ===
            trimmed.toLowerCase()
        );

      if (alreadyExists) {
        return previous;
      }

      return {
        ...previous,
        [field]: [
          ...current,
          trimmed,
        ],
      };
    });

    clearInput('');
  };

  const handleRemoveTag = (
    field:
      | 'skills'
      | 'languages'
      | 'interests',
    tagToRemove: string
  ) => {
    setFormData((previous) => ({
      ...previous,
      [field]: previous[field].filter(
        (tag) =>
          tag !== tagToRemove
      ),
    }));
  };

  /* =======================================================
     START EDITING
  ======================================================= */

  const handleStartEditing =
    () => {
      if (profile) {
        setFormData(
          profileToFormData(
            profile,
            defaultCountryName
          )
        );
      } else {
        setFormData(
          createEmptyFormData(
            defaultCountryName
          )
        );
      }

      setSkillInput('');
      setLanguageInput('');
      setInterestInput('');
      setIsEditing(true);
    };

  /* =======================================================
     CANCEL EDITING
  ======================================================= */

  const handleCancelEditing =
    () => {
      if (profile) {
        setFormData(
          profileToFormData(
            profile,
            defaultCountryName
          )
        );
      } else {
        setFormData(
          createEmptyFormData(
            defaultCountryName
          )
        );
      }

      setSkillInput('');
      setLanguageInput('');
      setInterestInput('');

      setIsEditing(false);
    };

  /* =======================================================
     SAVE PROFILE
  ======================================================= */

  const handleSaveProfile =
    async () => {
      if (!user?.id) {
        addErrorRef.current(
          'You must be signed in to update your profile.'
        );

        return;
      }

      if (isSaving) {
        return;
      }

      setIsSaving(true);

      try {
        const payload = {
          id: user.id,

          full_name:
            formData.full_name.trim() ||
            null,

          username:
            formData.username.trim() ||
            null,

          bio:
            formData.bio.trim() ||
            null,

          country:
            formData.country.trim() ||
            null,

          city:
            formData.city.trim() ||
            null,

          experience_level:
            formData.experience_level ||
            null,

          current_occupation:
            formData.current_occupation.trim() ||
            null,

          employer:
            formData.employer.trim() ||
            null,

          highest_education:
            formData.highest_education ||
            null,

          field_of_study:
            formData.field_of_study.trim() ||
            null,

          school:
            formData.school.trim() ||
            null,

          linkedin_url:
            formData.linkedin_url.trim() ||
            null,

          github_url:
            formData.github_url.trim() ||
            null,

          website_url:
            formData.website_url.trim() ||
            null,

          languages:
            formData.languages,

          skills:
            formData.skills,

          interests:
            formData.interests,

          email_notifications:
            formData.email_notifications,

          job_alerts:
            formData.job_alerts,

          is_public:
            formData.is_public,

          opt_in_talent_pool:
            formData.opt_in_talent_pool,

          updated_at:
            new Date().toISOString(),
        };

        const {
          data: savedProfile,
          error,
        } = await supabase
          .from('profiles')
          .upsert(payload, {
            onConflict: 'id',
          })
          .select('*')
          .single();

        if (error) {
          throw error;
        }

        const normalizedSavedProfile =
          savedProfile as Profile;

        /*
         * Update local state immediately.
         */
        setProfile(
          normalizedSavedProfile
        );

        setFormData(
          profileToFormData(
            normalizedSavedProfile,
            defaultCountryName
          )
        );

        /*
         * Recalculate visible statistics locally.
         * This avoids an unnecessary second profile
         * request after saving.
         */
        setStats((previous) => ({
          total_applications:
            previous?.total_applications ||
            0,

          total_saved_jobs:
            previous?.total_saved_jobs ||
            0,

          total_certificates:
            previous?.total_certificates ||
            0,

          profile_completion:
            calculateProfileCompletion(
              normalizedSavedProfile
            ),

          experience_years:
            getExperienceYears(
              normalizedSavedProfile.experience_level
            ),

          skills_count:
            normalizedSavedProfile.skills
              ?.length || 0,

          languages_count:
            normalizedSavedProfile.languages
              ?.length || 0,
        }));

        setIsEditing(false);

        addSuccessRef.current(
          'Profile updated successfully! 🎉'
        );
      } catch (error) {
        console.error(
          'Error saving profile:',
          error
        );

        const message =
          error instanceof Error
            ? error.message
            : 'Failed to save profile.';

        console.error(
          'Profile save details:',
          message
        );

        addErrorRef.current(
          'Failed to save profile. Please check your profile fields and try again.'
        );
      } finally {
        setIsSaving(false);
      }
    };

  /* =======================================================
     AVATAR UPLOAD - ✅ FIXED: Better error handling and refresh
  ======================================================= */

  const handleAvatarUpload =
    async (
      event: ChangeEvent<HTMLInputElement>
    ) => {
      const file =
        event.target.files?.[0];

      if (!file || !user?.id) {
        return;
      }

      const validTypes = [
        'image/jpeg',
        'image/png',
        'image/webp',
        'image/gif',
      ];

      if (
        !validTypes.includes(
          file.type
        )
      ) {
        addErrorRef.current(
          'Please upload a valid image (JPEG, PNG, WebP, or GIF).'
        );

        event.target.value = '';
        return;
      }

      const maxSize =
        5 * 1024 * 1024;

      if (file.size > maxSize) {
        addErrorRef.current(
          'Image must be less than 5MB.'
        );

        event.target.value = '';
        return;
      }

      setIsSaving(true);

      try {
        const bucketName =
          'avatars';

        const extension =
          file.name
            .split('.')
            .pop()
            ?.toLowerCase() ||
          'jpg';

        const filePath =
          `${user.id}/${Date.now()}.${extension}`;

        const {
          error: uploadError,
        } = await supabase.storage
          .from(bucketName)
          .upload(
            filePath,
            file,
            {
              cacheControl: '3600',
              upsert: true,
            }
          );

        if (uploadError) {
          throw uploadError;
        }

        // ✅ FIX: Get public URL with proper timestamp to bust cache
        const {
          data: publicUrlData,
        } = supabase.storage
          .from(bucketName)
          .getPublicUrl(
            filePath
          );

        // ✅ FIX: Add cache-busting timestamp to URL
        const avatarUrl =
          publicUrlData.publicUrl +
          `?t=${Date.now()}`;

        const {
          data: updatedProfile,
          error: updateError,
        } = await supabase
          .from('profiles')
          .update({
            avatar_url:
              avatarUrl,
            updated_at:
              new Date().toISOString(),
          })
          .eq('id', user.id)
          .select('*')
          .single();

        if (updateError) {
          throw updateError;
        }

        const normalizedProfile =
          updatedProfile as Profile;

        // ✅ FIX: Update both profile and formData with the new avatar URL
        setProfile(
          normalizedProfile
        );

        setFormData(
          profileToFormData(
            normalizedProfile,
            defaultCountryName
          )
        );

        // ✅ FIX: Force a re-render by updating a state that triggers UI refresh
        setIsSaving(false);
        
        addSuccessRef.current(
          'Profile photo updated successfully! 🎉'
        );

        // ✅ FIX: Refresh the page data to ensure everything is in sync
        await fetchProfileData();

      } catch (error) {
        console.error(
          'Error uploading avatar:',
          error
        );

        addErrorRef.current(
          error instanceof Error
            ? error.message
            : 'Failed to upload avatar.'
        );
      } finally {
        setIsSaving(false);
        event.target.value = '';
      }
    };

  /* =======================================================
     SHARE
  ======================================================= */

  const getProfileUrl =
    useCallback(() => {
      if (
        typeof window ===
        'undefined'
      ) {
        return '';
      }

      const identifier =
        profile?.username ||
        user?.id ||
        '';

      return `${window.location.origin}/profile/${identifier}`;
    }, [
      profile?.username,
      user?.id,
    ]);

  const handleShare = () => {
    setShowShareDialog(true);
  };

  const copyProfileLink =
    async () => {
      try {
        const url =
          getProfileUrl();

        if (!url) {
          return;
        }

        await navigator.clipboard.writeText(
          url
        );

        addSuccessRef.current(
          'Profile link copied to clipboard!'
        );

        setShowShareDialog(false);
      } catch (error) {
        console.error(
          'Copy profile link failed:',
          error
        );

        addErrorRef.current(
          'Unable to copy the profile link.'
        );
      }
    };

  /* =======================================================
     TABS
  ======================================================= */

  const tabs = [
    {
      key: 'overview' as TabKey,
      label: 'Overview',
      icon: User,
    },
    {
      key: 'professional' as TabKey,
      label: 'Experience',
      icon: Briefcase,
    },
    {
      key: 'skills' as TabKey,
      label: 'Skills',
      icon: Code2,
    },
    {
      key: 'settings' as TabKey,
      label: 'Settings',
      icon: Sliders,
    },
  ];

  /* =======================================================
     LOADING
  ======================================================= */

  if (
    authLoading ||
    isLoading
  ) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 sm:py-10 lg:px-8">
          <Skeleton className="h-72 w-full rounded-3xl" />

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <Skeleton className="h-105 rounded-2xl lg:col-span-4" />

            <Skeleton className="h-155 rounded-2xl lg:col-span-8" />
          </div>
        </div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  /* =======================================================
     MAIN PAGE
  ======================================================= */

  return (
    <main className="min-h-screen bg-background">
      <div className="container mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-10 lg:px-8">

        {/* =================================================
            PROFILE HERO
        ================================================= */}

        <Card className="relative overflow-hidden rounded-3xl border-border/50 bg-card/80 shadow-xl backdrop-blur-xl">
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-primary/10 blur-3xl" />
            <div className="absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-blue-500/10 blur-3xl" />
          </div>

          <div className="relative h-32 overflow-hidden sm:h-44 md:h-52">
            <div className="absolute inset-0 bg-linear-to-br from-primary/25 via-primary/10 to-amber-500/10" />

            <div className="absolute inset-0 opacity-40">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(255,255,255,0.15),transparent_25%),radial-gradient(circle_at_80%_30%,rgba(255,255,255,0.1),transparent_20%)]" />
            </div>
          </div>

          <div className="relative px-5 pb-7 sm:px-7 lg:px-8">
            <div className="-mt-16 sm:-mt-20">
              <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">

                {/* IDENTITY */}

                <div className="flex flex-col items-center gap-5 text-center sm:flex-row sm:items-end sm:text-left">

                  {/* AVATAR - ✅ FIXED: Better image handling */}

                  <div className="group relative shrink-0">
                    <div className="flex h-28 w-28 items-center justify-center overflow-hidden rounded-3xl border-4 border-background bg-linear-to-br from-primary to-primary/70 text-3xl font-bold text-primary-foreground shadow-2xl sm:h-32 sm:w-32 sm:text-4xl">
                      {profile?.avatar_url ? (
                        <img
                          src={profile.avatar_url}
                          alt={
                            profile.full_name ||
                            'Profile avatar'
                          }
                          className="h-full w-full object-cover"
                          onError={(e) => {
                            // ✅ FIX: Fallback to initials if image fails to load
                            const target = e.currentTarget;
                            target.style.display = 'none';
                            // Show the fallback text
                            const parent = target.parentElement;
                            if (parent) {
                              const fallback = document.createElement('span');
                              fallback.className = 'text-3xl font-bold';
                              fallback.textContent = getInitials(
                                profile?.full_name ||
                                user.email ||
                                'U'
                              );
                              parent.appendChild(fallback);
                            }
                          }}
                        />
                      ) : (
                        getInitials(
                          profile?.full_name ||
                            user.email ||
                            'U'
                        )
                      )}
                    </div>

                    <label
                      htmlFor="avatar-upload"
                      className="absolute -bottom-1 -right-1 flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-lg transition-transform hover:scale-105"
                    >
                      {isSaving ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Camera className="h-4 w-4" />
                      )}
                    </label>

                    <input
                      id="avatar-upload"
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/gif"
                      className="hidden"
                      onChange={
                        handleAvatarUpload
                      }
                      disabled={isSaving}
                    />

                    {profile?.is_verified && (
                      <span className="absolute right-2 top-2 flex h-6 w-6 items-center justify-center rounded-full border-2 border-background bg-emerald-500 shadow-md">
                        <Check className="h-3.5 w-3.5 text-white" />
                      </span>
                    )}
                  </div>

                  {/* DETAILS */}

                  <div className="min-w-0 pb-1">
                    <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
                      <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
                        {profile?.full_name ||
                          'Anonymous User'}
                      </h1>

                      {profile?.is_verified && (
                        <Badge className="border-emerald-500/20 bg-emerald-500/10 text-emerald-500">
                          <CheckCircle2 className="mr-1 h-3.5 w-3.5" />
                          Verified
                        </Badge>
                      )}

                      {profile?.opt_in_talent_pool && (
                        <Badge
                          variant="secondary"
                          className="border-primary/20 bg-primary/10 text-primary"
                        >
                          <Sparkles className="mr-1 h-3.5 w-3.5" />
                          Talent Pool
                        </Badge>
                      )}
                    </div>

                    <p className="mt-1 text-sm text-muted-foreground">
                      @
                      {profile?.username ||
                        'username'}
                    </p>

                    <div className="mt-3 flex flex-wrap justify-center gap-x-4 gap-y-2 text-xs text-muted-foreground sm:justify-start">
                      {profile?.current_occupation && (
                        <span className="flex items-center gap-1.5">
                          <Briefcase className="h-3.5 w-3.5 text-primary" />
                          {
                            profile.current_occupation
                          }
                        </span>
                      )}

                      {profile?.country && (
                        <span className="flex items-center gap-1.5">
                          <MapPin className="h-3.5 w-3.5 text-primary" />

                          {profile.city
                            ? `${profile.city}, `
                            : ''}

                          {
                            profile.country
                          }
                        </span>
                      )}

                      {stats &&
                        stats.experience_years >
                          0 && (
                          <span className="flex items-center gap-1.5">
                            <Clock className="h-3.5 w-3.5 text-primary" />

                            {
                              stats.experience_years
                            }
                            + years experience
                          </span>
                        )}
                    </div>

                    <div className="mt-2 flex items-center justify-center gap-1.5 text-xs text-muted-foreground sm:justify-start">
                      <Mail className="h-3.5 w-3.5" />

                      <span className="max-w-70 truncate">
                        {user.email}
                      </span>
                    </div>
                  </div>
                </div>

                {/* ACTIONS */}

                <div className="flex w-full items-center justify-center gap-2.5 lg:w-auto lg:justify-end">
                  {!isEditing ? (
                    <>
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Button
                              variant="outline"
                              onClick={
                                handleShare
                              }
                              className="gap-2"
                            >
                              <Share2 className="h-4 w-4" />

                              <span className="hidden sm:inline">
                                Share
                              </span>
                            </Button>
                          </TooltipTrigger>

                          <TooltipContent>
                            Share your profile
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>

                      <Button
                        onClick={
                          handleStartEditing
                        }
                        className="gap-2"
                      >
                        <Edit3 className="h-4 w-4" />

                        <span className="hidden sm:inline">
                          Edit Profile
                        </span>

                        <span className="sm:hidden">
                          Edit
                        </span>
                      </Button>
                    </>
                  ) : (
                    <>
                      <Button
                        variant="outline"
                        onClick={
                          handleCancelEditing
                        }
                        disabled={isSaving}
                        className="gap-2"
                      >
                        <X className="h-4 w-4" />
                        Cancel
                      </Button>

                      <Button
                        onClick={
                          handleSaveProfile
                        }
                        disabled={isSaving}
                        className="gap-2"
                      >
                        {isSaving ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Save className="h-4 w-4" />
                        )}

                        <span>
                          {isSaving
                            ? 'Saving...'
                            : 'Save Changes'}
                      </span>
                      </Button>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        </Card>

        {/* =================================================
            STATS
        ================================================= */}

        {stats && (
          <section className="mt-6">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-7">
              <StatCard
                label="Applications"
                value={
                  stats.total_applications
                }
                icon={
                  <Briefcase className="h-5 w-5 text-blue-500" />
                }
                color="bg-blue-500/10"
                onClick={() =>
                  router.push(
                    '/dashboard/applications'
                  )
                }
              />

              <StatCard
                label="Saved Jobs"
                value={
                  stats.total_saved_jobs
                }
                icon={
                  <Bookmark className="h-5 w-5 text-purple-500" />
                }
                color="bg-purple-500/10"
                onClick={() =>
                  router.push(
                    '/dashboard/saved-jobs'
                  )
                }
              />

              <StatCard
                label="Certificates"
                value={
                  stats.total_certificates
                }
                icon={
                  <Award className="h-5 w-5 text-amber-500" />
                }
                color="bg-amber-500/10"
                onClick={() =>
                  router.push(
                    '/dashboard/academy/certificates'
                  )
                }
              />

              <StatCard
                label="Profile"
                value={`${stats.profile_completion}%`}
                icon={
                  <Target className="h-5 w-5 text-emerald-500" />
                }
                color="bg-emerald-500/10"
              />

              <StatCard
                label="Experience"
                value={`${stats.experience_years}y`}
                icon={
                  <Clock className="h-5 w-5 text-cyan-500" />
                }
                color="bg-cyan-500/10"
              />

              <StatCard
                label="Skills"
                value={
                  stats.skills_count
                }
                icon={
                  <Code2 className="h-5 w-5 text-rose-500" />
                }
                color="bg-rose-500/10"
              />

              <StatCard
                label="Languages"
                value={
                  stats.languages_count
                }
                icon={
                  <Languages className="h-5 w-5 text-indigo-500" />
                }
                color="bg-indigo-500/10"
              />
            </div>
          </section>
        )}

        {/* =================================================
            MAIN CONTENT
        ================================================= */}

        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">

          {/* SIDEBAR */}

          <aside className="space-y-6 lg:col-span-4">

            {/* ACCOUNT */}

            <Card className="rounded-2xl border-border/50 bg-card/80 p-5 shadow-sm backdrop-blur-xl sm:p-6">
              <div className="mb-4">
                <h3 className="font-semibold">
                  Account Overview
                </h3>

                <p className="mt-1 text-xs text-muted-foreground">
                  Your account and profile status
                </p>
              </div>

              <InfoRow
                label="Joined"
                value={
                  profile?.created_at
                    ? formatDate(
                        profile.created_at
                      )
                    : 'Recently'
                }
                icon={
                  <Calendar className="h-4 w-4" />
                }
              />

              <InfoRow
                label="Experience"
                value={
                  profile?.experience_level
                    ? EXPERIENCE_LEVEL_OPTIONS.find(
                        (item) =>
                          item.value ===
                          profile.experience_level
                      )?.label ||
                      profile.experience_level
                    : 'Not specified'
                }
                icon={
                  <Briefcase className="h-4 w-4" />
                }
              />

              <InfoRow
                label="Visibility"
                value={
                  profile?.is_public !==
                  false
                    ? 'Public'
                    : 'Private'
                }
                icon={
                  <Shield className="h-4 w-4" />
                }
              />

              <InfoRow
                label="Talent Pool"
                value={
                  profile?.opt_in_talent_pool
                    ? 'Opted In'
                    : 'Opted Out'
                }
                icon={
                  <Sparkles className="h-4 w-4" />
                }
              />
            </Card>

            {/* SOCIAL */}

            <Card className="rounded-2xl border-border/50 bg-card/80 p-5 shadow-sm backdrop-blur-xl sm:p-6">
              <div className="mb-4">
                <h3 className="font-semibold">
                  Social Presence
                </h3>

                <p className="mt-1 text-xs text-muted-foreground">
                  Connect your professional profiles
                </p>
              </div>

              <div className="space-y-2.5">
                {profile?.linkedin_url ? (
                  <Link
                    href={
                      profile.linkedin_url
                    }
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between rounded-xl border border-border/50 bg-background/40 p-3 transition-colors hover:bg-muted/50"
                  >
                    <span className="flex items-center gap-2.5 text-sm font-medium">
                      <FaLinkedin className="h-4 w-4 text-blue-600" />
                      LinkedIn
                    </span>

                    <ExternalLink className="h-3.5 w-3.5 text-muted-foreground" />
                  </Link>
                ) : (
                  <p className="text-xs italic text-muted-foreground">
                    No LinkedIn profile linked
                  </p>
                )}

                {profile?.github_url ? (
                  <Link
                    href={
                      profile.github_url
                    }
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between rounded-xl border border-border/50 bg-background/40 p-3 transition-colors hover:bg-muted/50"
                  >
                    <span className="flex items-center gap-2.5 text-sm font-medium">
                      <FaGithub className="h-4 w-4" />
                      GitHub
                    </span>

                    <ExternalLink className="h-3.5 w-3.5 text-muted-foreground" />
                  </Link>
                ) : (
                  <p className="text-xs italic text-muted-foreground">
                    No GitHub profile linked
                  </p>
                )}

                {profile?.website_url ? (
                  <Link
                    href={
                      profile.website_url
                    }
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between rounded-xl border border-border/50 bg-background/40 p-3 transition-colors hover:bg-muted/50"
                  >
                    <span className="flex items-center gap-2.5 text-sm font-medium">
                      <Globe className="h-4 w-4 text-emerald-600" />
                      Portfolio
                    </span>

                    <ExternalLink className="h-3.5 w-3.5 text-muted-foreground" />
                  </Link>
                ) : (
                  <p className="text-xs italic text-muted-foreground">
                    No website linked
                  </p>
                )}
              </div>
            </Card>

            {/* PLATFORMS */}

            <Card className="rounded-2xl border-border/50 bg-card/80 p-5 shadow-sm backdrop-blur-xl sm:p-6">
              <div className="mb-4">
                <h3 className="font-semibold">
                  Platforms Worked On
                </h3>

                <p className="mt-1 text-xs text-muted-foreground">
                  Your connected work platforms
                </p>
              </div>

              {userPlatforms.length >
              0 ? (
                <div className="flex flex-wrap gap-2">
                  {userPlatforms.map(
                    (platform) => (
                      <Badge
                        key={platform}
                        variant="outline"
                        className="gap-2 bg-background/50 px-3 py-1.5"
                      >
                        <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                        {platform}
                      </Badge>
                    )
                  )}
                </div>
              ) : (
                <p className="text-xs italic text-muted-foreground">
                  No platforms listed yet.
                </p>
              )}
            </Card>
          </aside>

          {/* RIGHT CONTENT */}

          <section className="space-y-6 lg:col-span-8">

            {/* TABS */}

            <div className="sticky top-2 z-20">
              <div className="flex gap-1 overflow-x-auto rounded-2xl border border-border/50 bg-muted/80 p-1.5 shadow-sm backdrop-blur-xl">
                {tabs.map((tab) => {
                  const Icon =
                    tab.icon;

                  return (
                    <button
                      key={tab.key}
                      type="button"
                      onClick={() =>
                        setActiveTab(
                          tab.key
                        )
                      }
                      className={cn(
                        'flex min-w-26.25 flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-xl px-3 py-2.5 text-sm font-medium transition-all sm:px-4',
                        activeTab ===
                          tab.key
                          ? 'bg-background text-foreground shadow-sm'
                          : 'text-muted-foreground hover:bg-background/50 hover:text-foreground'
                      )}
                    >
                      <Icon className="h-4 w-4" />
                      <span>
                        {tab.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* =================================================
                OVERVIEW
            ================================================= */}

            {activeTab ===
              'overview' && (
              <Card className="rounded-2xl border-border/50 bg-card/80 p-6 shadow-sm backdrop-blur-xl sm:p-8">
                <SectionHeader
                  icon={
                    <User className="h-5 w-5" />
                  }
                  title="About Me"
                  description="Your personal introduction and location"
                />

                <Separator className="my-6" />

                {isEditing ? (
                  <div className="space-y-6">
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label className="text-xs font-medium text-muted-foreground">
                          Full Name
                        </label>

                        <Input
                          value={
                            formData.full_name
                          }
                          onChange={(event) =>
                            handleInputChange(
                              'full_name',
                              event.target.value
                            )
                          }
                          className="mt-1.5"
                        />
                      </div>

                      <div>
                        <label className="text-xs font-medium text-muted-foreground">
                          Username
                        </label>

                        <Input
                          value={
                            formData.username
                          }
                          onChange={(event) =>
                            handleInputChange(
                              'username',
                              event.target.value
                            )
                          }
                          className="mt-1.5"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="text-xs font-medium text-muted-foreground">
                        Bio
                      </label>

                      <textarea
                        value={
                          formData.bio
                        }
                        onChange={(event) =>
                          handleInputChange(
                            'bio',
                            event.target.value
                          )
                        }
                        className="mt-1.5 min-h-37.5 w-full resize-y rounded-xl border border-border bg-background px-4 py-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                        placeholder="Tell recruiters and other professionals about yourself..."
                      />
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label className="text-xs font-medium text-muted-foreground">
                          Country
                        </label>

                        <select
                          value={
                            formData.country
                          }
                          onChange={(event) =>
                            handleInputChange(
                              'country',
                              event.target.value
                            )
                          }
                          className="mt-1.5 h-11 w-full rounded-xl border border-border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-primary/20"
                        >
                          <option value="">
                            Select country...
                          </option>

                          {COUNTRY_OPTIONS.map(
                            (country) => (
                              <option
                                key={
                                  country
                                }
                                value={
                                  country
                                }
                              >
                                {country}
                              </option>
                            )
                          )}
                        </select>
                      </div>

                      <div>
                        <label className="text-xs font-medium text-muted-foreground">
                          City
                        </label>

                        <Input
                          value={
                            formData.city
                          }
                          onChange={(event) =>
                            handleInputChange(
                              'city',
                              event.target.value
                            )
                          }
                          placeholder="e.g. Lagos"
                          className="mt-1.5"
                        />
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-5">
                    {profile?.bio ? (
                      <div className="rounded-2xl border border-border/40 bg-muted/30 p-5 sm:p-6">
                        <p className="whitespace-pre-line text-sm leading-7 text-muted-foreground sm:text-base">
                          {
                            profile.bio
                          }
                        </p>
                      </div>
                    ) : (
                      <div className="rounded-2xl border border-dashed border-border p-8 text-center">
                        <User className="mx-auto h-8 w-8 text-muted-foreground/50" />

                        <p className="mt-3 text-sm text-muted-foreground">
                          No bio added yet.
                        </p>

                        <p className="mt-1 text-xs text-muted-foreground">
                          Add a short introduction to make your profile stronger.
                        </p>
                      </div>
                    )}

                    {(profile?.country ||
                      profile?.city) && (
                      <div className="flex flex-wrap gap-3">
                        {profile?.country && (
                          <Badge
                            variant="outline"
                            className="gap-2 px-3 py-2"
                          >
                            <MapPin className="h-3.5 w-3.5 text-primary" />

                            {profile.city
                              ? `${profile.city}, `
                              : ''}

                            {
                              profile.country
                            }
                          </Badge>
                        )}

                        {profile?.timezone && (
                          <Badge
                            variant="outline"
                            className="gap-2 px-3 py-2"
                          >
                            <Clock className="h-3.5 w-3.5 text-primary" />

                            {
                              profile.timezone
                            }
                          </Badge>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </Card>
            )}

            {/* =================================================
                PROFESSIONAL
            ================================================= */}

            {activeTab ===
              'professional' && (
              <Card className="rounded-2xl border-border/50 bg-card/80 p-6 shadow-sm backdrop-blur-xl sm:p-8">
                <SectionHeader
                  icon={
                    <Briefcase className="h-5 w-5" />
                  }
                  title="Professional Details"
                  description="Your career, education and professional links"
                />

                <Separator className="my-6" />

                {isEditing ? (
                  <div className="space-y-7">
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label className="text-xs font-medium text-muted-foreground">
                          Experience Level
                        </label>

                        <select
                          value={
                            formData.experience_level
                          }
                          onChange={(event) =>
                            handleInputChange(
                              'experience_level',
                              event.target.value
                            )
                          }
                          className="mt-1.5 h-11 w-full rounded-xl border border-border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-primary/20"
                        >
                          <option value="">
                            Select level...
                          </option>

                          {EXPERIENCE_LEVEL_OPTIONS.map(
                            (level) => (
                              <option
                                key={
                                  level.value
                                }
                                value={
                                  level.value
                                }
                              >
                                {
                                  level.label
                                }
                              </option>
                            )
                          )}
                        </select>
                      </div>

                      <div>
                        <label className="text-xs font-medium text-muted-foreground">
                          Current Occupation
                        </label>

                        <Input
                          value={
                            formData.current_occupation
                          }
                          onChange={(event) =>
                            handleInputChange(
                              'current_occupation',
                              event.target.value
                            )
                          }
                          placeholder="e.g. AI Data Trainer"
                          className="mt-1.5"
                        />
                      </div>

                      <div>
                        <label className="text-xs font-medium text-muted-foreground">
                          Employer
                        </label>

                        <Input
                          value={
                            formData.employer
                          }
                          onChange={(event) =>
                            handleInputChange(
                              'employer',
                              event.target.value
                            )
                          }
                          placeholder="Company name"
                          className="mt-1.5"
                        />
                      </div>

                      <div>
                        <label className="text-xs font-medium text-muted-foreground">
                          Highest Education
                        </label>

                        <select
                          value={
                            formData.highest_education
                          }
                          onChange={(event) =>
                            handleInputChange(
                              'highest_education',
                              event.target.value
                            )
                          }
                          className="mt-1.5 h-11 w-full rounded-xl border border-border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-primary/20"
                        >
                          <option value="">
                            Select degree...
                          </option>

                          {EDUCATION_OPTIONS.map(
                            (education) => (
                              <option
                                key={
                                  education.value
                                }
                                value={
                                  education.value
                                }
                              >
                                {
                                  education.label
                                }
                              </option>
                            )
                          )}
                        </select>
                      </div>

                      <div>
                        <label className="text-xs font-medium text-muted-foreground">
                          Field of Study
                        </label>

                        <Input
                          value={
                            formData.field_of_study
                          }
                          onChange={(event) =>
                            handleInputChange(
                              'field_of_study',
                              event.target.value
                            )
                          }
                          placeholder="e.g. Computer Science"
                          className="mt-1.5"
                        />
                      </div>

                      <div>
                        <label className="text-xs font-medium text-muted-foreground">
                          School / Institution
                        </label>

                        <Input
                          value={
                            formData.school
                          }
                          onChange={(event) =>
                            handleInputChange(
                              'school',
                              event.target.value
                            )
                          }
                          placeholder="University name"
                          className="mt-1.5"
                        />
                      </div>
                    </div>

                    <div className="border-t border-border/50 pt-6">
                      <div className="mb-4">
                        <h3 className="text-sm font-semibold">
                          Social & Professional Links
                        </h3>

                        <p className="mt-1 text-xs text-muted-foreground">
                          Add links recruiters can use to learn more about you.
                        </p>
                      </div>

                      <div className="grid grid-cols-1 gap-4">
                        <div>
                          <label className="text-xs font-medium text-muted-foreground">
                            LinkedIn URL
                          </label>

                          <Input
                            value={
                              formData.linkedin_url
                            }
                            onChange={(event) =>
                              handleInputChange(
                                'linkedin_url',
                                event.target.value
                              )
                            }
                            placeholder="https://linkedin.com/in/username"
                            className="mt-1.5"
                          />
                        </div>

                        <div>
                          <label className="text-xs font-medium text-muted-foreground">
                            GitHub URL
                          </label>

                          <Input
                            value={
                              formData.github_url
                            }
                            onChange={(event) =>
                              handleInputChange(
                                'github_url',
                                event.target.value
                              )
                            }
                            placeholder="https://github.com/username"
                            className="mt-1.5"
                          />
                        </div>

                        <div>
                          <label className="text-xs font-medium text-muted-foreground">
                            Portfolio Website
                          </label>

                          <Input
                            value={
                              formData.website_url
                            }
                            onChange={(event) =>
                              handleInputChange(
                                'website_url',
                                event.target.value
                              )
                            }
                            placeholder="https://yourwebsite.com"
                            className="mt-1.5"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="rounded-2xl border border-border/50 bg-background/40 p-5">
                      <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-muted-foreground">
                        <Briefcase className="h-3.5 w-3.5" />
                        Occupation
                      </div>

                      <p className="mt-2 font-semibold">
                        {profile?.current_occupation ||
                          'Not specified'}
                      </p>

                      <p className="mt-1 text-xs text-muted-foreground">
                        {profile?.employer
                          ? `@ ${profile.employer}`
                          : 'Independent'}
                      </p>
                    </div>

                    <div className="rounded-2xl border border-border/50 bg-background/40 p-5">
                      <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-muted-foreground">
                        <Clock className="h-3.5 w-3.5" />
                        Experience
                      </div>

                      <p className="mt-2 font-semibold">
                        {profile?.experience_level
                          ? EXPERIENCE_LEVEL_OPTIONS.find(
                              (item) =>
                                item.value ===
                                profile.experience_level
                            )?.label ||
                            profile.experience_level
                          : 'Not specified'}
                      </p>
                    </div>

                    <div className="rounded-2xl border border-border/50 bg-background/40 p-5">
                      <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-muted-foreground">
                        <GraduationCap className="h-3.5 w-3.5" />
                        Education
                      </div>

                      <p className="mt-2 font-semibold">
                        {profile?.highest_education
                          ? EDUCATION_OPTIONS.find(
                              (item) =>
                                item.value ===
                                profile.highest_education
                            )?.label ||
                            profile.highest_education
                          : 'Not specified'}
                      </p>

                      <p className="mt-1 text-xs text-muted-foreground">
                        {profile?.field_of_study ||
                          'General Studies'}
                      </p>
                    </div>

                    <div className="rounded-2xl border border-border/50 bg-background/40 p-5">
                      <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-muted-foreground">
                        <GraduationCap className="h-3.5 w-3.5" />
                        Institution
                      </div>

                      <p className="mt-2 font-semibold">
                        {profile?.school ||
                          'Not specified'}
                      </p>
                    </div>
                  </div>
                )}
              </Card>
            )}

            {/* =================================================
                SKILLS
            ================================================= */}

            {activeTab ===
              'skills' && (
              <Card className="rounded-2xl border-border/50 bg-card/80 p-6 shadow-sm backdrop-blur-xl sm:p-8">
                <SectionHeader
                  icon={
                    <Code2 className="h-5 w-5" />
                  }
                  title="Skills & Expertise"
                  description="Highlight your skills, languages and professional interests"
                />

                <Separator className="my-6" />

                {isEditing ? (
                  <div className="space-y-7">

                    {/* SKILLS */}

                    <div>
                      <label className="text-xs font-medium text-muted-foreground">
                        Skills
                      </label>

                      <div className="mt-1.5 flex gap-2">
                        <Input
                          value={
                            skillInput
                          }
                          onChange={(event) =>
                            setSkillInput(
                              event.target.value
                            )
                          }
                          onKeyDown={(event) => {
                            if (
                              event.key ===
                              'Enter'
                            ) {
                              event.preventDefault();

                              handleAddTag(
                                'skills',
                                skillInput,
                                setSkillInput
                              );
                            }
                          }}
                          placeholder="Add a skill..."
                        />

                        <Button
                          type="button"
                          onClick={() =>
                            handleAddTag(
                              'skills',
                              skillInput,
                              setSkillInput
                            )
                          }
                          size="icon"
                          className="shrink-0"
                        >
                          <Plus className="h-4 w-4" />
                        </Button>
                      </div>

                      <div className="mt-3 flex flex-wrap gap-2">
                        {formData.skills.map(
                          (skill) => (
                            <Badge
                              key={skill}
                              variant="secondary"
                              className="gap-1.5 border-primary/20 bg-primary/10 px-3 py-1.5 text-primary"
                            >
                              {skill}

                              <button
                                type="button"
                                onClick={() =>
                                  handleRemoveTag(
                                    'skills',
                                    skill
                                  )
                                }
                                className="hover:text-destructive"
                                aria-label={`Remove ${skill}`}
                              >
                                <X className="h-3 w-3" />
                              </button>
                            </Badge>
                          )
                        )}
                      </div>
                    </div>

                    {/* LANGUAGES */}

                    <div>
                      <label className="text-xs font-medium text-muted-foreground">
                        Languages
                      </label>

                      <div className="mt-1.5 flex gap-2">
                        <Input
                          value={
                            languageInput
                          }
                          onChange={(event) =>
                            setLanguageInput(
                              event.target.value
                            )
                          }
                          onKeyDown={(event) => {
                            if (
                              event.key ===
                              'Enter'
                            ) {
                              event.preventDefault();

                              handleAddTag(
                                'languages',
                                languageInput,
                                setLanguageInput
                              );
                            }
                          }}
                          placeholder="Add a language..."
                        />

                        <Button
                          type="button"
                          onClick={() =>
                            handleAddTag(
                              'languages',
                              languageInput,
                              setLanguageInput
                            )
                          }
                          size="icon"
                          className="shrink-0"
                        >
                          <Plus className="h-4 w-4" />
                        </Button>
                      </div>

                      <div className="mt-3 flex flex-wrap gap-2">
                        {formData.languages.map(
                          (language) => (
                            <Badge
                              key={language}
                              variant="outline"
                              className="gap-1.5 px-3 py-1.5"
                            >
                              {language}

                              <button
                                type="button"
                                onClick={() =>
                                  handleRemoveTag(
                                    'languages',
                                    language
                                  )
                                }
                                aria-label={`Remove ${language}`}
                              >
                                <X className="h-3 w-3" />
                              </button>
                            </Badge>
                          )
                        )}
                      </div>
                    </div>

                    {/* INTERESTS */}

                    <div>
                      <label className="text-xs font-medium text-muted-foreground">
                        Interests
                      </label>

                      <div className="mt-1.5 flex gap-2">
                        <Input
                          value={
                            interestInput
                          }
                          onChange={(event) =>
                            setInterestInput(
                              event.target.value
                            )
                          }
                          onKeyDown={(event) => {
                            if (
                              event.key ===
                              'Enter'
                            ) {
                              event.preventDefault();

                              handleAddTag(
                                'interests',
                                interestInput,
                                setInterestInput
                              );
                            }
                          }}
                          placeholder="Add an interest..."
                        />

                        <Button
                          type="button"
                          onClick={() =>
                            handleAddTag(
                              'interests',
                              interestInput,
                              setInterestInput
                            )
                          }
                          size="icon"
                          className="shrink-0"
                        >
                          <Plus className="h-4 w-4" />
                        </Button>
                      </div>

                      <div className="mt-3 flex flex-wrap gap-2">
                        {formData.interests.map(
                          (interest) => (
                            <Badge
                              key={
                                interest
                              }
                              variant="secondary"
                              className="gap-1.5 bg-muted/60 px-3 py-1.5"
                            >
                              {interest}

                              <button
                                type="button"
                                onClick={() =>
                                  handleRemoveTag(
                                    'interests',
                                    interest
                                  )
                                }
                                aria-label={`Remove ${interest}`}
                              >
                                <X className="h-3 w-3" />
                              </button>
                            </Badge>
                          )
                        )}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-7">
                    <div>
                      <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        Core Skills
                      </h3>

                      <TagList
                        items={
                          profile?.skills ||
                          []
                        }
                      />
                    </div>

                    <Separator />

                    <div>
                      <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        Languages
                      </h3>

                      <TagList
                        items={
                          profile?.languages ||
                          []
                        }
                        variant="outline"
                        icon={
                          <Languages className="mr-1.5 h-3.5 w-3.5 text-primary" />
                        }
                      />
                    </div>

                    <Separator />

                    <div>
                      <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        Interests
                      </h3>

                      <TagList
                        items={
                          profile?.interests ||
                          []
                        }
                        variant="muted"
                      />
                    </div>
                  </div>
                )}
              </Card>
            )}

            {/* =================================================
                SETTINGS
            ================================================= */}

            {activeTab ===
              'settings' && (
              <Card className="rounded-2xl border-border/50 bg-card/80 p-6 shadow-sm backdrop-blur-xl sm:p-8">
                <SectionHeader
                  icon={
                    <Sliders className="h-5 w-5" />
                  }
                  title="Preferences & Privacy"
                  description="Control how your profile and notifications work"
                />

                <Separator className="my-6" />

                <div className="space-y-3">
                  {[
                    {
                      key:
                        'opt_in_talent_pool' as const,
                      label:
                        'Talent Pool Opt-In',
                      description:
                        'Allow recruiters to discover your profile for exclusive AI roles.',
                      value:
                        isEditing
                          ? formData.opt_in_talent_pool
                          : profile?.opt_in_talent_pool ===
                            true,
                    },

                    {
                      key:
                        'email_notifications' as const,
                      label:
                        'Email Notifications',
                      description:
                        'Receive important updates regarding application statuses.',
                      value:
                        isEditing
                          ? formData.email_notifications
                          : profile?.email_notifications !==
                            false,
                    },

                    {
                      key:
                        'job_alerts' as const,
                      label:
                        'Job Alerts',
                      description:
                        'Get notified when new positions matching your skills are posted.',
                      value:
                        isEditing
                          ? formData.job_alerts
                          : profile?.job_alerts !==
                            false,
                    },

                    {
                      key:
                        'is_public' as const,
                      label:
                        'Public Profile',
                      description:
                        'Make your professional profile visible across the platform.',
                      value:
                        isEditing
                          ? formData.is_public
                          : profile?.is_public !==
                            false,
                    },
                  ].map((item) => (
                    <div
                      key={item.key}
                      className="flex items-center justify-between gap-4 rounded-2xl border border-border/50 bg-background/40 p-4 sm:p-5"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-semibold">
                          {item.label}
                        </p>

                        <p className="mt-1 text-xs leading-5 text-muted-foreground">
                          {
                            item.description
                          }
                        </p>
                      </div>

                      <button
                        type="button"
                        disabled={!isEditing}
                        onClick={() =>
                          handleInputChange(
                            item.key,
                            !item.value
                          )
                        }
                        className={cn(
                          'relative h-6 w-11 shrink-0 rounded-full transition-colors',
                          item.value
                            ? 'bg-primary'
                            : 'bg-muted',
                          !isEditing &&
                            'cursor-not-allowed opacity-60'
                        )}
                        aria-label={`Toggle ${item.label}`}
                      >
                        <span
                          className={cn(
                            'absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition-transform',
                            item.value &&
                              'translate-x-5'
                          )}
                        />
                      </button>
                    </div>
                  ))}
                </div>

                {!isEditing && (
                  <div className="mt-6 rounded-2xl border border-border/50 bg-muted/40 p-5 text-center">
                    <p className="text-xs text-muted-foreground">
                      Click{' '}
                      <strong className="text-foreground">
                        Edit Profile
                      </strong>{' '}
                      above to change these settings.
                    </p>
                  </div>
                )}
              </Card>
            )}
          </section>
        </div>
      </div>

      {/* =====================================================
          SHARE DIALOG
      ===================================================== */}

      <Dialog
        open={showShareDialog}
        onOpenChange={
          setShowShareDialog
        }
      >
        <DialogContent className="rounded-3xl border-border/60 bg-card/95 backdrop-blur-2xl sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2.5">
              <Share2 className="h-5 w-5 text-primary" />
              Share Profile
            </DialogTitle>

            <DialogDescription>
              Share your professional AI Seeker profile.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="rounded-2xl border border-border/60 bg-background/60 p-4">
              <p className="mb-2 text-xs text-muted-foreground">
                Profile URL
              </p>

              <div className="flex items-center gap-2">
                <p className="flex-1 truncate font-mono text-sm">
                  {getProfileUrl()}
                </p>

                <Button
                  variant="ghost"
                  size="icon"
                  className="shrink-0"
                  onClick={
                    copyProfileLink
                  }
                >
                  <Copy className="h-4 w-4" />
                </Button>
              </div>
            </div>

            <div className="space-y-2.5">
              <Button
                variant="outline"
                className="h-11 w-full justify-start gap-3"
                onClick={() => {
                  const url =
                    getProfileUrl();

                  window.open(
                    `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(
                      url
                    )}`,
                    '_blank',
                    'noopener,noreferrer'
                  );
                }}
              >
                <FaLinkedin className="h-4 w-4 text-blue-600" />
                Share on LinkedIn
              </Button>

              <Button
                variant="outline"
                className="h-11 w-full justify-start gap-3"
                onClick={() => {
                  const url =
                    getProfileUrl();

                  window.open(
                    `https://twitter.com/intent/tweet?text=${encodeURIComponent(
                      'Check out my professional profile on AI Seeker!'
                    )}&url=${encodeURIComponent(
                      url
                    )}`,
                    '_blank',
                    'noopener,noreferrer'
                  );
                }}
              >
                <FaTwitter className="h-4 w-4 text-sky-500" />
                Share on Twitter
              </Button>

              <Button
                variant="outline"
                className="h-11 w-full justify-start gap-3"
                onClick={
                  copyProfileLink
                }
              >
                <Copy className="h-4 w-4 text-primary" />
                Copy Profile Link
              </Button>
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() =>
                setShowShareDialog(
                  false
                )
              }
              className="w-full sm:w-auto"
            >
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </main>
  );
}

/* =========================================================
   ERROR BOUNDARY
========================================================= */

export default function ProfilePage() {
  return (
    <ErrorBoundary
      variant="hero"
      showReport={true}
      onError={(
        error,
        errorInfo
      ) => {
        console.error(
          'Profile page error:',
          error,
          errorInfo
        );
      }}
      onReset={() => {
        window.location.reload();
      }}
    >
      <ProfileContent />
    </ErrorBoundary>
  );
}