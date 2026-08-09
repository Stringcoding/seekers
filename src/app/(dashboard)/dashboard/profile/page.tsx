'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Bookmark,
  User,
  Mail,
  MapPin,
  Building2,
  Briefcase,
  GraduationCap,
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

// ============================================
// UTILITY FUNCTIONS
// ============================================

function formatDate(date: string | Date | null | undefined): string {
  if (!date) return 'Recently';
  try {
    const d = typeof date === 'string' ? new Date(date) : date;
    if (isNaN(d.getTime())) return 'Recently';
    
    const options: Intl.DateTimeFormatOptions = {
      year: 'numeric',
      month: 'long',
    };
    return new Intl.DateTimeFormat('en-US', options).format(d);
  } catch {
    return 'Recently';
  }
}

function getInitials(name: string | null | undefined): string {
  if (!name) return 'U';
  return name
    .split(' ')
    .map(word => word[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

// ============================================
// TYPES
// ============================================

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

// ============================================
// CONSTANTS - For native selects
// ============================================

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
  'Nigeria', 'United States', 'United Kingdom', 'Canada', 'India',
  'Germany', 'Philippines', 'Brazil', 'Australia', 'Kenya',
  'South Africa', 'Mexico', 'Spain', 'France', 'Italy',
  'Netherlands', 'Sweden', 'Norway', 'Denmark', 'Finland',
  'Poland', 'Ukraine', 'Romania', 'Bulgaria', 'Greece',
  'Turkey', 'Israel', 'United Arab Emirates', 'Saudi Arabia',
  'Singapore', 'Malaysia', 'Indonesia', 'Vietnam', 'Thailand',
  'Pakistan', 'Bangladesh', 'Egypt', 'Morocco', 'Tunisia',
  'Algeria', 'Ghana', 'Cameroon', 'Uganda', 'Tanzania',
  'Zimbabwe', 'New Zealand', 'Ireland', 'Portugal', 'Switzerland',
  'Austria', 'Belgium', 'Czech Republic', 'Hungary', 'Slovakia',
];

// ============================================
// SUB-COMPONENTS
// ============================================

interface StatCardProps {
  label: string;
  value: string | number;
  icon: React.ReactNode;
  color: string;
  onClick?: () => void;
}

function StatCard({ label, value, icon, color, onClick }: StatCardProps) {
  return (
    <Card
      className={cn(
        "p-4 bg-card/60 backdrop-blur-xl border border-border/40 transition-all duration-300",
        "hover:border-primary/30 hover:shadow-xl hover:-translate-y-0.5",
        onClick && "cursor-pointer"
      )}
      onClick={onClick}
    >
      <div className="relative z-10">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs text-muted-foreground font-medium truncate">{label}</p>
            <p className="text-xl sm:text-2xl font-bold tracking-tight mt-1">{value}</p>
          </div>
          <div className={cn(
            "h-10 w-10 sm:h-11 sm:w-11 rounded-xl flex items-center justify-center flex-shrink-0 shadow-inner",
            color
          )}>
            {icon}
          </div>
        </div>
      </div>
    </Card>
  );
}

interface InfoRowProps {
  label: string;
  value: string | null;
  icon?: React.ReactNode;
  className?: string;
}

function InfoRow({ label, value, icon, className }: InfoRowProps) {
  if (!value) return null;
  return (
    <div className={cn("flex items-center justify-between py-2.5 border-b border-border/30 last:border-0", className)}>
      <span className="text-sm text-muted-foreground flex items-center gap-2 truncate pr-2">
        {icon}
        <span className="truncate">{label}</span>
      </span>
      <span className="text-sm font-medium text-foreground truncate">{value}</span>
    </div>
  );
}

// ============================================
// CONTENT COMPONENT
// ============================================

function ProfileContent() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const { addError, addSuccess } = useToast();
  const { country: defaultCountry } = useCountry();
  const supabase = createClient();

  // State
  const [profile, setProfile] = useState<Profile | null>(null);
  const [userPlatforms, setUserPlatforms] = useState<string[]>([]);
  const [stats, setStats] = useState<ProfileStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'professional' | 'skills' | 'settings'>('overview');
  const [showShareDialog, setShowShareDialog] = useState(false);

  // Form state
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

  // Dynamic input state
  const [skillInput, setSkillInput] = useState('');
  const [languageInput, setLanguageInput] = useState('');
  const [interestInput, setInterestInput] = useState('');

  // Redirect if unauthenticated
  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/sign-in');
    }
  }, [user, authLoading, router]);

  // ============================================
  // FETCH PROFILE
  // ============================================

  const fetchProfileData = useCallback(async () => {
    if (!user) return;
    setIsLoading(true);

    try {
      // Fetch profile
      const { data: profileData, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();

      if (profileError && profileError.code !== 'PGRST116') {
        throw profileError;
      }

      // Fetch platforms
      const { data: platformsData } = await supabase
        .from('user_platforms')
        .select('platform_name')
        .eq('user_id', user.id);

      setProfile(profileData || null);
      setUserPlatforms(platformsData?.map((p: any) => p.platform_name) || []);

      // Fetch stats with RPC
      const { data: statsData, error: statsError } = await supabase
        .rpc('get_profile_stats', { p_user_id: user.id });

      if (statsError) {
        console.warn('RPC stats failed, using fallback:', statsError);
        // Fallback to manual counts
        const [applicationsCount, savedJobsCount, certificatesCount] = await Promise.all([
          supabase.from('applications').select('*', { count: 'exact', head: true }).eq('user_id', user.id),
          supabase.from('saved_jobs').select('*', { count: 'exact', head: true }).eq('user_id', user.id),
          supabase.from('academy_certificates').select('*', { count: 'exact', head: true }).eq('user_id', user.id),
        ]);

        // Calculate profile completion
        const fields = [
          profileData?.full_name,
          profileData?.username,
          profileData?.bio,
          profileData?.country,
          profileData?.city,
          profileData?.experience_level,
          profileData?.current_occupation,
          profileData?.highest_education,
          profileData?.linkedin_url || profileData?.github_url || profileData?.website_url,
        ];
        const filled = fields.filter(f => f && f.length > 0).length;
        const completion = Math.round((filled / fields.length) * 100);

        let experienceYears = 0;
        if (profileData?.experience_level) {
          const expMap: Record<string, number> = {
            entry: 1,
            mid: 3,
            senior: 6,
            lead: 9,
            director: 12,
          };
          experienceYears = expMap[profileData.experience_level] || 0;
        }

        setStats({
          total_applications: applicationsCount.count || 0,
          total_saved_jobs: savedJobsCount.count || 0,
          total_certificates: certificatesCount.count || 0,
          profile_completion: completion,
          experience_years: experienceYears,
          skills_count: profileData?.skills?.length || 0,
          languages_count: profileData?.languages?.length || 0,
        });
      } else if (statsData && statsData.length > 0) {
        setStats(statsData[0]);
      }

      // Populate form data
      if (profileData) {
        setFormData({
          full_name: profileData.full_name || '',
          username: profileData.username || '',
          bio: profileData.bio || '',
          country: profileData.country || defaultCountry || '',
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
        });
      }

    } catch (error: any) {
      console.error('Error fetching profile:', error);
      addError('Failed to load profile');
    } finally {
      setIsLoading(false);
    }
  }, [user, supabase, defaultCountry, addError]);

  useEffect(() => {
    fetchProfileData();
  }, [fetchProfileData]);

  // ============================================
  // HANDLE FORM CHANGES
  // ============================================

  const handleInputChange = <K extends keyof typeof formData>(field: K, value: typeof formData[K]) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleAddTag = (field: keyof typeof formData, inputVal: string, setInputVal: (v: string) => void) => {
    const trimmed = inputVal.trim();
    if (!trimmed) return;
    const current = formData[field] as string[];
    if (!current.includes(trimmed)) {
      setFormData(prev => ({
        ...prev,
        [field]: [...current, trimmed],
      }));
    }
    setInputVal('');
  };

  const handleRemoveTag = (field: keyof typeof formData, tagToRemove: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: (prev[field] as string[]).filter(tag => tag !== tagToRemove),
    }));
  };

  // ============================================
  // SAVE PROFILE
  // ============================================

  const handleSaveProfile = async () => {
    if (!user) return;
    setIsSaving(true);

    try {
      const payload = {
        id: user.id,
        full_name: formData.full_name,
        username: formData.username,
        bio: formData.bio,
        country: formData.country,
        city: formData.city,
        experience_level: formData.experience_level,
        current_occupation: formData.current_occupation,
        employer: formData.employer,
        highest_education: formData.highest_education,
        field_of_study: formData.field_of_study,
        school: formData.school,
        linkedin_url: formData.linkedin_url,
        github_url: formData.github_url,
        website_url: formData.website_url,
        languages: formData.languages,
        skills: formData.skills,
        interests: formData.interests,
        email_notifications: formData.email_notifications,
        job_alerts: formData.job_alerts,
        is_public: formData.is_public,
        opt_in_talent_pool: formData.opt_in_talent_pool,
        updated_at: new Date().toISOString(),
      };

      const { error } = await supabase.from('profiles').upsert(payload);

      if (error) throw error;

      setProfile(prev => ({ ...(prev || {} as Profile), ...payload } as Profile));
      setIsEditing(false);
      addSuccess('Profile updated successfully! 🎉');
      fetchProfileData();

    } catch (error: any) {
      console.error('Error saving profile:', error);
      addError('Failed to save profile');
    } finally {
      setIsSaving(false);
    }
  };

  // ============================================
  // HANDLE AVATAR UPLOAD
  // ============================================

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file
    const validTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
    if (!validTypes.includes(file.type)) {
      addError('Please upload a valid image (JPEG, PNG, WebP, or GIF)');
      return;
    }

    const maxSize = 5 * 1024 * 1024; // 5MB
    if (file.size > maxSize) {
      addError('Image must be less than 5MB');
      return;
    }

    setIsSaving(true);

    try {
      // Upload to Supabase Storage
      const fileExt = file.name.split('.').pop();
      const fileName = `${user?.id}-${Date.now()}.${fileExt}`;
      const filePath = `avatars/${fileName}`;

      // Check if bucket exists, if not create it
      const { data: buckets } = await supabase.storage.listBuckets();
      const bucketExists = buckets?.some(b => b.name === 'user-avatars');
      
      if (!bucketExists) {
        const { error: createBucketError } = await supabase.storage.createBucket('user-avatars', {
          public: true,
          fileSizeLimit: 5242880,
          allowedMimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/gif'],
        });
        if (createBucketError) {
          console.error('Error creating bucket:', createBucketError);
          addError('Failed to create upload bucket');
          return;
        }
      }

      const { error: uploadError } = await supabase.storage
        .from('user-avatars')
        .upload(filePath, file, {
          cacheControl: '3600',
          upsert: true,
        });

      if (uploadError) {
        console.error('Upload error:', uploadError);
        addError('Failed to upload image');
        return;
      }

      // Get public URL
      const { data: urlData } = supabase.storage
        .from('user-avatars')
        .getPublicUrl(filePath);

      const avatarUrl = urlData.publicUrl;

      // Update profile
      const { error: updateError } = await supabase
        .from('profiles')
        .update({
          avatar_url: avatarUrl,
          updated_at: new Date().toISOString(),
        })
        .eq('id', user?.id);

      if (updateError) {
        console.error('Update error:', updateError);
        addError('Failed to update profile with new avatar');
        return;
      }

      // Refresh profile data
      await fetchProfileData();
      addSuccess('Profile photo updated successfully! 🎉');

    } catch (error: any) {
      console.error('Error uploading avatar:', error);
      addError(error.message || 'Failed to upload avatar');
    } finally {
      setIsSaving(false);
      // Reset input
      e.target.value = '';
    }
  };

  // ============================================
  // SHARE PROFILE
  // ============================================

  const handleShare = () => {
    setShowShareDialog(true);
  };

  const copyProfileLink = async () => {
    const url = `${window.location.origin}/profile/${profile?.username || user?.id}`;
    await navigator.clipboard.writeText(url);
    addSuccess('Profile link copied to clipboard!');
    setShowShareDialog(false);
  };

  // ============================================
  // LOADING STATE
  // ============================================

  if (isLoading || authLoading) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-7xl space-y-6">
        <Skeleton className="h-48 w-full rounded-2xl" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <Skeleton className="h-96 lg:col-span-4 w-full rounded-2xl" />
          <Skeleton className="h-96 lg:col-span-8 w-full rounded-2xl" />
        </div>
      </div>
    );
  }

  // ============================================
  // MAIN RENDER
  // ============================================

  return (
    <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 max-w-7xl space-y-8">
      {/* Header Banner & Profile Info Card */}
      <Card className="relative overflow-hidden border-border/50 bg-card/80 backdrop-blur-xl shadow-xl rounded-2xl">
        <div className="absolute -right-20 -top-20 w-64 h-64 bg-gradient-to-br from-primary/10 to-purple-500/10 rounded-full blur-3xl" />
        <div className="absolute -left-20 -bottom-20 w-64 h-64 bg-gradient-to-br from-blue-500/5 to-emerald-500/5 rounded-full blur-3xl" />
        
        <div className="h-36 sm:h-48 bg-gradient-to-r from-primary/20 via-primary/10 to-amber-500/10 border-b border-border/40 relative">
          <div className="absolute inset-0 bg-grid-white/10 [mask-image:linear-gradient(0deg,white,rgba(255,255,255,0.6))]" />
        </div>

        <div className="px-6 pb-6 pt-0 relative flex flex-col lg:flex-row items-center lg:items-end justify-between gap-6 -mt-16 sm:-mt-20">
          <div className="flex flex-col lg:flex-row items-center lg:items-end gap-5 text-center lg:text-left w-full">
            {/* ✅ Avatar with upload functionality */}
            <div className="relative group flex-shrink-0">
              <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-2xl bg-gradient-to-tr from-primary to-primary/80 text-primary-foreground font-bold text-3xl sm:text-4xl flex items-center justify-center border-4 border-background shadow-2xl overflow-hidden">
                {profile?.avatar_url ? (
                  <img 
                    src={profile.avatar_url} 
                    alt={profile.full_name || 'Avatar'} 
                    className="w-full h-full object-cover"
                  />
                ) : (
                  getInitials(profile?.full_name || user?.email || 'U')
                )}
              </div>
              
              {/* ✅ Camera button for avatar upload */}
              <label 
                htmlFor="avatar-upload" 
                className="absolute -bottom-1 -right-1 p-1.5 rounded-xl bg-primary text-primary-foreground hover:scale-105 transition-transform shadow-md cursor-pointer"
                aria-label="Upload profile photo"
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
                onChange={handleAvatarUpload}
                disabled={isSaving}
              />
              
              {profile?.is_verified && (
                <span className="absolute top-1 right-1 w-5 h-5 bg-emerald-500 rounded-full border-2 border-background shadow-md flex items-center justify-center">
                  <Check className="h-3 w-3 text-white" />
                </span>
              )}
            </div>

            <div className="space-y-1.5 mb-1 flex-1 min-w-0 w-full">
              <div className="flex items-center justify-center lg:justify-start gap-2.5 flex-wrap">
                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight truncate max-w-full">
                  {profile?.full_name || 'Anonymous User'}
                </h1>
                {profile?.opt_in_talent_pool && (
                  <Badge variant="secondary" className="gap-1 bg-primary/10 text-primary border-primary/20 font-medium">
                    <Sparkles className="h-3 w-3" /> Talent Pool
                  </Badge>
                )}
                {profile?.is_verified && (
                  <Badge className="bg-emerald-500/10 text-emerald-500 border-emerald-500/20 font-medium">
                    <CheckCircle2 className="h-3 w-3 mr-1" />
                    Verified
                  </Badge>
                )}
              </div>
              <p className="text-sm text-muted-foreground font-medium truncate">
                @{profile?.username || 'username'} • <span className="text-muted-foreground/80">{user?.email}</span>
              </p>
              <div className="flex items-center justify-center lg:justify-start gap-4 text-xs text-muted-foreground pt-1 flex-wrap">
                {profile?.current_occupation && (
                  <span className="flex items-center gap-1.5">
                    <Briefcase className="h-3.5 w-3.5 text-primary" /> {profile.current_occupation}
                  </span>
                )}
                {profile?.country && (
                  <span className="flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-primary" />
                    {profile.city ? `${profile.city}, ` : ''}{profile.country}
                  </span>
                )}
                {stats && stats.experience_years > 0 && (
                  <span className="flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5 text-primary" />
                    {stats.experience_years}+ years experience
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 w-full lg:w-auto justify-center flex-shrink-0 pt-2 lg:pt-0">
            {!isEditing ? (
              <>
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button variant="outline" size="sm" onClick={handleShare} className="gap-2 shadow-sm flex-1 sm:flex-initial">
                        <Share2 className="h-4 w-4" />
                        Share
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>Share your profile</TooltipContent>
                  </Tooltip>
                </TooltipProvider>
                <Button onClick={() => setIsEditing(true)} className="gap-2 shadow-sm flex-1 sm:flex-initial">
                  <Edit3 className="h-4 w-4" /> Edit Profile
                </Button>
              </>
            ) : (
              <div className="flex items-center gap-2.5 w-full sm:w-auto">
                <Button variant="outline" onClick={() => setIsEditing(false)} className="gap-1.5 flex-1 sm:flex-initial">
                  <X className="h-4 w-4" /> Cancel
                </Button>
                <Button onClick={handleSaveProfile} disabled={isSaving} className="gap-1.5 flex-1 sm:flex-initial">
                  {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                  Save Changes
                </Button>
              </div>
            )}
          </div>
        </div>
      </Card>

      {/* Stats Cards Grid */}
      {stats && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-3 sm:gap-4">
          <StatCard
            label="Applications"
            value={stats.total_applications}
            icon={<Briefcase className="h-5 w-5 text-blue-500" />}
            color="bg-blue-500/10"
            onClick={() => router.push('/dashboard/applications')}
          />
          <StatCard
            label="Saved Jobs"
            value={stats.total_saved_jobs}
            icon={<Bookmark className="h-5 w-5 text-purple-500" />}
            color="bg-purple-500/10"
            onClick={() => router.push('/dashboard/saved-jobs')}
          />
          <StatCard
            label="Certificates"
            value={stats.total_certificates}
            icon={<Award className="h-5 w-5 text-amber-500" />}
            color="bg-amber-500/10"
            onClick={() => router.push('/dashboard/academy/certificates')}
          />
          <StatCard
            label="Profile"
            value={`${stats.profile_completion}%`}
            icon={<Target className="h-5 w-5 text-emerald-500" />}
            color="bg-emerald-500/10"
          />
          <StatCard
            label="Experience"
            value={`${stats.experience_years}y`}
            icon={<Clock className="h-5 w-5 text-cyan-500" />}
            color="bg-cyan-500/10"
          />
          <StatCard
            label="Skills"
            value={stats.skills_count}
            icon={<Code2 className="h-5 w-5 text-rose-500" />}
            color="bg-rose-500/10"
          />
          <StatCard
            label="Languages"
            value={stats.languages_count}
            icon={<Languages className="h-5 w-5 text-indigo-500" />}
            color="bg-indigo-500/10"
          />
        </div>
      )}

      {/* Main Two-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Sidebar - Left Column */}
        <div className="lg:col-span-4 space-y-6">
          {/* Quick Info Card */}
          <Card className="p-5 sm:p-6 space-y-4 bg-card/80 backdrop-blur-xl border-border/50 shadow-md">
            <h3 className="font-semibold text-xs tracking-wider uppercase text-muted-foreground">Account Overview</h3>
            <div className="space-y-1">
              <InfoRow
                label="Joined"
                value={profile?.created_at ? formatDate(profile.created_at) : 'Recently'}
                icon={<Calendar className="h-4 w-4 text-muted-foreground" />}
              />
              <InfoRow
                label="Experience Level"
                value={profile?.experience_level ? EXPERIENCE_LEVEL_OPTIONS.find(e => e.value === profile.experience_level)?.label || profile.experience_level : 'Not specified'}
                icon={<Briefcase className="h-4 w-4 text-muted-foreground" />}
              />
              <InfoRow
                label="Profile Visibility"
                value={profile?.is_public !== false ? 'Public' : 'Private'}
                icon={<Shield className="h-4 w-4 text-muted-foreground" />}
              />
              <InfoRow
                label="Talent Pool"
                value={profile?.opt_in_talent_pool ? 'Opted In' : 'Opted Out'}
                icon={<User className="h-4 w-4 text-muted-foreground" />}
              />
            </div>
          </Card>

          {/* Social Presence Card */}
          <Card className="p-5 sm:p-6 space-y-4 bg-card/80 backdrop-blur-xl border-border/50 shadow-md">
            <h3 className="font-semibold text-xs tracking-wider uppercase text-muted-foreground">Social Presence</h3>
            <div className="space-y-2.5 text-sm">
              {profile?.linkedin_url ? (
                <Link
                  href={profile.linkedin_url}
                  target="_blank"
                  className="flex items-center justify-between p-3 rounded-xl border border-border/50 bg-background/50 hover:bg-muted/50 transition-all group"
                >
                  <span className="flex items-center gap-2.5 font-medium">
                    <FaLinkedin className="h-4 w-4 text-blue-600" /> LinkedIn
                  </span>
                  <ExternalLink className="h-3.5 w-3.5 text-muted-foreground group-hover:text-primary transition-colors" />
                </Link>
              ) : (
                <p className="text-xs text-muted-foreground italic py-1">No LinkedIn profile linked</p>
              )}

              {profile?.github_url ? (
                <Link
                  href={profile.github_url}
                  target="_blank"
                  className="flex items-center justify-between p-3 rounded-xl border border-border/50 bg-background/50 hover:bg-muted/50 transition-all group"
                >
                  <span className="flex items-center gap-2.5 font-medium">
                    <FaGithub className="h-4 w-4 text-foreground" /> GitHub
                  </span>
                  <ExternalLink className="h-3.5 w-3.5 text-muted-foreground group-hover:text-primary transition-colors" />
                </Link>
              ) : (
                <p className="text-xs text-muted-foreground italic py-1">No GitHub profile linked</p>
              )}

              {profile?.website_url ? (
                <Link
                  href={profile.website_url}
                  target="_blank"
                  className="flex items-center justify-between p-3 rounded-xl border border-border/50 bg-background/50 hover:bg-muted/50 transition-all group"
                >
                  <span className="flex items-center gap-2.5 font-medium">
                    <Globe className="h-4 w-4 text-emerald-600" /> Portfolio Website
                  </span>
                  <ExternalLink className="h-3.5 w-3.5 text-muted-foreground group-hover:text-primary transition-colors" />
                </Link>
              ) : (
                <p className="text-xs text-muted-foreground italic py-1">No website linked</p>
              )}
            </div>
          </Card>

          {/* Platforms Card */}
          <Card className="p-5 sm:p-6 space-y-3 bg-card/80 backdrop-blur-xl border-border/50 shadow-md">
            <h3 className="font-semibold text-xs tracking-wider uppercase text-muted-foreground">Platforms Worked On</h3>
            {userPlatforms.length > 0 ? (
              <div className="flex flex-wrap gap-2 pt-1">
                {userPlatforms.map((platform: string) => (
                  <Badge key={platform} variant="outline" className="px-3 py-1.5 gap-1.5 text-xs bg-background/60 border-border/80">
                    <span className="w-1.5 h-1.5 rounded-full bg-primary" />
                    {platform}
                  </Badge>
                ))}
              </div>
            ) : (
              <p className="text-xs text-muted-foreground italic">No platforms listed yet.</p>
            )}
          </Card>
        </div>

        {/* Main Content Area - Right Column */}
        <div className="lg:col-span-8 space-y-6">
          {/* Responsive Interactive Navigation Tabs */}
          <div className="flex gap-1.5 p-1.5 bg-muted/60 backdrop-blur-md rounded-2xl border border-border/50 w-full overflow-x-auto no-scrollbar shadow-inner">
            {[
              { key: 'overview', label: 'Overview', icon: User },
              { key: 'professional', label: 'Experience', icon: Briefcase },
              { key: 'skills', label: 'Skills & Tools', icon: Code2 },
              { key: 'settings', label: 'Preferences', icon: Sliders },
            ].map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key as any)}
                  className={cn(
                    'flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-xl text-sm font-medium transition-all whitespace-nowrap flex-1 justify-center',
                    activeTab === tab.key
                      ? 'bg-background text-foreground shadow-md font-semibold scale-[1.02]'
                      : 'text-muted-foreground hover:text-foreground hover:bg-background/40'
                  )}
                >
                  <Icon className="h-4 w-4" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Tab Content Cards */}
          {activeTab === 'overview' && (
            <Card className="p-6 sm:p-8 space-y-6 bg-card/80 backdrop-blur-xl border-border/50 shadow-xl">
              <h3 className="font-semibold text-lg flex items-center gap-2.5">
                <User className="h-5 w-5 text-primary" /> About Me
              </h3>
              {isEditing ? (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-medium text-muted-foreground">Full Name</label>
                      <Input
                        value={formData.full_name}
                        onChange={(e) => handleInputChange('full_name', e.target.value)}
                        className="mt-1"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-medium text-muted-foreground">Username</label>
                      <Input
                        value={formData.username}
                        onChange={(e) => handleInputChange('username', e.target.value)}
                        className="mt-1"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="text-xs font-medium text-muted-foreground">Bio</label>
                    <textarea
                      value={formData.bio}
                      onChange={(e) => handleInputChange('bio', e.target.value)}
                      className="w-full min-h-[140px] rounded-xl border border-border/80 bg-background px-3 py-2.5 text-sm mt-1 focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all resize-y"
                      placeholder="Share a brief overview of your background, AI training expertise, or career goals..."
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-medium text-muted-foreground">Country</label>
                      <select
                        value={formData.country}
                        onChange={(e) => handleInputChange('country', e.target.value)}
                        className="mt-1.5 w-full h-12 rounded-xl bg-background/50 border border-white/10 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all appearance-none cursor-pointer"
                      >
                        <option value="">Select country...</option>
                        {COUNTRY_OPTIONS.map((country) => (
                          <option key={country} value={country}>{country}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="text-xs font-medium text-muted-foreground">City</label>
                      <Input
                        value={formData.city}
                        onChange={(e) => handleInputChange('city', e.target.value)}
                        placeholder="e.g., Lagos, San Francisco"
                        className="mt-1"
                      />
                    </div>
                  </div>
                </div>
              ) : (
                <div>
                  {profile?.bio ? (
                    <p className="text-sm sm:text-base leading-relaxed text-muted-foreground whitespace-pre-line">
                      {profile.bio}
                    </p>
                  ) : (
                    <div className="text-center py-8 space-y-3">
                      <p className="text-sm text-muted-foreground italic">
                        No bio added yet. Click 'Edit Profile' to introduce yourself to potential recruiters and peers.
                      </p>
                    </div>
                  )}
                </div>
              )}
            </Card>
          )}

          {activeTab === 'professional' && (
            <Card className="p-6 sm:p-8 space-y-6 bg-card/80 backdrop-blur-xl border-border/50 shadow-xl">
              <h3 className="font-semibold text-lg flex items-center gap-2.5">
                <Briefcase className="h-5 w-5 text-primary" /> Professional Details
              </h3>
              {isEditing ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-medium text-muted-foreground">Experience Level</label>
                    <select
                      value={formData.experience_level}
                      onChange={(e) => handleInputChange('experience_level', e.target.value)}
                      className="mt-1.5 w-full h-12 rounded-xl bg-background/50 border border-white/10 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all appearance-none cursor-pointer"
                    >
                      <option value="">Select level...</option>
                      {EXPERIENCE_LEVEL_OPTIONS.map((level) => (
                        <option key={level.value} value={level.value}>{level.label}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-medium text-muted-foreground">Current Occupation</label>
                    <Input
                      value={formData.current_occupation}
                      onChange={(e) => handleInputChange('current_occupation', e.target.value)}
                      placeholder="e.g., AI Data Trainer"
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-muted-foreground">Employer</label>
                    <Input
                      value={formData.employer}
                      onChange={(e) => handleInputChange('employer', e.target.value)}
                      placeholder="Company name"
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-muted-foreground">Highest Education</label>
                    <select
                      value={formData.highest_education}
                      onChange={(e) => handleInputChange('highest_education', e.target.value)}
                      className="mt-1.5 w-full h-12 rounded-xl bg-background/50 border border-white/10 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all appearance-none cursor-pointer"
                    >
                      <option value="">Select degree...</option>
                      {EDUCATION_OPTIONS.map((edu) => (
                        <option key={edu.value} value={edu.value}>{edu.label}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-medium text-muted-foreground">Field of Study</label>
                    <Input
                      value={formData.field_of_study}
                      onChange={(e) => handleInputChange('field_of_study', e.target.value)}
                      placeholder="e.g., Computer Science"
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-muted-foreground">School / Institution</label>
                    <Input
                      value={formData.school}
                      onChange={(e) => handleInputChange('school', e.target.value)}
                      placeholder="University name"
                      className="mt-1"
                    />
                  </div>

                  <div className="sm:col-span-2 pt-2 border-t border-border/40 mt-2">
                    <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">Social & Professional Links</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div>
                        <label className="text-xs font-medium text-muted-foreground">LinkedIn URL</label>
                        <Input
                          value={formData.linkedin_url}
                          onChange={(e) => handleInputChange('linkedin_url', e.target.value)}
                          placeholder="https://linkedin.com/in/username"
                          className="mt-1"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-medium text-muted-foreground">GitHub URL</label>
                        <Input
                          value={formData.github_url}
                          onChange={(e) => handleInputChange('github_url', e.target.value)}
                          placeholder="https://github.com/username"
                          className="mt-1"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-medium text-muted-foreground">Portfolio Website</label>
                        <Input
                          value={formData.website_url}
                          onChange={(e) => handleInputChange('website_url', e.target.value)}
                          placeholder="https://yourwebsite.com"
                          className="mt-1"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                  <div className="p-4 rounded-xl border border-border/50 bg-background/40">
                    <span className="text-xs text-muted-foreground font-medium uppercase tracking-wider">Occupation</span>
                    <p className="font-semibold text-base mt-0.5">{profile?.current_occupation || 'Not specified'}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{profile?.employer ? `@ ${profile.employer}` : 'Independent'}</p>
                  </div>
                  <div className="p-4 rounded-xl border border-border/50 bg-background/40">
                    <span className="text-xs text-muted-foreground font-medium uppercase tracking-wider">Experience Level</span>
                    <p className="font-semibold text-base mt-0.5">
                      {profile?.experience_level ? EXPERIENCE_LEVEL_OPTIONS.find(e => e.value === profile.experience_level)?.label || profile.experience_level : 'Not specified'}
                    </p>
                  </div>
                  <div className="p-4 rounded-xl border border-border/50 bg-background/40">
                    <span className="text-xs text-muted-foreground font-medium uppercase tracking-wider">Education</span>
                    <p className="font-semibold text-base mt-0.5">
                      {profile?.highest_education ? EDUCATION_OPTIONS.find(e => e.value === profile.highest_education)?.label || profile.highest_education : 'Not specified'}
                    </p>
                    <p className="text-xs text-muted-foreground mt-0.5">{profile?.field_of_study || 'General Studies'}</p>
                  </div>
                  <div className="p-4 rounded-xl border border-border/50 bg-background/40">
                    <span className="text-xs text-muted-foreground font-medium uppercase tracking-wider">Institution</span>
                    <p className="font-semibold text-base mt-0.5">{profile?.school || 'Not specified'}</p>
                  </div>
                </div>
              )}
            </Card>
          )}

          {activeTab === 'skills' && (
            <Card className="p-6 sm:p-8 space-y-6 bg-card/80 backdrop-blur-xl border-border/50 shadow-xl">
              <h3 className="font-semibold text-lg flex items-center gap-2.5">
                <Code2 className="h-5 w-5 text-primary" /> Skills, Languages & Interests
              </h3>
              {isEditing ? (
                <div className="space-y-6">
                  <div>
                    <label className="text-xs font-medium text-muted-foreground">Skills</label>
                    <div className="flex gap-2 mt-1">
                      <Input
                        value={skillInput}
                        onChange={(e) => setSkillInput(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddTag('skills', skillInput, setSkillInput))}
                        placeholder="Add skill and press enter..."
                        className="flex-1"
                      />
                      <Button type="button" size="sm" onClick={() => handleAddTag('skills', skillInput, setSkillInput)}>
                        <Plus className="h-4 w-4" />
                      </Button>
                    </div>
                    <div className="flex flex-wrap gap-2 mt-2.5">
                      {formData.skills.map((skill: string) => (
                        <Badge key={skill} variant="secondary" className="gap-1.5 px-3 py-1 text-sm bg-primary/10 text-primary border-primary/20">
                          {skill}
                          <X className="h-3 w-3 cursor-pointer hover:text-foreground transition-colors" onClick={() => handleRemoveTag('skills', skill)} />
                        </Badge>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-medium text-muted-foreground">Languages</label>
                    <div className="flex gap-2 mt-1">
                      <Input
                        value={languageInput}
                        onChange={(e) => setLanguageInput(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddTag('languages', languageInput, setLanguageInput))}
                        placeholder="Add language and press enter..."
                        className="flex-1"
                      />
                      <Button type="button" size="sm" onClick={() => handleAddTag('languages', languageInput, setLanguageInput)}>
                        <Plus className="h-4 w-4" />
                      </Button>
                    </div>
                    <div className="flex flex-wrap gap-2 mt-2.5">
                      {formData.languages.map((lang: string) => (
                        <Badge key={lang} variant="outline" className="gap-1.5 px-3 py-1 text-sm bg-background">
                          {lang}
                          <X className="h-3 w-3 cursor-pointer hover:text-destructive transition-colors" onClick={() => handleRemoveTag('languages', lang)} />
                        </Badge>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-medium text-muted-foreground">Interests</label>
                    <div className="flex gap-2 mt-1">
                      <Input
                        value={interestInput}
                        onChange={(e) => setInterestInput(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddTag('interests', interestInput, setInterestInput))}
                        placeholder="Add interest and press enter..."
                        className="flex-1"
                      />
                      <Button type="button" size="sm" onClick={() => handleAddTag('interests', interestInput, setInterestInput)}>
                        <Plus className="h-4 w-4" />
                      </Button>
                    </div>
                    <div className="flex flex-wrap gap-2 mt-2.5">
                      {formData.interests.map((interest: string) => (
                        <Badge key={interest} variant="secondary" className="gap-1.5 px-3 py-1 text-sm bg-muted/55">
                          {interest}
                          <X className="h-3 w-3 cursor-pointer hover:text-foreground transition-colors" onClick={() => handleRemoveTag('interests', interest)} />
                        </Badge>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-6">
                  <div>
                    <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">Core Skills</h4>
                    {profile?.skills?.length ? (
                      <div className="flex flex-wrap gap-2">
                        {profile.skills.map((skill: string) => (
                          <Badge key={skill} variant="secondary" className="px-3 py-1.5 text-sm bg-primary/10 text-primary border-primary/20 font-medium">
                            {skill}
                          </Badge>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-muted-foreground italic">No skills added yet.</p>
                    )}
                  </div>
                  <Separator />
                  <div>
                    <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">Languages</h4>
                    {profile?.languages?.length ? (
                      <div className="flex flex-wrap gap-2">
                        {profile.languages.map((lang: string) => (
                          <Badge key={lang} variant="outline" className="px-3 py-1.5 text-sm bg-background border-border/80 font-medium">
                            <Languages className="h-3.5 w-3.5 mr-1.5 text-primary" /> {lang}
                          </Badge>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-muted-foreground italic">No languages added yet.</p>
                    )}
                  </div>
                  <Separator />
                  <div>
                    <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">Interests</h4>
                    {profile?.interests?.length ? (
                      <div className="flex flex-wrap gap-2">
                        {profile.interests.map((interest: string) => (
                          <Badge key={interest} variant="outline" className="px-3 py-1.5 text-sm bg-muted/40 font-medium">
                            {interest}
                          </Badge>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-muted-foreground italic">No interests listed.</p>
                    )}
                  </div>
                </div>
              )}
            </Card>
          )}

          {activeTab === 'settings' && (
            <Card className="p-6 sm:p-8 space-y-6 bg-card/80 backdrop-blur-xl border-border/50 shadow-xl">
              <h3 className="font-semibold text-lg flex items-center gap-2.5">
                <Sliders className="h-5 w-5 text-primary" /> Preferences & Privacy
              </h3>

              <div className="space-y-4">
                {[
                  {
                    key: 'opt_in_talent_pool',
                    label: 'Talent Pool Opt-In',
                    description: 'Allow recruiters to discover your profile for exclusive AI roles.',
                    value: isEditing ? formData.opt_in_talent_pool : (profile?.opt_in_talent_pool || false),
                  },
                  {
                    key: 'email_notifications',
                    label: 'Email Notifications',
                    description: 'Receive important updates regarding application statuses.',
                    value: isEditing ? formData.email_notifications : (profile?.email_notifications !== false),
                  },
                  {
                    key: 'job_alerts',
                    label: 'Job Alerts',
                    description: 'Get notified when new positions matching your skills are posted.',
                    value: isEditing ? formData.job_alerts : (profile?.job_alerts !== false),
                  },
                  {
                    key: 'is_public',
                    label: 'Public Profile',
                    description: 'Make your professional profile visible across the platform.',
                    value: isEditing ? formData.is_public : (profile?.is_public !== false),
                  },
                ].map((item) => (
                  <div key={item.key} className="flex items-center justify-between p-4 border border-border/50 rounded-xl bg-background/40 hover:bg-background/60 transition-all gap-4">
                    <div className="space-y-0.5 min-w-0">
                      <p className="text-sm font-semibold truncate">{item.label}</p>
                      <p className="text-xs text-muted-foreground">{item.description}</p>
                    </div>
                    <button
                      type="button"
                      disabled={!isEditing}
                      onClick={() => handleInputChange(item.key as keyof typeof formData, !item.value)}
                      className={cn(
                        'w-11 h-6 rounded-full transition-colors relative shrink-0 focus:outline-none focus:ring-2 focus:ring-primary/20',
                        item.value ? 'bg-primary' : 'bg-muted',
                        !isEditing && 'opacity-70 cursor-not-allowed'
                      )}
                    >
                      <span className={cn(
                        'absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white transition-transform shadow-sm',
                        item.value && 'translate-x-5'
                      )} />
                    </button>
                  </div>
                ))}
              </div>

              {!isEditing && (
                <div className="text-xs text-muted-foreground bg-muted/40 p-4 rounded-xl border border-border/50 text-center">
                  Click <strong className="text-foreground">Edit Profile</strong> above to modify these settings.
                </div>
              )}
            </Card>
          )}
        </div>
      </div>

      {/* Share Dialog */}
      <Dialog open={showShareDialog} onOpenChange={setShowShareDialog}>
        <DialogContent className="sm:max-w-md bg-card/95 backdrop-blur-2xl border-border/60 rounded-3xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2.5">
              <Share2 className="h-5 w-5 text-primary" />
              Share Profile
            </DialogTitle>
            <DialogDescription>
              Share your professional AI Seeker profile with the world.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="p-3.5 bg-background/60 rounded-xl border border-border/60">
              <p className="text-xs text-muted-foreground mb-1.5 font-medium">Profile URL</p>
              <div className="flex items-center gap-2">
                <p className="text-sm font-mono truncate flex-1 text-foreground">
                  {`${typeof window !== 'undefined' ? window.location.origin : ''}/profile/${profile?.username || user?.id}`}
                </p>
                <Button variant="ghost" size="icon" className="h-8 w-8 flex-shrink-0" onClick={copyProfileLink}>
                  <Copy className="h-4 w-4" />
                </Button>
              </div>
            </div>

            <div className="flex flex-col gap-2.5">
              <Button
                variant="outline"
                className="gap-2.5 justify-start h-11"
                onClick={() => {
                  const url = `${window.location.origin}/profile/${profile?.username || user?.id}`;
                  window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`, '_blank');
                }}
              >
                <FaLinkedin className="h-4 w-4 text-blue-600" />
                <span>Share on LinkedIn</span>
              </Button>
              <Button
                variant="outline"
                className="gap-2.5 justify-start h-11"
                onClick={() => {
                  const url = `${window.location.origin}/profile/${profile?.username || user?.id}`;
                  window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(`Check out my professional profile on AI Seeker!`)}&url=${encodeURIComponent(url)}`, '_blank');
                }}
              >
                <FaTwitter className="h-4 w-4 text-sky-500" />
                <span>Share on Twitter</span>
              </Button>
              <Button
                variant="outline"
                className="gap-2.5 justify-start h-11"
                onClick={copyProfileLink}
              >
                <Copy className="h-4 w-4 text-primary" />
                <span>Copy Profile Link</span>
              </Button>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowShareDialog(false)} className="w-full sm:w-auto">
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// ============================================
// MAIN EXPORT WITH ERROR BOUNDARY
// ============================================

export default function ProfilePage() {
  return (
    <ErrorBoundary 
      variant="hero"
      showReport={true}
      onError={(error, errorInfo) => {
        console.error('Profile page error:', error);
        if (typeof window !== 'undefined' && process.env.NODE_ENV === 'production') {
          // Send to error tracking
        }
      }}
      onReset={() => {
        window.location.reload();
      }}
    >
      <ProfileContent />
    </ErrorBoundary>
  );
}