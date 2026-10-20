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
import {
  Bookmark,
  User,
  MapPin,
  Briefcase,
  Globe,
  Save,
  X,
  Sparkles,
  Shield,
  Clock,
  Calendar,
  Loader2,
  CheckCircle2,
  Code2,
  Languages,
  Plus,
  ExternalLink,
  Sliders,
  Award,
  Target,
  Camera,
  GraduationCap,
  Mail,
} from 'lucide-react';

import {
  FaGithub,
  FaLinkedin,
} from 'react-icons/fa';

import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { Separator } from '@/components/ui/separator';

import { cn } from '@/lib/utils/cn';
import { useAuth } from '@/providers/auth-provider';
import { useToast } from '@/providers/toast-provider';
import { createClient } from '@/lib/supabase/client';
import { useCountry } from '@/providers/country-provider';
import { ErrorBoundary } from '@/components/shared/error-boundary';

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

type TabKey = 'overview' | 'professional' | 'skills' | 'settings';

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
  'Nigeria', 'United States', 'United Kingdom', 'Canada', 'India', 'Germany',
  'Philippines', 'Brazil', 'Australia', 'Kenya', 'South Africa', 'Mexico',
  'Spain', 'France', 'Italy', 'Netherlands', 'Sweden', 'Norway', 'Denmark',
  'Finland', 'Poland', 'Ukraine', 'Romania', 'Bulgaria', 'Greece', 'Turkey',
  'Israel', 'United Arab Emirates', 'Saudi Arabia', 'Singapore', 'Malaysia',
  'Indonesia', 'Vietnam', 'Thailand', 'Pakistan', 'Bangladesh', 'Egypt',
  'Morocco', 'Tunisia', 'Algeria', 'Ghana', 'Cameroon', 'Uganda', 'Tanzania',
  'Zimbabwe', 'New Zealand', 'Ireland', 'Portugal', 'Switzerland', 'Austria',
  'Belgium', 'Czech Republic', 'Hungary', 'Slovakia',
];

/* =========================================================
   HELPERS
========================================================= */

function createEmptyFormData(defaultCountry = ''): FormData {
  return {
    full_name: '', username: '', bio: '', country: defaultCountry, city: '',
    experience_level: '', current_occupation: '', employer: '',
    highest_education: '', field_of_study: '', school: '',
    linkedin_url: '', github_url: '', website_url: '',
    languages: [], skills: [], interests: [],
    email_notifications: true, job_alerts: true, is_public: true,
    opt_in_talent_pool: false,
  };
}

function profileToFormData(profile: Profile, defaultCountry = ''): FormData {
  return {
    full_name: profile.full_name || '',
    username: profile.username || '',
    bio: profile.bio || '',
    country: profile.country || defaultCountry || '',
    city: profile.city || '',
    experience_level: profile.experience_level || '',
    current_occupation: profile.current_occupation || '',
    employer: profile.employer || '',
    highest_education: profile.highest_education || '',
    field_of_study: profile.field_of_study || '',
    school: profile.school || '',
    linkedin_url: profile.linkedin_url || '',
    github_url: profile.github_url || '',
    website_url: profile.website_url || '',
    languages: Array.isArray(profile.languages) ? profile.languages : [],
    skills: Array.isArray(profile.skills) ? profile.skills : [],
    interests: Array.isArray(profile.interests) ? profile.interests : [],
    email_notifications: profile.email_notifications !== false,
    job_alerts: profile.job_alerts !== false,
    is_public: profile.is_public !== false,
    opt_in_talent_pool: profile.opt_in_talent_pool === true,
  };
}

function getInitials(name: string | null | undefined): string {
  if (!name) return 'U';
  return name.split(' ').filter(Boolean).map((word) => word[0]).join('').toUpperCase().slice(0, 2);
}

function normalizeCountryName(country: unknown): string {
  if (typeof country === 'string') return country;
  if (country && typeof country === 'object' && 'name' in country) {
    const name = (country as { name?: unknown }).name;
    return typeof name === 'string' ? name : '';
  }
  return '';
}

/* =========================================================
   REUSABLE COMPONENTS
========================================================= */

function SectionHeader({ icon, title, description }: { icon: ReactNode; title: string; description?: string; }) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
          {icon}
        </div>
        <div className="min-w-0">
          <h2 className="text-lg font-bold tracking-tight sm:text-xl">{title}</h2>
          {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
        </div>
      </div>
    </div>
  );
}

/* =========================================================
   EDIT PROFILE CONTENT
========================================================= */

