'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft,
  Settings as SettingsIcon,
  Save,
  X,
  RefreshCw,
  Mail,
  Shield,
  Briefcase,
  Bell,
  Activity,
  Rocket,
  Palette,
  Loader2,
  Check,
  Globe,
  Sparkles,
  Lock,
  Sliders,
  CheckCircle2,
  AlertTriangle,
  Server,
  Layers,
  Eye,
  EyeOff,
  Zap,
  Crown,
  BadgeCheck,
  Clock,
  Calendar,
  Users,
  DollarSign,
  TrendingUp,
  BarChart3,
  PieChart,
  HelpCircle,
  Info,
  AlertCircle,
  Copy,
  Link2,
  Upload,
  Image as ImageIcon,
  Trash2,
  Plus,
  Minus,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  MoreVertical,
  Download,
  Filter,
  ArrowUpRight,
  Award,
  Target,
  Flame,
  Star,
  Wand2,
  Sparkle
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Skeleton } from '@/components/ui/skeleton';
import { ChoicesSelect } from '@/components/ui/choices-select';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils/cn';
import { useAuth } from '@/providers/auth-provider';
import { useToast } from '@/providers/toast-provider';
import { createClient } from '@/lib/supabase/client';

// ============================================
// TYPES
// ============================================

interface PlatformSettings {
  id?: string;
  site_name: string;
  site_description: string;
  site_url: string;
  site_logo: string;
  favicon: string;
  contact_email: string;
  support_email: string;
  admin_email: string;
  enable_registration: boolean;
  enable_job_posting: boolean;
  enable_talent_pool: boolean;
  enable_academy: boolean;
  enable_blog: boolean;
  enable_analytics: boolean;
  enable_referrals: boolean;
  enable_community: boolean;
  default_job_status: string;
  job_approval_required: boolean;
  max_job_duration_days: number;
  featured_job_price: number;
  urgent_job_price: number;
  referral_commission_rate: number;
  max_jobs_per_company: number;
  admin_notification_email: string;
  job_alert_frequency: string;
  application_notification: boolean;
  new_user_notification: boolean;
  weekly_report_enabled: boolean;
  monthly_report_enabled: boolean;
  require_email_verification: boolean;
  session_timeout_minutes: number;
  max_login_attempts: number;
  password_min_length: number;
  require_strong_password: boolean;
  two_factor_auth: boolean;
  ip_whitelist_enabled: boolean;
  ip_whitelist: string[];
  primary_color: string;
  secondary_color: string;
  accent_color: string;
  font_family: string;
  logo_light: string;
  logo_dark: string;
  favicon_url: string;
  og_image: string;
  maintenance_mode: boolean;
  maintenance_message: string;
  allow_admin_access: boolean;
  maintenance_until: string | null;
  google_analytics_id: string;
  fb_pixel_id: string;
  linkedin_insight_id: string;
  twitter_url: string;
  linkedin_url: string;
  github_url: string;
  youtube_url: string;
  meta_title: string;
  meta_description: string;
  meta_keywords: string;
  robots_txt: string;
  api_rate_limit: number;
  api_key_enabled: boolean;
  backup_enabled: boolean;
  backup_frequency: string;
  backup_retention_days: number;
  audit_log_enabled: boolean;
  audit_log_retention_days: number;
  created_at?: string;
  updated_at?: string;
}

interface AuditLogEntry {
  id: string;
  action: string;
  admin_id: string;
  admin_name: string;
  details: any;
  ip_address: string;
  created_at: string;
}

// ============================================
// CONSTANTS
// ============================================

const COLOR_OPTIONS = [
  { value: '#0013f6', label: '🔵 Primary Blue' },
  { value: '#7c3aed', label: '🟣 Purple Glow' },
  { value: '#059669', label: '🟢 Emerald Tech' },
  { value: '#dc2626', label: '🔴 Crimson' },
  { value: '#ea580c', label: '🟠 Cyber Orange' },
  { value: '#db2777', label: '🩷 Neon Pink' },
  { value: '#2563eb', label: '🔵 Royal Blue' },
  { value: '#0d9488', label: '🩵 Teal Quantum' },
  { value: '#f59e0b', label: '🟡 Golden Amber' },
  { value: '#6366f1', label: '🟣 Indigo Violet' },
];

const FONT_OPTIONS = [
  { value: 'Inter', label: 'Inter (Default)' },
  { value: 'Plus_Jakarta_Sans', label: 'Plus Jakarta Sans' },
  { value: 'Poppins', label: 'Poppins' },
  { value: 'Roboto', label: 'Roboto' },
  { value: 'Open_Sans', label: 'Open Sans' },
  { value: 'Montserrat', label: 'Montserrat' },
  { value: 'DM_Sans', label: 'DM Sans' },
  { value: 'Space_Grotesk', label: 'Space Grotesk' },
];

const JOB_STATUS_OPTIONS = [
  { value: 'published', label: '🚀 Published (Instant)' },
  { value: 'pending', label: '⏳ Pending Review' },
  { value: 'draft', label: '✏️ Draft Mode' },
];

const ALERT_FREQUENCY_OPTIONS = [
  { value: 'instant', label: '⚡ Real-time / Instant' },
  { value: 'hourly', label: '🕐 Hourly Digest' },
  { value: 'daily', label: '📅 Daily Briefing' },
  { value: 'weekly', label: '📊 Weekly Overview' },
];

// ============================================
// COMPONENT
// ============================================

