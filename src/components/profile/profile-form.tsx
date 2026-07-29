'use client';

import { useState, useEffect } from 'react';
import {
  User,
  Mail,
  MapPin,
  Building2,
  Briefcase,
  GraduationCap,
  BookOpen,
  Globe,
  Link as LinkIcon,
  Save,
  X,
  CheckCircle,
  AlertCircle,
  Sparkles,
  Shield,
  Users,
  Award,
  Clock,
  Calendar,
  FileText,
  Download,
  Upload,
  Camera,
  Loader2,
  ArrowRight,
  ChevronRight,
  Eye,
  EyeOff,
  Lock,
  Key,
  Settings,
  LogOut,
  Heart,
  Star,
  TrendingUp,
  Zap,
  Rocket,
  Crown,
  Medal,
  Trophy,
  Languages,
  Code,
  PenTool,
  BarChart,
  Phone,
  Building,
  UserCheck,
  Check,
  Plus,
  Minus,
  Trash2,
  Edit,
  Copy,
  ExternalLink
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils/cn';
import { useAuth } from '@/providers/auth-provider';
import { useToast } from '@/providers/toast-provider';
import { createClient } from '@/lib/supabase/client';

// Types with flexible any support
export interface ProfileFormData {
  // Basic Information
  full_name: string;
  username: string;
  bio: string;
  country: string;
  city: string;

  // Professional Information
  experience_level: string;
  current_occupation: string;
  employer: string;
  highest_education: string;
  field_of_study: string;
  school: string;

  // Links
  linkedin_url: string;
  github_url: string;
  website_url: string;
  resume_url: string;

  // Skills & Languages
  languages: string[];
  skills: string[];
  interests: string[];

  // Privacy
  opt_in_talent_pool: boolean;
  is_public: boolean;
  email_notifications: boolean;
  job_alerts: boolean;
  // ✅ FIXED: Use 'any' type for index signature to avoid number index issues
  [key: string]: any;
}

export interface ProfileFormProps {
  className?: string;
  onSave?: (data: ProfileFormData) => void;
  onCancel?: () => void;
  loading?: boolean;
  initialData?: Partial<ProfileFormData>;
  readOnly?: boolean;
  variant?: 'default' | 'compact' | 'minimal';
  [key: string]: any;
}

// Experience level options
const EXPERIENCE_LEVELS = [
  { value: 'entry', label: 'Entry Level' },
  { value: 'mid', label: 'Mid Level' },
  { value: 'senior', label: 'Senior Level' },
  { value: 'lead', label: 'Lead' },
  { value: 'director', label: 'Director' },
];

// Education options
const EDUCATION_OPTIONS = [
  { value: 'high_school', label: 'High School' },
  { value: 'associate', label: 'Associate Degree' },
  { value: 'bachelor', label: 'Bachelor\'s Degree' },
  { value: 'master', label: 'Master\'s Degree' },
  { value: 'phd', label: 'PhD' },
];

// Country options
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
  'Zimbabwe', 'Worldwide'
];

