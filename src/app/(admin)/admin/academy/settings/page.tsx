// app/(admin)/admin/academy/settings/page.tsx

'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Settings,
  Save,
  Loader2,
  AlertCircle,
  CheckCircle2,
  Globe,
  DollarSign,
  Mail,
  Bell,
  Shield,
  Users,
  BookOpen,
  Award,
  CreditCard,
  Palette,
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

interface AcademySettings {
  id: string;
  // General
  site_name: string;
  site_description: string;
  site_url: string;
  logo_url: string | null;
  favicon_url: string | null;
  
  // Branding
  primary_color: string;
  secondary_color: string;
  accent_color: string;
  dark_mode_enabled: boolean;
  
  // Features
  enable_certificates: boolean;
  enable_exams: boolean;
  enable_lessons: boolean;
  enable_reviews: boolean;
  enable_discussions: boolean;
  
  // Payments
  default_currency: string;  // ✅ Keep this one
  enable_payments: boolean;
  lemon_squeezy_api_key: string | null;
  lemon_squeezy_store_id: string | null;
  lemon_squeezy_webhook_secret: string | null;
  
  // Notifications
  notify_student_enrollment: boolean;
  notify_student_completion: boolean;
  notify_admin_enrollment: boolean;
  notify_admin_completion: boolean;
  notify_instructor_enrollment: boolean;
  
  // Security
  require_enrollment: boolean;
  allow_guest_preview: boolean;
  max_login_attempts: number;
  session_timeout: number;
  
  // Content
  default_duration: string;
  default_price: number;
  // ❌ Remove this duplicate: default_currency: string;  // <-- DELETE THIS LINE
  max_lessons_per_course: number;
  max_skills_per_course: number;
  
  // Social
  social_facebook: string | null;
  social_twitter: string | null;
  social_linkedin: string | null;
  social_instagram: string | null;
  social_youtube: string | null;
  
  created_at: string;
  updated_at: string;
}

interface SettingsFormData extends Omit<AcademySettings, 'id' | 'created_at' | 'updated_at'> {
  id?: string;
}

// =============================================
// CONSTANTS
// =============================================

const CURRENCIES = [
  { value: 'USD', label: 'USD - US Dollar' },
  { value: 'EUR', label: 'EUR - Euro' },
  { value: 'GBP', label: 'GBP - British Pound' },
  { value: 'CAD', label: 'CAD - Canadian Dollar' },
  { value: 'AUD', label: 'AUD - Australian Dollar' },
  { value: 'NGN', label: 'NGN - Nigerian Naira' },
  { value: 'KES', label: 'KES - Kenyan Shilling' },
  { value: 'ZAR', label: 'ZAR - South African Rand' },
];

const DURATION_OPTIONS = [
  '2 weeks',
  '3 weeks',
  '4 weeks',
  '6 weeks',
  '8 weeks',
  '10 weeks',
  '12 weeks',
  '16 weeks',
  '24 weeks',
];

