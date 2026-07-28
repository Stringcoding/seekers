'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  User,
  Mail,
  MapPin,
  Briefcase,
  GraduationCap,
  Globe,
  Save,
  X,
  Sparkles,
  Shield,
  Camera,
  Loader2,
  ArrowLeft,
  Plus,
  Trash2,
  ExternalLink,
  Check,
  Search,
  Sliders,
  Bell,
  Code2,
  Languages as LanguagesIcon,
  Heart,
  Building,
  Info
} from 'lucide-react';
import { FaTwitter, FaFacebook, FaGithub, FaLinkedin } from "react-icons/fa";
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

const PLATFORM_OPTIONS = [
  'Outlier', 'Scale AI', 'Mercor', 'Alignerr', 'Surge AI',
  'Invisible', 'Remotasks', 'DataAnnotation', 'Toloka', 'Appen',
  'micro1', 'Handshake', 'SME Careers', 'Turing', 'Vetto',
  'AfterQuery', 'Terac'
];

const EXPERIENCE_LEVELS = [
  { value: 'entry', label: 'Entry Level' },
  { value: 'mid', label: 'Mid Level' },
  { value: 'senior', label: 'Senior Level' },
  { value: 'lead', label: 'Lead' },
  { value: 'director', label: 'Director' },
];

const EDUCATION_OPTIONS = [
  { value: 'high_school', label: 'High School' },
  { value: 'associate', label: 'Associate Degree' },
  { value: 'bachelor', label: "Bachelor's Degree" },
  { value: 'master', label: "Master's Degree" },
  { value: 'phd', label: 'PhD' },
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
  'Zimbabwe'
];

// ============================================
// COMPONENT
// ============================================