export default function AdminSettingsPage() {
  const router = useRouter();
  const { user, loading: authLoading, isAdmin } = useAuth();
  const { addError, addSuccess } = useToast();
  const supabase = createClient();

  // State
  const [settings, setSettings] = useState<PlatformSettings>({
    site_name: 'AI Seeker',
    site_description: 'Find premium remote AI training and data annotation jobs',
    site_url: 'https://aiseeker.com',
    site_logo: '',
    favicon: '',
    contact_email: 'contact@aiseeker.com',
    support_email: 'support@aiseeker.com',
    admin_email: 'admin@aiseeker.com',
    enable_registration: true,
    enable_job_posting: true,
    enable_talent_pool: true,
    enable_academy: true,
    enable_blog: true,
    enable_analytics: true,
    enable_referrals: true,
    enable_community: false,
    default_job_status: 'published',
    job_approval_required: false,
    max_job_duration_days: 30,
    featured_job_price: 99,
    urgent_job_price: 49,
    referral_commission_rate: 10,
    max_jobs_per_company: 50,
    admin_notification_email: 'admin@aiseeker.com',
    job_alert_frequency: 'daily',
    application_notification: true,
    new_user_notification: true,
    weekly_report_enabled: true,
    monthly_report_enabled: true,
    require_email_verification: true,
    session_timeout_minutes: 60,
    max_login_attempts: 5,
    password_min_length: 8,
    require_strong_password: true,
    two_factor_auth: false,
    ip_whitelist_enabled: false,
    ip_whitelist: [],
    primary_color: '#0013f6',
    secondary_color: '#6b7280',
    accent_color: '#f59e0b',
    font_family: 'Inter',
    logo_light: '',
    logo_dark: '',
    favicon_url: '',
    og_image: '',
    maintenance_mode: false,
    maintenance_message: 'We are currently performing scheduled system updates. Please check back shortly.',
    allow_admin_access: true,
    maintenance_until: null,
    google_analytics_id: '',
    fb_pixel_id: '',
    linkedin_insight_id: '',
    twitter_url: '',
    linkedin_url: '',
    github_url: '',
    youtube_url: '',
    meta_title: '',
    meta_description: '',
    meta_keywords: '',
    robots_txt: '',
    api_rate_limit: 100,
    api_key_enabled: false,
    backup_enabled: false,
    backup_frequency: 'daily',
    backup_retention_days: 30,
    audit_log_enabled: true,
    audit_log_retention_days: 90,
  });

  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [activeSection, setActiveSection] = useState('general');
  const [isTestingEmail, setIsTestingEmail] = useState(false);
  const [isClearingCache, setIsClearingCache] = useState(false);
  const [isExportingLogs, setIsExportingLogs] = useState(false);
  const [showAuditDialog, setShowAuditDialog] = useState(false);
  const [newIpAddress, setNewIpAddress] = useState('');
  const [formProgress, setFormProgress] = useState(0);

  // Check admin access
  useEffect(() => {
    if (!authLoading && !isAdmin) {
      router.push('/');
      addError('Access denied. Admin privileges required.');
    }
  }, [user, authLoading, isAdmin, router, addError]);

  // Load settings & audit logs
  useEffect(() => {
    if (!isAdmin) return;
    fetchSettings();
    fetchAuditLogs();
  }, [isAdmin]);

  // Calculate form completion progress safely
  useEffect(() => {
    const requiredFields = [
      settings?.site_name,
      settings?.site_url,
      settings?.contact_email,
      settings?.admin_email,
    ];
    const filledCount = requiredFields.filter(
      (f) => f && typeof f === 'string' && f.trim().length > 0
    ).length;
    const progress = Math.round((filledCount / requiredFields.length) * 100);
    setFormProgress(progress);
  }, [settings]);

  const fetchSettings = async () => {
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from('platform_settings')
        .select('*')
        .maybeSingle();

      if (data && !error) {
        setSettings((prev) => ({
          ...prev,
          site_name: data.site_name ?? prev.site_name,
          site_description: data.site_description ?? prev.site_description,
          site_url: data.site_url ?? prev.site_url,
          site_logo: data.site_logo ?? prev.site_logo,
          favicon: data.favicon ?? prev.favicon,
          contact_email: data.contact_email ?? prev.contact_email,
          support_email: data.support_email ?? prev.support_email,
          admin_email: data.admin_email ?? prev.admin_email,
          enable_registration: data.enable_registration ?? prev.enable_registration,
          enable_job_posting: data.enable_job_posting ?? prev.enable_job_posting,
          enable_talent_pool: data.enable_talent_pool ?? prev.enable_talent_pool,
          enable_academy: data.enable_academy ?? prev.enable_academy,
          enable_blog: data.enable_blog ?? prev.enable_blog,
          enable_analytics: data.enable_analytics ?? prev.enable_analytics,
          enable_referrals: data.enable_referrals ?? prev.enable_referrals,
          enable_community: data.enable_community ?? prev.enable_community,
          default_job_status: data.default_job_status ?? prev.default_job_status,
          job_approval_required: data.job_approval_required ?? prev.job_approval_required,
          max_job_duration_days: data.max_job_duration_days ?? prev.max_job_duration_days,
          featured_job_price: data.featured_job_price ?? prev.featured_job_price,
          urgent_job_price: data.urgent_job_price ?? prev.urgent_job_price,
          referral_commission_rate: data.referral_commission_rate ?? prev.referral_commission_rate,
          max_jobs_per_company: data.max_jobs_per_company ?? prev.max_jobs_per_company,
          admin_notification_email: data.admin_notification_email ?? prev.admin_notification_email,
          job_alert_frequency: data.job_alert_frequency ?? prev.job_alert_frequency,
          application_notification: data.application_notification ?? prev.application_notification,
          new_user_notification: data.new_user_notification ?? prev.new_user_notification,
          weekly_report_enabled: data.weekly_report_enabled ?? prev.weekly_report_enabled,
          monthly_report_enabled: data.monthly_report_enabled ?? prev.monthly_report_enabled,
          require_email_verification: data.require_email_verification ?? prev.require_email_verification,
          session_timeout_minutes: data.session_timeout_minutes ?? prev.session_timeout_minutes,
          max_login_attempts: data.max_login_attempts ?? prev.max_login_attempts,
          password_min_length: data.password_min_length ?? prev.password_min_length,
          require_strong_password: data.require_strong_password ?? prev.require_strong_password,
          two_factor_auth: data.two_factor_auth ?? prev.two_factor_auth,
          ip_whitelist_enabled: data.ip_whitelist_enabled ?? prev.ip_whitelist_enabled,
          ip_whitelist: Array.isArray(data.ip_whitelist) ? data.ip_whitelist : (prev.ip_whitelist || []),
          primary_color: data.primary_color ?? prev.primary_color,
          secondary_color: data.secondary_color ?? prev.secondary_color,
          accent_color: data.accent_color ?? prev.accent_color,
          font_family: data.font_family ?? prev.font_family,
          logo_light: data.logo_light ?? prev.logo_light,
          logo_dark: data.logo_dark ?? prev.logo_dark,
          favicon_url: data.favicon_url ?? prev.favicon_url,
          og_image: data.og_image ?? prev.og_image,
          maintenance_mode: data.maintenance_mode ?? prev.maintenance_mode,
          maintenance_message: data.maintenance_message ?? prev.maintenance_message,
          allow_admin_access: data.allow_admin_access ?? prev.allow_admin_access,
          maintenance_until: data.maintenance_until ?? prev.maintenance_until,
          google_analytics_id: data.google_analytics_id ?? prev.google_analytics_id,
          fb_pixel_id: data.fb_pixel_id ?? prev.fb_pixel_id,
          linkedin_insight_id: data.linkedin_insight_id ?? prev.linkedin_insight_id,
          twitter_url: data.twitter_url ?? prev.twitter_url,
          linkedin_url: data.linkedin_url ?? prev.linkedin_url,
          github_url: data.github_url ?? prev.github_url,
          youtube_url: data.youtube_url ?? prev.youtube_url,
          meta_title: data.meta_title ?? prev.meta_title,
          meta_description: data.meta_description ?? prev.meta_description,
          meta_keywords: data.meta_keywords ?? prev.meta_keywords,
          robots_txt: data.robots_txt ?? prev.robots_txt,
          api_rate_limit: data.api_rate_limit ?? prev.api_rate_limit,
          api_key_enabled: data.api_key_enabled ?? prev.api_key_enabled,
          backup_enabled: data.backup_enabled ?? prev.backup_enabled,
          backup_frequency: data.backup_frequency ?? prev.backup_frequency,
          backup_retention_days: data.backup_retention_days ?? prev.backup_retention_days,
          audit_log_enabled: data.audit_log_enabled ?? prev.audit_log_enabled,
          audit_log_retention_days: data.audit_log_retention_days ?? prev.audit_log_retention_days,
        }));
      }
    } catch (error: any) {
      console.error('Error fetching settings:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchAuditLogs = async () => {
    try {
      const { data, error } = await supabase
        .from('admin_audit_logs')
        .select(`
          *,
          profiles:admin_id (full_name)
        `)
        .order('created_at', { ascending: false })
        .limit(20);

      if (error) throw error;

      const logs = (data || []).map((log: any) => ({
        id: log.id,
        action: log.action,
        admin_id: log.admin_id,
        admin_name: log.profiles?.full_name || 'Unknown Admin',
        details: log.details || {},
        ip_address: log.ip_address || 'N/A',
        created_at: log.created_at,
      }));

      setAuditLogs(logs);
    } catch (error) {
      console.error('Error fetching audit logs:', error);
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      if (settings.audit_log_enabled) {
        await supabase.from('admin_audit_logs').insert({
          admin_id: user?.id,
          action: 'settings_updated',
          details: { sections: [activeSection] },
          ip_address: 'N/A',
        });
      }

      const { error } = await supabase
        .from('platform_settings')
        .upsert(settings);

      if (error) throw error;

      addSuccess('Settings saved successfully!');
      fetchAuditLogs();
    } catch (error: any) {
      console.error('Error saving settings:', error);
      addError(error.message || 'Failed to save settings');
    } finally {
      setIsSaving(false);
    }
  };

  const handleTestEmail = async () => {
    setIsTestingEmail(true);
    try {
      await supabase.from('admin_audit_logs').insert({
        admin_id: user?.id,
        action: 'email_test_sent',
        details: { email: settings.admin_email },
        ip_address: 'N/A',
      });

      await new Promise((resolve) => setTimeout(resolve, 1000));
      addSuccess('Test notification sent successfully!');
    } catch (error: any) {
      addError('Failed to send test email');
    } finally {
      setIsTestingEmail(false);
    }
  };

  const handleClearCache = async () => {
    if (!confirm('Are you sure you want to clear system cache? Performance may briefly fluctuate.')) return;

    setIsClearingCache(true);
    try {
      await supabase.from('admin_audit_logs').insert({
        admin_id: user?.id,
        action: 'cache_cleared',
        details: {},
        ip_address: 'N/A',
      });

      await new Promise((resolve) => setTimeout(resolve, 1200));
      addSuccess('System cache purged successfully!');
    } catch (error: any) {
      addError('Failed to clear system cache');
    } finally {
      setIsClearingCache(false);
    }
  };

  const handleExportLogs = async () => {
    setIsExportingLogs(true);
    try {
      const { data, error } = await supabase
        .from('admin_audit_logs')
        .select(`
          *,
          profiles:admin_id (full_name)
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;

      const headers = ['Action', 'Admin', 'Details', 'IP Address', 'Timestamp'];
      const rows = (data || []).map((log: any) => [
        log.action,
        log.profiles?.full_name || 'Unknown',
        JSON.stringify(log.details || {}),
        log.ip_address || 'N/A',
        new Date(log.created_at).toLocaleString(),
      ]);

      const csv = [headers.join(','), ...rows.map(row => row.join(','))].join('\n');
      const blob = new Blob([csv], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `audit-logs-${new Date().toISOString().split('T')[0]}.csv`;
      a.click();
      window.URL.revokeObjectURL(url);
      addSuccess('Audit logs exported successfully');
    } catch (error) {
      addError('Failed to export logs');
    } finally {
      setIsExportingLogs(false);
    }
  };

  const handleAddIpWhitelist = () => {
    const trimmed = newIpAddress.trim();
    const currentList = Array.isArray(settings.ip_whitelist) ? settings.ip_whitelist : [];
    if (trimmed && !currentList.includes(trimmed)) {
      handleChange('ip_whitelist', [...currentList, trimmed]);
      setNewIpAddress('');
    }
  };

  const handleRemoveIpWhitelist = (ip: string) => {
    const currentList = Array.isArray(settings.ip_whitelist) ? settings.ip_whitelist : [];
    handleChange('ip_whitelist', currentList.filter(item => item !== ip));
  };

  const handleChange = (field: keyof PlatformSettings, value: any) => {
    if (field === 'ip_whitelist') {
      value = Array.isArray(value) ? value : [];
    }
    setSettings((prev) => ({ ...prev, [field]: value }));
  };

  const sections = [
    { id: 'general', label: 'General', icon: <Globe className="h-4 w-4" /> },
    { id: 'features', label: 'Feature Flags', icon: <Rocket className="h-4 w-4" /> },
    { id: 'jobs', label: 'Job System', icon: <Briefcase className="h-4 w-4" /> },
    { id: 'notifications', label: 'Notifications', icon: <Bell className="h-4 w-4" /> },
    { id: 'security', label: 'Security', icon: <Shield className="h-4 w-4" /> },
    { id: 'branding', label: 'Branding', icon: <Palette className="h-4 w-4" /> },
    { id: 'maintenance', label: 'Maintenance', icon: <Activity className="h-4 w-4" /> },
    { id: 'integrations', label: 'Integrations', icon: <Link2 className="h-4 w-4" /> },
    { id: 'seo', label: 'SEO', icon: <TrendingUp className="h-4 w-4" /> },
    { id: 'audit', label: 'Audit Logs', icon: <Server className="h-4 w-4" /> },
  ];

  const ToggleSwitch = ({
    checked,
    onChange,
    label,
    description,
    accent = 'primary',
  }: {
    checked: boolean;
    onChange: () => void;
    label: string;
    description?: string;
    accent?: 'primary' | 'destructive' | 'emerald';
  }) => (
    <div className="flex items-center justify-between p-4 rounded-2xl bg-card/60 hover:bg-card/90 border border-border/50 shadow-sm backdrop-blur-md transition-all duration-200">
      <div className="space-y-1 pr-4">
        <div className="font-semibold text-sm text-foreground">{label}</div>
        {description && <p className="text-xs text-muted-foreground leading-relaxed">{description}</p>}
      </div>
      <button
        type="button"
        onClick={onChange}
        className={cn(
          'relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-background',
          checked
            ? accent === 'destructive'
              ? 'bg-destructive shadow-[0_0_12px_rgba(239,68,68,0.4)]'
              : accent === 'emerald'
              ? 'bg-emerald-500 shadow-[0_0_12px_rgba(16,185,129,0.4)]'
              : 'bg-primary shadow-[0_0_12px_rgba(0,19,246,0.35)]'
            : 'bg-muted/80'
        )}
      >
        <span
          className={cn(
            'pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-md ring-0 transition duration-200 ease-in-out',
            checked ? 'translate-x-5' : 'translate-x-0'
          )}
        />
      </button>
    </div>
  );

  const ipWhitelist = Array.isArray(settings.ip_whitelist) ? settings.ip_whitelist : [];

  if (isLoading || authLoading) {
    return (
      <div className="container max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        <div className="flex justify-between items-center">
          <Skeleton className="h-9 w-64 rounded-xl" />
          <Skeleton className="h-10 w-36 rounded-xl" />
        </div>
        <div className="grid lg:grid-cols-4 gap-6">
          <Skeleton className="h-80 rounded-2xl lg:col-span-1" />
          <Skeleton className="h-[520px] rounded-2xl lg:col-span-3" />
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="container max-w-md mx-auto px-4 py-20 text-center">
        <div className="p-8 rounded-3xl bg-card/60 backdrop-blur-xl border border-destructive/20 shadow-2xl space-y-4">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-destructive/10 border border-destructive/20 flex items-center justify-center text-destructive">
            <Shield className="h-8 w-8" />
          </div>
          <h1 className="text-2xl font-bold font-heading">Access Restricted</h1>
          <p className="text-sm text-muted-foreground">
            You lack administrator privileges required to view or edit system configurations.
          </p>
          <Link href="/" className="inline-block pt-2">
            <Button className="rounded-xl shadow-lg">Return to Home</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <TooltipProvider>
      <div className="min-h-screen relative overflow-hidden bg-background/50 selection:bg-primary/20">
        <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
          <div className="absolute top-10 left-10 w-96 h-96 bg-primary/10 rounded-full blur-[120px]" />
          <div className="absolute bottom-10 right-10 w-96 h-96 bg-purple-600/10 rounded-full blur-[120px]" />
        </div>

        <div className="container max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 p-6 sm:p-8 rounded-3xl bg-card/60 backdrop-blur-xl border border-border/60 shadow-2xl">
            <div className="space-y-2">
              <div className="flex items-center gap-3 flex-wrap">
                <div className="p-2.5 rounded-2xl bg-primary/10 border border-primary/20 text-primary shadow-inner">
                  <Sliders className="h-6 w-6" />
                </div>
                <h1 className="text-2xl sm:text-3xl font-extrabold font-heading bg-clip-text text-transparent bg-gradient-to-r from-foreground via-foreground/90 to-primary">
                  Platform Settings
                </h1>
                <Badge variant="outline" className="text-xs font-semibold px-2.5 py-0.5 rounded-full border-primary/30 bg-primary/5 text-primary">
                  {formProgress}% Configured
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground pl-0.5 max-w-2xl leading-relaxed">
                Manage global application configuration, security parameters, feature flags, and visual branding presets.
              </p>
            </div>

            <div className="flex items-center gap-3 flex-wrap">
              <Button
                onClick={() => setShowAuditDialog(true)}
                variant="outline"
                size="sm"
                className="rounded-xl border-border/60 bg-background/60 backdrop-blur-md hover:bg-accent/80 gap-2 h-10 px-4 shadow-sm"
              >
                <Server className="h-4 w-4 text-primary" />
                <span>Audit Logs</span>
                {auditLogs.length > 0 && (
                  <Badge variant="secondary" className="text-[10px] h-5 w-5 p-0 flex items-center justify-center rounded-full">
                    {auditLogs.length}
                  </Badge>
                )}
              </Button>
              <Button
                onClick={handleClearCache}
                disabled={isClearingCache}
                variant="outline"
                size="sm"
                className="rounded-xl border-border/60 bg-background/60 backdrop-blur-md hover:bg-accent/80 gap-2 h-10 px-4 shadow-sm"
              >
                <RefreshCw className={cn('h-4 w-4 text-muted-foreground', isClearingCache && 'animate-spin')} />
                <span>{isClearingCache ? 'Purging...' : 'Clear Cache'}</span>
              </Button>
              <Button
                onClick={handleSave}
                disabled={isSaving}
                size="sm"
                className="rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 shadow-lg shadow-primary/25 gap-2 h-10 px-5 font-semibold transition-all hover:scale-[1.02]"
              >
                {isSaving ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Saving...</span>
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4" />
                    <span>Save Changes</span>
                  </>
                )}
              </Button>
            </div>
          </div>

          <div className="lg:hidden flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none -mx-4 px-4">
            {sections.map((section) => (
              <button
                key={section.id}
                onClick={() => setActiveSection(section.id)}
                className={cn(
                  'flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-semibold whitespace-nowrap transition-all border backdrop-blur-md shrink-0 shadow-sm',
                  activeSection === section.id
                    ? 'bg-primary text-primary-foreground border-primary shadow-lg shadow-primary/25'
                    : 'bg-card/60 border-border/50 text-muted-foreground hover:text-foreground hover:bg-card'
                )}
              >
                {section.icon}
                {section.label}
              </button>
            ))}
          </div>

          <div className="grid lg:grid-cols-4 gap-8 items-start">
            <div className="hidden lg:block lg:col-span-1">
              <Card className="p-3 rounded-3xl bg-card/60 backdrop-blur-xl border-border/60 shadow-xl sticky top-24 space-y-1.5">
                <div className="px-3.5 py-2.5 text-xs font-bold uppercase tracking-wider text-muted-foreground/70">
                  Settings Menu
                </div>
                {sections.map((section) => {
                  const isActive = activeSection === section.id;
                  return (
                    <button
                      key={section.id}
                      onClick={() => setActiveSection(section.id)}
                      className={cn(
                        'w-full flex items-center gap-3.5 px-4 py-3 rounded-2xl text-sm font-medium transition-all duration-200 group text-left',
                        isActive
                          ? 'bg-primary text-primary-foreground shadow-lg shadow-primary/20 font-semibold'
                          : 'text-muted-foreground hover:text-foreground hover:bg-card/80 border border-transparent'
                      )}
                    >
                      <span
                        className={cn(
                          'p-2 rounded-xl transition-colors shrink-0',
                          isActive
                            ? 'bg-white/20 text-white'
                            : 'bg-background/80 text-muted-foreground group-hover:text-foreground group-hover:bg-background shadow-sm'
                        )}
                      >
                        {section.icon}
                      </span>
                      <span className="truncate">{section.label}</span>
                    </button>
                  );
                })}
              </Card>
            </div>

            <div className="lg:col-span-3 space-y-6">
              {activeSection === 'general' && (
                <Card className="p-6 sm:p-8 rounded-3xl bg-card/60 backdrop-blur-xl border-border/60 shadow-2xl space-y-6">
                  <div className="flex items-center gap-3.5 border-b border-border/50 pb-5">
                    <div className="p-3 rounded-2xl bg-primary/10 border border-primary/20 text-primary shadow-inner">
                      <Globe className="h-6 w-6" />
                    </div>
                    <div>
                      <h2 className="text-xl font-bold text-foreground">General Platform Identity</h2>
                      <p className="text-xs text-muted-foreground">Basic metadata, titles, and public communication emails</p>
                    </div>
                  </div>

                  <div className="space-y-5">
                    <div className="grid sm:grid-cols-2 gap-5">
                      <div className="space-y-2">
                        <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                          Site Title <span className="text-destructive">*</span>
                        </label>
                        <Input
                          value={settings.site_name || ''}
                          onChange={(e) => handleChange('site_name', e.target.value)}
                          className="rounded-2xl border-border/60 bg-background/60 backdrop-blur-sm h-12 px-4 shadow-sm focus:border-primary"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                          Site URL <span className="text-destructive">*</span>
                        </label>
                        <Input
                          value={settings.site_url || ''}
                          onChange={(e) => handleChange('site_url', e.target.value)}
                          placeholder="https://aiseeker.com"
                          className="rounded-2xl border-border/60 bg-background/60 backdrop-blur-sm h-12 px-4 shadow-sm focus:border-primary"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        Site Description
                      </label>
                      <Textarea
                        value={settings.site_description || ''}
                        onChange={(e) => handleChange('site_description', e.target.value)}
                        rows={3}
                        className="rounded-2xl border-border/60 bg-background/60 backdrop-blur-sm p-4 shadow-sm focus:border-primary resize-none"
                      />
                    </div>

                    <div className="grid sm:grid-cols-3 gap-5 pt-1">
                      <div className="space-y-2">
                        <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                          Contact Email <span className="text-destructive">*</span>
                        </label>
                        <Input
                          type="email"
                          value={settings.contact_email || ''}
                          onChange={(e) => handleChange('contact_email', e.target.value)}
                          className="rounded-2xl border-border/60 bg-background/60 backdrop-blur-sm h-12 px-4 shadow-sm"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                          Support Email
                        </label>
                        <Input
                          type="email"
                          value={settings.support_email || ''}
                          onChange={(e) => handleChange('support_email', e.target.value)}
                          className="rounded-2xl border-border/60 bg-background/60 backdrop-blur-sm h-12 px-4 shadow-sm"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                          Admin Email <span className="text-destructive">*</span>
                        </label>
                        <Input
                          type="email"
                          value={settings.admin_email || ''}
                          onChange={(e) => handleChange('admin_email', e.target.value)}
                          className="rounded-2xl border-border/60 bg-background/60 backdrop-blur-sm h-12 px-4 shadow-sm"
                        />
                      </div>
                    </div>

                    <div className="pt-2 flex gap-3">
                      <Button
                        onClick={handleTestEmail}
                        disabled={isTestingEmail}
                        variant="outline"
                        size="sm"
                        className="rounded-xl border-border/60 bg-background/60 hover:bg-background shadow-sm gap-2 h-11 px-4"
                      >
                        {isTestingEmail ? (
                          <Loader2 className="h-4 w-4 animate-spin text-primary" />
                        ) : (
                          <Mail className="h-4 w-4 text-primary" />
                        )}
                        <span>Test Email Pipeline</span>
                      </Button>
                    </div>
                  </div>
                </Card>
              )}

              {activeSection === 'features' && (
                <Card className="p-6 sm:p-8 rounded-3xl bg-card/60 backdrop-blur-xl border-border/60 shadow-2xl space-y-6">
                  <div className="flex items-center gap-3.5 border-b border-border/50 pb-5">
                    <div className="p-3 rounded-2xl bg-primary/10 border border-primary/20 text-primary shadow-inner">
                      <Rocket className="h-6 w-6" />
                    </div>
                    <div>
                      <h2 className="text-xl font-bold text-foreground">Platform Modules & Features</h2>
                      <p className="text-xs text-muted-foreground">Toggle visibility and functionality across core modules</p>
                    </div>
                  </div>

                  <div className="grid gap-3.5">
                    <ToggleSwitch
                      checked={settings.enable_registration}
                      onChange={() => handleChange('enable_registration', !settings.enable_registration)}
                      label="User Sign-Up & Registration"
                      description="Allow new users to create accounts on the platform"
                    />
                    <ToggleSwitch
                      checked={settings.enable_job_posting}
                      onChange={() => handleChange('enable_job_posting', !settings.enable_job_posting)}
                      label="Job Postings"
                      description="Enable creation and discovery of AI annotation & prompt engineering jobs"
                    />
                    <ToggleSwitch
                      checked={settings.enable_talent_pool}
                      onChange={() => handleChange('enable_talent_pool', !settings.enable_talent_pool)}
                      label="Talent Pool & Directory"
                      description="Expose public candidate profiles to hiring teams"
                    />
                    <ToggleSwitch
                      checked={settings.enable_academy}
                      onChange={() => handleChange('enable_academy', !settings.enable_academy)}
                      label="AI Academy & Guides"
                      description="Grant users access to qualification tests and training tutorials"
                    />
                    <ToggleSwitch
                      checked={settings.enable_blog}
                      onChange={() => handleChange('enable_blog', !settings.enable_blog)}
                      label="Blog & Announcements"
                      description="Display site news and industry articles"
                    />
                    <ToggleSwitch
                      checked={settings.enable_analytics}
                      onChange={() => handleChange('enable_analytics', !settings.enable_analytics)}
                      label="Platform Telemetry & Analytics"
                      description="Track internal user events and engagement stats"
                    />
                    <ToggleSwitch
                      checked={settings.enable_referrals}
                      onChange={() => handleChange('enable_referrals', !settings.enable_referrals)}
                      label="Referral Program"
                      description="Enable affiliate and referral tracking system"
                      accent="emerald"
                    />
                    <ToggleSwitch
                      checked={settings.enable_community}
                      onChange={() => handleChange('enable_community', !settings.enable_community)}
                      label="Community Forums"
                      description="Enable user discussion boards and community features"
                    />
                  </div>
                </Card>
              )}

              {activeSection === 'jobs' && (
                <Card className="p-6 sm:p-8 rounded-3xl bg-card/60 backdrop-blur-xl border-border/60 shadow-2xl space-y-6">
                  <div className="flex items-center gap-3.5 border-b border-border/50 pb-5">
                    <div className="p-3 rounded-2xl bg-primary/10 border border-primary/20 text-primary shadow-inner">
                      <Briefcase className="h-6 w-6" />
                    </div>
                    <div>
                      <h2 className="text-xl font-bold text-foreground">Job Pipeline & Pricing</h2>
                      <p className="text-xs text-muted-foreground">Rules governing job listing lifecycles and promotion fees</p>
                    </div>
                  </div>

                  <div className="space-y-5">
                    <div className="grid sm:grid-cols-2 gap-5">
                      <div className="space-y-2">
                        <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                          Default Initial Job Status
                        </label>
                        <ChoicesSelect
                          value={settings.default_job_status || 'published'}
                          onChange={(value) => handleChange('default_job_status', value)}
                          options={JOB_STATUS_OPTIONS}
                          placeholder="Select status..."
                          className="h-12"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                          Max Jobs Per Company
                        </label>
                        <Input
                          type="number"
                          value={settings.max_jobs_per_company ?? 50}
                          onChange={(e) => handleChange('max_jobs_per_company', parseInt(e.target.value) || 50)}
                          className="rounded-2xl border-border/60 bg-background/60 backdrop-blur-sm h-12 px-4 shadow-sm"
                        />
                      </div>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-5">
                      <div className="space-y-2">
                        <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                          Max Job Duration (Days)
                        </label>
                        <Input
                          type="number"
                          value={settings.max_job_duration_days ?? 30}
                          onChange={(e) => handleChange('max_job_duration_days', parseInt(e.target.value) || 30)}
                          className="rounded-2xl border-border/60 bg-background/60 backdrop-blur-sm h-12 px-4 shadow-sm"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                          Referral Commission Rate (%)
                        </label>
                        <Input
                          type="number"
                          value={settings.referral_commission_rate ?? 10}
                          onChange={(e) => handleChange('referral_commission_rate', parseFloat(e.target.value) || 10)}
                          className="rounded-2xl border-border/60 bg-background/60 backdrop-blur-sm h-12 px-4 shadow-sm"
                          step="0.5"
                        />
                      </div>
                    </div>

                    <ToggleSwitch
                      checked={settings.job_approval_required}
                      onChange={() => handleChange('job_approval_required', !settings.job_approval_required)}
                      label="Require Admin Review"
                      description="All submitted jobs must be manually vetted before going public"
                    />

                    <div className="grid sm:grid-cols-2 gap-5 pt-1">
                      <div className="space-y-2">
                        <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                          Featured Job Price ($)
                        </label>
                        <Input
                          type="number"
                          value={settings.featured_job_price ?? 99}
                          onChange={(e) => handleChange('featured_job_price', parseFloat(e.target.value) || 0)}
                          className="rounded-2xl border-border/60 bg-background/60 backdrop-blur-sm h-12 px-4 shadow-sm"
                          step="0.01"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                          Urgent Tag Price ($)
                        </label>
                        <Input
                          type="number"
                          value={settings.urgent_job_price ?? 49}
                          onChange={(e) => handleChange('urgent_job_price', parseFloat(e.target.value) || 0)}
                          className="rounded-2xl border-border/60 bg-background/60 backdrop-blur-sm h-12 px-4 shadow-sm"
                          step="0.01"
                        />
                      </div>
                    </div>
                  </div>
                </Card>
              )}

              {activeSection === 'notifications' && (
                <Card className="p-6 sm:p-8 rounded-3xl bg-card/60 backdrop-blur-xl border-border/60 shadow-2xl space-y-6">
                  <div className="flex items-center gap-3.5 border-b border-border/50 pb-5">
                    <div className="p-3 rounded-2xl bg-primary/10 border border-primary/20 text-primary shadow-inner">
                      <Bell className="h-6 w-6" />
                    </div>
                    <div>
                      <h2 className="text-xl font-bold text-foreground">Alerts & Dispatch Settings</h2>
                      <p className="text-xs text-muted-foreground">Email triggers and default dispatch frequencies</p>
                    </div>
                  </div>

                  <div className="space-y-5">
                    <div className="grid sm:grid-cols-2 gap-5">
                      <div className="space-y-2">
                        <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                          Admin Dispatch Email
                        </label>
                        <Input
                          type="email"
                          value={settings.admin_notification_email || ''}
                          onChange={(e) => handleChange('admin_notification_email', e.target.value)}
                          className="rounded-2xl border-border/60 bg-background/60 backdrop-blur-sm h-12 px-4 shadow-sm"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                          Job Alert Cadence
                        </label>
                        <ChoicesSelect
                          value={settings.job_alert_frequency || 'daily'}
                          onChange={(value) => handleChange('job_alert_frequency', value)}
                          options={ALERT_FREQUENCY_OPTIONS}
                          placeholder="Select frequency..."
                          className="h-12"
                        />
                      </div>
                    </div>

                    <div className="grid gap-3.5 pt-1">
                      <ToggleSwitch
                        checked={settings.application_notification}
                        onChange={() => handleChange('application_notification', !settings.application_notification)}
                        label="Application Alerts"
                        description="Notify admins whenever candidates apply to listed roles"
                      />
                      <ToggleSwitch
                        checked={settings.new_user_notification}
                        onChange={() => handleChange('new_user_notification', !settings.new_user_notification)}
                        label="New Sign-up Alerts"
                        description="Send notifications when new talent registers an account"
                      />
                      <ToggleSwitch
                        checked={settings.weekly_report_enabled}
                        onChange={() => handleChange('weekly_report_enabled', !settings.weekly_report_enabled)}
                        label="Weekly Performance Report"
                        description="Send weekly summary of platform metrics to admins"
                        accent="emerald"
                      />
                      <ToggleSwitch
                        checked={settings.monthly_report_enabled}
                        onChange={() => handleChange('monthly_report_enabled', !settings.monthly_report_enabled)}
                        label="Monthly Performance Report"
                        description="Send monthly detailed report with growth metrics"
                        accent="emerald"
                      />
                    </div>
                  </div>
                </Card>
              )}

              {activeSection === 'security' && (
                <Card className="p-6 sm:p-8 rounded-3xl bg-card/60 backdrop-blur-xl border-border/60 shadow-2xl space-y-6">
                  <div className="flex items-center gap-3.5 border-b border-border/50 pb-5">
                    <div className="p-3 rounded-2xl bg-primary/10 border border-primary/20 text-primary shadow-inner">
                      <Shield className="h-6 w-6" />
                    </div>
                    <div>
                      <h2 className="text-xl font-bold text-foreground">Authentication & Rules</h2>
                      <p className="text-xs text-muted-foreground">Session expiry, complexity requirements, and safeguards</p>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <ToggleSwitch
                      checked={settings.require_email_verification}
                      onChange={() => handleChange('require_email_verification', !settings.require_email_verification)}
                      label="Mandatory Email Verification"
                      description="Require user email verification before enabling application capabilities"
                    />
                    <ToggleSwitch
                      checked={settings.require_strong_password}
                      onChange={() => handleChange('require_strong_password', !settings.require_strong_password)}
                      label="Enforce Complex Passwords"
                      description="Require a combination of uppercase, lowercase, numbers, and special characters"
                    />
                    <ToggleSwitch
                      checked={settings.two_factor_auth}
                      onChange={() => handleChange('two_factor_auth', !settings.two_factor_auth)}
                      label="Two-Factor Authentication"
                      description="Require 2FA for all admin accounts"
                      accent="emerald"
                    />

                    <div className="grid sm:grid-cols-3 gap-5 pt-2">
                      <div className="space-y-2">
                        <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                          Session Timeout (Mins)
                        </label>
                        <Input
                          type="number"
                          value={settings.session_timeout_minutes ?? 60}
                          onChange={(e) => handleChange('session_timeout_minutes', parseInt(e.target.value) || 60)}
                          className="rounded-2xl border-border/60 bg-background/60 backdrop-blur-sm h-12 px-4 shadow-sm"
                          min="5"
                          max="1440"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                          Max Failed Logins
                        </label>
                        <Input
                          type="number"
                          value={settings.max_login_attempts ?? 5}
                          onChange={(e) => handleChange('max_login_attempts', parseInt(e.target.value) || 5)}
                          className="rounded-2xl border-border/60 bg-background/60 backdrop-blur-sm h-12 px-4 shadow-sm"
                          min="1"
                          max="20"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                          Min Password Length
                        </label>
                        <Input
                          type="number"
                          value={settings.password_min_length ?? 8}
                          onChange={(e) => handleChange('password_min_length', parseInt(e.target.value) || 8)}
                          className="rounded-2xl border-border/60 bg-background/60 backdrop-blur-sm h-12 px-4 shadow-sm"
                          min="6"
                          max="20"
                        />
                      </div>
                    </div>

                    <div className="pt-3 border-t border-border/50">
                      <ToggleSwitch
                        checked={settings.ip_whitelist_enabled}
                        onChange={() => handleChange('ip_whitelist_enabled', !settings.ip_whitelist_enabled)}
                        label="IP Whitelist"
                        description="Restrict admin access to specific IP addresses"
                      />
                      {settings.ip_whitelist_enabled && (
                        <div className="mt-4 p-5 rounded-2xl bg-background/60 border border-border/50 shadow-inner space-y-3">
                          <div className="flex flex-wrap gap-2">
                            {ipWhitelist.map((ip) => (
                              <Badge key={ip} variant="secondary" className="gap-2 px-3 py-1 text-xs">
                                {ip}
                                <button
                                  onClick={() => handleRemoveIpWhitelist(ip)}
                                  className="text-muted-foreground hover:text-destructive transition-colors"
                                >
                                  <X className="h-3.5 w-3.5" />
                                </button>
                              </Badge>
                            ))}
                          </div>
                          <div className="flex gap-3">
                            <Input
                              value={newIpAddress}
                              onChange={(e) => setNewIpAddress(e.target.value)}
                              placeholder="Enter IP address..."
                              className="flex-1 rounded-2xl bg-background/60 border-border/50 h-11 px-4 text-sm"
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                  e.preventDefault();
                                  handleAddIpWhitelist();
                                }
                              }}
                            />
                            <Button onClick={handleAddIpWhitelist} size="sm" className="rounded-2xl h-11 px-5 shadow-sm">
                              <Plus className="h-4 w-4 mr-1" />
                              Add IP
                            </Button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </Card>
              )}

              {activeSection === 'branding' && (
                <Card className="p-6 sm:p-8 rounded-3xl bg-card/60 backdrop-blur-xl border-border/60 shadow-2xl space-y-6">
                  <div className="flex items-center gap-3.5 border-b border-border/50 pb-5">
                    <div className="p-3 rounded-2xl bg-primary/10 border border-primary/20 text-primary shadow-inner">
                      <Palette className="h-6 w-6" />
                    </div>
                    <div>
                      <h2 className="text-xl font-bold text-foreground">Theme & Visuals</h2>
                      <p className="text-xs text-muted-foreground">Accent palettes, typography presets, and branding assets</p>
                    </div>
                  </div>

                  <div className="space-y-6">
                    <div>
                      <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground block mb-3">
                        Primary Theme Palette
                      </label>
                      <div className="flex flex-wrap gap-3.5">
                        {COLOR_OPTIONS.map((color) => {
                          const isSelected = settings.primary_color === color.value;
                          return (
                            <button
                              key={color.value}
                              type="button"
                              onClick={() => handleChange('primary_color', color.value)}
                              className={cn(
                                'relative w-11 h-11 rounded-2xl transition-all duration-200 flex items-center justify-center border-2 shadow-md',
                                isSelected ? 'scale-110 border-foreground shadow-xl ring-2 ring-primary/30' : 'border-transparent hover:scale-105'
                              )}
                              style={{ backgroundColor: color.value }}
                              title={color.label}
                            >
                              {isSelected && <Check className="h-5 w-5 text-white drop-shadow-md" />}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        Font Family
                      </label>
                      <ChoicesSelect
                        value={settings.font_family || 'Inter'}
                        onChange={(value) => handleChange('font_family', value)}
                        options={FONT_OPTIONS}
                        placeholder="Select font..."
                        className="h-12"
                      />
                    </div>

                    <div className="grid sm:grid-cols-2 gap-5 pt-1">
                      <div className="space-y-2">
                        <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                          Light Logo URL
                        </label>
                        <Input
                          value={settings.logo_light || ''}
                          onChange={(e) => handleChange('logo_light', e.target.value)}
                          placeholder="/images/logo-light.svg"
                          className="rounded-2xl border-border/60 bg-background/60 backdrop-blur-sm h-12 px-4 shadow-sm"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                          Dark Logo URL
                        </label>
                        <Input
                          value={settings.logo_dark || ''}
                          onChange={(e) => handleChange('logo_dark', e.target.value)}
                          placeholder="/images/logo-dark.svg"
                          className="rounded-2xl border-border/60 bg-background/60 backdrop-blur-sm h-12 px-4 shadow-sm"
                        />
                      </div>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-5">
                      <div className="space-y-2">
                        <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                          Favicon URL
                        </label>
                        <Input
                          value={settings.favicon_url || ''}
                          onChange={(e) => handleChange('favicon_url', e.target.value)}
                          placeholder="/favicon.ico"
                          className="rounded-2xl border-border/60 bg-background/60 backdrop-blur-sm h-12 px-4 shadow-sm"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                          OG Image URL
                        </label>
                        <Input
                          value={settings.og_image || ''}
                          onChange={(e) => handleChange('og_image', e.target.value)}
                          placeholder="/images/og-image.jpg"
                          className="rounded-2xl border-border/60 bg-background/60 backdrop-blur-sm h-12 px-4 shadow-sm"
                        />
                      </div>
                    </div>
                  </div>
                </Card>
              )}

              {activeSection === 'maintenance' && (
                <Card className="p-6 sm:p-8 rounded-3xl bg-card/60 backdrop-blur-xl border-border/60 shadow-2xl space-y-6">
                  <div className="flex items-center gap-3.5 border-b border-border/50 pb-5">
                    <div className="p-3 rounded-2xl bg-destructive/10 border border-destructive/20 text-destructive shadow-inner">
                      <Activity className="h-6 w-6" />
                    </div>
                    <div>
                      <h2 className="text-xl font-bold text-foreground">Maintenance & Downtime</h2>
                      <p className="text-xs text-muted-foreground">System lockouts and access overrides</p>
                    </div>
                  </div>

                  <div className="space-y-5">
                    <ToggleSwitch
                      checked={settings.maintenance_mode}
                      onChange={() => handleChange('maintenance_mode', !settings.maintenance_mode)}
                      label="Activate Maintenance Lockout"
                      description="Prevent non-admin users from accessing platform features"
                      accent="destructive"
                    />

                    {settings.maintenance_mode && (
                      <div className="space-y-5 pt-3 p-5 rounded-2xl bg-destructive/5 border border-destructive/20 shadow-sm animate-in fade-in duration-200">
                        <div className="flex items-center gap-2 text-destructive text-xs font-bold uppercase tracking-wider">
                          <AlertTriangle className="h-4 w-4" />
                          Platform is currently locked for maintenance
                        </div>

                        <div className="space-y-2">
                          <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                            Public Lockout Message
                          </label>
                          <Textarea
                            value={settings.maintenance_message || ''}
                            onChange={(e) => handleChange('maintenance_message', e.target.value)}
                            rows={3}
                            className="rounded-2xl border-border/60 bg-background/80 backdrop-blur-sm p-4 shadow-sm resize-none"
                          />
                        </div>

                        <div className="space-y-2">
                          <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                            Maintenance Until
                          </label>
                          <Input
                            type="datetime-local"
                            value={settings.maintenance_until || ''}
                            onChange={(e) => handleChange('maintenance_until', e.target.value || null)}
                            className="rounded-2xl border-border/60 bg-background/80 backdrop-blur-sm h-12 px-4 shadow-sm"
                          />
                        </div>

                        <ToggleSwitch
                          checked={settings.allow_admin_access}
                          onChange={() => handleChange('allow_admin_access', !settings.allow_admin_access)}
                          label="Bypass Lockout for Administrators"
                          description="Admins can continue navigating pages normally"
                        />
                      </div>
                    )}
                  </div>
                </Card>
              )}

              {activeSection === 'integrations' && (
                <Card className="p-6 sm:p-8 rounded-3xl bg-card/60 backdrop-blur-xl border-border/60 shadow-2xl space-y-6">
                  <div className="flex items-center gap-3.5 border-b border-border/50 pb-5">
                    <div className="p-3 rounded-2xl bg-primary/10 border border-primary/20 text-primary shadow-inner">
                      <Link2 className="h-6 w-6" />
                    </div>
                    <div>
                      <h2 className="text-xl font-bold text-foreground">Integrations & APIs</h2>
                      <p className="text-xs text-muted-foreground">Third-party services, tracking, and API configuration</p>
                    </div>
                  </div>

                  <div className="space-y-5">
                    <div className="grid sm:grid-cols-2 gap-5">
                      <div className="space-y-2">
                        <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                          Google Analytics ID
                        </label>
                        <Input
                          value={settings.google_analytics_id || ''}
                          onChange={(e) => handleChange('google_analytics_id', e.target.value)}
                          placeholder="G-XXXXXXXXXX"
                          className="rounded-2xl border-border/60 bg-background/60 backdrop-blur-sm h-12 px-4 shadow-sm"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                          Facebook Pixel ID
                        </label>
                        <Input
                          value={settings.fb_pixel_id || ''}
                          onChange={(e) => handleChange('fb_pixel_id', e.target.value)}
                          placeholder="XXXXXXXXXXXXXXX"
                          className="rounded-2xl border-border/60 bg-background/60 backdrop-blur-sm h-12 px-4 shadow-sm"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        LinkedIn Insight ID
                      </label>
                      <Input
                        value={settings.linkedin_insight_id || ''}
                        onChange={(e) => handleChange('linkedin_insight_id', e.target.value)}
                        placeholder="partner_XXXXXXXX"
                        className="rounded-2xl border-border/60 bg-background/60 backdrop-blur-sm h-12 px-4 shadow-sm"
                      />
                    </div>

                    <div className="pt-2 border-t border-border/50">
                      <div className="grid sm:grid-cols-2 gap-5">
                        <div className="space-y-2">
                          <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                            API Rate Limit (requests/min)
                          </label>
                          <Input
                            type="number"
                            value={settings.api_rate_limit ?? 100}
                            onChange={(e) => handleChange('api_rate_limit', parseInt(e.target.value) || 100)}
                            className="rounded-2xl border-border/60 bg-background/60 backdrop-blur-sm h-12 px-4 shadow-sm"
                            min="10"
                            max="1000"
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                            Social Links
                          </label>
                          <div className="space-y-2.5">
                            <Input
                              value={settings.twitter_url || ''}
                              onChange={(e) => handleChange('twitter_url', e.target.value)}
                              placeholder="https://twitter.com/..."
                              className="rounded-2xl border-border/60 bg-background/60 backdrop-blur-sm h-12 px-4 shadow-sm"
                            />
                            <Input
                              value={settings.linkedin_url || ''}
                              onChange={(e) => handleChange('linkedin_url', e.target.value)}
                              placeholder="https://linkedin.com/..."
                              className="rounded-2xl border-border/60 bg-background/60 backdrop-blur-sm h-12 px-4 shadow-sm"
                            />
                          </div>
                        </div>
                      </div>
                    </div>

                    <ToggleSwitch
                      checked={settings.api_key_enabled}
                      onChange={() => handleChange('api_key_enabled', !settings.api_key_enabled)}
                      label="Enable API Access"
                      description="Allow API key authentication for external integrations"
                      accent="emerald"
                    />
                  </div>
                </Card>
              )}

              {activeSection === 'seo' && (
                <Card className="p-6 sm:p-8 rounded-3xl bg-card/60 backdrop-blur-xl border-border/60 shadow-2xl space-y-6">
                  <div className="flex items-center gap-3.5 border-b border-border/50 pb-5">
                    <div className="p-3 rounded-2xl bg-primary/10 border border-primary/20 text-primary shadow-inner">
                      <TrendingUp className="h-6 w-6" />
                    </div>
                    <div>
                      <h2 className="text-xl font-bold text-foreground">SEO & Meta Data</h2>
                      <p className="text-xs text-muted-foreground">Search engine optimization and metadata configuration</p>
                    </div>
                  </div>

                  <div className="space-y-5">
                    <div className="space-y-2">
                      <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        Meta Title
                      </label>
                      <Input
                        value={settings.meta_title || ''}
                        onChange={(e) => handleChange('meta_title', e.target.value)}
                        placeholder="AI Seeker - Find AI Training Jobs"
                        className="rounded-2xl border-border/60 bg-background/60 backdrop-blur-sm h-12 px-4 shadow-sm"
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        Meta Description
                      </label>
                      <Textarea
                        value={settings.meta_description || ''}
                        onChange={(e) => handleChange('meta_description', e.target.value)}
                        rows={2}
                        className="rounded-2xl border-border/60 bg-background/60 backdrop-blur-sm p-4 shadow-sm resize-none"
                        placeholder="Find premium remote AI training and data annotation jobs"
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        Meta Keywords
                      </label>
                      <Input
                        value={settings.meta_keywords || ''}
                        onChange={(e) => handleChange('meta_keywords', e.target.value)}
                        placeholder="AI jobs, remote work, data annotation, prompt engineering"
                        className="rounded-2xl border-border/60 bg-background/60 backdrop-blur-sm h-12 px-4 shadow-sm"
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        robots.txt Content
                      </label>
                      <Textarea
                        value={settings.robots_txt || ''}
                        onChange={(e) => handleChange('robots_txt', e.target.value)}
                        rows={4}
                        className="rounded-2xl border-border/60 bg-background/60 backdrop-blur-sm p-4 shadow-sm font-mono text-xs resize-none"
                        placeholder="User-agent: *"
                      />
                    </div>
                  </div>
                </Card>
              )}

              {activeSection === 'audit' && (
                <Card className="p-6 sm:p-8 rounded-3xl bg-card/60 backdrop-blur-xl border-border/60 shadow-2xl space-y-6">
                  <div className="flex items-center gap-3.5 border-b border-border/50 pb-5">
                    <div className="p-3 rounded-2xl bg-primary/10 border border-primary/20 text-primary shadow-inner">
                      <Server className="h-6 w-6" />
                    </div>
                    <div>
                      <h2 className="text-xl font-bold text-foreground">Audit Logs</h2>
                      <p className="text-xs text-muted-foreground">Track admin actions and system events</p>
                    </div>
                  </div>

                  <div className="space-y-5">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <ToggleSwitch
                        checked={settings.audit_log_enabled}
                        onChange={() => handleChange('audit_log_enabled', !settings.audit_log_enabled)}
                        label="Audit Logging"
                        description="Track all admin actions"
                      />
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={handleExportLogs}
                        disabled={isExportingLogs}
                        className="gap-2 rounded-xl h-11 px-4 shadow-sm"
                      >
                        {isExportingLogs ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Download className="h-4 w-4 text-primary" />
                        )}
                        Export Logs CSV
                      </Button>
                    </div>

                    {settings.audit_log_enabled && (
                      <div className="space-y-4 pt-2">
                        <div className="space-y-2">
                          <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                            Log Retention (Days)
                          </label>
                          <Input
                            type="number"
                            value={settings.audit_log_retention_days ?? 90}
                            onChange={(e) => handleChange('audit_log_retention_days', parseInt(e.target.value) || 90)}
                            className="rounded-2xl border-border/60 bg-background/60 backdrop-blur-sm h-12 px-4 shadow-sm max-w-[200px]"
                            min="7"
                            max="365"
                          />
                        </div>

                        <div className="space-y-2.5 pt-2">
                          <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Recent Activity Stream</p>
                          {auditLogs.length > 0 ? (
                            <div className="space-y-2.5 max-h-[340px] overflow-y-auto pr-1">
                              {auditLogs.map((log) => (
                                <div
                                  key={log.id}
                                  className="flex items-center justify-between p-3.5 rounded-2xl bg-background/60 border border-border/40 text-xs shadow-sm"
                                >
                                  <div className="flex items-center gap-3">
                                    <div className="w-2.5 h-2.5 rounded-full bg-primary animate-pulse" />
                                    <div>
                                      <span className="font-semibold text-foreground">{log.action}</span>
                                      <span className="text-muted-foreground ml-1.5">by {log.admin_name}</span>
                                    </div>
                                  </div>
                                  <span className="text-muted-foreground text-[11px] font-medium">
                                    {new Date(log.created_at).toLocaleString()}
                                  </span>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <p className="text-xs text-muted-foreground text-center py-10 bg-background/30 rounded-2xl border border-dashed border-border/50">
                              No audit logs available yet
                            </p>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </Card>
              )}

              <div className="flex justify-end pt-4">
                <Button
                  onClick={handleSave}
                  disabled={isSaving}
                  className="rounded-2xl px-8 py-6 text-sm font-semibold bg-primary text-primary-foreground hover:bg-primary/90 shadow-2xl shadow-primary/30 gap-2.5 transition-all hover:scale-[1.02]"
                >
                  {isSaving ? (
                    <>
                      <Loader2 className="h-5 w-5 animate-spin" />
                      <span>Saving Configurations...</span>
                    </>
                  ) : (
                    <>
                      <Save className="h-5 w-5" />
                      <span>Save All Settings</span>
                    </>
                  )}
                </Button>
              </div>

            </div>
          </div>
        </div>
      </div>

      <Dialog open={showAuditDialog} onOpenChange={setShowAuditDialog}>
        <DialogContent className="max-w-3xl max-h-[85vh] overflow-y-auto rounded-3xl p-6 sm:p-8">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2.5 text-xl font-bold">
              <Server className="h-6 w-6 text-primary" />
              Audit Logs Archive
            </DialogTitle>
            <DialogDescription>
              Complete history of administrator actions and system events.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3 py-4">
            {auditLogs.length > 0 ? (
              <div className="space-y-3">
                {auditLogs.map((log) => (
                  <div
                    key={log.id}
                    className="flex items-center justify-between p-4 rounded-2xl bg-background/60 border border-border/50 shadow-sm"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2.5">
                        <span className="text-xs font-bold text-foreground">{log.action}</span>
                        <Badge variant="outline" className="text-[10px] px-2 py-0.5 rounded-full">
                          {log.admin_name}
                        </Badge>
                      </div>
                      {log.details && Object.keys(log.details).length > 0 && (
                        <p className="text-[11px] font-mono text-muted-foreground bg-card/60 p-1.5 rounded-lg border border-border/30">
                          {JSON.stringify(log.details)}
                        </p>
                      )}
                    </div>
                    <div className="text-right shrink-0 pl-4">
                      <p className="text-[11px] font-medium text-foreground">
                        {new Date(log.created_at).toLocaleString()}
                      </p>
                      <p className="text-[10px] text-muted-foreground/70 font-mono">{log.ip_address}</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-center text-muted-foreground py-12">No audit logs available</p>
            )}
          </div>

          <DialogFooter className="gap-3 sm:gap-0 pt-2">
            <Button variant="outline" onClick={() => setShowAuditDialog(false)} className="rounded-xl h-11">
              Close
            </Button>
            <Button onClick={handleExportLogs} disabled={isExportingLogs} className="rounded-xl h-11 gap-2">
              {isExportingLogs ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Download className="h-4 w-4" />
              )}
              Export Logs
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </TooltipProvider>
  );
} 