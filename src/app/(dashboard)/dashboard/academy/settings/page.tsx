// app/(dashboard)/dashboard/academy/settings/page.tsx

'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  MoreVertical,
  Settings,
  Save,
  Loader2,
  AlertCircle,
  CheckCircle2,
  User,
  Bell,
  Shield,
  BookOpen,
  Award,
  Clock,
  Calendar,
  Zap,
  Sparkles,
  RefreshCw,
  ArrowLeft,
  X,
  Plus,
  Trash2,
  Edit,
  Eye,
  EyeOff,
  Copy,
  Check,
  ExternalLink,
  HelpCircle,
  Info,
  AlertTriangle,
  Crown,
  Star,
  Gem,
  Diamond,
  Rocket,
  Brain,
  Code,
  PenTool,
  Languages,
  Bot,
  Cpu,
  Network,
  Database,
  Cloud,
  Lock,
  Globe2,
  Smartphone,
  Tablet,
  Laptop,
  Monitor,
  Sun,
  Moon,
  Palette as PaletteIcon,
  Type,
  Layout,
  Grid,
  List,
  Columns,
  Rows,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Bold,
  Italic,
  Underline,
  Strikethrough,
  Link2,
  Image,
  Video,
  Music,
  File,
  Folder,
  FolderOpen,
  FileText,
  FileImage,
  FileVideo,
  FileAudio,
  Archive,
  Download,
  Upload,
  Share2,
  Heart,
  Flag,
  Trophy,
  Medal,
  GraduationCap,
  Users,
  DollarSign,
  Mail,
  MessageCircle,
  LifeBuoy,
  Gift,
  Target,
  Compass,
  MapPin,
  Globe,
  Wifi,
  Bluetooth,
  Battery,
  Wrench,
  Sliders,
  ToggleLeft,
  ToggleRight,
  LogOut,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { Switch } from '@/components/ui/switch';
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils/cn';
import { createClient } from '@/lib/supabase/client';
import { useToast } from '@/providers/toast-provider';
import { useAuth } from '@/providers/auth-provider';
import { formatCurrency, getInitials } from '@/lib/utils';

// =============================================
// TYPES
// =============================================

interface UserSettings {
  id: string;
  full_name: string;
  username: string;
  email: string;
  avatar_url: string | null;
  bio: string | null;
  preferred_language: string;
  timezone: string;
  theme: 'light' | 'dark' | 'system';
  email_notifications: boolean;
  push_notifications: boolean;
  job_alerts: boolean;
  preferred_work_type: string[];
  skills: string[];
  experience_level: 'Beginner' | 'Intermediate' | 'Advanced' | 'Expert';
  current_occupation: string | null;
  two_factor_enabled: boolean;
  session_timeout: number;
  linkedin_url: string | null;
  github_url: string | null;
  website_url: string | null;
  created_at: string;
  updated_at: string;
}

// =============================================
// CONSTANTS
// =============================================

const LANGUAGES = [
  { value: 'en', label: 'English' },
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
  { value: 'UTC', label: 'UTC' },
  { value: 'America/New_York', label: 'Eastern Time (ET)' },
  { value: 'America/Chicago', label: 'Central Time (CT)' },
  { value: 'America/Denver', label: 'Mountain Time (MT)' },
  { value: 'America/Los_Angeles', label: 'Pacific Time (PT)' },
  { value: 'Europe/London', label: 'GMT/BST' },
  { value: 'Europe/Paris', label: 'Central European Time (CET)' },
  { value: 'Europe/Moscow', label: 'Moscow Time' },
  { value: 'Asia/Dubai', label: 'Gulf Standard Time' },
  { value: 'Asia/Kolkata', label: 'India Standard Time' },
  { value: 'Asia/Tokyo', label: 'Japan Standard Time' },
  { value: 'Asia/Shanghai', label: 'China Standard Time' },
  { value: 'Australia/Sydney', label: 'Australian Eastern Time' },
  { value: 'Africa/Lagos', label: 'West Africa Time' },
  { value: 'Africa/Nairobi', label: 'East Africa Time' },
  { value: 'Africa/Johannesburg', label: 'South Africa Standard Time' },
];

