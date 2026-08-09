'use client';

import {
  useState,
  useEffect,
  useCallback,
  useMemo,
  type ReactNode,
  type ChangeEvent,
} from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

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

import { FaGithub, FaLinkedin, FaTwitter } from 'react-icons/fa';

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

type TabKey =
  | 'overview'
  | 'professional'
  | 'skills'
  | 'settings';

/* =========================================================
   CONSTANTS
========================================================= */

const EXPERIENCE_LEVEL_OPTIONS = [
  { value: 'entry', label: 'Entry Level' },
  { value: 'mid', label: 'Mid Level' },
  { value: 'senior', label: 'Senior Level' },
  { value: 'lead', label: 'Team Lead' },
  { value: 'director', label: 'Director / Executive' },
];

const EDUCATION_OPTIONS = [
  { value: 'high_school', label: 'High School Diploma' },
  { value: 'associate', label: 'Associate Degree' },
  { value: 'bachelor', label: "Bachelor's Degree" },
  { value: 'master', label: "Master's Degree" },
  { value: 'phd', label: 'PhD / Doctorate' },
  { value: 'certification', label: 'Professional Certification' },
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
   UTILITY FUNCTIONS
========================================================= */

function formatDate(
  date: string | Date | null | undefined
): string {
  if (!date) return 'Recently';

  try {
    const d = typeof date === 'string'
      ? new Date(date)
      : date;

    if (Number.isNaN(d.getTime())) {
      return 'Recently';
    }

    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'long',
    }).format(d);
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

/* =========================================================
   REUSABLE UI COMPONENTS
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
    <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
      <div className="flex items-start gap-3">
        <div className="h-10 w-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
          {icon}
        </div>

        <div>
          <h2 className="text-lg sm:text-xl font-bold tracking-tight">
            {title}
          </h2>

          {description && (
            <p className="text-sm text-muted-foreground mt-1">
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
        'hover:-translate-y-1 hover:shadow-lg hover:border-primary/20',
        onClick && 'cursor-pointer'
      )}
    >
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs text-muted-foreground font-medium truncate">
            {label}
          </p>

          <p className="text-xl sm:text-2xl font-bold mt-1">
            {value}
          </p>
        </div>

        <div
          className={cn(
            'h-10 w-10 sm:h-11 sm:w-11 rounded-xl',
            'flex items-center justify-center shrink-0',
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
  value: string | null;
  icon?: ReactNode;
}

function InfoRow({
  label,
  value,
  icon,
}: InfoRowProps) {
  if (!value) return null;

  return (
    <div className="flex items-center justify-between gap-4 py-3 border-b border-border/30 last:border-0">
      <span className="flex items-center gap-2 text-sm text-muted-foreground min-w-0">
        {icon}
        <span className="truncate">{label}</span>
      </span>

      <span className="text-sm font-medium text-foreground text-right truncate">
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
      <p className="text-sm text-muted-foreground italic">
        Nothing added yet.
      </p>
    );
  }

  return (
    <div className="flex flex-wrap gap-2">
      {items.map((item) => (
        <Badge
          key={item}
          variant={variant === 'outline' ? 'outline' : 'secondary'}
          className={cn(
            'px-3 py-1.5 text-sm font-medium',
            variant === 'primary' &&
              'bg-primary/10 text-primary border-primary/20',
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
   PROFILE PAGE CONTENT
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

  const {
    country: defaultCountry,
  } = useCountry();

  /*
   * IMPORTANT:
   * Keep the Supabase client stable.
   * This prevents fetchProfileData from being recreated
   * on every render.
   */
  const supabase = useMemo(
    () => createClient(),
    []
  );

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

  /* =======================================================
     FORM
  ======================================================= */

  const [formData, setFormData] = useState({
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
    languages: [] as string[],
    skills: [] as string[],
    interests: [] as string[],
    email_notifications: true,
    job_alerts: true,
    is_public: true,
    opt_in_talent_pool: false,
  });

  const [skillInput, setSkillInput] =
    useState('');

  const [languageInput, setLanguageInput] =
    useState('');

  const [interestInput, setInterestInput] =
    useState('');

  /* =======================================================
     AUTH REDIRECT
  ======================================================= */

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/sign-in');
    }
  }, [
    user,
    authLoading,
    router,
  ]);

  /* =======================================================
     FETCH PROFILE
  ======================================================= */

  const fetchProfileData = useCallback(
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

        if (
          profileError &&
          profileError.code !== 'PGRST116'
        ) {
          throw profileError;
        }

        const {
          data: platformsData,
        } = await supabase
          .from('user_platforms')
          .select('platform_name')
          .eq('user_id', user.id);

        setProfile(profileData || null);

        setUserPlatforms(
          platformsData?.map(
            (platform: { platform_name: string }) =>
              platform.platform_name
          ) || []
        );

        const {
          data: statsData,
          error: statsError,
        } = await supabase.rpc(
          'get_profile_stats',
          {
            p_user_id: user.id,
          }
        );

        if (statsError) {
          console.warn(
            'RPC stats failed, using fallback:',
            statsError
          );

          const [
            applicationsCount,
            savedJobsCount,
            certificatesCount,
          ] = await Promise.all([
            supabase
              .from('applications')
              .select('*', {
                count: 'exact',
                head: true,
              })
              .eq('user_id', user.id),

            supabase
              .from('saved_jobs')
              .select('*', {
                count: 'exact',
                head: true,
              })
              .eq('user_id', user.id),

            supabase
              .from('academy_certificates')
              .select('*', {
                count: 'exact',
                head: true,
              })
              .eq('user_id', user.id),
          ]);

          const fields = [
            profileData?.full_name,
            profileData?.username,
            profileData?.bio,
            profileData?.country,
            profileData?.city,
            profileData?.experience_level,
            profileData?.current_occupation,
            profileData?.highest_education,
            profileData?.linkedin_url ||
              profileData?.github_url ||
              profileData?.website_url,
          ];

          const filled = fields.filter(
            (field) =>
              field &&
              field.length > 0
          ).length;

          const completion = Math.round(
            (filled / fields.length) * 100
          );

          const expMap: Record<
            string,
            number
          > = {
            entry: 1,
            mid: 3,
            senior: 6,
            lead: 9,
            director: 12,
          };

          const experienceYears =
            profileData?.experience_level
              ? expMap[
                  profileData.experience_level
                ] || 0
              : 0;

          setStats({
            total_applications:
              applicationsCount.count || 0,

            total_saved_jobs:
              savedJobsCount.count || 0,

            total_certificates:
              certificatesCount.count || 0,

            profile_completion:
              completion,

            experience_years:
              experienceYears,

            skills_count:
              profileData?.skills?.length || 0,

            languages_count:
              profileData?.languages?.length || 0,
          });
        } else if (
          statsData &&
          statsData.length > 0
        ) {
          setStats(statsData[0]);
        }

        if (profileData) {
          setFormData({
            full_name:
              profileData.full_name || '',

            username:
              profileData.username || '',

            bio:
              profileData.bio || '',

            country:
              profileData.country ||
              defaultCountry ||
              '',

            city:
              profileData.city || '',

            experience_level:
              profileData.experience_level ||
              '',

            current_occupation:
              profileData.current_occupation ||
              '',

            employer:
              profileData.employer || '',

            highest_education:
              profileData.highest_education ||
              '',

            field_of_study:
              profileData.field_of_study ||
              '',

            school:
              profileData.school || '',

            linkedin_url:
              profileData.linkedin_url || '',

            github_url:
              profileData.github_url || '',

            website_url:
              profileData.website_url || '',

            languages:
              profileData.languages || [],

            skills:
              profileData.skills || [],

            interests:
              profileData.interests || [],

            email_notifications:
              profileData.email_notifications !== false,

            job_alerts:
              profileData.job_alerts !== false,

            is_public:
              profileData.is_public !== false,

            opt_in_talent_pool:
              profileData.opt_in_talent_pool || false,
          });
        }
      } catch (error) {
        console.error(
          'Error fetching profile:',
          error
        );

        addError(
          'Failed to load profile'
        );
      } finally {
        setIsLoading(false);
      }
    },
    [
      user,
      supabase,
      defaultCountry,
      addError,
    ]
  );

  useEffect(() => {
    fetchProfileData();
  }, [fetchProfileData]);

  /* =======================================================
     FORM HANDLERS
  ======================================================= */

  const handleInputChange = <
    K extends keyof typeof formData
  >(
    field: K,
    value: typeof formData[K]
  ) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleAddTag = (
    field: keyof typeof formData,
    inputVal: string,
    setInputVal: (value: string) => void
  ) => {
    const trimmed =
      inputVal.trim();

    if (!trimmed) return;

    const current =
      formData[field] as string[];

    if (!current.includes(trimmed)) {
      setFormData((prev) => ({
        ...prev,
        [field]: [
          ...current,
          trimmed,
        ],
      }));
    }

    setInputVal('');
  };

  const handleRemoveTag = (
    field: keyof typeof formData,
    tagToRemove: string
  ) => {
    setFormData((prev) => ({
      ...prev,
      [field]: (
        prev[field] as string[]
      ).filter(
        (tag) =>
          tag !== tagToRemove
      ),
    }));
  };

  /* =======================================================
     SAVE PROFILE
  ======================================================= */

  const handleSaveProfile =
    async () => {
      if (!user) return;

      setIsSaving(true);

      try {
        const payload = {
          id: user.id,

          full_name:
            formData.full_name,

          username:
            formData.username,

          bio:
            formData.bio,

          country:
            formData.country,

          city:
            formData.city,

          experience_level:
            formData.experience_level,

          current_occupation:
            formData.current_occupation,

          employer:
            formData.employer,

          highest_education:
            formData.highest_education,

          field_of_study:
            formData.field_of_study,

          school:
            formData.school,

          linkedin_url:
            formData.linkedin_url,

          github_url:
            formData.github_url,

          website_url:
            formData.website_url,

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
          error,
        } = await supabase
          .from('profiles')
          .upsert(payload);

        if (error) {
          throw error;
        }

        setProfile(
          (prev) =>
            ({
              ...(prev || {}),
              ...payload,
            }) as Profile
        );

        setIsEditing(false);

        addSuccess(
          'Profile updated successfully! 🎉'
        );

        await fetchProfileData();
      } catch (error) {
        console.error(
          'Error saving profile:',
          error
        );

        addError(
          'Failed to save profile'
        );
      } finally {
        setIsSaving(false);
      }
    };

  /* =======================================================
     AVATAR UPLOAD
  ======================================================= */

  const handleAvatarUpload = async (
    e: ChangeEvent<HTMLInputElement>
  ) => {
    const file =
      e.target.files?.[0];

    if (!file) return;

    const validTypes = [
      'image/jpeg',
      'image/png',
      'image/webp',
      'image/gif',
    ];

    if (!validTypes.includes(file.type)) {
      addError(
        'Please upload a valid image (JPEG, PNG, WebP, or GIF)'
      );

      return;
    }

    const maxSize =
      5 * 1024 * 1024;

    if (file.size > maxSize) {
      addError(
        'Image must be less than 5MB'
      );

      return;
    }

    setIsSaving(true);

    try {
      const bucketName =
        'avatars';

      const fileExt =
        file.name
          .split('.')
          .pop();

      const fileName =
        `${user?.id}-${Date.now()}.${fileExt}`;

      const filePath =
        `avatars/${fileName}`;

      const {
        error: uploadError,
      } = await supabase.storage
        .from(bucketName)
        .upload(
          filePath,
          file,
          {
            cacheControl:
              '3600',
            upsert: true,
          }
        );

      if (uploadError) {
        console.error(
          'Upload error:',
          uploadError
        );

        addError(
          'Failed to upload image. Please try again.'
        );

        return;
      }

      const {
        data: urlData,
      } = supabase.storage
        .from(bucketName)
        .getPublicUrl(
          filePath
        );

      const avatarUrl =
        urlData.publicUrl;

      const {
        error: updateError,
      } = await supabase
        .from('profiles')
        .update({
          avatar_url:
            avatarUrl,

          updated_at:
            new Date().toISOString(),
        })
        .eq(
          'id',
          user?.id
        );

      if (updateError) {
        console.error(
          'Update error:',
          updateError
        );

        addError(
          'Failed to update profile with new avatar'
        );

        return;
      }

      await fetchProfileData();

      addSuccess(
        'Profile photo updated successfully! 🎉'
      );
    } catch (error: any) {
      console.error(
        'Error uploading avatar:',
        error
      );

      addError(
        error.message ||
          'Failed to upload avatar'
      );
    } finally {
      setIsSaving(false);
      e.target.value = '';
    }
  };

  /* =======================================================
     SHARE
  ======================================================= */

  const handleShare = () => {
    setShowShareDialog(true);
  };

  const copyProfileLink =
    async () => {
      const url =
        `${window.location.origin}/profile/${profile?.username || user?.id}`;

      await navigator.clipboard.writeText(
        url
      );

      addSuccess(
        'Profile link copied to clipboard!'
      );

      setShowShareDialog(false);
    };

  /* =======================================================
     LOADING
  ======================================================= */

  if (
    isLoading ||
    authLoading
  ) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-6">
          <Skeleton className="h-72 w-full rounded-3xl" />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <Skeleton className="h-[420px] lg:col-span-4 rounded-2xl" />
            <Skeleton className="h-[620px] lg:col-span-8 rounded-2xl" />
          </div>
        </div>
      </div>
    );
  }

  /* =======================================================
     MAIN PAGE
  ======================================================= */

  return (
    <main className="min-h-screen bg-background">
      <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6 sm:py-10">

        {/* =================================================
            PROFILE HERO
        ================================================= */}

        <Card className="relative overflow-hidden rounded-3xl border-border/50 bg-card/80 backdrop-blur-xl shadow-xl">

          {/* Decorative background */}
          <div className="absolute inset-0 pointer-events-none overflow-hidden">
            <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-primary/10 blur-3xl" />
            <div className="absolute -left-24 -bottom-24 h-72 w-72 rounded-full bg-blue-500/10 blur-3xl" />
          </div>

          {/* Cover */}
          <div className="relative h-32 sm:h-44 md:h-52 overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-primary/25 via-primary/10 to-amber-500/10" />

            <div className="absolute inset-0 opacity-40">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(255,255,255,0.15),transparent_25%),radial-gradient(circle_at_80%_30%,rgba(255,255,255,0.1),transparent_20%)]" />
            </div>
          </div>

          {/* Hero content */}
          <div className="relative px-5 sm:px-7 lg:px-8 pb-7">
            <div className="-mt-16 sm:-mt-20">

              <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">

                {/* Profile identity */}
                <div className="flex flex-col sm:flex-row items-center sm:items-end gap-5 text-center sm:text-left">

                  {/* Avatar */}
                  <div className="relative group shrink-0">
                    <div className="h-28 w-28 sm:h-32 sm:w-32 rounded-3xl overflow-hidden border-4 border-background bg-gradient-to-br from-primary to-primary/70 text-primary-foreground flex items-center justify-center text-3xl sm:text-4xl font-bold shadow-2xl">
                      {profile?.avatar_url ? (
                        <img
                          src={profile.avatar_url}
                          alt={
                            profile.full_name ||
                            'Profile avatar'
                          }
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        getInitials(
                          profile?.full_name ||
                            user?.email ||
                            'U'
                        )
                      )}
                    </div>

                    {/* Camera */}
                    <label
                      htmlFor="avatar-upload"
                      className="absolute -right-1 -bottom-1 h-9 w-9 rounded-xl bg-primary text-primary-foreground flex items-center justify-center shadow-lg cursor-pointer transition-transform hover:scale-105"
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
                      <span className="absolute top-2 right-2 h-6 w-6 rounded-full bg-emerald-500 border-2 border-background flex items-center justify-center shadow-md">
                        <Check className="h-3.5 w-3.5 text-white" />
                      </span>
                    )}
                  </div>

                  {/* Identity details */}
                  <div className="min-w-0 pb-1">
                    <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                      <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
                        {profile?.full_name ||
                          'Anonymous User'}
                      </h1>

                      {profile?.is_verified && (
                        <Badge className="bg-emerald-500/10 text-emerald-500 border-emerald-500/20">
                          <CheckCircle2 className="h-3.5 w-3.5 mr-1" />
                          Verified
                        </Badge>
                      )}

                      {profile?.opt_in_talent_pool && (
                        <Badge
                          variant="secondary"
                          className="bg-primary/10 text-primary border-primary/20"
                        >
                          <Sparkles className="h-3.5 w-3.5 mr-1" />
                          Talent Pool
                        </Badge>
                      )}
                    </div>

                    <p className="text-sm text-muted-foreground mt-1">
                      @{profile?.username ||
                        'username'}
                    </p>

                    <div className="flex flex-wrap justify-center sm:justify-start gap-x-4 gap-y-2 mt-3 text-xs text-muted-foreground">
                      {profile?.current_occupation && (
                        <span className="flex items-center gap-1.5">
                          <Briefcase className="h-3.5 w-3.5 text-primary" />
                          {profile.current_occupation}
                        </span>
                      )}

                      {profile?.country && (
                        <span className="flex items-center gap-1.5">
                          <MapPin className="h-3.5 w-3.5 text-primary" />
                          {profile.city
                            ? `${profile.city}, `
                            : ''}
                          {profile.country}
                        </span>
                      )}

                      {stats &&
                        stats.experience_years >
                          0 && (
                          <span className="flex items-center gap-1.5">
                            <Clock className="h-3.5 w-3.5 text-primary" />
                            {stats.experience_years}+
                            years experience
                          </span>
                        )}
                    </div>

                    <div className="flex items-center justify-center sm:justify-start gap-1.5 mt-2 text-xs text-muted-foreground">
                      <Mail className="h-3.5 w-3.5" />
                      {user?.email}
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center justify-center lg:justify-end gap-2.5 w-full lg:w-auto">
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
                        onClick={() =>
                          setIsEditing(true)
                        }
                        className="gap-2"
                      >
                        <Edit3 className="h-4 w-4" />
                        Edit Profile
                      </Button>
                    </>
                  ) : (
                    <>
                      <Button
                        variant="outline"
                        onClick={() =>
                          setIsEditing(false)
                        }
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
                        Save Changes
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
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-3">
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

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mt-6">

          {/* =================================================
              LEFT SIDEBAR
          ================================================= */}

          <aside className="lg:col-span-4 space-y-6">

            {/* Account overview */}
            <Card className="p-5 sm:p-6 bg-card/80 backdrop-blur-xl border-border/50 shadow-sm rounded-2xl">
              <div className="mb-4">
                <h3 className="font-semibold">
                  Account Overview
                </h3>

                <p className="text-xs text-muted-foreground mt-1">
                  Your account and profile status
                </p>
              </div>

              <div>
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
              </div>
            </Card>

            {/* Social */}
            <Card className="p-5 sm:p-6 bg-card/80 backdrop-blur-xl border-border/50 shadow-sm rounded-2xl">
              <div className="mb-4">
                <h3 className="font-semibold">
                  Social Presence
                </h3>

                <p className="text-xs text-muted-foreground mt-1">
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
                    className="flex items-center justify-between p-3 rounded-xl border border-border/50 bg-background/40 hover:bg-muted/50 transition-colors"
                  >
                    <span className="flex items-center gap-2.5 font-medium text-sm">
                      <FaLinkedin className="h-4 w-4 text-blue-600" />
                      LinkedIn
                    </span>

                    <ExternalLink className="h-3.5 w-3.5 text-muted-foreground" />
                  </Link>
                ) : (
                  <p className="text-xs text-muted-foreground italic">
                    No LinkedIn profile linked
                  </p>
                )}

                {profile?.github_url ? (
                  <Link
                    href={
                      profile.github_url
                    }
                    target="_blank"
                    className="flex items-center justify-between p-3 rounded-xl border border-border/50 bg-background/40 hover:bg-muted/50 transition-colors"
                  >
                    <span className="flex items-center gap-2.5 font-medium text-sm">
                      <FaGithub className="h-4 w-4" />
                      GitHub
                    </span>

                    <ExternalLink className="h-3.5 w-3.5 text-muted-foreground" />
                  </Link>
                ) : (
                  <p className="text-xs text-muted-foreground italic">
                    No GitHub profile linked
                  </p>
                )}

                {profile?.website_url ? (
                  <Link
                    href={
                      profile.website_url
                    }
                    target="_blank"
                    className="flex items-center justify-between p-3 rounded-xl border border-border/50 bg-background/40 hover:bg-muted/50 transition-colors"
                  >
                    <span className="flex items-center gap-2.5 font-medium text-sm">
                      <Globe className="h-4 w-4 text-emerald-600" />
                      Portfolio
                    </span>

                    <ExternalLink className="h-3.5 w-3.5 text-muted-foreground" />
                  </Link>
                ) : (
                  <p className="text-xs text-muted-foreground italic">
                    No website linked
                  </p>
                )}
              </div>
            </Card>

            {/* Platforms */}
            <Card className="p-5 sm:p-6 bg-card/80 backdrop-blur-xl border-border/50 shadow-sm rounded-2xl">
              <div className="mb-4">
                <h3 className="font-semibold">
                  Platforms Worked On
                </h3>

                <p className="text-xs text-muted-foreground mt-1">
                  Your connected work platforms
                </p>
              </div>

              {userPlatforms.length >
              0 ? (
                <div className="flex flex-wrap gap-2">
                  {userPlatforms.map(
                    (
                      platform
                    ) => (
                      <Badge
                        key={platform}
                        variant="outline"
                        className="px-3 py-1.5 gap-2 bg-background/50"
                      >
                        <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                        {platform}
                      </Badge>
                    )
                  )}
                </div>
              ) : (
                <p className="text-xs text-muted-foreground italic">
                  No platforms listed yet.
                </p>
              )}
            </Card>
          </aside>

          {/* =================================================
              RIGHT CONTENT
          ================================================= */}

          <section className="lg:col-span-8 space-y-6">

            {/* Tabs */}
            <div className="sticky top-2 z-20">
              <div className="flex gap-1 p-1.5 bg-muted/80 backdrop-blur-xl rounded-2xl border border-border/50 shadow-sm overflow-x-auto">
                {[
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
                ].map((tab) => {
                  const Icon =
                    tab.icon;

                  return (
                    <button
                      key={
                        tab.key
                      }
                      type="button"
                      onClick={() =>
                        setActiveTab(
                          tab.key
                        )
                      }
                      className={cn(
                        'flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium whitespace-nowrap transition-all min-w-[110px] flex-1',
                        activeTab ===
                          tab.key
                          ? 'bg-background text-foreground shadow-sm'
                          : 'text-muted-foreground hover:text-foreground hover:bg-background/50'
                      )}
                    >
                      <Icon className="h-4 w-4" />
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* =================================================
                OVERVIEW TAB
            ================================================= */}

            {activeTab ===
              'overview' && (
              <Card className="p-6 sm:p-8 bg-card/80 backdrop-blur-xl border-border/50 shadow-sm rounded-2xl">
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

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="text-xs font-medium text-muted-foreground">
                          Full Name
                        </label>

                        <Input
                          value={
                            formData.full_name
                          }
                          onChange={(e) =>
                            handleInputChange(
                              'full_name',
                              e.target.value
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
                          onChange={(e) =>
                            handleInputChange(
                              'username',
                              e.target.value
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
                        onChange={(e) =>
                          handleInputChange(
                            'bio',
                            e.target.value
                          )
                        }
                        className="mt-1.5 min-h-[150px] w-full rounded-xl border border-border bg-background px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary resize-y"
                        placeholder="Tell recruiters and other professionals about yourself..."
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="text-xs font-medium text-muted-foreground">
                          Country
                        </label>

                        <select
                          value={
                            formData.country
                          }
                          onChange={(e) =>
                            handleInputChange(
                              'country',
                              e.target.value
                            )
                          }
                          className="mt-1.5 h-11 w-full rounded-xl border border-border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-primary/20"
                        >
                          <option value="">
                            Select country...
                          </option>

                          {COUNTRY_OPTIONS.map(
                            (
                              country
                            ) => (
                              <option
                                key={
                                  country
                                }
                                value={
                                  country
                                }
                              >
                                {
                                  country
                                }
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
                          onChange={(e) =>
                            handleInputChange(
                              'city',
                              e.target.value
                            )
                          }
                          placeholder="e.g. Lagos"
                          className="mt-1.5"
                        />
                      </div>
                    </div>
                  </div>
                ) : (
                  <>
                    {profile?.bio ? (
                      <div className="rounded-2xl bg-muted/30 border border-border/40 p-5 sm:p-6">
                        <p className="text-sm sm:text-base leading-7 text-muted-foreground whitespace-pre-line">
                          {
                            profile.bio
                          }
                        </p>
                      </div>
                    ) : (
                      <div className="rounded-2xl border border-dashed border-border p-8 text-center">
                        <User className="h-8 w-8 mx-auto text-muted-foreground/50" />

                        <p className="text-sm text-muted-foreground mt-3">
                          No bio added yet.
                        </p>

                        <p className="text-xs text-muted-foreground mt-1">
                          Add a short introduction to make your profile stronger.
                        </p>
                      </div>
                    )}
                  </>
                )}
              </Card>
            )}

            {/* =================================================
                PROFESSIONAL TAB
            ================================================= */}

            {activeTab ===
              'professional' && (
              <Card className="p-6 sm:p-8 bg-card/80 backdrop-blur-xl border-border/50 shadow-sm rounded-2xl">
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

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="text-xs font-medium text-muted-foreground">
                          Experience Level
                        </label>

                        <select
                          value={
                            formData.experience_level
                          }
                          onChange={(e) =>
                            handleInputChange(
                              'experience_level',
                              e.target.value
                            )
                          }
                          className="mt-1.5 h-11 w-full rounded-xl border border-border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-primary/20"
                        >
                          <option value="">
                            Select level...
                          </option>

                          {EXPERIENCE_LEVEL_OPTIONS.map(
                            (
                              level
                            ) => (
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
                          onChange={(e) =>
                            handleInputChange(
                              'current_occupation',
                              e.target.value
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
                          onChange={(e) =>
                            handleInputChange(
                              'employer',
                              e.target.value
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
                          onChange={(e) =>
                            handleInputChange(
                              'highest_education',
                              e.target.value
                            )
                          }
                          className="mt-1.5 h-11 w-full rounded-xl border border-border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-primary/20"
                        >
                          <option value="">
                            Select degree...
                          </option>

                          {EDUCATION_OPTIONS.map(
                            (
                              education
                            ) => (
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
                          onChange={(e) =>
                            handleInputChange(
                              'field_of_study',
                              e.target.value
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
                          onChange={(e) =>
                            handleInputChange(
                              'school',
                              e.target.value
                            )
                          }
                          placeholder="University name"
                          className="mt-1.5"
                        />
                      </div>
                    </div>

                    <div className="pt-6 border-t border-border/50">
                      <div className="mb-4">
                        <h3 className="text-sm font-semibold">
                          Social & Professional Links
                        </h3>

                        <p className="text-xs text-muted-foreground mt-1">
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
                            onChange={(e) =>
                              handleInputChange(
                                'linkedin_url',
                                e.target.value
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
                            onChange={(e) =>
                              handleInputChange(
                                'github_url',
                                e.target.value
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
                            onChange={(e) =>
                              handleInputChange(
                                'website_url',
                                e.target.value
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
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

                    <div className="p-5 rounded-2xl border border-border/50 bg-background/40">
                      <div className="flex items-center gap-2 text-xs text-muted-foreground uppercase tracking-wider">
                        <Briefcase className="h-3.5 w-3.5" />
                        Occupation
                      </div>

                      <p className="font-semibold mt-2">
                        {profile?.current_occupation ||
                          'Not specified'}
                      </p>

                      <p className="text-xs text-muted-foreground mt-1">
                        {profile?.employer
                          ? `@ ${profile.employer}`
                          : 'Independent'}
                      </p>
                    </div>

                    <div className="p-5 rounded-2xl border border-border/50 bg-background/40">
                      <div className="flex items-center gap-2 text-xs text-muted-foreground uppercase tracking-wider">
                        <Clock className="h-3.5 w-3.5" />
                        Experience
                      </div>

                      <p className="font-semibold mt-2">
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

                    <div className="p-5 rounded-2xl border border-border/50 bg-background/40">
                      <div className="flex items-center gap-2 text-xs text-muted-foreground uppercase tracking-wider">
                        <GraduationCap className="h-3.5 w-3.5" />
                        Education
                      </div>

                      <p className="font-semibold mt-2">
                        {profile?.highest_education
                          ? EDUCATION_OPTIONS.find(
                              (item) =>
                                item.value ===
                                profile.highest_education
                            )?.label ||
                            profile.highest_education
                          : 'Not specified'}
                      </p>

                      <p className="text-xs text-muted-foreground mt-1">
                        {profile?.field_of_study ||
                          'General Studies'}
                      </p>
                    </div>

                    <div className="p-5 rounded-2xl border border-border/50 bg-background/40">
                      <div className="flex items-center gap-2 text-xs text-muted-foreground uppercase tracking-wider">
                        <GraduationCap className="h-3.5 w-3.5" />
                        Institution
                      </div>

                      <p className="font-semibold mt-2">
                        {profile?.school ||
                          'Not specified'}
                      </p>
                    </div>
                  </div>
                )}
              </Card>
            )}

            {/* =================================================
                SKILLS TAB
            ================================================= */}

            {activeTab ===
              'skills' && (
              <Card className="p-6 sm:p-8 bg-card/80 backdrop-blur-xl border-border/50 shadow-sm rounded-2xl">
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

                    {/* Skills */}
                    <div>
                      <label className="text-xs font-medium text-muted-foreground">
                        Skills
                      </label>

                      <div className="flex gap-2 mt-1.5">
                        <Input
                          value={
                            skillInput
                          }
                          onChange={(e) =>
                            setSkillInput(
                              e.target.value
                            )
                          }
                          onKeyDown={(e) => {
                            if (
                              e.key ===
                              'Enter'
                            ) {
                              e.preventDefault();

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

                      <div className="flex flex-wrap gap-2 mt-3">
                        {formData.skills.map(
                          (skill) => (
                            <Badge
                              key={
                                skill
                              }
                              variant="secondary"
                              className="gap-1.5 px-3 py-1.5 bg-primary/10 text-primary border-primary/20"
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
                              >
                                <X className="h-3 w-3" />
                              </button>
                            </Badge>
                          )
                        )}
                      </div>
                    </div>

                    {/* Languages */}
                    <div>
                      <label className="text-xs font-medium text-muted-foreground">
                        Languages
                      </label>

                      <div className="flex gap-2 mt-1.5">
                        <Input
                          value={
                            languageInput
                          }
                          onChange={(e) =>
                            setLanguageInput(
                              e.target.value
                            )
                          }
                          onKeyDown={(e) => {
                            if (
                              e.key ===
                              'Enter'
                            ) {
                              e.preventDefault();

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

                      <div className="flex flex-wrap gap-2 mt-3">
                        {formData.languages.map(
                          (language) => (
                            <Badge
                              key={
                                language
                              }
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
                              >
                                <X className="h-3 w-3" />
                              </button>
                            </Badge>
                          )
                        )}
                      </div>
                    </div>

                    {/* Interests */}
                    <div>
                      <label className="text-xs font-medium text-muted-foreground">
                        Interests
                      </label>

                      <div className="flex gap-2 mt-1.5">
                        <Input
                          value={
                            interestInput
                          }
                          onChange={(e) =>
                            setInterestInput(
                              e.target.value
                            )
                          }
                          onKeyDown={(e) => {
                            if (
                              e.key ===
                              'Enter'
                            ) {
                              e.preventDefault();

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

                      <div className="flex flex-wrap gap-2 mt-3">
                        {formData.interests.map(
                          (interest) => (
                            <Badge
                              key={
                                interest
                              }
                              variant="secondary"
                              className="gap-1.5 px-3 py-1.5 bg-muted/60"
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
                      <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">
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
                      <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">
                        Languages
                      </h3>

                      <TagList
                        items={
                          profile?.languages ||
                          []
                        }
                        variant="outline"
                        icon={
                          <Languages className="h-3.5 w-3.5 mr-1.5 text-primary" />
                        }
                      />
                    </div>

                    <Separator />

                    <div>
                      <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">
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
                SETTINGS TAB
            ================================================= */}

            {activeTab ===
              'settings' && (
              <Card className="p-6 sm:p-8 bg-card/80 backdrop-blur-xl border-border/50 shadow-sm rounded-2xl">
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
                        'opt_in_talent_pool',
                      label:
                        'Talent Pool Opt-In',
                      description:
                        'Allow recruiters to discover your profile for exclusive AI roles.',
                      value:
                        isEditing
                          ? formData.opt_in_talent_pool
                          : profile?.opt_in_talent_pool ||
                            false,
                    },
                    {
                      key:
                        'email_notifications',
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
                        'job_alerts',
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
                        'is_public',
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
                  ].map(
                    (item) => (
                      <div
                        key={
                          item.key
                        }
                        className="flex items-center justify-between gap-4 p-4 sm:p-5 rounded-2xl border border-border/50 bg-background/40"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-semibold">
                            {
                              item.label
                            }
                          </p>

                          <p className="text-xs text-muted-foreground mt-1 leading-5">
                            {
                              item.description
                            }
                          </p>
                        </div>

                        <button
                          type="button"
                          disabled={
                            !isEditing
                          }
                          onClick={() =>
                            handleInputChange(
                              item.key as keyof typeof formData,
                              !item.value
                            )
                          }
                          className={cn(
                            'relative h-6 w-11 rounded-full shrink-0 transition-colors',
                            item.value
                              ? 'bg-primary'
                              : 'bg-muted',
                            !isEditing &&
                              'opacity-60 cursor-not-allowed'
                          )}
                        >
                          <span
                            className={cn(
                              'absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition-transform',
                              item.value &&
                                'translate-x-5'
                            )}
                          />
                        </button>
                      </div>
                    )
                  )}
                </div>

                {!isEditing && (
                  <div className="mt-6 rounded-2xl bg-muted/40 border border-border/50 p-5 text-center">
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
        open={
          showShareDialog
        }
        onOpenChange={
          setShowShareDialog
        }
      >
        <DialogContent className="sm:max-w-md rounded-3xl bg-card/95 backdrop-blur-2xl border-border/60">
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
            <div className="p-4 rounded-2xl bg-background/60 border border-border/60">
              <p className="text-xs text-muted-foreground mb-2">
                Profile URL
              </p>

              <div className="flex items-center gap-2">
                <p className="text-sm font-mono truncate flex-1">
                  {`${
                    typeof window !==
                    'undefined'
                      ? window.location.origin
                      : ''
                  }/profile/${
                    profile?.username ||
                    user?.id
                  }`}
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
                className="w-full justify-start gap-3 h-11"
                onClick={() => {
                  const url =
                    `${window.location.origin}/profile/${profile?.username || user?.id}`;

                  window.open(
                    `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(
                      url
                    )}`,
                    '_blank'
                  );
                }}
              >
                <FaLinkedin className="h-4 w-4 text-blue-600" />
                Share on LinkedIn
              </Button>

              <Button
                variant="outline"
                className="w-full justify-start gap-3 h-11"
                onClick={() => {
                  const url =
                    `${window.location.origin}/profile/${profile?.username || user?.id}`;

                  window.open(
                    `https://twitter.com/intent/tweet?text=${encodeURIComponent(
                      'Check out my professional profile on AI Seeker!'
                    )}&url=${encodeURIComponent(
                      url
                    )}`,
                    '_blank'
                  );
                }}
              >
                <FaTwitter className="h-4 w-4 text-sky-500" />
                Share on Twitter
              </Button>

              <Button
                variant="outline"
                className="w-full justify-start gap-3 h-11"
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