export default function EditProfilePage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  // ✅ FIXED: Use individual toast methods
  const { addError, addSuccess } = useToast();
  const { country: userCountry } = useCountry();
  const supabase = createClient();

  // State
  const [profile, setProfile] = useState<Profile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});

  // Form State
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

  // Dynamic input tag state
  const [newLanguage, setNewLanguage] = useState('');
  const [newSkill, setNewSkill] = useState('');
  const [newInterest, setNewInterest] = useState('');
  const [selectedPlatforms, setSelectedPlatforms] = useState<string[]>([]);
  const [platformSearch, setPlatformSearch] = useState('');

  // Fetch Profile Data
  const fetchProfile = useCallback(async () => {
    if (!user) return;
    setIsLoading(true);

    try {
      const [profileRes, platformsRes] = await Promise.all([
        supabase.from('profiles').select('*').eq('id', user.id).single(),
        supabase.from('user_platforms').select('platform_name').eq('user_id', user.id)
      ]);

      if (profileRes.error && profileRes.error.code !== 'PGRST116') {
        throw profileRes.error;
      }

      const profileData = profileRes.data || {};
      setProfile(profileData);

      const platforms = platformsRes.data ? platformsRes.data.map((p: any) => p.platform_name) : [];
      setSelectedPlatforms(platforms);

      if (profileData) {
        setFormData({
          full_name: profileData.full_name || '',
          username: profileData.username || '',
          bio: profileData.bio || '',
          country: profileData.country || userCountry || '',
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
      addError('Failed to load profile data');
    } finally {
      setIsLoading(false);
    }
  }, [user, supabase, userCountry, addError]);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  // Field Validation
  const validateField = (field: keyof FormData, value: any) => {
    const newErrors: Record<string, string> = {};

    switch (field) {
      case 'full_name':
        if (!value?.trim()) {
          newErrors.full_name = 'Full name is required';
        } else if (value.trim().length < 2) {
          newErrors.full_name = 'Name must be at least 2 characters';
        }
        break;
      case 'username':
        if (!value?.trim()) {
          newErrors.username = 'Username is required';
        } else if (value.trim().length < 3) {
          newErrors.username = 'Username must be at least 3 characters';
        } else if (!/^[a-zA-Z0-9_]+$/.test(value)) {
          newErrors.username = 'Username can only contain letters, numbers, and underscores';
        }
        break;
      case 'linkedin_url':
        if (value && !/^https?:\/\/(www\.)?linkedin\.com\/.*$/.test(value)) {
          newErrors.linkedin_url = 'Please enter a valid LinkedIn URL';
        }
        break;
      case 'github_url':
        if (value && !/^https?:\/\/(www\.)?github\.com\/.*$/.test(value)) {
          newErrors.github_url = 'Please enter a valid GitHub URL';
        }
        break;
      case 'website_url':
        if (value && !/^https?:\/\/.*\..*$/.test(value)) {
          newErrors.website_url = 'Please enter a valid website URL';
        }
        break;
    }

    setErrors(prev => ({ ...prev, ...newErrors }));
    return Object.keys(newErrors).length === 0;
  };

  const handleBlur = (field: keyof FormData) => {
    setTouched(prev => ({ ...prev, [field]: true }));
    validateField(field, formData[field]);
  };

  const handleChange = <K extends keyof FormData>(field: K, value: FormData[K]) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      validateField(field, value);
    }
  };

  // Add / Remove Tags
  const addTag = (type: 'languages' | 'skills' | 'interests', value: string) => {
    const trimmed = value.trim();
    if (!trimmed) return;
    if (formData[type]?.includes(trimmed)) return;

    setFormData(prev => ({
      ...prev,
      [type]: [...(prev[type] || []), trimmed]
    }));

    if (type === 'languages') setNewLanguage('');
    if (type === 'skills') setNewSkill('');
    if (type === 'interests') setNewInterest('');
  };

  const removeTag = (type: 'languages' | 'skills' | 'interests', value: string) => {
    setFormData(prev => ({
      ...prev,
      [type]: prev[type].filter((item: string) => item !== value)
    }));
  };

  // Toggle Platform Selections
  const togglePlatform = (platform: string) => {
    setSelectedPlatforms(prev =>
      prev.includes(platform)
        ? prev.filter(p => p !== platform)
        : [...prev, platform]
    );
  };

  const filteredPlatforms = PLATFORM_OPTIONS.filter(platform =>
    platform.toLowerCase().includes(platformSearch.toLowerCase())
  );

  // Form Submit Handler
  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!user) return;

    let isValid = true;
    ['full_name', 'username'].forEach(field => {
      const valid = validateField(field as keyof FormData, formData[field as keyof FormData]);
      if (!valid) isValid = false;
    });

    if (!isValid) {
      addError('Please fix validation errors before saving');
      return;
    }

    setIsSaving(true);

    try {
      // Upsert profile
      const { error: profileError } = await supabase
        .from('profiles')
        .upsert({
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
        });

      if (profileError) throw profileError;

      // Reset and sync platforms
      await supabase.from('user_platforms').delete().eq('user_id', user.id);

      if (selectedPlatforms.length > 0) {
        const platformInserts = selectedPlatforms.map(platform => ({
          user_id: user.id,
          platform_name: platform,
        }));
        const { error: insertError } = await supabase.from('user_platforms').insert(platformInserts);
        if (insertError) throw insertError;
      }

      addSuccess('Profile saved successfully!');
      router.push('/dashboard/profile');
    } catch (error: any) {
      console.error('Error updating profile:', error);
      addError('Failed to update profile');
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading || authLoading) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-7xl space-y-6">
        <Skeleton className="h-20 w-full rounded-2xl" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Skeleton className="h-96 rounded-2xl" />
          <Skeleton className="h-96 lg:col-span-2 rounded-2xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-7xl space-y-8">
      {/* Glassmorphic Sticky Header Bar */}
      <div className="sticky top-4 z-30 backdrop-blur-xl bg-card/70 border border-border/50 rounded-2xl p-4 shadow-lg flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all">
        <div className="flex items-center gap-3">
          <Link
            href="/dashboard/profile"
            className="p-2 rounded-xl bg-muted/50 hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <div>
            <h1 className="text-xl font-bold font-heading">Edit Profile</h1>
            <p className="text-xs text-muted-foreground">Tailor your public identity and career preferences</p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-end sm:self-auto">
          <Link href="/dashboard/profile">
            <Button variant="ghost" size="sm" className="gap-1.5 text-xs">
              <X className="h-4 w-4" /> Cancel
            </Button>
          </Link>
          <Button
            onClick={handleSubmit}
            disabled={isSaving}
            size="sm"
            className="gap-2 shadow-md shadow-primary/20"
          >
            {isSaving ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> Saving...
              </>
            ) : (
              <>
                <Save className="h-4 w-4" /> Save Profile
              </>
            )}
          </Button>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* LEFT COLUMN: Sidebar Avatar & Platforms */}
        <div className="lg:col-span-4 space-y-6">
          {/* Glass Card: Avatar */}
          <Card className="p-6 backdrop-blur-xl bg-card/70 border border-border/50 shadow-sm rounded-2xl text-center relative overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-primary via-primary/50 to-amber-500/50" />

            <div className="relative inline-block mt-2">
              <div className="w-28 h-28 rounded-2xl bg-gradient-to-tr from-primary to-primary/80 text-primary-foreground font-bold text-4xl flex items-center justify-center border-4 border-background shadow-xl mx-auto">
                {formData.full_name?.charAt(0)?.toUpperCase() || user?.email?.charAt(0)?.toUpperCase() || 'U'}
              </div>
              <button
                type="button"
                className="absolute -bottom-1 -right-1 p-2 rounded-xl bg-primary text-primary-foreground hover:scale-105 transition-transform shadow-md"
              >
                <Camera className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-1">
              <h3 className="font-semibold text-lg">{formData.full_name || 'Anonymous User'}</h3>
              <p className="text-xs text-muted-foreground font-mono">@{formData.username || 'username'}</p>
            </div>
          </Card>

          {/* Glass Card: Platforms Selector */}
          <Card className="p-6 backdrop-blur-xl bg-card/70 border border-border/50 shadow-sm rounded-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-sm tracking-wide uppercase text-muted-foreground flex items-center gap-2">
                <Briefcase className="h-4 w-4 text-primary" /> Experienced Platforms
              </h3>
              <Badge variant="secondary" className="text-[10px]">
                {selectedPlatforms.length} Selected
              </Badge>
            </div>

            <div className="relative">
              <Search className="h-3.5 w-3.5 absolute left-3 top-3 text-muted-foreground" />
              <Input
                placeholder="Search platforms..."
                value={platformSearch}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPlatformSearch(e.target.value)}
                className="pl-9 text-xs h-9 bg-background/50 border-border/60"
              />
            </div>

            <div className="flex flex-wrap gap-2 max-h-56 overflow-y-auto pr-1">
              {filteredPlatforms.map((platform) => {
                const isSelected = selectedPlatforms.includes(platform);
                return (
                  <button
                    key={platform}
                    type="button"
                    onClick={() => togglePlatform(platform)}
                    className={cn(
                      'px-3 py-1.5 rounded-xl text-xs font-medium transition-all duration-200 border flex items-center gap-1.5',
                      isSelected
                        ? 'bg-primary text-primary-foreground border-primary shadow-sm scale-95'
                        : 'bg-background/40 hover:bg-muted/80 border-border/60 text-muted-foreground'
                    )}
                  >
                    {isSelected && <Check className="h-3 w-3" />}
                    {platform}
                  </button>
                );
              })}
            </div>
          </Card>
        </div>

        {/* RIGHT COLUMN: Form Sections */}
        <div className="lg:col-span-8 space-y-6">
          {/* Glass Card: Basic Info */}
          <Card className="p-6 backdrop-blur-xl bg-card/70 border border-border/50 shadow-sm rounded-2xl space-y-5">
            <h3 className="font-semibold text-base flex items-center gap-2 border-b border-border/40 pb-3">
              <User className="h-4 w-4 text-primary" /> Basic Profile Info
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground">
                  Full Name <span className="text-destructive">*</span>
                </label>
                <Input
                  value={formData.full_name}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleChange('full_name', e.target.value)}
                  onBlur={() => handleBlur('full_name')}
                  placeholder="Your full name"
                  className={cn('bg-background/50', touched.full_name && errors.full_name && 'border-destructive')}
                />
                {touched.full_name && errors.full_name && (
                  <p className="text-[11px] text-destructive">{errors.full_name}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground">
                  Username <span className="text-destructive">*</span>
                </label>
                <Input
                  value={formData.username}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleChange('username', e.target.value)}
                  onBlur={() => handleBlur('username')}
                  placeholder="Username"
                  className={cn('bg-background/50', touched.username && errors.username && 'border-destructive')}
                />
                {touched.username && errors.username && (
                  <p className="text-[11px] text-destructive">{errors.username}</p>
                )}
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground">Bio / About You</label>
              <textarea
                value={formData.bio}
                onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => handleChange('bio', e.target.value)}
                placeholder="Briefly describe your expertise, background, or goals..."
                className="w-full min-h-[100px] rounded-xl border border-border/60 bg-background/50 px-3 py-2 text-sm focus:ring-1 focus:ring-primary outline-none transition-all"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground">Country</label>
                <select
                  value={formData.country}
                  onChange={(e: React.ChangeEvent<HTMLSelectElement>) => handleChange('country', e.target.value)}
                  className="w-full rounded-xl border border-border/60 bg-background/50 px-3 py-2 text-sm focus:ring-1 focus:ring-primary outline-none"
                >
                  <option value="">Select country...</option>
                  {COUNTRY_OPTIONS.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground">City</label>
                <Input
                  value={formData.city}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleChange('city', e.target.value)}
                  placeholder="e.g. Lagos, San Francisco"
                  className="bg-background/50"
                />
              </div>
            </div>
          </Card>

          {/* Glass Card: Professional Experience */}
          <Card className="p-6 backdrop-blur-xl bg-card/70 border border-border/50 shadow-sm rounded-2xl space-y-5">
            <h3 className="font-semibold text-base flex items-center gap-2 border-b border-border/40 pb-3">
              <Briefcase className="h-4 w-4 text-primary" /> Professional & Academic Details
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground">Experience Level</label>
                <select
                  value={formData.experience_level}
                  onChange={(e: React.ChangeEvent<HTMLSelectElement>) => handleChange('experience_level', e.target.value)}
                  className="w-full rounded-xl border border-border/60 bg-background/50 px-3 py-2 text-sm focus:ring-1 focus:ring-primary outline-none"
                >
                  <option value="">Select level...</option>
                  {EXPERIENCE_LEVELS.map((lvl) => (
                    <option key={lvl.value} value={lvl.value}>{lvl.label}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground">Current Occupation</label>
                <Input
                  value={formData.current_occupation}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleChange('current_occupation', e.target.value)}
                  placeholder="e.g. AI Data Specialist"
                  className="bg-background/50"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground">Employer</label>
                <Input
                  value={formData.employer}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleChange('employer', e.target.value)}
                  placeholder="Company name"
                  className="bg-background/50"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground">Highest Education</label>
                <select
                  value={formData.highest_education}
                  onChange={(e: React.ChangeEvent<HTMLSelectElement>) => handleChange('highest_education', e.target.value)}
                  className="w-full rounded-xl border border-border/60 bg-background/50 px-3 py-2 text-sm focus:ring-1 focus:ring-primary outline-none"
                >
                  <option value="">Select degree...</option>
                  {EDUCATION_OPTIONS.map((edu) => (
                    <option key={edu.value} value={edu.value}>{edu.label}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground">Field of Study</label>
                <Input
                  value={formData.field_of_study}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleChange('field_of_study', e.target.value)}
                  placeholder="e.g. Computer Science"
                  className="bg-background/50"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground">School / Institution</label>
                <Input
                  value={formData.school}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleChange('school', e.target.value)}
                  placeholder="University / College"
                  className="bg-background/50"
                />
              </div>
            </div>
          </Card>

          {/* Glass Card: Social Presence */}
          <Card className="p-6 backdrop-blur-xl bg-card/70 border border-border/50 shadow-sm rounded-2xl space-y-5">
            <h3 className="font-semibold text-base flex items-center gap-2 border-b border-border/40 pb-3">
              <Globe className="h-4 w-4 text-primary" /> Online Links
            </h3>

            <div className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-medium text-muted-foreground flex items-center gap-1.5">
                  <FaLinkedin className="h-3.5 w-3.5 text-blue-500" /> LinkedIn URL
                </label>
                <Input
                  value={formData.linkedin_url}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleChange('linkedin_url', e.target.value)}
                  onBlur={() => handleBlur('linkedin_url')}
                  placeholder="https://linkedin.com/in/username"
                  className={cn('bg-background/50', touched.linkedin_url && errors.linkedin_url && 'border-destructive')}
                />
                {touched.linkedin_url && errors.linkedin_url && (
                  <p className="text-[11px] text-destructive">{errors.linkedin_url}</p>
                )}
              </div>

              <div className="space-y-1">
                <label className="text-xs font-medium text-muted-foreground flex items-center gap-1.5">
                  <FaGithub className="h-3.5 w-3.5" /> GitHub URL
                </label>
                <Input
                  value={formData.github_url}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleChange('github_url', e.target.value)}
                  onBlur={() => handleBlur('github_url')}
                  placeholder="https://github.com/username"
                  className={cn('bg-background/50', touched.github_url && errors.github_url && 'border-destructive')}
                />
                {touched.github_url && errors.github_url && (
                  <p className="text-[11px] text-destructive">{errors.github_url}</p>
                )}
              </div>

              <div className="space-y-1">
                <label className="text-xs font-medium text-muted-foreground flex items-center gap-1.5">
                  <Globe className="h-3.5 w-3.5 text-emerald-500" /> Personal Portfolio / Website
                </label>
                <Input
                  value={formData.website_url}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleChange('website_url', e.target.value)}
                  onBlur={() => handleBlur('website_url')}
                  placeholder="https://yourwebsite.com"
                  className={cn('bg-background/50', touched.website_url && errors.website_url && 'border-destructive')}
                />
                {touched.website_url && errors.website_url && (
                  <p className="text-[11px] text-destructive">{errors.website_url}</p>
                )}
              </div>
            </div>
          </Card>

          {/* Glass Card: Skills & Tag Manager */}
          <Card className="p-6 backdrop-blur-xl bg-card/70 border border-border/50 shadow-sm rounded-2xl space-y-5">
            <h3 className="font-semibold text-base flex items-center gap-2 border-b border-border/40 pb-3">
              <Code2 className="h-4 w-4 text-primary" /> Skills, Languages & Focus Areas
            </h3>

            <div className="space-y-5">
              {/* Skills */}
              <div className="space-y-2">
                <label className="text-xs font-medium text-muted-foreground">Technical Skills</label>
                <div className="flex gap-2">
                  <Input
                    value={newSkill}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setNewSkill(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addTag('skills', newSkill))}
                    placeholder="Add a skill (e.g. Python, RLHF)..."
                    className="bg-background/50 text-xs"
                  />
                  <Button type="button" size="sm" onClick={() => addTag('skills', newSkill)} className="gap-1">
                    <Plus className="h-4 w-4" /> Add
                  </Button>
                </div>
                <div className="flex flex-wrap gap-2 pt-1">
                  {formData.skills?.map((skill: string) => (
                    <Badge key={skill} variant="secondary" className="gap-1 px-2.5 py-1">
                      {skill}
                      <X
                        className="h-3 w-3 cursor-pointer text-muted-foreground hover:text-foreground"
                        onClick={() => removeTag('skills', skill)}
                      />
                    </Badge>
                  ))}
                </div>
              </div>

              {/* Languages */}
              <div className="space-y-2">
                <label className="text-xs font-medium text-muted-foreground">Spoken Languages</label>
                <div className="flex gap-2">
                  <Input
                    value={newLanguage}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setNewLanguage(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addTag('languages', newLanguage))}
                    placeholder="Add a language (e.g. English, French)..."
                    className="bg-background/50 text-xs"
                  />
                  <Button type="button" size="sm" onClick={() => addTag('languages', newLanguage)} className="gap-1">
                    <Plus className="h-4 w-4" /> Add
                  </Button>
                </div>
                <div className="flex flex-wrap gap-2 pt-1">
                  {formData.languages?.map((lang: string) => (
                    <Badge key={lang} variant="outline" className="gap-1 px-2.5 py-1">
                      {lang}
                      <X
                        className="h-3 w-3 cursor-pointer text-muted-foreground hover:text-foreground"
                        onClick={() => removeTag('languages', lang)}
                      />
                    </Badge>
                  ))}
                </div>
              </div>

              {/* Interests */}
              <div className="space-y-2">
                <label className="text-xs font-medium text-muted-foreground">Interests & Specializations</label>
                <div className="flex gap-2">
                  <Input
                    value={newInterest}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setNewInterest(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addTag('interests', newInterest))}
                    placeholder="Add interest (e.g. LLM Evaluation)..."
                    className="bg-background/50 text-xs"
                  />
                  <Button type="button" size="sm" onClick={() => addTag('interests', newInterest)} className="gap-1">
                    <Plus className="h-4 w-4" /> Add
                  </Button>
                </div>
                <div className="flex flex-wrap gap-2 pt-1">
                  {formData.interests?.map((interest: string) => (
                    <Badge key={interest} variant="outline" className="gap-1 px-2.5 py-1 bg-muted/20">
                      {interest}
                      <X
                        className="h-3 w-3 cursor-pointer text-muted-foreground hover:text-foreground"
                        onClick={() => removeTag('interests', interest)}
                      />
                    </Badge>
                  ))}
                </div>
              </div>
            </div>
          </Card>

          {/* Glass Card: Preferences & Controls */}
          <Card className="p-6 backdrop-blur-xl bg-card/70 border border-border/50 shadow-sm rounded-2xl space-y-5">
            <h3 className="font-semibold text-base flex items-center gap-2 border-b border-border/40 pb-3">
              <Sliders className="h-4 w-4 text-primary" /> Privacy & Preferences
            </h3>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium">Talent Pool Discovery</p>
                  <p className="text-xs text-muted-foreground">Allow recruiters to discover your profile for AI tasks.</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleChange('opt_in_talent_pool', !formData.opt_in_talent_pool)}
                  className={cn(
                    'w-11 h-6 rounded-full transition-colors relative shrink-0',
                    formData.opt_in_talent_pool ? 'bg-primary' : 'bg-muted'
                  )}
                >
                  <span
                    className={cn(
                      'absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white transition-transform shadow-sm',
                      formData.opt_in_talent_pool && 'translate-x-5'
                    )}
                  />
                </button>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium">Email Notifications</p>
                  <p className="text-xs text-muted-foreground">Receive application updates and important account activity.</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleChange('email_notifications', !formData.email_notifications)}
                  className={cn(
                    'w-11 h-6 rounded-full transition-colors relative shrink-0',
                    formData.email_notifications ? 'bg-primary' : 'bg-muted'
                  )}
                >
                  <span
                    className={cn(
                      'absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white transition-transform shadow-sm',
                      formData.email_notifications && 'translate-x-5'
                    )}
                  />
                </button>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium">Job Matching Alerts</p>
                  <p className="text-xs text-muted-foreground">Get notified about newly posted opportunities.</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleChange('job_alerts', !formData.job_alerts)}
                  className={cn(
                    'w-11 h-6 rounded-full transition-colors relative shrink-0',
                    formData.job_alerts ? 'bg-primary' : 'bg-muted'
                  )}
                >
                  <span
                    className={cn(
                      'absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white transition-transform shadow-sm',
                      formData.job_alerts && 'translate-x-5'
                    )}
                  />
                </button>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium">Public Visibility</p>
                  <p className="text-xs text-muted-foreground">Allow platform members to view your public profile page.</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleChange('is_public', !formData.is_public)}
                  className={cn(
                    'w-11 h-6 rounded-full transition-colors relative shrink-0',
                    formData.is_public ? 'bg-primary' : 'bg-muted'
                  )}
                >
                  <span
                    className={cn(
                      'absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white transition-transform shadow-sm',
                      formData.is_public && 'translate-x-5'
                    )}
                  />
                </button>
              </div>
            </div>
          </Card>
        </div>
      </form>
    </div>
  );
}