const EXPERIENCE_LEVELS = [
  { value: 'Beginner', label: 'Beginner' },
  { value: 'Intermediate', label: 'Intermediate' },
  { value: 'Advanced', label: 'Advanced' },
  { value: 'Expert', label: 'Expert' },
];

const WORK_TYPES = [
  { value: 'remote', label: 'Remote' },
  { value: 'onsite', label: 'On-site' },
  { value: 'hybrid', label: 'Hybrid' },
  { value: 'freelance', label: 'Freelance' },
  { value: 'contract', label: 'Contract' },
  { value: 'part-time', label: 'Part-time' },
  { value: 'full-time', label: 'Full-time' },
];

const SKILL_SUGGESTIONS = [
  'Prompt Engineering',
  'AI Training',
  'Data Annotation',
  'RLHF',
  'Machine Learning',
  'Deep Learning',
  'NLP',
  'Computer Vision',
  'Python',
  'PyTorch',
  'TensorFlow',
  'LangChain',
  'AI Safety',
  'Ethics',
  'Linguistics',
  'Translation',
  'STEM',
  'Mathematics',
  'Statistics',
  'Data Science',
];

// =============================================
// SUB-COMPONENTS
// =============================================

interface SettingSectionProps {
  title: string;
  description: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}

function SettingSection({ title, description, icon, children }: SettingSectionProps) {
  return (
    <Card className="p-6 bg-background/60 backdrop-blur-xl border border-border/50">
      <div className="flex items-start gap-4 mb-6">
        <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
          {icon}
        </div>
        <div>
          <h3 className="font-semibold">{title}</h3>
          <p className="text-sm text-muted-foreground">{description}</p>
        </div>
      </div>
      <Separator className="mb-6" />
      <div className="space-y-4">
        {children}
      </div>
    </Card>
  );
}

interface SettingFieldProps {
  label: string;
  description?: string;
  error?: string;
  children: React.ReactNode;
}

function SettingField({ label, description, error, children }: SettingFieldProps) {
  return (
    <div className="space-y-2">
      <Label className="text-sm font-medium">{label}</Label>
      {children}
      {description && (
        <p className="text-xs text-muted-foreground">{description}</p>
      )}
      {error && (
        <p className="text-xs text-destructive flex items-center gap-1">
          <AlertCircle className="h-3 w-3" />
          {error}
        </p>
      )}
    </div>
  );
}

interface TagInputProps {
  tags: string[];
  suggestions: string[];
  onAddTag: (tag: string) => void;
  onRemoveTag: (tag: string) => void;
  placeholder?: string;
  maxTags?: number;
  label?: string;
}

