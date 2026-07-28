'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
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
  Camera,
  Loader2,
  ArrowRight,
  Eye,
  CheckCircle2,
  Bell,
  Code2,
  Languages,
  Heart,
  Plus,
  Trash2,
  ExternalLink,
  Sliders,
} from 'lucide-react';
import { FaGithub, FaLinkedin } from 'react-icons/fa';

import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils/cn';
import { useAuth } from '@/providers/auth-provider';
import { useToast } from '@/providers/toast-provider';
import { createClient } from '@/lib/supabase/client';
import { useCountry } from '@/providers/country-provider';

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

// ============================================
// CONSTANTS
// ============================================

const POPULAR_PLATFORMS = [
  'Outlier',
  'Scale AI',
  'Mercor',
  'Alignerr',
  'Surge AI',
  'DataAnnotation',
  'Invisible',
  'Remotasks',
  'Toloka',
  'Appen',
];

// ============================================
// COMPONENT
// ============================================

export default function ProfilePage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();

  const { addError, addSuccess } = useToast();
  const { country: defaultCountry } = useCountry();
  const supabase = createClient();

  // State
  const [profile, setProfile] = useState<Profile | null>(null);
  const [userPlatforms, setUserPlatforms] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'professional' | 'skills' | 'settings'>('overview');

  // Interactive state for tags during edit mode
  const [skillInput, setSkillInput] = useState('');
  const [languageInput, setLanguageInput] = useState('');
  const [interestInput, setInterestInput] = useState('');

  // Form state
  const [formData, setFormData] = useState<FormData>({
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
  });

  // Redirect if unauthenticated
  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/sign-in');
    }
  }, [user, authLoading, router]);

  // Fetch Profile and Related Data
  const fetchProfileData = useCallback(async () => {
    if (!user) return;
    setIsLoading(true);

    try {
      const [profileRes, platformsRes] = await Promise.all([
        supabase.from('profiles').select('*').eq('id', user.id).single(),
        supabase.from('user_platforms').select('*').eq('user_id', user.id),
      ]);

      if (profileRes.error && profileRes.error.code !== 'PGRST116') {
        throw profileRes.error;
      }

      const profileData = profileRes.data || {};
      setProfile(profileData);

      const platforms = platformsRes.data ? platformsRes.data.map((p: any) => p.platform_name) : [];
      setUserPlatforms(platforms);

      // Populate Form State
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
    } catch (error: any) {
      console.error('Error fetching profile data:', error);
      addError('Failed to load profile details');
    } finally {
      setIsLoading(false);
    }
  }, [user, supabase, defaultCountry, addError]);

  useEffect(() => {
    fetchProfileData();
  }, [fetchProfileData]);

  // Handle Form Change
  const handleInputChange = <K extends keyof FormData>(field: K, value: FormData[K]) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  // Helper Array Push/Remove for Tags
  const handleAddTag = (field: keyof FormData, inputVal: string, setInputVal: (v: string) => void) => {
    const trimmed = inputVal.trim();
    if (!trimmed) return;
    if (!(formData[field] as string[])?.includes(trimmed)) {
      setFormData((prev) => ({
        ...prev,
        [field]: [...(prev[field] as string[]), trimmed],
      }));
    }
    setInputVal('');
  };

  const handleRemoveTag = (field: keyof FormData, tagToRemove: string) => {
    setFormData((prev) => ({
      ...prev,
      [field]: (prev[field] as string[]).filter((tag: string) => tag !== tagToRemove),
    }));
  };

  // Save Profile Changes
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

      setProfile({ ...profile, ...payload } as Profile);
      setIsEditing(false);
      addSuccess('Profile updated successfully!');
    } catch (error: any) {
      console.error('Error saving profile:', error);
      addError('Failed to save profile changes');
    } finally {
      setIsSaving(false);
    }
  };

  const getExperienceLabel = (level: string) => {
    const levels: Record<string, string> = {
      entry: 'Entry Level',
      mid: 'Mid Level',
      senior: 'Senior Level',
      lead: 'Team Lead',
      director: 'Director / Executive',
    };
    return levels[level] || level;
  };

  if (isLoading || authLoading) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-7xl space-y-6">
        <Skeleton className="h-48 w-full rounded-2xl" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Skeleton className="h-96 w-full rounded-2xl" />
          <Skeleton className="h-96 lg:col-span-2 w-full rounded-2xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-7xl space-y-8">
      {/* Dynamic Cover & Header Card */}
      <Card className="relative overflow-hidden border-border/50 bg-card shadow-md rounded-2xl">
        {/* Banner Gradient Background */}
        <div className="h-36 md:h-48 bg-gradient-to-r from-primary/20 via-primary/10 to-amber-500/10 border-b border-border/40 relative">
          <div className="absolute inset-0 bg-grid-white/10 [mask-image:linear-gradient(0deg,white,rgba(255,255,255,0.6))]" />
        </div>

        {/* Header Profile Content */}
        <div className="px-6 pb-6 pt-0 relative flex flex-col md:flex-row items-center md:items-end justify-between gap-6 -mt-16 md:-mt-20">
          <div className="flex flex-col md:flex-row items-center md:items-end gap-5 text-center md:text-left">
            {/* Avatar Circle */}
            <div className="relative group">
              <div className="w-28 h-28 md:w-32 md:h-32 rounded-2xl bg-gradient-to-tr from-primary to-primary/80 text-primary-foreground font-bold text-4xl flex items-center justify-center border-4 border-background shadow-xl">
                {profile?.full_name?.charAt(0)?.toUpperCase() || user?.email?.charAt(0)?.toUpperCase() || 'U'}
              </div>
              <span className="absolute bottom-2 right-2 w-4 h-4 bg-emerald-500 rounded-full border-2 border-background shadow-sm" />
            </div>

            {/* Profile Identity Details */}
            <div className="space-y-1 mb-1">
              <div className="flex items-center justify-center md:justify-start gap-2 flex-wrap">
                <h1 className="text-2xl md:text-3xl font-bold font-heading tracking-tight">
                  {profile?.full_name || 'Anonymous User'}
                </h1>
                {profile?.opt_in_talent_pool && (
                  <Badge variant="secondary" className="gap-1 bg-primary/10 text-primary border-primary/20">
                    <Sparkles className="h-3 w-3" /> Talent Pool
                  </Badge>
                )}
              </div>
              <p className="text-sm text-muted-foreground font-medium">
                @{profile?.username || 'username'} • {user?.email}
              </p>
              <div className="flex items-center justify-center md:justify-start gap-3 text-xs text-muted-foreground pt-1 flex-wrap">
                {profile?.current_occupation && (
                  <span className="flex items-center gap-1">
                    <Briefcase className="h-3.5 w-3.5 text-primary" /> {profile.current_occupation}
                  </span>
                )}
                {profile?.country && (
                  <span className="flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5 text-primary" /> {profile.city ? `${profile.city}, ` : ''}{profile.country}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-3 w-full md:w-auto justify-center">
            {!isEditing ? (
              <Button onClick={() => setIsEditing(true)} className="gap-2 shadow-sm w-full md:w-auto">
                <Edit3 className="h-4 w-4" /> Edit Profile
              </Button>
            ) : (
              <div className="flex items-center gap-2 w-full md:w-auto">
                <Button variant="outline" onClick={() => setIsEditing(false)} className="gap-1.5 flex-1 md:flex-initial">
                  <X className="h-4 w-4" /> Cancel
                </Button>
                <Button onClick={handleSaveProfile} disabled={isSaving} className="gap-1.5 flex-1 md:flex-initial">
                  {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                  Save
                </Button>
              </div>
            )}
          </div>
        </div>
      </Card>

      {/* Main Grid Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column - Sidebar Info (4 Cols) */}
        <div className="lg:col-span-4 space-y-6">
          {/* Quick Stats Card */}
          <Card className="p-5 space-y-4">
            <h3 className="font-semibold text-sm tracking-wide uppercase text-muted-foreground">Account Overview</h3>
            <div className="space-y-3 text-sm divide-y divide-border/40">
              <div className="flex items-center justify-between pt-2">
                <span className="text-muted-foreground flex items-center gap-2">
                  <Calendar className="h-4 w-4" /> Joined
                </span>
                <span className="font-medium">
                  {profile?.created_at
                    ? new Date(profile.created_at).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
                    : 'Recently'}
                </span>
              </div>
              <div className="flex items-center justify-between pt-2">
                <span className="text-muted-foreground flex items-center gap-2">
                  <Clock className="h-4 w-4" /> Experience
                </span>
                <span className="font-medium">
                  {profile?.experience_level ? getExperienceLabel(profile.experience_level) : 'Not specified'}
                </span>
              </div>
              <div className="flex items-center justify-between pt-2">
                <span className="text-muted-foreground flex items-center gap-2">
                  <Shield className="h-4 w-4" /> Profile Status
                </span>
                <Badge variant={profile?.is_public !== false ? 'default' : 'secondary'} className="text-[11px]">
                  {profile?.is_public !== false ? 'Public' : 'Private'}
                </Badge>
              </div>
            </div>
          </Card>

          {/* Social Links Card */}
          <Card className="p-5 space-y-4">
            <h3 className="font-semibold text-sm tracking-wide uppercase text-muted-foreground">Online Presence</h3>
            {isEditing ? (
              <div className="space-y-3">
                <div>
                  <label className="text-xs font-medium text-muted-foreground">LinkedIn</label>
                  <Input
                    value={formData.linkedin_url}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleInputChange('linkedin_url', e.target.value)}
                    placeholder="https://linkedin.com/in/username"
                    className="mt-1 text-xs"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-muted-foreground">GitHub</label>
                  <Input
                    value={formData.github_url}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleInputChange('github_url', e.target.value)}
                    placeholder="https://github.com/username"
                    className="mt-1 text-xs"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-muted-foreground">Website / Portfolio</label>
                  <Input
                    value={formData.website_url}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleInputChange('website_url', e.target.value)}
                    placeholder="https://yourwebsite.com"
                    className="mt-1 text-xs"
                  />
                </div>
              </div>
            ) : (
              <div className="space-y-2 text-sm">
                {profile?.linkedin_url ? (
                  <Link
                    href={profile.linkedin_url}
                    target="_blank"
                    className="flex items-center justify-between p-2.5 rounded-lg border hover:bg-muted/50 transition-colors text-foreground"
                  >
                    <span className="flex items-center gap-2 font-medium">
                      <FaLinkedin className="h-4 w-4 text-blue-600" /> LinkedIn
                    </span>
                    <ExternalLink className="h-3.5 w-3.5 text-muted-foreground" />
                  </Link>
                ) : (
                  <p className="text-xs text-muted-foreground italic">No LinkedIn profile linked</p>
                )}

                {profile?.github_url ? (
                  <Link
                    href={profile.github_url}
                    target="_blank"
                    className="flex items-center justify-between p-2.5 rounded-lg border hover:bg-muted/50 transition-colors text-foreground"
                  >
                    <span className="flex items-center gap-2 font-medium">
                      <FaGithub className="h-4 w-4" /> GitHub
                    </span>
                    <ExternalLink className="h-3.5 w-3.5 text-muted-foreground" />
                  </Link>
                ) : (
                  <p className="text-xs text-muted-foreground italic">No GitHub profile linked</p>
                )}

                {profile?.website_url && (
                  <Link
                    href={profile.website_url}
                    target="_blank"
                    className="flex items-center justify-between p-2.5 rounded-lg border hover:bg-muted/50 transition-colors text-foreground"
                  >
                    <span className="flex items-center gap-2 font-medium">
                      <Globe className="h-4 w-4 text-emerald-600" /> Personal Website
                    </span>
                    <ExternalLink className="h-3.5 w-3.5 text-muted-foreground" />
                  </Link>
                )}
              </div>
            )}
          </Card>

          {/* Platforms Worked On */}
          <Card className="p-5 space-y-3">
            <h3 className="font-semibold text-sm tracking-wide uppercase text-muted-foreground">Platforms Worked On</h3>
            {userPlatforms.length > 0 ? (
              <div className="flex flex-wrap gap-2 pt-1">
                {userPlatforms.map((platform: string) => (
                  <Badge key={platform} variant="outline" className="px-2.5 py-1 gap-1.5 text-xs bg-muted/30">
                    <span className="w-1.5 h-1.5 rounded-full bg-primary" />
                    {platform}
                  </Badge>
                ))}
              </div>
            ) : (
              <p className="text-xs text-muted-foreground">No platforms listed yet.</p>
            )}
          </Card>
        </div>

        {/* Right Column - Main Tabs/Content (8 Cols) */}
        <div className="lg:col-span-8 space-y-6">
          {/* Section Navigation Tabs */}
          <div className="flex gap-1 p-1 bg-muted/50 rounded-xl border w-full overflow-x-auto">
            {(
              [
                { key: 'overview', label: 'Overview', icon: User },
                { key: 'professional', label: 'Experience & Edu', icon: Briefcase },
                { key: 'skills', label: 'Skills & Languages', icon: Code2 },
                { key: 'settings', label: 'Preferences', icon: Sliders },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  className={cn(
                    'flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all whitespace-nowrap flex-1 justify-center',
                    activeTab === tab.key
                      ? 'bg-background text-foreground shadow-sm'
                      : 'text-muted-foreground hover:text-foreground'
                  )}
                >
                  <Icon className="h-4 w-4" />
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* TAB 1: OVERVIEW */}
          {activeTab === 'overview' && (
            <Card className="p-6 space-y-6">
              <div className="space-y-4">
                <h3 className="font-semibold text-base flex items-center gap-2">
                  <User className="h-4 w-4 text-primary" /> About Me
                </h3>
                {isEditing ? (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="text-xs font-medium text-muted-foreground">Full Name</label>
                        <Input
                          value={formData.full_name}
                          onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleInputChange('full_name', e.target.value)}
                          className="mt-1"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-medium text-muted-foreground">Username</label>
                        <Input
                          value={formData.username}
                          onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleInputChange('username', e.target.value)}
                          className="mt-1"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="text-xs font-medium text-muted-foreground">Bio / Overview</label>
                      <textarea
                        value={formData.bio}
                        onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => handleInputChange('bio', e.target.value)}
                        className="w-full min-h-[120px] rounded-lg border bg-background px-3 py-2 text-sm mt-1 focus:ring-1 focus:ring-primary outline-none"
                        placeholder="Share a brief overview of your background, AI training expertise, or career goals..."
                      />
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="text-xs font-medium text-muted-foreground">Country</label>
                        <Input
                          value={formData.country}
                          onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleInputChange('country', e.target.value)}
                          className="mt-1"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-medium text-muted-foreground">City</label>
                        <Input
                          value={formData.city}
                          onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleInputChange('city', e.target.value)}
                          className="mt-1"
                        />
                      </div>
                    </div>
                  </div>
                ) : (
                  <div>
                    {profile?.bio ? (
                      <p className="text-sm leading-relaxed text-muted-foreground whitespace-pre-line">
                        {profile.bio}
                      </p>
                    ) : (
                      <p className="text-sm text-muted-foreground italic">
                        No bio added yet. Click &apos;Edit Profile&apos; to introduce yourself.
                      </p>
                    )}
                  </div>
                )}
              </div>
            </Card>
          )}

          {/* TAB 2: PROFESSIONAL & EDUCATION */}
          {activeTab === 'professional' && (
            <Card className="p-6 space-y-6">
              <h3 className="font-semibold text-base flex items-center gap-2">
                <Briefcase className="h-4 w-4 text-primary" /> Work & Education
              </h3>

              {isEditing ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-medium text-muted-foreground">Experience Level</label>
                    <select
                      value={formData.experience_level}
                      onChange={(e: React.ChangeEvent<HTMLSelectElement>) => handleInputChange('experience_level', e.target.value)}
                      className="w-full rounded-lg border bg-background px-3 py-2 text-sm mt-1 focus:ring-1 focus:ring-primary outline-none"
                    >
                      <option value="">Select level...</option>
                      <option value="entry">Entry Level</option>
                      <option value="mid">Mid Level</option>
                      <option value="senior">Senior Level</option>
                      <option value="lead">Team Lead</option>
                      <option value="director">Director</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-medium text-muted-foreground">Current Role / Occupation</label>
                    <Input
                      value={formData.current_occupation}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleInputChange('current_occupation', e.target.value)}
                      placeholder="e.g. AI Data Trainer, Software Engineer"
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-muted-foreground">Employer / Company</label>
                    <Input
                      value={formData.employer}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleInputChange('employer', e.target.value)}
                      placeholder="Current company name"
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-muted-foreground">Highest Education</label>
                    <select
                      value={formData.highest_education}
                      onChange={(e: React.ChangeEvent<HTMLSelectElement>) =>handleInputChange('highest_education', e.target.value)}
                      className="w-full rounded-lg border bg-background px-3 py-2 text-sm mt-1 focus:ring-1 focus:ring-primary outline-none"
                    >
                      <option value="">Select degree...</option>
                      <option value="high_school">High School</option>
                      <option value="associate">Associate Degree</option>
                      <option value="bachelor">Bachelor&apos;s Degree</option>
                      <option value="master">Master&apos;s Degree</option>
                      <option value="phd">Doctorate / PhD</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-medium text-muted-foreground">Field of Study</label>
                    <Input
                      value={formData.field_of_study}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleInputChange('field_of_study', e.target.value)}
                      placeholder="e.g. Computer Engineering"
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-muted-foreground">School / University</label>
                    <Input
                      value={formData.school}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleInputChange('school', e.target.value)}
                      placeholder="University name"
                      className="mt-1"
                    />
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
                  <div className="space-y-1 p-3 rounded-lg border bg-muted/20">
                    <span className="text-xs text-muted-foreground font-medium">Occupation</span>
                    <p className="font-semibold text-foreground">{profile?.current_occupation || 'Not specified'}</p>
                    <p className="text-xs text-muted-foreground">{profile?.employer ? `@ ${profile.employer}` : 'Independent'}</p>
                  </div>

                  <div className="space-y-1 p-3 rounded-lg border bg-muted/20">
                    <span className="text-xs text-muted-foreground font-medium">Experience Level</span>
                    <p className="font-semibold text-foreground">
                      {profile?.experience_level ? getExperienceLabel(profile.experience_level) : 'Not specified'}
                    </p>
                  </div>

                  <div className="space-y-1 p-3 rounded-lg border bg-muted/20">
                    <span className="text-xs text-muted-foreground font-medium flex items-center gap-1">
                      <GraduationCap className="h-3.5 w-3.5" /> Education
                    </span>
                    <p className="font-semibold text-foreground">
                      {profile?.highest_education
                        ? profile.highest_education.replace('_', ' ').replace(/\b\w/g, (l: string) => l.toUpperCase())
                        : 'Not specified'}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {profile?.field_of_study || 'General Studies'}
                    </p>
                  </div>

                  <div className="space-y-1 p-3 rounded-lg border bg-muted/20">
                    <span className="text-xs text-muted-foreground font-medium">Institution</span>
                    <p className="font-semibold text-foreground">{profile?.school || 'Not specified'}</p>
                  </div>
                </div>
              )}
            </Card>
          )}

          {/* TAB 3: SKILLS & LANGUAGES */}
          {activeTab === 'skills' && (
            <Card className="p-6 space-y-6">
              <h3 className="font-semibold text-base flex items-center gap-2">
                <Code2 className="h-4 w-4 text-primary" /> Skills, Languages & Interests
              </h3>

              {isEditing ? (
                <div className="space-y-6">
                  {/* Skills Editor */}
                  <div className="space-y-2">
                    <label className="text-xs font-medium text-muted-foreground">Skills</label>
                    <div className="flex gap-2">
                      <Input
                        value={skillInput}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSkillInput(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddTag('skills', skillInput, setSkillInput))}
                        placeholder="Add skill (e.g. Python, RLHF)..."
                        className="text-xs"
                      />
                      <Button
                        type="button"
                        size="sm"
                        onClick={() => handleAddTag('skills', skillInput, setSkillInput)}
                      >
                        <Plus className="h-4 w-4" />
                      </Button>
                    </div>
                    <div className="flex flex-wrap gap-2 pt-2">
                      {formData.skills?.map((skill: string) => (
                        <Badge key={skill} variant="secondary" className="gap-1 px-2.5 py-1">
                          {skill}
                          <X
                            className="h-3 w-3 cursor-pointer text-muted-foreground hover:text-foreground"
                            onClick={() => handleRemoveTag('skills', skill)}
                          />
                        </Badge>
                      ))}
                    </div>
                  </div>

                  {/* Languages Editor */}
                  <div className="space-y-2">
                    <label className="text-xs font-medium text-muted-foreground">Languages</label>
                    <div className="flex gap-2">
                      <Input
                        value={languageInput}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => setLanguageInput(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddTag('languages', languageInput, setLanguageInput))}
                        placeholder="Add language (e.g. English, Spanish)..."
                        className="text-xs"
                      />
                      <Button
                        type="button"
                        size="sm"
                        onClick={() => handleAddTag('languages', languageInput, setLanguageInput)}
                      >
                        <Plus className="h-4 w-4" />
                      </Button>
                    </div>
                    <div className="flex flex-wrap gap-2 pt-2">
                      {formData.languages?.map((lang: string) => (
                        <Badge key={lang} variant="outline" className="gap-1 px-2.5 py-1">
                          {lang}
                          <X
                            className="h-3 w-3 cursor-pointer text-muted-foreground hover:text-foreground"
                            onClick={() => handleRemoveTag('languages', lang)}
                          />
                        </Badge>
                      ))}
                    </div>
                  </div>

                  {/* Interests Editor */}
                  <div className="space-y-2">
                    <label className="text-xs font-medium text-muted-foreground">Interests</label>
                    <div className="flex gap-2">
                      <Input
                        value={interestInput}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => setInterestInput(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddTag('interests', interestInput, setInterestInput))}
                        placeholder="Add interest (e.g. AI Ethics, NLP)..."
                        className="text-xs"
                      />
                      <Button
                        type="button"
                        size="sm"
                        onClick={() => handleAddTag('interests', interestInput, setInterestInput)}
                      >
                        <Plus className="h-4 w-4" />
                      </Button>
                    </div>
                    <div className="flex flex-wrap gap-2 pt-2">
                      {formData.interests?.map((item: string) => (
                        <Badge key={item} variant="secondary" className="gap-1 px-2.5 py-1">
                          {item}
                          <X
                            className="h-3 w-3 cursor-pointer text-muted-foreground hover:text-foreground"
                            onClick={() => handleRemoveTag('interests', item)}
                          />
                        </Badge>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-6">
                  <div>
                    <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Technical Skills</h4>
                    {profile?.skills && profile.skills.length > 0 ? (
                      <div className="flex flex-wrap gap-2">
                        {profile.skills.map((skill: string) => (
                          <Badge key={skill} variant="secondary" className="px-3 py-1 font-medium">
                            {skill}
                          </Badge>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-muted-foreground italic">No skills specified yet.</p>
                    )}
                  </div>

                  <div>
                    <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Spoken Languages</h4>
                    {profile?.languages && profile.languages.length > 0 ? (
                      <div className="flex flex-wrap gap-2">
                        {profile.languages.map((lang: string) => (
                          <Badge key={lang} variant="outline" className="px-3 py-1 font-medium">
                            <Languages className="h-3 w-3 mr-1 text-primary" />
                            {lang}
                          </Badge>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-muted-foreground italic">No languages added.</p>
                    )}
                  </div>

                  <div>
                    <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Interests & Specializations</h4>
                    {profile?.interests && profile.interests.length > 0 ? (
                      <div className="flex flex-wrap gap-2">
                        {profile.interests.map((interest: string) => (
                          <Badge key={interest} variant="outline" className="px-3 py-1 font-medium bg-muted/30">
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

          {/* TAB 4: PREFERENCES & PRIVACY */}
          {activeTab === 'settings' && (
            <Card className="p-6 space-y-6">
              <h3 className="font-semibold text-base flex items-center gap-2">
                <Sliders className="h-4 w-4 text-primary" /> Account Preferences & Visibility
              </h3>

              <div className="space-y-4 divide-y divide-border/40">
                {/* Talent Pool Toggle */}
                <div className="flex items-center justify-between pt-2">
                  <div className="space-y-0.5">
                    <p className="text-sm font-medium">Opt-in to Talent Pool</p>
                    <p className="text-xs text-muted-foreground">
                      Allow hiring managers and companies to discover your profile for AI roles.
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={!isEditing}
                    onClick={() => handleInputChange('opt_in_talent_pool', !formData.opt_in_talent_pool)}
                    className={cn(
                      'w-11 h-6 rounded-full transition-colors relative shrink-0',
                      (isEditing ? formData.opt_in_talent_pool : profile?.opt_in_talent_pool)
                        ? 'bg-primary'
                        : 'bg-muted',
                      !isEditing && 'opacity-70 cursor-not-allowed'
                    )}
                  >
                    <span
                      className={cn(
                        'absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white transition-transform shadow-sm',
                        (isEditing ? formData.opt_in_talent_pool : profile?.opt_in_talent_pool) && 'translate-x-5'
                      )}
                    />
                  </button>
                </div>

                {/* Email Notifications Toggle */}
                <div className="flex items-center justify-between pt-4">
                  <div className="space-y-0.5">
                    <p className="text-sm font-medium">Email Notifications</p>
                    <p className="text-xs text-muted-foreground">Receive updates regarding application statuses.</p>
                  </div>
                  <button
                    type="button"
                    disabled={!isEditing}
                    onClick={() => handleInputChange('email_notifications', !formData.email_notifications)}
                    className={cn(
                      'w-11 h-6 rounded-full transition-colors relative shrink-0',
                      (isEditing ? formData.email_notifications : profile?.email_notifications !== false)
                        ? 'bg-primary'
                        : 'bg-muted',
                      !isEditing && 'opacity-70 cursor-not-allowed'
                    )}
                  >
                    <span
                      className={cn(
                        'absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white transition-transform shadow-sm',
                        (isEditing ? formData.email_notifications : profile?.email_notifications !== false) &&
                        'translate-x-5'
                      )}
                    />
                  </button>
                </div>

                {/* Job Alerts Toggle */}
                <div className="flex items-center justify-between pt-4">
                  <div className="space-y-0.5">
                    <p className="text-sm font-medium">Job Alerts</p>
                    <p className="text-xs text-muted-foreground">Get notified when new positions matching your skills are published.</p>
                  </div>
                  <button
                    type="button"
                    disabled={!isEditing}
                    onClick={() => handleInputChange('job_alerts', !formData.job_alerts)}
                    className={cn(
                      'w-11 h-6 rounded-full transition-colors relative shrink-0',
                      (isEditing ? formData.job_alerts : profile?.job_alerts !== false)
                        ? 'bg-primary'
                        : 'bg-muted',
                      !isEditing && 'opacity-70 cursor-not-allowed'
                    )}
                  >
                    <span
                      className={cn(
                        'absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white transition-transform shadow-sm',
                        (isEditing ? formData.job_alerts : profile?.job_alerts !== false) && 'translate-x-5'
                      )}
                    />
                  </button>
                </div>

                {/* Public Profile Toggle */}
                <div className="flex items-center justify-between pt-4">
                  <div className="space-y-0.5">
                    <p className="text-sm font-medium">Public Profile Visibility</p>
                    <p className="text-xs text-muted-foreground">Make your profile details visible to registered platform users.</p>
                  </div>
                  <button
                    type="button"
                    disabled={!isEditing}
                    onClick={() => handleInputChange('is_public', !formData.is_public)}
                    className={cn(
                      'w-11 h-6 rounded-full transition-colors relative shrink-0',
                      (isEditing ? formData.is_public : profile?.is_public !== false)
                        ? 'bg-primary'
                        : 'bg-muted',
                      !isEditing && 'opacity-70 cursor-not-allowed'
                    )}
                  >
                    <span
                      className={cn(
                        'absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white transition-transform shadow-sm',
                        (isEditing ? formData.is_public : profile?.is_public !== false) && 'translate-x-5'
                      )}
                    />
                  </button>
                </div>
              </div>

              {!isEditing && (
                <p className="text-xs text-muted-foreground bg-muted/40 p-3 rounded-lg border text-center">
                  Click <strong className="text-foreground">Edit Profile</strong> at the top of the page to toggle these settings.
                </p>
              )}
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}