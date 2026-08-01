// app/(dashboard)/dashboard/profile/page.tsx

'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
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
  Award,
  Medal,
  Trophy,
  Crown,
  Diamond,
  Gem,
  Rocket,
  Zap,
  Target,
  Brain,
  PenTool,
  BookOpen,
  Users,
  Share2,
  Link2,
  TrendingDown,
  Copy,
  Globe2,
  MapPin as MapPinIcon,
  Phone,
  Mail as MailIcon,
  AtSign,
  Hash,
  Star,
  TrendingUp,
  BarChart3,
  PieChart,
  LineChart,
  Activity,
  Check,
  AlertCircle,
  Info,
  HelpCircle,
  LifeBuoy,
  Gift,
  Ticket,
  Percent,
  Coins,
  Wallet,
  CreditCard,
  Banknote,
  Receipt,
  FileText,
  Folder,
  FolderOpen,
  File,
  Download,
  Upload,
  Share,
  Printer,
  Search,
  Filter,
  ChevronDown,
  ChevronUp,
  MoreVertical,
  Menu,
} from 'lucide-react';
import { FaGithub, FaLinkedin, FaTwitter, FaFacebook } from 'react-icons/fa';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils/cn';
import { useAuth } from '@/providers/auth-provider';
import { useToast } from '@/providers/toast-provider';
import { createClient } from '@/lib/supabase/client';
import { useCountry } from '@/providers/country-provider';

// ============================================
// UTILITY FUNCTIONS
// ============================================