export const ProfileForm = ({
  className,
  onSave,
  onCancel,
  loading: initialLoading = false,
  initialData = {},
  readOnly = false,
  variant = 'default',
}: ProfileFormProps) => {
  const { user, loading: authLoading } = useAuth();
  const { addError, addSuccess } = useToast();
  const supabase = createClient();

  const [isLoading, setIsLoading] = useState(initialLoading);
  const [isSaving, setIsSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [newLanguage, setNewLanguage] = useState('');
  const [newSkill, setNewSkill] = useState('');
  const [newInterest, setNewInterest] = useState('');

  const [formData, setFormData] = useState<ProfileFormData>({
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
    resume_url: '',
    languages: [],
    skills: [],
    interests: [],
    opt_in_talent_pool: false,
    is_public: true,
    email_notifications: true,
    job_alerts: true,
    ...initialData,
  });

  // Load profile data
  useEffect(() => {
    if (!user) return;

    const fetchProfile = async () => {
      setIsLoading(true);
      try {
        const { data, error } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', user.id)
          .single();

        if (error) throw error;

        if (data) {
          setFormData({
            full_name: data.full_name || '',
            username: data.username || '',
            bio: data.bio || '',
            country: data.country || '',
            city: data.city || '',
            experience_level: data.experience_level || '',
            current_occupation: data.current_occupation || '',
            employer: data.employer || '',
            highest_education: data.highest_education || '',
            field_of_study: data.field_of_study || '',
            school: data.school || '',
            linkedin_url: data.linkedin_url || '',
            github_url: data.github_url || '',
            website_url: data.website_url || '',
            resume_url: data.resume_url || '',
            languages: data.languages || [],
            skills: data.skills || [],
            interests: data.interests || [],
            opt_in_talent_pool: data.opt_in_talent_pool || false,
            is_public: data.is_public !== false,
            email_notifications: data.email_notifications !== false,
            job_alerts: data.job_alerts !== false,
          });
        }
      } catch (error) {
        console.error('Error fetching profile:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchProfile();
  }, [user, supabase]);

  // Validation
  const validateField = (field: string, value: any) => {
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

  const handleBlur = (field: string) => {
    setTouched(prev => ({ ...prev, [field]: true }));
    validateField(field, formData[field as keyof typeof formData]);
  };

  // Handle changes
  const handleChange = (field: keyof ProfileFormData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field as string]) {
      // ✅ FIXED: Convert field to string when passing to validateField
      validateField(field as string, value);
    }
  };

  // Add/remove tags
  const addTag = (type: 'languages' | 'skills' | 'interests', value: string) => {
    const trimmed = value.trim();
    if (!trimmed) return;
    if (formData[type].includes(trimmed)) return;

    setFormData(prev => ({
      ...prev,
      [type]: [...prev[type], trimmed]
    }));

    if (type === 'languages') setNewLanguage('');
    if (type === 'skills') setNewSkill('');
    if (type === 'interests') setNewInterest('');
  };

  const removeTag = (type: 'languages' | 'skills' | 'interests', value: string) => {
    setFormData(prev => ({
      ...prev,
      [type]: prev[type].filter(item => item !== value)
    }));
  };

  // Submit form
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const fieldsToValidate = ['full_name', 'username'];
    let isValid = true;
    fieldsToValidate.forEach(field => {
      const valid = validateField(field, formData[field as keyof typeof formData]);
      if (!valid) isValid = false;
    });

    if (!isValid) {
      addError('Please fix the errors before saving');
      return;
    }

    setIsSaving(true);

    try {
      await new Promise(resolve => setTimeout(resolve, 1000));
      onSave?.(formData);
      addSuccess('Profile saved successfully! 🎉');
    } catch (error: any) {
      console.error('Error saving profile:', error);
      addError('Failed to save profile');
    } finally {
      setIsSaving(false);
    }
  };

  // Loading state
  if (isLoading || authLoading) {
    return (
      <div className={cn('space-y-6', className)}>
        {[...Array(4)].map((_, i) => (
          <div key={i} className="p-8 rounded-3xl bg-white/5 backdrop-blur-2xl border border-white/10 shadow-2xl space-y-4">
            <Skeleton className="h-6 w-32 bg-white/10 rounded-lg" />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Skeleton className="h-12 w-full bg-white/10 rounded-2xl" />
              <Skeleton className="h-12 w-full bg-white/10 rounded-2xl" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  // Minimal variant
  if (variant === 'minimal') {
    return (
      <form onSubmit={handleSubmit} className={cn('p-6 md:p-8 rounded-3xl bg-white/5 backdrop-blur-2xl border border-white/10 shadow-2xl relative overflow-hidden space-y-5', className)}>
        <div className="absolute top-0 right-0 w-48 h-48 bg-primary/10 rounded-full blur-3xl pointer-events-none -mr-10 -mt-10" />
        <div>
          <label className="text-sm font-semibold text-foreground mb-1.5 block">Full Name</label>
          <Input
            value={formData.full_name}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleChange('full_name', e.target.value)}
            onBlur={() => handleBlur('full_name')}
            className={cn('rounded-2xl bg-white/5 border-white/10 text-foreground h-12 px-4 focus:border-primary/50', errors.full_name && 'border-destructive')}
            disabled={readOnly}
          />
        </div>
        <div>
          <label className="text-sm font-semibold text-foreground mb-1.5 block">Bio</label>
          <Textarea
            value={formData.bio}
            onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => handleChange('bio', e.target.value)}
            className="rounded-2xl bg-white/5 border-white/10 text-foreground p-4 focus:border-primary/50"
            rows={3}
            disabled={readOnly}
          />
        </div>
        {!readOnly && (
          <Button type="submit" disabled={isSaving} className="w-full rounded-2xl gap-2 bg-gradient-to-r from-primary to-purple-600 hover:from-primary/90 hover:to-purple-600/90 text-white font-semibold shadow-lg shadow-primary/25 h-12">
            {isSaving ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="h-4 w-4" />
                Save Profile
              </>
            )}
          </Button>
        )}
      </form>
    );
  }

  // Compact variant
  if (variant === 'compact') {
    return (
      <form onSubmit={handleSubmit} className={cn('p-6 md:p-8 rounded-3xl bg-white/5 backdrop-blur-2xl border border-white/10 shadow-2xl relative overflow-hidden space-y-5', className)}>
        <div className="absolute top-0 right-0 w-48 h-48 bg-primary/10 rounded-full blur-3xl pointer-events-none -mr-10 -mt-10" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="text-sm font-semibold text-foreground mb-1.5 block">Full Name</label>
            <Input
              value={formData.full_name}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleChange('full_name', e.target.value)}
              onBlur={() => handleBlur('full_name')}
              className={cn('rounded-2xl bg-white/5 border-white/10 text-foreground h-12 px-4 focus:border-primary/50', errors.full_name && 'border-destructive')}
              disabled={readOnly}
            />
          </div>
          <div>
            <label className="text-sm font-semibold text-foreground mb-1.5 block">Username</label>
            <Input
              value={formData.username}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleChange('username', e.target.value)}
              onBlur={() => handleBlur('username')}
              className={cn('rounded-2xl bg-white/5 border-white/10 text-foreground h-12 px-4 focus:border-primary/50', errors.username && 'border-destructive')}
              disabled={readOnly}
            />
          </div>
        </div>
        <div>
          <label className="text-sm font-semibold text-foreground mb-1.5 block">Bio</label>
          <Textarea
            value={formData.bio}
            onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => handleChange('bio', e.target.value)}
            className="rounded-2xl bg-white/5 border-white/10 text-foreground p-4 focus:border-primary/50"
            rows={3}
            disabled={readOnly}
          />
        </div>
        {!readOnly && (
          <div className="flex gap-3 pt-2">
            <Button type="submit" disabled={isSaving} className="flex-1 rounded-2xl gap-2 bg-gradient-to-r from-primary to-purple-600 hover:from-primary/90 hover:to-purple-600/90 text-white font-semibold shadow-lg shadow-primary/25 h-12">
              {isSaving ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" />
                  Save Profile
                </>
              )}
            </Button>
            <Button type="button" variant="outline" onClick={onCancel} className="rounded-2xl gap-2 bg-white/5 border-white/20 hover:bg-white/10 text-foreground font-semibold h-12 px-6">
              <X className="h-4 w-4" />
              Cancel
            </Button>
          </div>
        )}
      </form>
    );
  }

  // Default variant (Full Glassmorphism Concept)
  return (
    <form onSubmit={handleSubmit} className={cn('space-y-6', className)}>
      {/* Basic Information */}
      <div className="p-8 rounded-3xl bg-white/5 backdrop-blur-2xl border border-white/10 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20" />
        <h3 className="text-xl font-bold font-heading text-foreground mb-6 flex items-center gap-2">
          <User className="h-5 w-5 text-primary" />
          Basic Information
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className="text-sm font-semibold text-foreground mb-1.5 block">
              Full Name <span className="text-destructive">*</span>
            </label>
            <Input
              value={formData.full_name}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleChange('full_name', e.target.value)}
              onBlur={() => handleBlur('full_name')}
              className={cn('rounded-2xl bg-white/5 border-white/10 text-foreground h-12 px-4 focus:border-primary/50', errors.full_name && 'border-destructive')}
              disabled={readOnly}
              placeholder="John Doe"
            />
            {errors.full_name && (
              <p className="text-xs text-destructive mt-1.5 font-medium">{errors.full_name}</p>
            )}
          </div>
          <div>
            <label className="text-sm font-semibold text-foreground mb-1.5 block">
              Username <span className="text-destructive">*</span>
            </label>
            <Input
              value={formData.username}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleChange('username', e.target.value)}
              onBlur={() => handleBlur('username')}
              className={cn('rounded-2xl bg-white/5 border-white/10 text-foreground h-12 px-4 focus:border-primary/50', errors.username && 'border-destructive')}
              disabled={readOnly}
              placeholder="johndoe"
            />
            {errors.username && (
              <p className="text-xs text-destructive mt-1.5 font-medium">{errors.username}</p>
            )}
          </div>
        </div>

        <div className="mt-5">
          <label className="text-sm font-semibold text-foreground mb-1.5 block">Bio</label>
          <Textarea
            value={formData.bio}
            onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => handleChange('bio', e.target.value)}
            className="rounded-2xl bg-white/5 border-white/10 text-foreground p-4 focus:border-primary/50"
            rows={4}
            placeholder="Tell us about your background, expertise, and goals..."
            disabled={readOnly}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mt-5">
          <div>
            <label className="text-sm font-semibold text-foreground mb-1.5 block">Country</label>
            <select
              value={formData.country}
              onChange={(e: React.ChangeEvent<HTMLSelectElement>) => handleChange('country', e.target.value)}
              className="w-full rounded-2xl border border-white/10 bg-white/5 backdrop-blur-md px-4 py-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all duration-300"
              disabled={readOnly}
            >
              <option value="" className="bg-slate-900 text-foreground">Select country...</option>
              {COUNTRY_OPTIONS.map((country) => (
                <option key={country} value={country} className="bg-slate-900 text-foreground">{country}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-sm font-semibold text-foreground mb-1.5 block">City</label>
            <Input
              value={formData.city}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleChange('city', e.target.value)}
              className="rounded-2xl bg-white/5 border-white/10 text-foreground h-12 px-4 focus:border-primary/50"
              placeholder="San Francisco"
              disabled={readOnly}
            />
          </div>
        </div>
      </div>

      {/* Professional Information */}
      <div className="p-8 rounded-3xl bg-white/5 backdrop-blur-2xl border border-white/10 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 left-0 w-64 h-64 bg-purple-500/10 rounded-full blur-3xl pointer-events-none -ml-20 -mt-20" />
        <h3 className="text-xl font-bold font-heading text-foreground mb-6 flex items-center gap-2">
          <Briefcase className="h-5 w-5 text-primary" />
          Professional Information
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className="text-sm font-semibold text-foreground mb-1.5 block">Experience Level</label>
            <select
              value={formData.experience_level}
              onChange={(e: React.ChangeEvent<HTMLSelectElement>) => handleChange('experience_level', e.target.value)}
              className="w-full rounded-2xl border border-white/10 bg-white/5 backdrop-blur-md px-4 py-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all duration-300"
              disabled={readOnly}
            >
              <option value="" className="bg-slate-900 text-foreground">Select level...</option>
              {EXPERIENCE_LEVELS.map((level) => (
                <option key={level.value} value={level.value} className="bg-slate-900 text-foreground">{level.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-sm font-semibold text-foreground mb-1.5 block">Current Occupation</label>
            <Input
              value={formData.current_occupation}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleChange('current_occupation', e.target.value)}
              className="rounded-2xl bg-white/5 border-white/10 text-foreground h-12 px-4 focus:border-primary/50"
              placeholder="e.g. Frontend Developer"
              disabled={readOnly}
            />
          </div>
          <div>
            <label className="text-sm font-semibold text-foreground mb-1.5 block">Employer</label>
            <Input
              value={formData.employer}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleChange('employer', e.target.value)}
              className="rounded-2xl bg-white/5 border-white/10 text-foreground h-12 px-4 focus:border-primary/50"
              placeholder="Company or organization"
              disabled={readOnly}
            />
          </div>
          <div>
            <label className="text-sm font-semibold text-foreground mb-1.5 block">Highest Education</label>
            <select
              value={formData.highest_education}
              onChange={(e: React.ChangeEvent<HTMLSelectElement>) => handleChange('highest_education', e.target.value)}
              className="w-full rounded-2xl border border-white/10 bg-white/5 backdrop-blur-md px-4 py-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all duration-300"
              disabled={readOnly}
            >
              <option value="" className="bg-slate-900 text-foreground">Select education...</option>
              {EDUCATION_OPTIONS.map((edu) => (
                <option key={edu.value} value={edu.value} className="bg-slate-900 text-foreground">{edu.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-sm font-semibold text-foreground mb-1.5 block">Field of Study</label>
            <Input
              value={formData.field_of_study}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleChange('field_of_study', e.target.value)}
              className="rounded-2xl bg-white/5 border-white/10 text-foreground h-12 px-4 focus:border-primary/50"
              placeholder="e.g. Computer Engineering"
              disabled={readOnly}
            />
          </div>
          <div>
            <label className="text-sm font-semibold text-foreground mb-1.5 block">School / Institution</label>
            <Input
              value={formData.school}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleChange('school', e.target.value)}
              className="rounded-2xl bg-white/5 border-white/10 text-foreground h-12 px-4 focus:border-primary/50"
              placeholder="University name"
              disabled={readOnly}
            />
          </div>
        </div>
      </div>

      {/* Links */}
      <div className="p-8 rounded-3xl bg-white/5 backdrop-blur-2xl border border-white/10 shadow-2xl relative overflow-hidden">
        <div className="absolute bottom-0 right-0 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl pointer-events-none -mr-20 -mb-20" />
        <h3 className="text-xl font-bold font-heading text-foreground mb-6 flex items-center gap-2">
          <Globe className="h-5 w-5 text-primary" />
          Social & Portfolio Links
        </h3>

        <div className="space-y-4">
          <div>
            <label className="text-sm font-semibold text-foreground mb-1.5 block">LinkedIn URL</label>
            <Input
              value={formData.linkedin_url}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleChange('linkedin_url', e.target.value)}
              onBlur={() => handleBlur('linkedin_url')}
              className={cn('rounded-2xl bg-white/5 border-white/10 text-foreground h-12 px-4 focus:border-primary/50', errors.linkedin_url && 'border-destructive')}
              placeholder="https://linkedin.com/in/username"
              disabled={readOnly}
            />
            {errors.linkedin_url && (
              <p className="text-xs text-destructive mt-1.5 font-medium">{errors.linkedin_url}</p>
            )}
          </div>
          <div>
            <label className="text-sm font-semibold text-foreground mb-1.5 block">GitHub URL</label>
            <Input
              value={formData.github_url}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleChange('github_url', e.target.value)}
              onBlur={() => handleBlur('github_url')}
              className={cn('rounded-2xl bg-white/5 border-white/10 text-foreground h-12 px-4 focus:border-primary/50', errors.github_url && 'border-destructive')}
              placeholder="https://github.com/username"
              disabled={readOnly}
            />
            {errors.github_url && (
              <p className="text-xs text-destructive mt-1.5 font-medium">{errors.github_url}</p>
            )}
          </div>
          <div>
            <label className="text-sm font-semibold text-foreground mb-1.5 block">Personal Website</label>
            <Input
              value={formData.website_url}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleChange('website_url', e.target.value)}
              onBlur={() => handleBlur('website_url')}
              className={cn('rounded-2xl bg-white/5 border-white/10 text-foreground h-12 px-4 focus:border-primary/50', errors.website_url && 'border-destructive')}
              placeholder="https://yourwebsite.com"
              disabled={readOnly}
            />
            {errors.website_url && (
              <p className="text-xs text-destructive mt-1.5 font-medium">{errors.website_url}</p>
            )}
          </div>
          <div>
            <label className="text-sm font-semibold text-foreground mb-1.5 block">Resume URL</label>
            <Input
              value={formData.resume_url}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleChange('resume_url', e.target.value)}
              className="rounded-2xl bg-white/5 border-white/10 text-foreground h-12 px-4 focus:border-primary/50"
              placeholder="https://drive.google.com/your-resume"
              disabled={readOnly}
            />
          </div>
        </div>
      </div>

      {/* Skills & Languages */}
      <div className="p-8 rounded-3xl bg-white/5 backdrop-blur-2xl border border-white/10 shadow-2xl relative overflow-hidden">
        <h3 className="text-xl font-bold font-heading text-foreground mb-6 flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-primary" />
          Skills, Languages & Interests
        </h3>

        <div className="space-y-6">
          {/* Skills */}
          <div>
            <label className="text-sm font-semibold text-foreground mb-1.5 block">Skills</label>
            <div className="flex gap-3">
              <Input
                value={newSkill}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setNewSkill(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addTag('skills', newSkill);
                  }
                }}
                placeholder="Add a skill (e.g., React.js, TypeScript)..."
                className="flex-1 rounded-2xl bg-white/5 border-white/10 text-foreground h-12 px-4 focus:border-primary/50"
                disabled={readOnly}
              />
              <Button
                type="button"
                onClick={() => addTag('skills', newSkill)}
                className="rounded-2xl gap-1.5 bg-white/10 border border-white/20 hover:bg-white/20 text-foreground font-semibold h-12 px-6 shadow-sm"
                disabled={readOnly}
              >
                <Plus className="h-4 w-4" />
                Add
              </Button>
            </div>
            <div className="flex flex-wrap gap-2 mt-3">
              {formData.skills.map((skill) => (
                <span key={skill} className="px-3 py-1.5 rounded-xl bg-white/5 border border-white/10 text-xs font-medium text-foreground flex items-center gap-1.5 backdrop-blur-md shadow-sm">
                  {skill}
                  {!readOnly && (
                    <button
                      type="button"
                      onClick={() => removeTag('skills', skill)}
                      className="hover:text-destructive transition-colors ml-1"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  )}
                </span>
              ))}
            </div>
          </div>

          {/* Languages */}
          <div>
            <label className="text-sm font-semibold text-foreground mb-1.5 block">Languages</label>
            <div className="flex gap-3">
              <Input
                value={newLanguage}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setNewLanguage(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addTag('languages', newLanguage);
                  }
                }}
                placeholder="Add a language (e.g., English)..."
                className="flex-1 rounded-2xl bg-white/5 border-white/10 text-foreground h-12 px-4 focus:border-primary/50"
                disabled={readOnly}
              />
              <Button
                type="button"
                onClick={() => addTag('languages', newLanguage)}
                className="rounded-2xl gap-1.5 bg-white/10 border border-white/20 hover:bg-white/20 text-foreground font-semibold h-12 px-6 shadow-sm"
                disabled={readOnly}
              >
                <Plus className="h-4 w-4" />
                Add
              </Button>
            </div>
            <div className="flex flex-wrap gap-2 mt-3">
              {formData.languages.map((lang) => (
                <span key={lang} className="px-3 py-1.5 rounded-xl bg-white/5 border border-white/10 text-xs font-medium text-foreground flex items-center gap-1.5 backdrop-blur-md shadow-sm">
                  {lang}
                  {!readOnly && (
                    <button
                      type="button"
                      onClick={() => removeTag('languages', lang)}
                      className="hover:text-destructive transition-colors ml-1"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  )}
                </span>
              ))}
            </div>
          </div>

          {/* Interests */}
          <div>
            <label className="text-sm font-semibold text-foreground mb-1.5 block">Interests</label>
            <div className="flex gap-3">
              <Input
                value={newInterest}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setNewInterest(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addTag('interests', newInterest);
                  }
                }}
                placeholder="Add an interest (e.g., Artificial Intelligence)..."
                className="flex-1 rounded-2xl bg-white/5 border-white/10 text-foreground h-12 px-4 focus:border-primary/50"
                disabled={readOnly}
              />
              <Button
                type="button"
                onClick={() => addTag('interests', newInterest)}
                className="rounded-2xl gap-1.5 bg-white/10 border border-white/20 hover:bg-white/20 text-foreground font-semibold h-12 px-6 shadow-sm"
                disabled={readOnly}
              >
                <Plus className="h-4 w-4" />
                Add
              </Button>
            </div>
            <div className="flex flex-wrap gap-2 mt-3">
              {formData.interests.map((interest) => (
                <span key={interest} className="px-3 py-1.5 rounded-xl bg-white/5 border border-white/10 text-xs font-medium text-foreground flex items-center gap-1.5 backdrop-blur-md shadow-sm">
                  {interest}
                  {!readOnly && (
                    <button
                      type="button"
                      onClick={() => removeTag('interests', interest)}
                      className="hover:text-destructive transition-colors ml-1"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  )}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Privacy Settings */}
      <div className="p-8 rounded-3xl bg-white/5 backdrop-blur-2xl border border-white/10 shadow-2xl relative overflow-hidden">
        <h3 className="text-xl font-bold font-heading text-foreground mb-6 flex items-center gap-2">
          <Shield className="h-5 w-5 text-primary" />
          Privacy & Notifications
        </h3>

        <div className="space-y-5">
          <div className="flex items-center justify-between p-4 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md">
            <div>
              <div className="font-bold text-foreground text-sm">Talent Pool</div>
              <p className="text-xs text-muted-foreground mt-0.5">Allow top-tier companies to discover your profile</p>
            </div>
            <button
              type="button"
              onClick={() => handleChange('opt_in_talent_pool', !formData.opt_in_talent_pool)}
              className={cn(
                'w-12 h-7 rounded-full transition-colors relative shadow-inner',
                formData.opt_in_talent_pool ? 'bg-primary' : 'bg-white/10 border border-white/20'
              )}
              disabled={readOnly}
            >
              <span className={cn(
                'absolute top-0.5 w-6 h-6 rounded-full bg-white shadow-md transition-transform',
                formData.opt_in_talent_pool ? 'translate-x-5' : 'translate-x-0.5'
              )} />
            </button>
          </div>

          <div className="flex items-center justify-between p-4 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md">
            <div>
              <div className="font-bold text-foreground text-sm">Public Profile</div>
              <p className="text-xs text-muted-foreground mt-0.5">Allow public viewing of your credentials and profile</p>
            </div>
            <button
              type="button"
              onClick={() => handleChange('is_public', !formData.is_public)}
              className={cn(
                'w-12 h-7 rounded-full transition-colors relative shadow-inner',
                formData.is_public ? 'bg-primary' : 'bg-white/10 border border-white/20'
              )}
              disabled={readOnly}
            >
              <span className={cn(
                'absolute top-0.5 w-6 h-6 rounded-full bg-white shadow-md transition-transform',
                formData.is_public ? 'translate-x-5' : 'translate-x-0.5'
              )} />
            </button>
          </div>

          <div className="flex items-center justify-between p-4 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md">
            <div>
              <div className="font-bold text-foreground text-sm">Email Notifications</div>
              <p className="text-xs text-muted-foreground mt-0.5">Receive crucial system and achievement updates</p>
            </div>
            <button
              type="button"
              onClick={() => handleChange('email_notifications', !formData.email_notifications)}
              className={cn(
                'w-12 h-7 rounded-full transition-colors relative shadow-inner',
                formData.email_notifications ? 'bg-primary' : 'bg-white/10 border border-white/20'
              )}
              disabled={readOnly}
            >
              <span className={cn(
                'absolute top-0.5 w-6 h-6 rounded-full bg-white shadow-md transition-transform',
                formData.email_notifications ? 'translate-x-5' : 'translate-x-0.5'
              )} />
            </button>
          </div>

          <div className="flex items-center justify-between p-4 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md">
            <div>
              <div className="font-bold text-foreground text-sm">Job & Opportunity Alerts</div>
              <p className="text-xs text-muted-foreground mt-0.5">Get notified instantly about personalized opportunities</p>
            </div>
            <button
              type="button"
              onClick={() => handleChange('job_alerts', !formData.job_alerts)}
              className={cn(
                'w-12 h-7 rounded-full transition-colors relative shadow-inner',
                formData.job_alerts ? 'bg-primary' : 'bg-white/10 border border-white/20'
              )}
              disabled={readOnly}
            >
              <span className={cn(
                'absolute top-0.5 w-6 h-6 rounded-full bg-white shadow-md transition-transform',
                formData.job_alerts ? 'translate-x-5' : 'translate-x-0.5'
              )} />
            </button>
          </div>
        </div>
      </div>

      {/* Actions */}
      {!readOnly && (
        <div className="flex flex-col sm:flex-row gap-4 pt-2">
          <Button
            type="submit"
            disabled={isSaving}
            className="flex-1 rounded-2xl gap-2 bg-gradient-to-r from-primary to-purple-600 hover:from-primary/90 hover:to-purple-600/90 text-white font-semibold shadow-xl shadow-primary/25 h-14 text-base"
          >
            {isSaving ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" />
                Saving Changes...
              </>
            ) : (
              <>
                <Save className="h-5 w-5" />
                Save Profile
              </>
            )}
          </Button>
          {onCancel && (
            <Button
              type="button"
              variant="outline"
              onClick={onCancel}
              className="rounded-2xl gap-2 bg-white/5 border-white/20 hover:bg-white/10 text-foreground font-semibold h-14 px-8 text-base backdrop-blur-xl"
            >
              <X className="h-5 w-5" />
              Cancel
            </Button>
          )}
        </div>
      )}
    </form>
  );
};

export default ProfileForm;