function TagInput({
  tags,
  suggestions,
  onAddTag,
  onRemoveTag,
  placeholder = 'Type a tag...',
  maxTags = 10,
  label,
}: TagInputProps) {
  const [input, setInput] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);

  const filteredSuggestions = suggestions
    .filter(s => s.toLowerCase().includes(input.toLowerCase()) && !tags.includes(s))
    .slice(0, 8);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      const value = input.trim();
      if (value && tags.length < maxTags) {
        onAddTag(value);
        setInput('');
        setShowSuggestions(false);
      }
    }
    if (e.key === 'Backspace' && !input && tags.length > 0) {
      onRemoveTag(tags[tags.length - 1]);
    }
  };

  return (
    <div className="space-y-2">
      {label && <Label className="text-sm font-medium">{label}</Label>}
      <div className="flex flex-wrap gap-1.5 p-2 border rounded-lg bg-background/50 min-h-[42px]">
        {tags.map((tag) => (
          <Badge key={tag} variant="secondary" className="gap-1 px-2.5 py-1 text-xs">
            {tag}
            <button
              type="button"
              onClick={() => onRemoveTag(tag)}
              className="hover:text-destructive transition-colors ml-0.5"
            >
              <X className="h-3 w-3" />
            </button>
          </Badge>
        ))}
        <div className="relative flex-1 min-w-[100px]">
          <Input
            value={input}
            onChange={(e) => {
              setInput(e.target.value);
              setShowSuggestions(true);
            }}
            onKeyDown={handleKeyDown}
            onFocus={() => setShowSuggestions(true)}
            onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
            placeholder={tags.length < maxTags ? placeholder : `Max ${maxTags} tags`}
            disabled={tags.length >= maxTags}
            className="border-0 shadow-none p-0 h-7 text-sm focus-visible:ring-0 bg-transparent"
          />
          {showSuggestions && filteredSuggestions.length > 0 && (
            <div className="absolute top-full left-0 right-0 mt-1 bg-background border rounded-lg shadow-lg z-10 max-h-48 overflow-y-auto p-1">
              {filteredSuggestions.map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  onClick={() => {
                    onAddTag(suggestion);
                    setInput('');
                    setShowSuggestions(false);
                  }}
                  className="w-full text-left px-3 py-1.5 text-sm rounded hover:bg-muted transition-colors"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
      <p className="text-xs text-muted-foreground">
        {tags.length}/{maxTags} tags • Press Enter or comma to add
      </p>
    </div>
  );
}

// =============================================
// MAIN COMPONENT
// =============================================

export default function StudentSettingsPage() {
  const router = useRouter();
  const { user, loading: authLoading, signOut } = useAuth();
  const { addError, addSuccess } = useToast();
  const supabase = createClient();

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [settings, setSettings] = useState<UserSettings | null>(null);
  const [originalSettings, setOriginalSettings] = useState<UserSettings | null>(null);
  const [hasChanges, setHasChanges] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showResetDialog, setShowResetDialog] = useState(false);
  const [showLogoutDialog, setShowLogoutDialog] = useState(false);
  const [activeTab, setActiveTab] = useState('profile');
  const [skillInput, setSkillInput] = useState('');
  const [showSkillSuggestions, setShowSkillSuggestions] = useState(false);

  // ============================================
  // FETCH USER SETTINGS
  // ============================================

  const fetchSettings = useCallback(async () => {
    if (!user) {
      router.push('/sign-in');
      return;
    }

    setIsLoading(true);

    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();

      if (error) throw error;

      if (!data) {
        addError('Profile not found');
        router.push('/dashboard');
        return;
      }

      const settingsData: UserSettings = {
        id: data.id,
        full_name: data.full_name || '',
        username: data.username || user.email?.split('@')[0] || '',
        email: data.email || user.email || '',
        avatar_url: data.avatar_url || null,
        bio: data.bio || '',
        preferred_language: data.preferred_language || 'en',
        timezone: data.timezone || 'UTC',
        theme: data.theme || 'light',
        email_notifications: data.email_notifications !== undefined ? data.email_notifications : true,
        push_notifications: data.push_notifications !== undefined ? data.push_notifications : true,
        job_alerts: data.job_alerts !== undefined ? data.job_alerts : true,
        preferred_work_type: data.preferred_work_type || [],
        skills: data.skills || [],
        experience_level: data.experience_level || 'Beginner',
        current_occupation: data.current_occupation || null,
        two_factor_enabled: data.two_factor_enabled || false,
        session_timeout: data.session_timeout || 60,
        linkedin_url: data.linkedin_url || null,
        github_url: data.github_url || null,
        website_url: data.website_url || null,
        created_at: data.created_at || '',
        updated_at: data.updated_at || '',
      };

      setSettings(settingsData);
      setOriginalSettings(settingsData);

    } catch (error: any) {
      console.error('Error fetching settings:', error);
      addError('Failed to load settings');
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [user, supabase, addError, router]);

  useEffect(() => {
    if (user) {
      fetchSettings();
    }
  }, [user, fetchSettings]);

  // ============================================
  // TRACK CHANGES
  // ============================================

  useEffect(() => {
    if (originalSettings && settings) {
      const hasChanges = JSON.stringify(settings) !== JSON.stringify(originalSettings);
      setHasChanges(hasChanges);
    }
  }, [settings, originalSettings]);

  // ============================================
  // HANDLE CHANGES
  // ============================================

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setSettings(prev => prev ? { ...prev, [name]: value } : null);
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleSwitchChange = (name: string, checked: boolean) => {
    setSettings(prev => prev ? { ...prev, [name]: checked } : null);
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleSelectChange = (name: string, value: string) => {
    setSettings(prev => prev ? { ...prev, [name]: value } : null);
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleMultiSelect = (name: string, value: string[]) => {
    setSettings(prev => prev ? { ...prev, [name]: value } : null);
  };

  const handleNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setSettings(prev => prev ? { ...prev, [name]: parseInt(value) || 0 } : null);
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  // ============================================
  // SKILLS MANAGEMENT
  // ============================================

  const addSkill = (skill: string) => {
    const trimmed = skill.trim();
    if (trimmed && settings && !settings.skills.includes(trimmed) && settings.skills.length < 20) {
      setSettings(prev => ({
        ...prev!,
        skills: [...prev!.skills, trimmed],
      }));
    }
  };

  const removeSkill = (skill: string) => {
    if (settings) {
      setSettings(prev => ({
        ...prev!,
        skills: prev!.skills.filter(s => s !== skill),
      }));
    }
  };

  // ============================================
  // VALIDATE FORM
  // ============================================

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!settings?.full_name?.trim()) {
      newErrors.full_name = 'Full name is required';
    }

    if (!settings?.email?.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(settings.email)) {
      newErrors.email = 'Invalid email format';
    }

    if (settings?.session_timeout && settings.session_timeout < 5) {
      newErrors.session_timeout = 'Must be at least 5 minutes';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // ============================================
  // SAVE SETTINGS
  // ============================================

  const saveSettings = async () => {
    if (!settings || !validateForm()) return;

    setIsSaving(true);

    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          full_name: settings.full_name,
          username: settings.username,
          avatar_url: settings.avatar_url,
          bio: settings.bio,
          preferred_language: settings.preferred_language,
          timezone: settings.timezone,
          theme: settings.theme,
          email_notifications: settings.email_notifications,
          push_notifications: settings.push_notifications,
          job_alerts: settings.job_alerts,
          preferred_work_type: settings.preferred_work_type,
          skills: settings.skills,
          experience_level: settings.experience_level,
          current_occupation: settings.current_occupation,
          two_factor_enabled: settings.two_factor_enabled,
          session_timeout: settings.session_timeout,
          linkedin_url: settings.linkedin_url,
          github_url: settings.github_url,
          website_url: settings.website_url,
          updated_at: new Date().toISOString(),
        })
        .eq('id', settings.id);

      if (error) throw error;

      setOriginalSettings(settings);
      setHasChanges(false);
      addSuccess('Settings saved successfully!');

    } catch (error: any) {
      console.error('Error saving settings:', error);
      addError('Failed to save settings');
    } finally {
      setIsSaving(false);
    }
  };

  // ============================================
  // LOGOUT
  // ============================================

  const handleLogout = async () => {
    try {
      await signOut();
      addSuccess('Logged out successfully');
      router.push('/');
    } catch (error) {
      console.error('Error logging out:', error);
      addError('Failed to log out');
    }
    setShowLogoutDialog(false);
  };

  // ============================================
  // RESET SETTINGS
  // ============================================

  const resetSettings = () => {
    if (originalSettings) {
      setSettings(originalSettings);
      setHasChanges(false);
      setShowResetDialog(false);
      addSuccess('Settings reset to last saved state');
    }
  };

  // ============================================
  // LOADING STATE
  // ============================================

  if (isLoading || authLoading) {
    return (
      <div className="space-y-6 max-w-4xl mx-auto">
        <div className="flex items-center justify-between">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-10 w-32" />
        </div>
        <div className="space-y-6">
          <Skeleton className="h-64 w-full" />
          <Skeleton className="h-64 w-full" />
          <Skeleton className="h-64 w-full" />
        </div>
      </div>
    );
  }

  if (!user || !settings) {
    return null;
  }

  // ============================================
  // MAIN RENDER
  // ============================================

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
              Account Settings
            </h1>
            <p className="text-muted-foreground text-sm mt-1">
              Manage your profile and learning preferences
            </p>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            {hasChanges && (
              <Badge variant="outline" className="text-amber-500 border-amber-500/30 animate-pulse">
                Unsaved changes
              </Badge>
            )}
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setIsRefreshing(true);
                      fetchSettings();
                      addSuccess('Settings refreshed');
                    }}
                    disabled={isRefreshing}
                    className="gap-2"
                  >
                    {isRefreshing ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <RefreshCw className="h-4 w-4" />
                    )}
                    Refresh
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Refresh settings</TooltipContent>
              </Tooltip>
            </TooltipProvider>

            {hasChanges && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowResetDialog(true)}
                className="gap-2 text-rose-500 hover:text-rose-600"
              >
                <X className="h-4 w-4" />
                Reset
              </Button>
            )}

            <Button
              onClick={saveSettings}
              disabled={isSaving || !hasChanges}
              className="gap-2 shadow-lg shadow-primary/20"
            >
              {isSaving ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              Save Changes
            </Button>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-10 w-10 rounded-xl">
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => router.push('/dashboard/profile')} className="gap-2">
                  <User className="h-4 w-4" />
                  Profile
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => router.push('/dashboard')} className="gap-2">
                  <Layout className="h-4 w-4" />
                  Dashboard
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => setShowLogoutDialog(true)} className="gap-2 text-rose-500 focus:text-rose-500">
                  <LogOut className="h-4 w-4" />
                  Logout
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid grid-cols-2 md:grid-cols-4 gap-1">
          <TabsTrigger value="profile" className="gap-2">
            <User className="h-4 w-4" />
            Profile
          </TabsTrigger>
          <TabsTrigger value="preferences" className="gap-2">
            <Sliders className="h-4 w-4" />
            Preferences
          </TabsTrigger>
          <TabsTrigger value="learning" className="gap-2">
            <GraduationCap className="h-4 w-4" />
            Learning
          </TabsTrigger>
          <TabsTrigger value="security" className="gap-2">
            <Shield className="h-4 w-4" />
            Security
          </TabsTrigger>
        </TabsList>

        {/* Profile Tab */}
        <TabsContent value="profile" className="mt-6 space-y-6">
          <SettingSection
            title="Profile Information"
            description="Update your personal information"
            icon={<User className="h-5 w-5 text-primary" />}
          >
            <div className="grid md:grid-cols-2 gap-4">
              <SettingField label="Full Name" error={errors.full_name}>
                <Input
                  name="full_name"
                  value={settings.full_name}
                  onChange={handleChange}
                  placeholder="John Doe"
                  className={cn(errors.full_name && 'border-destructive')}
                />
              </SettingField>
              <SettingField label="Username">
                <Input
                  name="username"
                  value={settings.username}
                  onChange={handleChange}
                  placeholder="johndoe"
                />
              </SettingField>
            </div>

            <SettingField label="Email" error={errors.email}>
              <Input
                name="email"
                value={settings.email}
                onChange={handleChange}
                placeholder="john@example.com"
                type="email"
                className={cn(errors.email && 'border-destructive')}
                disabled
              />
              <p className="text-xs text-muted-foreground">Email cannot be changed here. Contact support for assistance.</p>
            </SettingField>

            <SettingField label="Bio">
              <Textarea
                name="bio"
                value={settings.bio || ''}
                onChange={handleChange}
                placeholder="Tell us about yourself..."
                rows={3}
                className="resize-none"
              />
              <p className="text-xs text-muted-foreground">
                {settings.bio?.length || 0}/500 characters
              </p>
            </SettingField>

            <SettingField label="Avatar URL">
              <Input
                name="avatar_url"
                value={settings.avatar_url || ''}
                onChange={handleChange}
                placeholder="https://example.com/avatar.jpg"
              />
            </SettingField>

            <SettingField label="Current Occupation">
              <Input
                name="current_occupation"
                value={settings.current_occupation || ''}
                onChange={handleChange}
                placeholder="e.g., AI Engineer, Data Scientist"
              />
            </SettingField>
          </SettingSection>
        </TabsContent>

        {/* Preferences Tab */}
        <TabsContent value="preferences" className="mt-6 space-y-6">
          <SettingSection
            title="Preferences"
            description="Customize your experience"
            icon={<Sliders className="h-5 w-5 text-primary" />}
          >
            <div className="grid md:grid-cols-2 gap-4">
              <SettingField label="Preferred Language">
                <Select
                  value={settings.preferred_language}
                  onValueChange={(value) => handleSelectChange('preferred_language', value)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {LANGUAGES.map((lang) => (
                      <SelectItem key={lang.value} value={lang.value}>
                        {lang.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </SettingField>

              <SettingField label="Timezone">
                <Select
                  value={settings.timezone}
                  onValueChange={(value) => handleSelectChange('timezone', value)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {TIMEZONES.map((tz) => (
                      <SelectItem key={tz.value} value={tz.value}>
                        {tz.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </SettingField>

              <SettingField label="Theme">
                <Select
                  value={settings.theme}
                  onValueChange={(value) => handleSelectChange('theme', value)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="light">Light</SelectItem>
                    <SelectItem value="dark">Dark</SelectItem>
                    <SelectItem value="system">System</SelectItem>
                  </SelectContent>
                </Select>
              </SettingField>
            </div>

            <div className="space-y-3">
              <h4 className="text-sm font-medium text-muted-foreground">Notifications</h4>
              <div className="flex items-center justify-between p-3 border rounded-lg">
                <div>
                  <p className="text-sm font-medium">Email Notifications</p>
                  <p className="text-xs text-muted-foreground">Receive email updates about your courses</p>
                </div>
                <Switch
                  checked={settings.email_notifications}
                  onCheckedChange={(checked) => handleSwitchChange('email_notifications', checked)}
                />
              </div>
              <div className="flex items-center justify-between p-3 border rounded-lg">
                <div>
                  <p className="text-sm font-medium">Push Notifications</p>
                  <p className="text-xs text-muted-foreground">Get real-time notifications in your browser</p>
                </div>
                <Switch
                  checked={settings.push_notifications}
                  onCheckedChange={(checked) => handleSwitchChange('push_notifications', checked)}
                />
              </div>
              <div className="flex items-center justify-between p-3 border rounded-lg">
                <div>
                  <p className="text-sm font-medium">Job Alerts</p>
                  <p className="text-xs text-muted-foreground">Get notified about new job opportunities</p>
                </div>
                <Switch
                  checked={settings.job_alerts}
                  onCheckedChange={(checked) => handleSwitchChange('job_alerts', checked)}
                />
              </div>
            </div>
          </SettingSection>
        </TabsContent>

        {/* Learning Tab */}
        <TabsContent value="learning" className="mt-6 space-y-6">
          <SettingSection
            title="Learning Preferences"
            description="Configure your learning experience"
            icon={<GraduationCap className="h-5 w-5 text-primary" />}
          >
            <SettingField label="Experience Level">
              <Select
                value={settings.experience_level}
                onValueChange={(value) => handleSelectChange('experience_level', value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {EXPERIENCE_LEVELS.map((level) => (
                    <SelectItem key={level.value} value={level.value}>
                      {level.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </SettingField>

            <SettingField label="Preferred Work Types">
              <div className="flex flex-wrap gap-2">
                {WORK_TYPES.map((type) => (
                  <Button
                    key={type.value}
                    type="button"
                    variant={settings.preferred_work_type.includes(type.value) ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => {
                      const current = settings.preferred_work_type;
                      const updated = current.includes(type.value)
                        ? current.filter(t => t !== type.value)
                        : [...current, type.value];
                      handleMultiSelect('preferred_work_type', updated);
                    }}
                    className="h-8"
                  >
                    {type.label}
                  </Button>
                ))}
              </div>
              <p className="text-xs text-muted-foreground">Select all that apply</p>
            </SettingField>

            <TagInput
              tags={settings.skills}
              suggestions={SKILL_SUGGESTIONS}
              onAddTag={addSkill}
              onRemoveTag={removeSkill}
              placeholder="Type a skill and press Enter..."
              maxTags={20}
              label="Skills"
            />
          </SettingSection>

          {/* Social Links */}
          <SettingSection
            title="Social Links"
            description="Connect your social profiles"
            icon={<Globe2 className="h-5 w-5 text-primary" />}
          >
            <SettingField label="LinkedIn">
              <Input
                name="linkedin_url"
                value={settings.linkedin_url || ''}
                onChange={handleChange}
                placeholder="https://linkedin.com/in/your-profile"
              />
            </SettingField>
            <SettingField label="GitHub">
              <Input
                name="github_url"
                value={settings.github_url || ''}
                onChange={handleChange}
                placeholder="https://github.com/your-username"
              />
            </SettingField>
            <SettingField label="Personal Website">
              <Input
                name="website_url"
                value={settings.website_url || ''}
                onChange={handleChange}
                placeholder="https://your-website.com"
              />
            </SettingField>
          </SettingSection>
        </TabsContent>

        {/* Security Tab */}
        <TabsContent value="security" className="mt-6 space-y-6">
          <SettingSection
            title="Security Settings"
            description="Manage your account security"
            icon={<Shield className="h-5 w-5 text-primary" />}
          >
            <div className="flex items-center justify-between p-3 border rounded-lg">
              <div>
                <p className="text-sm font-medium">Two-Factor Authentication</p>
                <p className="text-xs text-muted-foreground">Add an extra layer of security to your account</p>
              </div>
              <Switch
                checked={settings.two_factor_enabled}
                onCheckedChange={(checked) => handleSwitchChange('two_factor_enabled', checked)}
              />
            </div>

            <SettingField label="Session Timeout (minutes)">
              <Input
                type="number"
                name="session_timeout"
                value={settings.session_timeout}
                onChange={handleNumberChange}
                min="5"
                className={cn(errors.session_timeout && 'border-destructive')}
              />
              {errors.session_timeout && (
                <p className="text-xs text-destructive">{errors.session_timeout}</p>
              )}
              <p className="text-xs text-muted-foreground">Automatically log out after inactivity</p>
            </SettingField>

            {/* ✅ FIXED: Security Tips Section - All tags properly closed */}
            <div className="bg-amber-500/5 border border-amber-500/20 rounded-lg p-4">
              <div className="flex items-start gap-3">
                <AlertTriangle className="h-5 w-5 text-amber-500 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-amber-600 dark:text-amber-400">Security Tips</p>
                  <ul className="text-xs text-amber-600/80 dark:text-amber-400/80 space-y-1 mt-1 list-disc list-inside">
                    <li>Use a strong, unique password for your account</li>
                    <li>Enable two-factor authentication for extra security</li>
                    <li>Never share your login credentials with anyone</li>
                    <li>Log out from shared devices after use</li>
                  </ul>
                </div>
              </div>
            </div>
          </SettingSection>
        </TabsContent>
      </Tabs>

      {/* Reset Confirmation Dialog */}
      <AlertDialog open={showResetDialog} onOpenChange={setShowResetDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-amber-500" />
              Reset Settings?
            </AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to reset all changes?
              <br />
              <span className="text-muted-foreground text-sm">
                This will revert to your last saved settings.
              </span>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={resetSettings}
              className="bg-amber-500 text-white hover:bg-amber-600"
            >
              Reset Changes
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Logout Confirmation Dialog */}
      <AlertDialog open={showLogoutDialog} onOpenChange={setShowLogoutDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <LogOut className="h-5 w-5 text-amber-500" />
              Logout?
            </AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to log out of your account?
              <br />
              <span className="text-muted-foreground text-sm">
                You'll need to sign in again to access your dashboard.
              </span>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleLogout}
              className="bg-amber-500 text-white hover:bg-amber-600"
            >
              Logout
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}