function EditProfileContent() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const { addError, addSuccess } = useToast();
  const countryContext = useCountry();

  const defaultCountryName = useMemo(
    () => normalizeCountryName(countryContext?.selectedCountry),
    [countryContext?.selectedCountry]
  );

  const addErrorRef = useRef(addError);
  const addSuccessRef = useRef(addSuccess);

  useEffect(() => { addErrorRef.current = addError; }, [addError]);
  useEffect(() => { addSuccessRef.current = addSuccess; }, [addSuccess]);

  /* STATE */
  const [profile, setProfile] = useState<Profile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [activeTab, setActiveTab] = useState<TabKey>('overview');
  const [formData, setFormData] = useState<FormData>(() => createEmptyFormData(defaultCountryName));
  const [skillInput, setSkillInput] = useState('');
  const [languageInput, setLanguageInput] = useState('');
  const [interestInput, setInterestInput] = useState('');

  const initialLoadDone = useRef(false);

  /* AUTH */
  useEffect(() => {
    if (!authLoading && !user) {
      router.replace('/sign-in');
    }
  }, [authLoading, user, router]);

  /* FETCH PROFILE */
  const fetchProfileData = useCallback(async () => {
    const userId = user?.id;
    if (!userId) return;

    setIsLoading(true);
    try {
      const { data: profileData, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .maybeSingle();

      if (profileError) throw profileError;

      const normalizedProfile = profileData as Profile | null;
      setProfile(normalizedProfile);

      if (normalizedProfile) {
        setFormData(profileToFormData(normalizedProfile, defaultCountryName));
      } else {
        setFormData(createEmptyFormData(defaultCountryName));
      }
    } catch (error) {
      console.error('Error fetching profile:', error);
      addErrorRef.current('Failed to load profile. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }, [user?.id, defaultCountryName]);

  useEffect(() => {
    if (authLoading) return;
    if (!user?.id) return;
    if (!initialLoadDone.current) {
      initialLoadDone.current = true;
      void fetchProfileData();
    }
  }, [authLoading, user?.id, fetchProfileData]);

  /* FORM HANDLERS */
  const handleInputChange = <K extends keyof FormData>(field: K, value: FormData[K]) => {
    setFormData((previous) => ({ ...previous, [field]: value }));
  };

  const handleAddTag = (field: 'skills' | 'languages' | 'interests', inputValue: string, clearInput: (value: string) => void) => {
    const trimmed = inputValue.trim();
    if (!trimmed) return;

    setFormData((previous) => {
      const current = previous[field];
      if (current.some((item) => item.toLowerCase() === trimmed.toLowerCase())) return previous;
      return { ...previous, [field]: [...current, trimmed] };
    });

    clearInput('');
  };

  const handleRemoveTag = (field: 'skills' | 'languages' | 'interests', tagToRemove: string) => {
    setFormData((previous) => ({
      ...previous,
      [field]: previous[field].filter((tag) => tag !== tagToRemove),
    }));
  };

  /* SAVE PROFILE */
  const handleSaveProfile = async () => {
    if (!user?.id) {
      addErrorRef.current('You must be signed in to update your profile.');
      return;
    }
    if (isSaving) return;

    setIsSaving(true);
    try {
      const payload = {
        id: user.id,
        full_name: formData.full_name.trim() || null,
        username: formData.username.trim() || null,
        bio: formData.bio.trim() || null,
        country: formData.country.trim() || null,
        city: formData.city.trim() || null,
        experience_level: formData.experience_level || null,
        current_occupation: formData.current_occupation.trim() || null,
        employer: formData.employer.trim() || null,
        highest_education: formData.highest_education || null,
        field_of_study: formData.field_of_study.trim() || null,
        school: formData.school.trim() || null,
        linkedin_url: formData.linkedin_url.trim() || null,
        github_url: formData.github_url.trim() || null,
        website_url: formData.website_url.trim() || null,
        languages: formData.languages,
        skills: formData.skills,
        interests: formData.interests,
        email_notifications: formData.email_notifications,
        job_alerts: formData.job_alerts,
        is_public: formData.is_public,
        opt_in_talent_pool: formData.opt_in_talent_pool,
        updated_at: new Date().toISOString(),
      };

      const { error } = await supabase.from('profiles').upsert(payload, { onConflict: 'id' });
      if (error) throw error;

      addSuccessRef.current('Profile updated successfully! 🎉');
      
      // Redirect back to the profile page after saving
      router.push('/dashboard/profile');
      router.refresh();

    } catch (error) {
      console.error('Error saving profile:', error);
      addErrorRef.current('Failed to save profile. Please check your profile fields and try again.');
    } finally {
      setIsSaving(false);
    }
  };

  /* AVATAR UPLOAD */
  const handleAvatarUpload = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || !user?.id) return;

    const validTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
    if (!validTypes.includes(file.type)) {
      addErrorRef.current('Please upload a valid image (JPEG, PNG, WebP, or GIF).');
      event.target.value = '';
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      addErrorRef.current('Image must be less than 5MB.');
      event.target.value = '';
      return;
    }

    setIsSaving(true);
    try {
      const bucketName = 'avatars';
      const extension = file.name.split('.').pop()?.toLowerCase() || 'jpg';
      const filePath = `${user.id}/${Date.now()}.${extension}`;

      const { error: uploadError } = await supabase.storage
        .from(bucketName)
        .upload(filePath, file, { cacheControl: '3600', upsert: true });

      if (uploadError) throw uploadError;

      const { data: publicUrlData } = supabase.storage.from(bucketName).getPublicUrl(filePath);
      const avatarUrl = publicUrlData.publicUrl + `?t=${Date.now()}`;

      const { data: updatedProfile, error: updateError } = await supabase
        .from('profiles')
        .update({ avatar_url: avatarUrl, updated_at: new Date().toISOString() })
        .eq('id', user.id)
        .select('*')
        .single();

      if (updateError) throw updateError;

      const normalizedProfile = updatedProfile as Profile;
      setProfile(normalizedProfile);
      setFormData(profileToFormData(normalizedProfile, defaultCountryName));
      
      addSuccessRef.current('Profile photo updated successfully! 🎉');
      await fetchProfileData();
    } catch (error) {
      console.error('Error uploading avatar:', error);
      addErrorRef.current(error instanceof Error ? error.message : 'Failed to upload avatar.');
    } finally {
      setIsSaving(false);
      event.target.value = '';
    }
  };

  /* TABS */
  const tabs = [
    { key: 'overview' as TabKey, label: 'Overview', icon: User },
    { key: 'professional' as TabKey, label: 'Experience', icon: Briefcase },
    { key: 'skills' as TabKey, label: 'Skills', icon: Code2 },
    { key: 'settings' as TabKey, label: 'Settings', icon: Sliders },
  ];

  /* LOADING */
  if (authLoading || isLoading) {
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

  if (!user) return null;

  /* MAIN RENDER */
  return (
    <main className="min-h-screen bg-background">
      <div className="container mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-10 lg:px-8">

        {/* PROFILE HERO */}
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
                  <div className="group relative shrink-0">
                    <div className="flex h-28 w-28 items-center justify-center overflow-hidden rounded-3xl border-4 border-background bg-linear-to-br from-primary to-primary/70 text-3xl font-bold text-primary-foreground shadow-2xl sm:h-32 sm:w-32 sm:text-4xl">
                      {profile?.avatar_url ? (
                        <img
                          src={profile.avatar_url}
                          alt={profile.full_name || 'Profile avatar'}
                          className="h-full w-full object-cover"
                          onError={(e) => {
                            const target = e.currentTarget;
                            target.style.display = 'none';
                            const parent = target.parentElement;
                            if (parent) {
                              const fallback = document.createElement('span');
                              fallback.className = 'text-3xl font-bold';
                              fallback.textContent = getInitials(profile?.full_name || user.email || 'U');
                              parent.appendChild(fallback);
                            }
                          }}
                        />
                      ) : (
                        getInitials(profile?.full_name || user.email || 'U')
                      )}
                    </div>

                    <label
                      htmlFor="avatar-upload"
                      className="absolute -bottom-1 -right-1 flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-lg transition-transform hover:scale-105"
                    >
                      {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Camera className="h-4 w-4" />}
                    </label>

                    <input
                      id="avatar-upload"
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/gif"
                      className="hidden"
                      onChange={handleAvatarUpload}
                      disabled={isSaving}
                    />
                  </div>

                  <div className="min-w-0 pb-1">
                    <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
                      <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
                        Editing Profile
                      </h1>
                    </div>
                    <p className="mt-1 text-sm text-muted-foreground">
                      Update your professional details and preferences.
                    </p>
                  </div>
                </div>

                {/* ACTIONS */}
                <div className="flex w-full items-center justify-center gap-2.5 lg:w-auto lg:justify-end">
                  <Link href="/dashboard/profile">
                    <Button variant="outline" disabled={isSaving} className="gap-2">
                      <X className="h-4 w-4" /> Cancel
                    </Button>
                  </Link>

                  <Button onClick={handleSaveProfile} disabled={isSaving} className="gap-2">
                    {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                    <span>{isSaving ? 'Saving...' : 'Save Changes'}</span>
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </Card>

        {/* MAIN CONTENT */}
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">

          {/* SIDEBAR (Account status) */}
          <aside className="space-y-6 lg:col-span-4">
            <Card className="rounded-2xl border-border/50 bg-card/80 p-5 shadow-sm backdrop-blur-xl sm:p-6">
              <div className="mb-4">
                <h3 className="font-semibold">Account Details</h3>
                <p className="mt-1 text-xs text-muted-foreground">Your current account status</p>
              </div>
              <div className="flex items-center justify-between gap-4 border-b border-border/30 py-3 last:border-0">
                <span className="flex min-w-0 items-center gap-2 text-sm text-muted-foreground">
                  <Shield className="h-4 w-4" /> Visibility
                </span>
                <span className="max-w-[55%] truncate text-right text-sm font-medium text-foreground">
                  {profile?.is_public !== false ? 'Public' : 'Private'}
                </span>
              </div>
              <div className="flex items-center justify-between gap-4 border-b border-border/30 py-3 last:border-0">
                <span className="flex min-w-0 items-center gap-2 text-sm text-muted-foreground">
                  <Sparkles className="h-4 w-4" /> Talent Pool
                </span>
                <span className="max-w-[55%] truncate text-right text-sm font-medium text-foreground">
                  {profile?.opt_in_talent_pool ? 'Opted In' : 'Opted Out'}
                </span>
              </div>
            </Card>
          </aside>

          {/* RIGHT CONTENT */}
          <section className="space-y-6 lg:col-span-8">

            {/* TABS */}
            <div className="sticky top-2 z-20">
              <div className="flex gap-1 overflow-x-auto rounded-2xl border border-border/50 bg-muted/80 p-1.5 shadow-sm backdrop-blur-xl">
                {tabs.map((tab) => {
                  const Icon = tab.icon;
                  return (
                    <button
                      key={tab.key}
                      type="button"
                      onClick={() => setActiveTab(tab.key)}
                      className={cn(
                        'flex min-w-[100px] flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-xl px-3 py-2.5 text-sm font-medium transition-all sm:px-4',
                        activeTab === tab.key
                          ? 'bg-background text-foreground shadow-sm'
                          : 'text-muted-foreground hover:bg-background/50 hover:text-foreground'
                      )}
                    >
                      <Icon className="h-4 w-4" />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* OVERVIEW TAB */}
            {activeTab === 'overview' && (
              <Card className="rounded-2xl border-border/50 bg-card/80 p-6 shadow-sm backdrop-blur-xl sm:p-8">
                <SectionHeader icon={<User className="h-5 w-5" />} title="About Me" description="Your personal introduction and location" />
                <Separator className="my-6" />

                <div className="space-y-6">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="text-xs font-medium text-muted-foreground">Full Name</label>
                      <Input value={formData.full_name} onChange={(e) => handleInputChange('full_name', e.target.value)} className="mt-1.5" />
                    </div>
                    <div>
                      <label className="text-xs font-medium text-muted-foreground">Username</label>
                      <Input value={formData.username} onChange={(e) => handleInputChange('username', e.target.value)} className="mt-1.5" />
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-medium text-muted-foreground">Bio</label>
                    <textarea
                      value={formData.bio}
                      onChange={(e) => handleInputChange('bio', e.target.value)}
                      className="mt-1.5 min-h-[150px] w-full resize-y rounded-xl border border-border bg-background px-4 py-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                      placeholder="Tell recruiters about yourself..."
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="text-xs font-medium text-muted-foreground">Country</label>
                      <select
                        value={formData.country}
                        onChange={(e) => handleInputChange('country', e.target.value)}
                        className="mt-1.5 h-11 w-full rounded-xl border border-border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-primary/20"
                      >
                        <option value="">Select country...</option>
                        {COUNTRY_OPTIONS.map((c) => <option key={c} value={c}>{c}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="text-xs font-medium text-muted-foreground">City</label>
                      <Input value={formData.city} onChange={(e) => handleInputChange('city', e.target.value)} placeholder="e.g. Lagos" className="mt-1.5" />
                    </div>
                  </div>
                </div>
              </Card>
            )}

            {/* PROFESSIONAL TAB */}
            {activeTab === 'professional' && (
              <Card className="rounded-2xl border-border/50 bg-card/80 p-6 shadow-sm backdrop-blur-xl sm:p-8">
                <SectionHeader icon={<Briefcase className="h-5 w-5" />} title="Professional Details" description="Your career, education and professional links" />
                <Separator className="my-6" />

                <div className="space-y-7">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="text-xs font-medium text-muted-foreground">Experience Level</label>
                      <select
                        value={formData.experience_level}
                        onChange={(e) => handleInputChange('experience_level', e.target.value)}
                        className="mt-1.5 h-11 w-full rounded-xl border border-border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-primary/20"
                      >
                        <option value="">Select level...</option>
                        {EXPERIENCE_LEVEL_OPTIONS.map((l) => <option key={l.value} value={l.value}>{l.label}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="text-xs font-medium text-muted-foreground">Current Occupation</label>
                      <Input value={formData.current_occupation} onChange={(e) => handleInputChange('current_occupation', e.target.value)} placeholder="e.g. AI Data Trainer" className="mt-1.5" />
                    </div>
                    <div>
                      <label className="text-xs font-medium text-muted-foreground">Employer</label>
                      <Input value={formData.employer} onChange={(e) => handleInputChange('employer', e.target.value)} placeholder="Company name" className="mt-1.5" />
                    </div>
                    <div>
                      <label className="text-xs font-medium text-muted-foreground">Highest Education</label>
                      <select
                        value={formData.highest_education}
                        onChange={(e) => handleInputChange('highest_education', e.target.value)}
                        className="mt-1.5 h-11 w-full rounded-xl border border-border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-primary/20"
                      >
                        <option value="">Select degree...</option>
                        {EDUCATION_OPTIONS.map((ed) => <option key={ed.value} value={ed.value}>{ed.label}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="text-xs font-medium text-muted-foreground">Field of Study</label>
                      <Input value={formData.field_of_study} onChange={(e) => handleInputChange('field_of_study', e.target.value)} placeholder="e.g. Computer Science" className="mt-1.5" />
                    </div>
                    <div>
                      <label className="text-xs font-medium text-muted-foreground">School / Institution</label>
                      <Input value={formData.school} onChange={(e) => handleInputChange('school', e.target.value)} placeholder="University name" className="mt-1.5" />
                    </div>
                  </div>

                  <div className="border-t border-border/50 pt-6">
                    <div className="mb-4">
                      <h3 className="text-sm font-semibold">Social & Professional Links</h3>
                    </div>
                    <div className="grid grid-cols-1 gap-4">
                      <div>
                        <label className="text-xs font-medium text-muted-foreground flex items-center gap-2"><FaLinkedin /> LinkedIn URL</label>
                        <Input value={formData.linkedin_url} onChange={(e) => handleInputChange('linkedin_url', e.target.value)} placeholder="https://linkedin.com/in/username" className="mt-1.5" />
                      </div>
                      <div>
                        <label className="text-xs font-medium text-muted-foreground flex items-center gap-2"><FaGithub /> GitHub URL</label>
                        <Input value={formData.github_url} onChange={(e) => handleInputChange('github_url', e.target.value)} placeholder="https://github.com/username" className="mt-1.5" />
                      </div>
                      <div>
                        <label className="text-xs font-medium text-muted-foreground flex items-center gap-2"><Globe className="h-4 w-4" /> Portfolio Website</label>
                        <Input value={formData.website_url} onChange={(e) => handleInputChange('website_url', e.target.value)} placeholder="https://yourwebsite.com" className="mt-1.5" />
                      </div>
                    </div>
                  </div>
                </div>
              </Card>
            )}

            {/* SKILLS TAB */}
            {activeTab === 'skills' && (
              <Card className="rounded-2xl border-border/50 bg-card/80 p-6 shadow-sm backdrop-blur-xl sm:p-8">
                <SectionHeader icon={<Code2 className="h-5 w-5" />} title="Skills & Expertise" description="Highlight your skills, languages and professional interests" />
                <Separator className="my-6" />

                <div className="space-y-7">
                  {/* SKILLS */}
                  <div>
                    <label className="text-xs font-medium text-muted-foreground">Skills</label>
                    <div className="mt-1.5 flex gap-2">
                      <Input value={skillInput} onChange={(e) => setSkillInput(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleAddTag('skills', skillInput, setSkillInput); } }} placeholder="Add a skill..." />
                      <Button type="button" onClick={() => handleAddTag('skills', skillInput, setSkillInput)} size="icon" className="shrink-0"><Plus className="h-4 w-4" /></Button>
                    </div>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {formData.skills.map((skill) => (
                        <Badge key={skill} variant="secondary" className="gap-1.5 border-primary/20 bg-primary/10 px-3 py-1.5 text-primary">
                          {skill}
                          <button type="button" onClick={() => handleRemoveTag('skills', skill)} className="hover:text-destructive"><X className="h-3 w-3" /></button>
                        </Badge>
                      ))}
                    </div>
                  </div>

                  {/* LANGUAGES */}
                  <div>
                    <label className="text-xs font-medium text-muted-foreground">Languages</label>
                    <div className="mt-1.5 flex gap-2">
                      <Input value={languageInput} onChange={(e) => setLanguageInput(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleAddTag('languages', languageInput, setLanguageInput); } }} placeholder="Add a language..." />
                      <Button type="button" onClick={() => handleAddTag('languages', languageInput, setLanguageInput)} size="icon" className="shrink-0"><Plus className="h-4 w-4" /></Button>
                    </div>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {formData.languages.map((language) => (
                        <Badge key={language} variant="outline" className="gap-1.5 px-3 py-1.5">
                          {language}
                          <button type="button" onClick={() => handleRemoveTag('languages', language)}><X className="h-3 w-3" /></button>
                        </Badge>
                      ))}
                    </div>
                  </div>

                  {/* INTERESTS */}
                  <div>
                    <label className="text-xs font-medium text-muted-foreground">Interests</label>
                    <div className="mt-1.5 flex gap-2">
                      <Input value={interestInput} onChange={(e) => setInterestInput(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleAddTag('interests', interestInput, setInterestInput); } }} placeholder="Add an interest..." />
                      <Button type="button" onClick={() => handleAddTag('interests', interestInput, setInterestInput)} size="icon" className="shrink-0"><Plus className="h-4 w-4" /></Button>
                    </div>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {formData.interests.map((interest) => (
                        <Badge key={interest} variant="secondary" className="gap-1.5 bg-muted/60 px-3 py-1.5">
                          {interest}
                          <button type="button" onClick={() => handleRemoveTag('interests', interest)}><X className="h-3 w-3" /></button>
                        </Badge>
                      ))}
                    </div>
                  </div>
                </div>
              </Card>
            )}

            {/* SETTINGS TAB */}
            {activeTab === 'settings' && (
              <Card className="rounded-2xl border-border/50 bg-card/80 p-6 shadow-sm backdrop-blur-xl sm:p-8">
                <SectionHeader icon={<Sliders className="h-5 w-5" />} title="Preferences & Privacy" description="Control how your profile and notifications work" />
                <Separator className="my-6" />

                <div className="space-y-3">
                  {[
                    { key: 'opt_in_talent_pool' as const, label: 'Talent Pool Opt-In', description: 'Allow recruiters to discover your profile for exclusive AI roles.', value: formData.opt_in_talent_pool },
                    { key: 'email_notifications' as const, label: 'Email Notifications', description: 'Receive important updates regarding application statuses.', value: formData.email_notifications },
                    { key: 'job_alerts' as const, label: 'Job Alerts', description: 'Get notified when new positions matching your skills are posted.', value: formData.job_alerts },
                    { key: 'is_public' as const, label: 'Public Profile', description: 'Make your professional profile visible across the platform.', value: formData.is_public },
                  ].map((item) => (
                    <div key={item.key} className="flex items-center justify-between gap-4 rounded-2xl border border-border/50 bg-background/40 p-4 sm:p-5">
                      <div className="min-w-0">
                        <p className="text-sm font-semibold">{item.label}</p>
                        <p className="mt-1 text-xs leading-5 text-muted-foreground">{item.description}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleInputChange(item.key, !item.value)}
                        className={cn('relative h-6 w-11 shrink-0 rounded-full transition-colors', item.value ? 'bg-primary' : 'bg-muted')}
                        aria-label={`Toggle ${item.label}`}
                      >
                        <span className={cn('absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition-transform', item.value && 'translate-x-5')} />
                      </button>
                    </div>
                  ))}
                </div>
              </Card>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}

export default function EditProfilePage() {
  return (
    <ErrorBoundary
      variant="hero"
      showReport={true}
      onError={(error, errorInfo) => console.error('Edit profile error:', error, errorInfo)}
      onReset={() => window.location.reload()}
    >
      <EditProfileContent />
    </ErrorBoundary>
  );
}