const COLORS = [
  { value: '#7C3AED', label: 'Purple' },
  { value: '#3B82F6', label: 'Blue' },
  { value: '#10B981', label: 'Emerald' },
  { value: '#F59E0B', label: 'Amber' },
  { value: '#EF4444', label: 'Red' },
  { value: '#EC4899', label: 'Pink' },
  { value: '#8B5CF6', label: 'Violet' },
  { value: '#06B6D4', label: 'Cyan' },
  { value: '#F97316', label: 'Orange' },
  { value: '#6366F1', label: 'Indigo' },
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

// =============================================
// MAIN COMPONENT
// =============================================

export default function AdminAcademySettings() {
  const router = useRouter();
  const { user, isAdmin, loading: authLoading } = useAuth();
  const { addError, addSuccess } = useToast();
  const supabase = createClient();

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [settings, setSettings] = useState<SettingsFormData | null>(null);
  const [originalSettings, setOriginalSettings] = useState<SettingsFormData | null>(null);
  const [hasChanges, setHasChanges] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showResetDialog, setShowResetDialog] = useState(false);
  const [showSaveDialog, setShowSaveDialog] = useState(false);
  const [activeTab, setActiveTab] = useState('general');

  // Check admin access
  useEffect(() => {
    if (!authLoading && !isAdmin) {
      router.push('/');
      addError('Access denied. Admin privileges required.');
    }
  }, [user, authLoading, isAdmin, router, addError]);

  // ============================================
  // FETCH SETTINGS
  // ============================================

  const fetchSettings = useCallback(async () => {
    if (!isAdmin) return;

    setIsLoading(true);

    try {
      const { data, error } = await supabase
        .from('platform_settings')
        .select('*')
        .single();

      if (error) throw error;

      const settingsData: SettingsFormData = {
        id: data.id,
        site_name: data.site_name || 'AI Seeker Academy',
        site_description: data.site_description || 'Learn AI Training & Prompt Engineering',
        site_url: data.site_url || '',
        logo_url: data.logo_url || null,
        favicon_url: data.favicon_url || null,
        primary_color: data.primary_color || '#7C3AED',
        secondary_color: data.secondary_color || '#3B82F6',
        accent_color: data.accent_color || '#10B981',
        dark_mode_enabled: data.dark_mode_enabled || false,
        enable_certificates: data.enable_certificates !== undefined ? data.enable_certificates : true,
        enable_exams: data.enable_exams !== undefined ? data.enable_exams : true,
        enable_lessons: data.enable_lessons !== undefined ? data.enable_lessons : true,
        enable_reviews: data.enable_reviews !== undefined ? data.enable_reviews : true,
        enable_discussions: data.enable_discussions !== undefined ? data.enable_discussions : true,
        default_currency: data.default_currency || 'USD',
        enable_payments: data.enable_payments !== undefined ? data.enable_payments : true,
        lemon_squeezy_api_key: data.lemon_squeezy_api_key || null,
        lemon_squeezy_store_id: data.lemon_squeezy_store_id || null,
        lemon_squeezy_webhook_secret: data.lemon_squeezy_webhook_secret || null,
        notify_student_enrollment: data.notify_student_enrollment !== undefined ? data.notify_student_enrollment : true,
        notify_student_completion: data.notify_student_completion !== undefined ? data.notify_student_completion : true,
        notify_admin_enrollment: data.notify_admin_enrollment !== undefined ? data.notify_admin_enrollment : true,
        notify_admin_completion: data.notify_admin_completion !== undefined ? data.notify_admin_completion : true,
        notify_instructor_enrollment: data.notify_instructor_enrollment !== undefined ? data.notify_instructor_enrollment : true,
        require_enrollment: data.require_enrollment !== undefined ? data.require_enrollment : true,
        allow_guest_preview: data.allow_guest_preview !== undefined ? data.allow_guest_preview : true,
        max_login_attempts: data.max_login_attempts || 5,
        session_timeout: data.session_timeout || 60,
        default_duration: data.default_duration || '4 weeks',
        default_price: data.default_price || 29.99,
        max_lessons_per_course: data.max_lessons_per_course || 50,
        max_skills_per_course: data.max_skills_per_course || 15,
        social_facebook: data.social_facebook || null,
        social_twitter: data.social_twitter || null,
        social_linkedin: data.social_linkedin || null,
        social_instagram: data.social_instagram || null,
        social_youtube: data.social_youtube || null,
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
  }, [isAdmin, supabase, addError]);

  useEffect(() => {
    if (isAdmin) {
      fetchSettings();
    }
  }, [isAdmin, fetchSettings]);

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

  const handleNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setSettings(prev => prev ? { ...prev, [name]: parseInt(value) || 0 } : null);
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  // ============================================
  // VALIDATE FORM
  // ============================================

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!settings?.site_name?.trim()) {
      newErrors.site_name = 'Site name is required';
    }

    if (settings?.max_login_attempts && settings.max_login_attempts < 1) {
      newErrors.max_login_attempts = 'Must be at least 1';
    }

    if (settings?.session_timeout && settings.session_timeout < 5) {
      newErrors.session_timeout = 'Must be at least 5 minutes';
    }

    if (settings?.default_price && settings.default_price < 0) {
      newErrors.default_price = 'Price must be 0 or greater';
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
        .from('platform_settings')
        .update({
          site_name: settings.site_name,
          site_description: settings.site_description,
          site_url: settings.site_url,
          logo_url: settings.logo_url,
          favicon_url: settings.favicon_url,
          primary_color: settings.primary_color,
          secondary_color: settings.secondary_color,
          accent_color: settings.accent_color,
          dark_mode_enabled: settings.dark_mode_enabled,
          enable_certificates: settings.enable_certificates,
          enable_exams: settings.enable_exams,
          enable_lessons: settings.enable_lessons,
          enable_reviews: settings.enable_reviews,
          enable_discussions: settings.enable_discussions,
          default_currency: settings.default_currency,
          enable_payments: settings.enable_payments,
          lemon_squeezy_api_key: settings.lemon_squeezy_api_key,
          lemon_squeezy_store_id: settings.lemon_squeezy_store_id,
          lemon_squeezy_webhook_secret: settings.lemon_squeezy_webhook_secret,
          notify_student_enrollment: settings.notify_student_enrollment,
          notify_student_completion: settings.notify_student_completion,
          notify_admin_enrollment: settings.notify_admin_enrollment,
          notify_admin_completion: settings.notify_admin_completion,
          notify_instructor_enrollment: settings.notify_instructor_enrollment,
          require_enrollment: settings.require_enrollment,
          allow_guest_preview: settings.allow_guest_preview,
          max_login_attempts: settings.max_login_attempts,
          session_timeout: settings.session_timeout,
          default_duration: settings.default_duration,
          default_price: settings.default_price,
          max_lessons_per_course: settings.max_lessons_per_course,
          max_skills_per_course: settings.max_skills_per_course,
          social_facebook: settings.social_facebook,
          social_twitter: settings.social_twitter,
          social_linkedin: settings.social_linkedin,
          social_instagram: settings.social_instagram,
          social_youtube: settings.social_youtube,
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
  // RESET SETTINGS
  // ============================================

  const resetSettings = async () => {
    if (!originalSettings) return;

    setSettings(originalSettings);
    setHasChanges(false);
    setShowResetDialog(false);
    addSuccess('Settings reset to last saved state');
  };

  // ============================================
  // LOADING STATE
  // ============================================

  if (isLoading || authLoading) {
    return (
      <div className="space-y-6">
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

  if (!isAdmin || !settings) {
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
              Academy Settings
            </h1>
            <p className="text-muted-foreground text-sm mt-1">
              Configure your academy's settings and preferences
            </p>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            {hasChanges && (
              <Badge variant="outline" className="text-amber-500 border-amber-500/30 animate-pulse">
                Unsaved changes
              </Badge>
            )}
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
              Save Settings
            </Button>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid grid-cols-2 md:grid-cols-4 gap-1">
          <TabsTrigger value="general" className="gap-2">
            <Settings className="h-4 w-4" />
            General
          </TabsTrigger>
          <TabsTrigger value="branding" className="gap-2">
            <PaletteIcon className="h-4 w-4" />
            Branding
          </TabsTrigger>
          <TabsTrigger value="payments" className="gap-2">
            <DollarSign className="h-4 w-4" />
            Payments
          </TabsTrigger>
          <TabsTrigger value="notifications" className="gap-2">
            <Bell className="h-4 w-4" />
            Notifications
          </TabsTrigger>
          <TabsTrigger value="security" className="gap-2">
            <Shield className="h-4 w-4" />
            Security
          </TabsTrigger>
          <TabsTrigger value="content" className="gap-2">
            <BookOpen className="h-4 w-4" />
            Content
          </TabsTrigger>
          <TabsTrigger value="social" className="gap-2">
            <Globe2 className="h-4 w-4" />
            Social
          </TabsTrigger>
          <TabsTrigger value="advanced" className="gap-2">
            <Zap className="h-4 w-4" />
            Advanced
          </TabsTrigger>
        </TabsList>

        {/* General Tab */}
        <TabsContent value="general" className="mt-6 space-y-6">
          <SettingSection
            title="General Settings"
            description="Basic information about your academy"
            icon={<Globe className="h-5 w-5 text-primary" />}
          >
            <div className="grid md:grid-cols-2 gap-4">
              <SettingField label="Site Name" error={errors.site_name}>
                <Input
                  name="site_name"
                  value={settings.site_name}
                  onChange={handleChange}
                  placeholder="AI Seeker Academy"
                  className={cn(errors.site_name && 'border-destructive')}
                />
              </SettingField>
              <SettingField label="Site URL">
                <Input
                  name="site_url"
                  value={settings.site_url || ''}
                  onChange={handleChange}
                  placeholder="https://aiseeker.com"
                />
              </SettingField>
            </div>
            <SettingField label="Site Description">
              <Textarea
                name="site_description"
                value={settings.site_description || ''}
                onChange={handleChange}
                placeholder="Learn AI Training & Prompt Engineering"
                rows={2}
                className="resize-none"
              />
            </SettingField>
            <SettingField label="Default Currency">
              <Select
                value={settings.default_currency}
                onValueChange={(value) => handleSelectChange('default_currency', value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CURRENCIES.map((currency) => (
                    <SelectItem key={currency.value} value={currency.value}>
                      {currency.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </SettingField>
          </SettingSection>
        </TabsContent>

        {/* Branding Tab */}
        <TabsContent value="branding" className="mt-6 space-y-6">
          <SettingSection
            title="Branding"
            description="Customize your academy's appearance"
            icon={<PaletteIcon className="h-5 w-5 text-primary" />}
          >
            <div className="grid md:grid-cols-3 gap-4">
              <SettingField label="Primary Color">
                <div className="flex items-center gap-2">
                  <Input
                    type="color"
                    name="primary_color"
                    value={settings.primary_color}
                    onChange={handleChange}
                    className="w-12 h-10 p-1"
                  />
                  <Select
                    value={settings.primary_color}
                    onValueChange={(value) => handleSelectChange('primary_color', value)}
                  >
                    <SelectTrigger className="flex-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {COLORS.map((color) => (
                        <SelectItem key={color.value} value={color.value}>
                          <span className="flex items-center gap-2">
                            <span
                              className="w-4 h-4 rounded-full border"
                              style={{ backgroundColor: color.value }}
                            />
                            {color.label}
                          </span>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </SettingField>
              <SettingField label="Secondary Color">
                <div className="flex items-center gap-2">
                  <Input
                    type="color"
                    name="secondary_color"
                    value={settings.secondary_color}
                    onChange={handleChange}
                    className="w-12 h-10 p-1"
                  />
                  <Select
                    value={settings.secondary_color}
                    onValueChange={(value) => handleSelectChange('secondary_color', value)}
                  >
                    <SelectTrigger className="flex-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {COLORS.map((color) => (
                        <SelectItem key={color.value} value={color.value}>
                          <span className="flex items-center gap-2">
                            <span
                              className="w-4 h-4 rounded-full border"
                              style={{ backgroundColor: color.value }}
                            />
                            {color.label}
                          </span>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </SettingField>
              <SettingField label="Accent Color">
                <div className="flex items-center gap-2">
                  <Input
                    type="color"
                    name="accent_color"
                    value={settings.accent_color}
                    onChange={handleChange}
                    className="w-12 h-10 p-1"
                  />
                  <Select
                    value={settings.accent_color}
                    onValueChange={(value) => handleSelectChange('accent_color', value)}
                  >
                    <SelectTrigger className="flex-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {COLORS.map((color) => (
                        <SelectItem key={color.value} value={color.value}>
                          <span className="flex items-center gap-2">
                            <span
                              className="w-4 h-4 rounded-full border"
                              style={{ backgroundColor: color.value }}
                            />
                            {color.label}
                          </span>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </SettingField>
            </div>

            <div className="flex items-center justify-between p-3 border rounded-lg">
              <div>
                <p className="text-sm font-medium">Dark Mode</p>
                <p className="text-xs text-muted-foreground">Enable dark mode theme</p>
              </div>
              <Switch
                checked={settings.dark_mode_enabled}
                onCheckedChange={(checked) => handleSwitchChange('dark_mode_enabled', checked)}
              />
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <SettingField label="Logo URL">
                <Input
                  name="logo_url"
                  value={settings.logo_url || ''}
                  onChange={handleChange}
                  placeholder="https://example.com/logo.png"
                />
              </SettingField>
              <SettingField label="Favicon URL">
                <Input
                  name="favicon_url"
                  value={settings.favicon_url || ''}
                  onChange={handleChange}
                  placeholder="https://example.com/favicon.ico"
                />
              </SettingField>
            </div>
          </SettingSection>
        </TabsContent>

        {/* Payments Tab */}
        <TabsContent value="payments" className="mt-6 space-y-6">
          <SettingSection
            title="Payment Settings"
            description="Configure payment processing"
            icon={<DollarSign className="h-5 w-5 text-primary" />}
          >
            <div className="flex items-center justify-between p-3 border rounded-lg">
              <div>
                <p className="text-sm font-medium">Enable Payments</p>
                <p className="text-xs text-muted-foreground">Accept payments for courses</p>
              </div>
              <Switch
                checked={settings.enable_payments}
                onCheckedChange={(checked) => handleSwitchChange('enable_payments', checked)}
              />
            </div>

            <div className="space-y-4">
              <div className="p-4 bg-muted/20 rounded-lg border border-border/50">
                <div className="flex items-center gap-2 mb-2">
                  <CreditCard className="h-4 w-4 text-primary" />
                  <span className="font-medium">Lemon Squeezy</span>
                </div>
                <div className="space-y-3">
                  <SettingField label="API Key">
                    <Input
                      name="lemon_squeezy_api_key"
                      value={settings.lemon_squeezy_api_key || ''}
                      onChange={handleChange}
                      placeholder="ls_..."
                      type="password"
                    />
                  </SettingField>
                  <SettingField label="Store ID">
                    <Input
                      name="lemon_squeezy_store_id"
                      value={settings.lemon_squeezy_store_id || ''}
                      onChange={handleChange}
                      placeholder="ls_store_..."
                    />
                  </SettingField>
                  <SettingField label="Webhook Secret">
                    <Input
                      name="lemon_squeezy_webhook_secret"
                      value={settings.lemon_squeezy_webhook_secret || ''}
                      onChange={handleChange}
                      placeholder="whsec_..."
                      type="password"
                    />
                  </SettingField>
                </div>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <SettingField label="Default Price">
                <Input
                  type="number"
                  name="default_price"
                  value={settings.default_price}
                  onChange={handleNumberChange}
                  step="0.01"
                  min="0"
                  className={cn(errors.default_price && 'border-destructive')}
                />
                {errors.default_price && (
                  <p className="text-xs text-destructive">{errors.default_price}</p>
                )}
              </SettingField>
              <SettingField label="Default Duration">
                <Select
                  value={settings.default_duration}
                  onValueChange={(value) => handleSelectChange('default_duration', value)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {DURATION_OPTIONS.map((duration) => (
                      <SelectItem key={duration} value={duration}>
                        {duration}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </SettingField>
            </div>
          </SettingSection>
        </TabsContent>

        {/* Notifications Tab */}
        <TabsContent value="notifications" className="mt-6 space-y-6">
          <SettingSection
            title="Notifications"
            description="Configure notification preferences"
            icon={<Bell className="h-5 w-5 text-primary" />}
          >
            <div className="space-y-3">
              <h4 className="text-sm font-medium text-muted-foreground">Student Notifications</h4>
              <div className="flex items-center justify-between p-3 border rounded-lg">
                <div>
                  <p className="text-sm font-medium">Enrollment Confirmation</p>
                  <p className="text-xs text-muted-foreground">Notify students when they enroll</p>
                </div>
                <Switch
                  checked={settings.notify_student_enrollment}
                  onCheckedChange={(checked) => handleSwitchChange('notify_student_enrollment', checked)}
                />
              </div>
              <div className="flex items-center justify-between p-3 border rounded-lg">
                <div>
                  <p className="text-sm font-medium">Course Completion</p>
                  <p className="text-xs text-muted-foreground">Notify students when they complete a course</p>
                </div>
                <Switch
                  checked={settings.notify_student_completion}
                  onCheckedChange={(checked) => handleSwitchChange('notify_student_completion', checked)}
                />
              </div>
            </div>

            <Separator />

            <div className="space-y-3">
              <h4 className="text-sm font-medium text-muted-foreground">Admin Notifications</h4>
              <div className="flex items-center justify-between p-3 border rounded-lg">
                <div>
                  <p className="text-sm font-medium">New Enrollment</p>
                  <p className="text-xs text-muted-foreground">Notify admins when a student enrolls</p>
                </div>
                <Switch
                  checked={settings.notify_admin_enrollment}
                  onCheckedChange={(checked) => handleSwitchChange('notify_admin_enrollment', checked)}
                />
              </div>
              <div className="flex items-center justify-between p-3 border rounded-lg">
                <div>
                  <p className="text-sm font-medium">Course Completion</p>
                  <p className="text-xs text-muted-foreground">Notify admins when a student completes a course</p>
                </div>
                <Switch
                  checked={settings.notify_admin_completion}
                  onCheckedChange={(checked) => handleSwitchChange('notify_admin_completion', checked)}
                />
              </div>
            </div>

            <Separator />

            <div className="space-y-3">
              <h4 className="text-sm font-medium text-muted-foreground">Instructor Notifications</h4>
              <div className="flex items-center justify-between p-3 border rounded-lg">
                <div>
                  <p className="text-sm font-medium">New Enrollment</p>
                  <p className="text-xs text-muted-foreground">Notify instructors when a student enrolls</p>
                </div>
                <Switch
                  checked={settings.notify_instructor_enrollment}
                  onCheckedChange={(checked) => handleSwitchChange('notify_instructor_enrollment', checked)}
                />
              </div>
            </div>
          </SettingSection>
        </TabsContent>

        {/* Security Tab */}
        <TabsContent value="security" className="mt-6 space-y-6">
          <SettingSection
            title="Security"
            description="Configure security settings"
            icon={<Shield className="h-5 w-5 text-primary" />}
          >
            <div className="flex items-center justify-between p-3 border rounded-lg">
              <div>
                <p className="text-sm font-medium">Require Enrollment</p>
                <p className="text-xs text-muted-foreground">Require enrollment to access course content</p>
              </div>
              <Switch
                checked={settings.require_enrollment}
                onCheckedChange={(checked) => handleSwitchChange('require_enrollment', checked)}
              />
            </div>

            <div className="flex items-center justify-between p-3 border rounded-lg">
              <div>
                <p className="text-sm font-medium">Allow Guest Preview</p>
                <p className="text-xs text-muted-foreground">Allow non-enrolled users to preview lessons</p>
              </div>
              <Switch
                checked={settings.allow_guest_preview}
                onCheckedChange={(checked) => handleSwitchChange('allow_guest_preview', checked)}
              />
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <SettingField label="Max Login Attempts">
                <Input
                  type="number"
                  name="max_login_attempts"
                  value={settings.max_login_attempts}
                  onChange={handleNumberChange}
                  min="1"
                  className={cn(errors.max_login_attempts && 'border-destructive')}
                />
                {errors.max_login_attempts && (
                  <p className="text-xs text-destructive">{errors.max_login_attempts}</p>
                )}
              </SettingField>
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
              </SettingField>
            </div>
          </SettingSection>
        </TabsContent>

        {/* Content Tab */}
        <TabsContent value="content" className="mt-6 space-y-6">
          <SettingSection
            title="Content Settings"
            description="Configure content management preferences"
            icon={<BookOpen className="h-5 w-5 text-primary" />}
          >
            <div className="grid md:grid-cols-2 gap-4">
              <SettingField label="Max Lessons per Course">
                <Input
                  type="number"
                  name="max_lessons_per_course"
                  value={settings.max_lessons_per_course}
                  onChange={handleNumberChange}
                  min="1"
                />
              </SettingField>
              <SettingField label="Max Skills per Course">
                <Input
                  type="number"
                  name="max_skills_per_course"
                  value={settings.max_skills_per_course}
                  onChange={handleNumberChange}
                  min="1"
                />
              </SettingField>
            </div>

            <div className="space-y-3">
              <h4 className="text-sm font-medium text-muted-foreground">Feature Toggles</h4>
              <div className="flex items-center justify-between p-3 border rounded-lg">
                <div>
                  <p className="text-sm font-medium">Certificates</p>
                  <p className="text-xs text-muted-foreground">Enable certificate generation</p>
                </div>
                <Switch
                  checked={settings.enable_certificates}
                  onCheckedChange={(checked) => handleSwitchChange('enable_certificates', checked)}
                />
              </div>
              <div className="flex items-center justify-between p-3 border rounded-lg">
                <div>
                  <p className="text-sm font-medium">Exams</p>
                  <p className="text-xs text-muted-foreground">Enable exam functionality</p>
                </div>
                <Switch
                  checked={settings.enable_exams}
                  onCheckedChange={(checked) => handleSwitchChange('enable_exams', checked)}
                />
              </div>
              <div className="flex items-center justify-between p-3 border rounded-lg">
                <div>
                  <p className="text-sm font-medium">Lessons</p>
                  <p className="text-xs text-muted-foreground">Enable lesson content</p>
                </div>
                <Switch
                  checked={settings.enable_lessons}
                  onCheckedChange={(checked) => handleSwitchChange('enable_lessons', checked)}
                />
              </div>
              <div className="flex items-center justify-between p-3 border rounded-lg">
                <div>
                  <p className="text-sm font-medium">Reviews</p>
                  <p className="text-xs text-muted-foreground">Enable course reviews</p>
                </div>
                <Switch
                  checked={settings.enable_reviews}
                  onCheckedChange={(checked) => handleSwitchChange('enable_reviews', checked)}
                />
              </div>
            </div>
          </SettingSection>
        </TabsContent>

        {/* Social Tab */}
        <TabsContent value="social" className="mt-6 space-y-6">
          <SettingSection
            title="Social Media"
            description="Configure social media links"
            icon={<Globe2 className="h-5 w-5 text-primary" />}
          >
            <div className="space-y-4">
              <SettingField label="Facebook">
                <Input
                  name="social_facebook"
                  value={settings.social_facebook || ''}
                  onChange={handleChange}
                  placeholder="https://facebook.com/your-page"
                />
              </SettingField>
              <SettingField label="Twitter / X">
                <Input
                  name="social_twitter"
                  value={settings.social_twitter || ''}
                  onChange={handleChange}
                  placeholder="https://twitter.com/your-handle"
                />
              </SettingField>
              <SettingField label="LinkedIn">
                <Input
                  name="social_linkedin"
                  value={settings.social_linkedin || ''}
                  onChange={handleChange}
                  placeholder="https://linkedin.com/company/your-company"
                />
              </SettingField>
              <SettingField label="Instagram">
                <Input
                  name="social_instagram"
                  value={settings.social_instagram || ''}
                  onChange={handleChange}
                  placeholder="https://instagram.com/your-handle"
                />
              </SettingField>
              <SettingField label="YouTube">
                <Input
                  name="social_youtube"
                  value={settings.social_youtube || ''}
                  onChange={handleChange}
                  placeholder="https://youtube.com/c/your-channel"
                />
              </SettingField>
            </div>
          </SettingSection>
        </TabsContent>

        {/* Advanced Tab */}
        <TabsContent value="advanced" className="mt-6 space-y-6">
          <SettingSection
            title="Advanced Settings"
            description="Configure advanced platform settings"
            icon={<Zap className="h-5 w-5 text-primary" />}
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 border rounded-lg">
                <div>
                  <p className="text-sm font-medium">Certificate Generation</p>
                  <p className="text-xs text-muted-foreground">Auto-generate certificates on course completion</p>
                </div>
                <Switch
                  checked={settings.enable_certificates}
                  onCheckedChange={(checked) => handleSwitchChange('enable_certificates', checked)}
                />
              </div>

              <div className="flex items-center justify-between p-3 border rounded-lg">
                <div>
                  <p className="text-sm font-medium">Exam System</p>
                  <p className="text-xs text-muted-foreground">Enable exam and assessment functionality</p>
                </div>
                <Switch
                  checked={settings.enable_exams}
                  onCheckedChange={(checked) => handleSwitchChange('enable_exams', checked)}
                />
              </div>

              <div className="flex items-center justify-between p-3 border rounded-lg">
                <div>
                  <p className="text-sm font-medium">Discussion Forums</p>
                  <p className="text-xs text-muted-foreground">Enable student discussions for courses</p>
                </div>
                <Switch
                  checked={settings.enable_discussions}
                  onCheckedChange={(checked) => handleSwitchChange('enable_discussions', checked)}
                />
              </div>

              <div className="bg-amber-500/5 border border-amber-500/20 rounded-lg p-4">
                <div className="flex items-start gap-3">
                  <AlertTriangle className="h-5 w-5 text-amber-500 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-amber-600 dark:text-amber-400">Caution</p>
                    <p className="text-xs text-amber-600/80 dark:text-amber-400/80">
                      Changing advanced settings may affect your academy's functionality. 
                      Please ensure you understand the implications of each setting.
                    </p>
                  </div>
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
              Reset Settings
            </AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to reset all changes? This will revert to the last saved settings.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={resetSettings}
              className="bg-amber-500 text-amber-50 hover:bg-amber-600"
            >
              Reset Changes
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}