function formatDate(date: string | Date | null | undefined, formatStr: string): string {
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
// CONSTANTS
// ============================================

const EXPERIENCE_LEVELS: Record<string, string> = {
  entry: 'Entry Level',
  mid: 'Mid Level',
  senior: 'Senior Level',
  lead: 'Team Lead',
  director: 'Director / Executive',
};

const EDUCATION_LABELS: Record<string, string> = {
  high_school: 'High School Diploma',
  associate: 'Associate Degree',
  bachelor: "Bachelor's Degree",
  master: "Master's Degree",
  phd: 'PhD / Doctorate',
  certification: 'Professional Certification',
};

// ============================================
// SUB-COMPONENTS
// ============================================

interface StatCardProps {
  label: string;
  value: string | number;
  icon: React.ReactNode;
  color: string;
  trend?: number;
  onClick?: () => void;
}

function StatCard({ label, value, icon, color, trend, onClick }: StatCardProps) {
  return (
    <Card
      className={cn(
        "p-4 bg-background/60 backdrop-blur-xl border border-border/50 transition-all",
        "hover:border-primary/20 hover:shadow-lg",
        onClick && "cursor-pointer"
      )}
      onClick={onClick}
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs text-muted-foreground font-medium">{label}</p>
          <p className="text-2xl font-bold mt-1">{value}</p>
          {trend !== undefined && (
            <div className={cn(
              "flex items-center gap-0.5 text-xs mt-1",
              trend > 0 ? "text-emerald-500" : "text-rose-500"
            )}>
              {trend > 0 ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
              <span>{Math.abs(trend)}%</span>
            </div>
          )}
        </div>
        <div className={cn(
          "h-10 w-10 rounded-full flex items-center justify-center flex-shrink-0",
          color
        )}>
          {icon}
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
    <div className={cn("flex items-center justify-between py-2 border-b border-border/30 last:border-0", className)}>
      <span className="text-sm text-muted-foreground flex items-center gap-2">
        {icon}
        {label}
      </span>
      <span className="text-sm font-medium">{value}</span>
    </div>
  );
}

// ============================================
// MAIN COMPONENT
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

      // Fetch stats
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

      // Calculate experience years (simplified)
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

      setStats({
        total_applications: applicationsCount.count || 0,
        total_saved_jobs: savedJobsCount.count || 0,
        total_certificates: certificatesCount.count || 0,
        profile_completion: completion,
        experience_years: experienceYears,
        skills_count: profileData?.skills?.length || 0,
        languages_count: profileData?.languages?.length || 0,
      });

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
  // SHARE PROFILE
  // ============================================

  const handleShare = () => {
    setShowShareDialog(true);
  };

  const copyProfileLink = async () => {
    const url = `${window.location.origin}/profile/${profile?.username}`;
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
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Skeleton className="h-96 w-full rounded-2xl" />
          <Skeleton className="h-96 lg:col-span-2 w-full rounded-2xl" />
        </div>
      </div>
    );
  }

  // ============================================
  // MAIN RENDER
  // ============================================

  return (
    <div className="container mx-auto px-4 py-8 max-w-7xl space-y-8">
      {/* Header Card */}
      <Card className="relative overflow-hidden border-border/50 bg-card shadow-md rounded-2xl">
        <div className="h-36 md:h-48 bg-gradient-to-r from-primary/20 via-primary/10 to-amber-500/10 border-b border-border/40 relative">
          <div className="absolute inset-0 bg-grid-white/10 [mask-image:linear-gradient(0deg,white,rgba(255,255,255,0.6))]" />
        </div>

        <div className="px-6 pb-6 pt-0 relative flex flex-col md:flex-row items-center md:items-end justify-between gap-6 -mt-16 md:-mt-20">
          <div className="flex flex-col md:flex-row items-center md:items-end gap-5 text-center md:text-left">
            <div className="relative group">
              <div className="w-28 h-28 md:w-32 md:h-32 rounded-2xl bg-gradient-to-tr from-primary to-primary/80 text-primary-foreground font-bold text-4xl flex items-center justify-center border-4 border-background shadow-xl">
                {getInitials(profile?.full_name || user?.email || 'U')}
              </div>
              {profile?.is_verified && (
                <span className="absolute bottom-2 right-2 w-4 h-4 bg-emerald-500 rounded-full border-2 border-background shadow-sm">
                  <Check className="h-2.5 w-2.5 text-white" />
                </span>
              )}
            </div>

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
                {profile?.is_verified && (
                  <Badge className="bg-emerald-500/10 text-emerald-500 border-emerald-500/20">
                    <CheckCircle2 className="h-3 w-3 mr-1" />
                    Verified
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
                    <MapPin className="h-3.5 w-3.5 text-primary" />
                    {profile.city ? `${profile.city}, ` : ''}{profile.country}
                  </span>
                )}
                {/* ✅ Fixed: Added null check for stats.experience_years */}
                {stats && stats.experience_years > 0 && (
                  <span className="flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5 text-primary" />
                    {stats.experience_years}+ years experience
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 w-full md:w-auto justify-center">
            {!isEditing ? (
              <>
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button variant="outline" size="sm" onClick={handleShare} className="gap-2">
                        <Share2 className="h-4 w-4" />
                        Share
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>Share your profile</TooltipContent>
                  </Tooltip>
                </TooltipProvider>
                <Button onClick={() => setIsEditing(true)} className="gap-2 shadow-sm w-full md:w-auto">
                  <Edit3 className="h-4 w-4" /> Edit Profile
                </Button>
              </>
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

      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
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

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Sidebar - Left */}
        <div className="lg:col-span-4 space-y-6">
          {/* Quick Info */}
          <Card className="p-5 space-y-4">
            <h3 className="font-semibold text-sm tracking-wide uppercase text-muted-foreground">Account Overview</h3>
            <div className="space-y-1 text-sm">
              <InfoRow
                label="Joined"
                value={profile?.created_at ? formatDate(profile.created_at, 'MMMM yyyy') : 'Recently'}
                icon={<Calendar className="h-4 w-4" />}
              />
              <InfoRow
                label="Experience"
                value={profile?.experience_level ? EXPERIENCE_LEVELS[profile.experience_level] : 'Not specified'}
                icon={<Briefcase className="h-4 w-4" />}
              />
              <InfoRow
                label="Profile Status"
                value={profile?.is_public !== false ? 'Public' : 'Private'}
                icon={<Shield className="h-4 w-4" />}
              />
              <InfoRow
                label="Talent Pool"
                value={profile?.opt_in_talent_pool ? 'Opted In' : 'Opted Out'}
                icon={<Users className="h-4 w-4" />}
              />
            </div>
          </Card>

          {/* Social Links */}
          <Card className="p-5 space-y-4">
            <h3 className="font-semibold text-sm tracking-wide uppercase text-muted-foreground">Social Presence</h3>
            <div className="space-y-2 text-sm">
              {profile?.linkedin_url ? (
                <Link
                  href={profile.linkedin_url}
                  target="_blank"
                  className="flex items-center justify-between p-2.5 rounded-lg border hover:bg-muted/50 transition-colors"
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
                  className="flex items-center justify-between p-2.5 rounded-lg border hover:bg-muted/50 transition-colors"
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
                  className="flex items-center justify-between p-2.5 rounded-lg border hover:bg-muted/50 transition-colors"
                >
                  <span className="flex items-center gap-2 font-medium">
                    <Globe className="h-4 w-4 text-emerald-600" /> Website
                  </span>
                  <ExternalLink className="h-3.5 w-3.5 text-muted-foreground" />
                </Link>
              )}
            </div>
          </Card>

          {/* Platforms */}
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

        {/* Main Content - Right */}
        <div className="lg:col-span-8 space-y-6">
          {/* Tabs */}
          <div className="flex gap-1 p-1 bg-muted/50 rounded-xl border w-full overflow-x-auto">
            {[
              { key: 'overview', label: 'Overview', icon: User },
              { key: 'professional', label: 'Experience', icon: Briefcase },
              { key: 'skills', label: 'Skills', icon: Code2 },
              { key: 'settings', label: 'Settings', icon: Sliders },
            ].map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key as any)}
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

          {/* Tab Content */}
          {activeTab === 'overview' && (
            <Card className="p-6 space-y-6">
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
                      className="w-full min-h-[120px] rounded-lg border bg-background px-3 py-2 text-sm mt-1 focus:ring-1 focus:ring-primary outline-none"
                      placeholder="Share a brief overview of your background, AI training expertise, or career goals..."
                    />
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-medium text-muted-foreground">Country</label>
                      <Input
                        value={formData.country}
                        onChange={(e) => handleInputChange('country', e.target.value)}
                        className="mt-1"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-medium text-muted-foreground">City</label>
                      <Input
                        value={formData.city}
                        onChange={(e) => handleInputChange('city', e.target.value)}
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
                      No bio added yet. Click 'Edit Profile' to introduce yourself.
                    </p>
                  )}
                </div>
              )}
            </Card>
          )}

          {activeTab === 'professional' && (
            <Card className="p-6 space-y-6">
              <h3 className="font-semibold text-base flex items-center gap-2">
                <Briefcase className="h-4 w-4 text-primary" /> Professional Details
              </h3>
              {isEditing ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-medium text-muted-foreground">Experience Level</label>
                    <Select
                      value={formData.experience_level}
                      onValueChange={(value) => handleInputChange('experience_level', value)}
                    >
                      <SelectTrigger className="mt-1">
                        <SelectValue placeholder="Select level..." />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="entry">Entry Level</SelectItem>
                        <SelectItem value="mid">Mid Level</SelectItem>
                        <SelectItem value="senior">Senior Level</SelectItem>
                        <SelectItem value="lead">Team Lead</SelectItem>
                        <SelectItem value="director">Director</SelectItem>
                      </SelectContent>
                    </Select>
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
                    <Select
                      value={formData.highest_education}
                      onValueChange={(value) => handleInputChange('highest_education', value)}
                    >
                      <SelectTrigger className="mt-1">
                        <SelectValue placeholder="Select degree..." />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="high_school">High School</SelectItem>
                        <SelectItem value="associate">Associate Degree</SelectItem>
                        <SelectItem value="bachelor">Bachelor's Degree</SelectItem>
                        <SelectItem value="master">Master's Degree</SelectItem>
                        <SelectItem value="phd">PhD / Doctorate</SelectItem>
                      </SelectContent>
                    </Select>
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
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                  <div className="p-3 rounded-lg border bg-muted/20">
                    <span className="text-xs text-muted-foreground font-medium">Occupation</span>
                    <p className="font-semibold">{profile?.current_occupation || 'Not specified'}</p>
                    <p className="text-xs text-muted-foreground">{profile?.employer ? `@ ${profile.employer}` : 'Independent'}</p>
                  </div>
                  <div className="p-3 rounded-lg border bg-muted/20">
                    <span className="text-xs text-muted-foreground font-medium">Experience Level</span>
                    <p className="font-semibold">
                      {profile?.experience_level ? EXPERIENCE_LEVELS[profile.experience_level] : 'Not specified'}
                    </p>
                  </div>
                  <div className="p-3 rounded-lg border bg-muted/20">
                    <span className="text-xs text-muted-foreground font-medium">Education</span>
                    <p className="font-semibold">
                      {profile?.highest_education ? EDUCATION_LABELS[profile.highest_education] : 'Not specified'}
                    </p>
                    <p className="text-xs text-muted-foreground">{profile?.field_of_study || 'General Studies'}</p>
                  </div>
                  <div className="p-3 rounded-lg border bg-muted/20">
                    <span className="text-xs text-muted-foreground font-medium">Institution</span>
                    <p className="font-semibold">{profile?.school || 'Not specified'}</p>
                  </div>
                </div>
              )}
            </Card>
          )}

          {activeTab === 'skills' && (
            <Card className="p-6 space-y-6">
              <h3 className="font-semibold text-base flex items-center gap-2">
                <Code2 className="h-4 w-4 text-primary" /> Skills & Languages
              </h3>
              {isEditing ? (
                <div className="space-y-6">
                  <div>
                    <label className="text-xs font-medium text-muted-foreground">Skills</label>
                    <div className="flex gap-2 mt-1">
                      <Input
                        value={skillInput}
                        onChange={(e) => setSkillInput(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleAddTag('skills', skillInput, setSkillInput)}
                        placeholder="Add skill..."
                        className="flex-1"
                      />
                      <Button type="button" size="sm" onClick={() => handleAddTag('skills', skillInput, setSkillInput)}>
                        <Plus className="h-4 w-4" />
                      </Button>
                    </div>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {formData.skills.map((skill: string) => (
                        <Badge key={skill} variant="secondary" className="gap-1">
                          {skill}
                          <X className="h-3 w-3 cursor-pointer" onClick={() => handleRemoveTag('skills', skill)} />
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
                        onKeyDown={(e) => e.key === 'Enter' && handleAddTag('languages', languageInput, setLanguageInput)}
                        placeholder="Add language..."
                        className="flex-1"
                      />
                      <Button type="button" size="sm" onClick={() => handleAddTag('languages', languageInput, setLanguageInput)}>
                        <Plus className="h-4 w-4" />
                      </Button>
                    </div>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {formData.languages.map((lang: string) => (
                        <Badge key={lang} variant="outline" className="gap-1">
                          {lang}
                          <X className="h-3 w-3 cursor-pointer" onClick={() => handleRemoveTag('languages', lang)} />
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
                        onKeyDown={(e) => e.key === 'Enter' && handleAddTag('interests', interestInput, setInterestInput)}
                        placeholder="Add interest..."
                        className="flex-1"
                      />
                      <Button type="button" size="sm" onClick={() => handleAddTag('interests', interestInput, setInterestInput)}>
                        <Plus className="h-4 w-4" />
                      </Button>
                    </div>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {formData.interests.map((interest: string) => (
                        <Badge key={interest} variant="secondary" className="gap-1">
                          {interest}
                          <X className="h-3 w-3 cursor-pointer" onClick={() => handleRemoveTag('interests', interest)} />
                        </Badge>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div>
                    <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Skills</h4>
                    {profile?.skills?.length ? (
                      <div className="flex flex-wrap gap-2">
                        {profile.skills.map((skill: string) => (
                          <Badge key={skill} variant="secondary" className="px-3 py-1">{skill}</Badge>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-muted-foreground italic">No skills added yet.</p>
                    )}
                  </div>
                  <Separator />
                  <div>
                    <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Languages</h4>
                    {profile?.languages?.length ? (
                      <div className="flex flex-wrap gap-2">
                        {profile.languages.map((lang: string) => (
                          <Badge key={lang} variant="outline" className="px-3 py-1">
                            <Languages className="h-3 w-3 mr-1" /> {lang}
                          </Badge>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-muted-foreground italic">No languages added yet.</p>
                    )}
                  </div>
                  <Separator />
                  <div>
                    <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Interests</h4>
                    {profile?.interests?.length ? (
                      <div className="flex flex-wrap gap-2">
                        {profile.interests.map((interest: string) => (
                          <Badge key={interest} variant="outline" className="px-3 py-1 bg-muted/30">{interest}</Badge>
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
            <Card className="p-6 space-y-6">
              <h3 className="font-semibold text-base flex items-center gap-2">
                <Sliders className="h-4 w-4 text-primary" /> Preferences & Privacy
              </h3>

              <div className="space-y-4">
                {[
                  {
                    key: 'opt_in_talent_pool',
                    label: 'Talent Pool',
                    description: 'Allow recruiters to discover your profile for AI roles.',
                    value: isEditing ? formData.opt_in_talent_pool : (profile?.opt_in_talent_pool || false),
                  },
                  {
                    key: 'email_notifications',
                    label: 'Email Notifications',
                    description: 'Receive updates about application statuses.',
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
                    description: 'Make your profile visible to registered platform users.',
                    value: isEditing ? formData.is_public : (profile?.is_public !== false),
                  },
                ].map((item) => (
                  <div key={item.key} className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <p className="text-sm font-medium">{item.label}</p>
                      <p className="text-xs text-muted-foreground">{item.description}</p>
                    </div>
                    <button
                      type="button"
                      disabled={!isEditing}
                      onClick={() => handleInputChange(item.key as keyof typeof formData, !item.value)}
                      className={cn(
                        'w-11 h-6 rounded-full transition-colors relative shrink-0',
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
                <p className="text-xs text-muted-foreground bg-muted/40 p-3 rounded-lg border text-center">
                  Click <strong className="text-foreground">Edit Profile</strong> to toggle these settings.
                </p>
              )}
            </Card>
          )}
        </div>
      </div>

      {/* Share Dialog */}
      <Dialog open={showShareDialog} onOpenChange={setShowShareDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Share2 className="h-5 w-5 text-primary" />
              Share Profile
            </DialogTitle>
            <DialogDescription>
              Share your professional profile with the world.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="p-3 bg-muted/20 rounded-lg border border-border/50">
              <p className="text-xs text-muted-foreground mb-1">Profile URL</p>
              <div className="flex items-center gap-2">
                <p className="text-sm font-mono truncate flex-1">
                  {`${window.location.origin}/profile/${profile?.username || 'user'}`}
                </p>
                <Button variant="ghost" size="icon" className="h-8 w-8 flex-shrink-0" onClick={copyProfileLink}>
                  <Copy className="h-4 w-4" />
                </Button>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <Button
                variant="outline"
                className="gap-2"
                onClick={() => {
                  const url = `${window.location.origin}/profile/${profile?.username}`;
                  window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`, '_blank');
                }}
              >
                <FaLinkedin className="h-4 w-4 text-blue-600" />
                Share on LinkedIn
              </Button>
              <Button
                variant="outline"
                className="gap-2"
                onClick={() => {
                  const url = `${window.location.origin}/profile/${profile?.username}`;
                  window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(`Check out my professional profile on AI Seeker!`)}&url=${encodeURIComponent(url)}`, '_blank');
                }}
              >
                <FaTwitter className="h-4 w-4 text-sky-500" />
                Share on Twitter
              </Button>
              <Button
                variant="outline"
                className="gap-2"
                onClick={copyProfileLink}
              >
                <Copy className="h-4 w-4" />
                Copy Link
              </Button>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowShareDialog(false)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}