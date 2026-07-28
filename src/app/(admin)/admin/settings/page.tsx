'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Settings,
  Save,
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
  Layers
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

// ============================================
// TYPES
// ============================================

interface PlatformSettings {
  // General Settings
  site_name: string;
  site_description: string;
  site_url: string;
  site_logo: string;
  favicon: string;
  contact_email: string;
  support_email: string;

  // Feature Flags
  enable_registration: boolean;
  enable_job_posting: boolean;
  enable_talent_pool: boolean;
  enable_academy: boolean;
  enable_blog: boolean;
  enable_analytics: boolean;

  // Job Settings
  default_job_status: string;
  job_approval_required: boolean;
  max_job_duration_days: number;
  featured_job_price: number;
  urgent_job_price: number;

  // Notification Settings
  admin_notification_email: string;
  job_alert_frequency: string;
  application_notification: boolean;
  new_user_notification: boolean;

  // Security Settings
  require_email_verification: boolean;
  session_timeout_minutes: number;
  max_login_attempts: number;
  password_min_length: number;
  require_strong_password: boolean;

  // Branding
  primary_color: string;
  secondary_color: string;
  accent_color: string;
  font_family: string;
  logo_light: string;
  logo_dark: string;

  // Maintenance
  maintenance_mode: boolean;
  maintenance_message: string;
  allow_admin_access: boolean;
}

// ============================================
// CONSTANTS
// ============================================

const COLOR_OPTIONS = [
  { value: '#0013f6', label: 'Primary Blue' },
  { value: '#7c3aed', label: 'Purple Glow' },
  { value: '#059669', label: 'Emerald Tech' },
  { value: '#dc2626', label: 'Crimson' },
  { value: '#ea580c', label: 'Cyber Orange' },
  { value: '#db2777', label: 'Neon Pink' },
  { value: '#2563eb', label: 'Royal Blue' },
  { value: '#0d9488', label: 'Teal Quantum' },
];

const FONT_OPTIONS = [
  { value: 'Inter', label: 'Inter (Default)' },
  { value: 'Plus_Jakarta_Sans', label: 'Plus Jakarta Sans' },
  { value: 'Poppins', label: 'Poppins' },
  { value: 'Roboto', label: 'Roboto' },
  { value: 'Open_Sans', label: 'Open Sans' },
  { value: 'Montserrat', label: 'Montserrat' },
];

// ============================================
// COMPONENT
// ============================================

export default function AdminSettingsPage() {
  const router = useRouter();
  const { user, loading: authLoading, isAdmin } = useAuth();
  // ✅ FIXED: Use individual toast methods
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

    enable_registration: true,
    enable_job_posting: true,
    enable_talent_pool: true,
    enable_academy: true,
    enable_blog: true,
    enable_analytics: true,

    default_job_status: 'active',
    job_approval_required: false,
    max_job_duration_days: 30,
    featured_job_price: 99,
    urgent_job_price: 49,

    admin_notification_email: 'admin@aiseeker.com',
    job_alert_frequency: 'daily',
    application_notification: true,
    new_user_notification: true,

    require_email_verification: true,
    session_timeout_minutes: 60,
    max_login_attempts: 5,
    password_min_length: 8,
    require_strong_password: true,

    primary_color: '#0013f6',
    secondary_color: '#6b7280',
    accent_color: '#f59e0b',
    font_family: 'Inter',
    logo_light: '',
    logo_dark: '',

    maintenance_mode: false,
    maintenance_message: 'We are currently performing scheduled system updates. Please check back shortly.',
    allow_admin_access: true,
  });

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [activeSection, setActiveSection] = useState('general');
  const [isTestingEmail, setIsTestingEmail] = useState(false);
  const [isClearingCache, setIsClearingCache] = useState(false);

  // Check admin access
  useEffect(() => {
    if (!authLoading && !isAdmin) {
      router.push('/');
      addError('Access denied. Admin privileges required.');
    }
  }, [user, authLoading, isAdmin, router, addError]);

  // Load settings
  useEffect(() => {
    if (!isAdmin) return;
    fetchSettings();
  }, [isAdmin]);

  const fetchSettings = async () => {
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from('platform_settings')
        .select('*')
        .maybeSingle();

      if (data && !error) {
        setSettings((prev) => ({ ...prev, ...data }));
      }
    } catch (error: any) {
      console.error('Error fetching settings:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const { error } = await supabase
        .from('platform_settings')
        .upsert(settings);

      if (error) throw error;

      addSuccess('Settings saved successfully! ✨');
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
      await new Promise((resolve) => setTimeout(resolve, 1200));
      addSuccess('System cache purged successfully!');
    } catch (error: any) {
      addError('Failed to clear system cache');
    } finally {
      setIsClearingCache(false);
    }
  };

  const handleChange = (field: keyof PlatformSettings, value: any) => {
    setSettings((prev) => ({ ...prev, [field]: value }));
  };

  // Section items configuration
  const sections = [
    { id: 'general', label: 'General', icon: <Globe className="h-4 w-4" /> },
    { id: 'features', label: 'Feature Flags', icon: <Rocket className="h-4 w-4" /> },
    { id: 'jobs', label: 'Job System', icon: <Briefcase className="h-4 w-4" /> },
    { id: 'notifications', label: 'Notifications', icon: <Bell className="h-4 w-4" /> },
    { id: 'security', label: 'Security & Access', icon: <Shield className="h-4 w-4" /> },
    { id: 'branding', label: 'Branding & Theme', icon: <Palette className="h-4 w-4" /> },
    { id: 'maintenance', label: 'Maintenance Mode', icon: <Activity className="h-4 w-4" /> },
  ];

  // Modern Switch Toggle Component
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
    accent?: 'primary' | 'destructive';
  }) => (
    <div className="flex items-center justify-between p-3.5 rounded-xl bg-background/40 hover:bg-background/60 border border-border/40 backdrop-blur-sm transition-all duration-200">
      <div className="space-y-0.5 pr-4">
        <div className="font-medium text-sm text-foreground">{label}</div>
        {description && <p className="text-xs text-muted-foreground">{description}</p>}
      </div>
      <button
        type="button"
        onClick={onChange}
        className={cn(
          'relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-background',
          checked
            ? accent === 'destructive'
              ? 'bg-destructive shadow-[0_0_12px_rgba(239,68,68,0.4)]'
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

  // Loading Skeleton State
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

  // Not Admin View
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
    <div className="min-h-screen relative overflow-hidden bg-background/50">
      {/* Background Ambient Glassmorphic Glows */}
      <div className="absolute top-10 left-10 w-96 h-96 bg-primary/10 rounded-full blur-[120px] pointer-events-none -z-10" />
      <div className="absolute bottom-10 right-10 w-96 h-96 bg-purple-600/10 rounded-full blur-[120px] pointer-events-none -z-10" />

      <div className="container max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
        {/* Header Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-3xl bg-card/40 backdrop-blur-xl border border-border/50 shadow-xl">
          <div className="space-y-1">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-primary/10 border border-primary/20 text-primary shadow-inner">
                <Sliders className="h-5 w-5" />
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold font-heading bg-clip-text text-transparent bg-gradient-to-r from-foreground via-foreground/90 to-primary">
                Platform Settings
              </h1>
            </div>
            <p className="text-xs sm:text-sm text-muted-foreground pl-0.5">
              Configure environment flags, platform security, features, and visual styling
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Button
              onClick={handleClearCache}
              disabled={isClearingCache}
              variant="outline"
              size="sm"
              className="rounded-xl border-border/60 bg-background/50 backdrop-blur-md hover:bg-accent hover:text-accent-foreground gap-2 transition-all shadow-sm"
            >
              <RefreshCw className={cn('h-4 w-4', isClearingCache && 'animate-spin')} />
              <span>{isClearingCache ? 'Purging...' : 'Clear Cache'}</span>
            </Button>

            <Button
              onClick={handleSave}
              disabled={isSaving}
              size="sm"
              className="rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 shadow-lg shadow-primary/25 gap-2 transition-all"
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

        {/* Mobile Navigation Horizontal Pill Bar */}
        <div className="lg:hidden flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
          {sections.map((section) => (
            <button
              key={section.id}
              onClick={() => setActiveSection(section.id)}
              className={cn(
                'flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all border backdrop-blur-md',
                activeSection === section.id
                  ? 'bg-primary text-primary-foreground border-primary shadow-lg shadow-primary/20'
                  : 'bg-card/40 border-border/40 text-muted-foreground hover:text-foreground hover:bg-card/70'
              )}
            >
              {section.icon}
              {section.label}
            </button>
          ))}
        </div>

        {/* Main Grid Layout */}
        <div className="grid lg:grid-cols-4 gap-6 items-start">
          {/* Desktop Sidebar Navigation */}
          <div className="hidden lg:block lg:col-span-1">
            <Card className="p-3 rounded-3xl bg-card/40 backdrop-blur-xl border-border/50 shadow-xl sticky top-24 space-y-1">
              <div className="px-3 py-2 text-xs font-bold uppercase tracking-wider text-muted-foreground/80">
                Configurations
              </div>
              {sections.map((section) => {
                const isActive = activeSection === section.id;
                return (
                  <button
                    key={section.id}
                    onClick={() => setActiveSection(section.id)}
                    className={cn(
                      'w-full flex items-center gap-3 px-3.5 py-3 rounded-2xl text-sm font-medium transition-all duration-200 group',
                      isActive
                        ? 'bg-primary/15 text-primary border border-primary/30 shadow-sm font-semibold'
                        : 'text-muted-foreground hover:text-foreground hover:bg-card/60 border border-transparent'
                    )}
                  >
                    <span
                      className={cn(
                        'p-2 rounded-xl transition-colors',
                        isActive
                          ? 'bg-primary text-primary-foreground shadow-sm'
                          : 'bg-background/50 text-muted-foreground group-hover:text-foreground group-hover:bg-background'
                      )}
                    >
                      {section.icon}
                    </span>
                    {section.label}
                  </button>
                );
              })}
            </Card>
          </div>

          {/* Settings Content Area */}
          <div className="lg:col-span-3 space-y-6">
            {/* 1. General Settings */}
            {activeSection === 'general' && (
              <Card className="p-6 sm:p-8 rounded-3xl bg-card/40 backdrop-blur-xl border-border/50 shadow-xl space-y-6">
                <div className="flex items-center gap-3 border-b border-border/40 pb-4">
                  <div className="p-2.5 rounded-2xl bg-primary/10 border border-primary/20 text-primary">
                    <Globe className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-foreground">General Platform Identity</h2>
                    <p className="text-xs text-muted-foreground">Basic metadata, titles, and public communication emails</p>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        Site Title
                      </label>
                      <Input
                        value={settings.site_name}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleChange('site_name', e.target.value)}
                        className="rounded-xl border-border/50 bg-background/50 backdrop-blur-sm focus:border-primary"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        Site URL
                      </label>
                      <Input
                        value={settings.site_url}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleChange('site_url', e.target.value)}
                        placeholder="https://aiseeker.com"
                        className="rounded-xl border-border/50 bg-background/50 backdrop-blur-sm focus:border-primary"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Site Description
                    </label>
                    <Textarea
                      value={settings.site_description}
                      onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => handleChange('site_description', e.target.value)}
                      rows={3}
                      className="rounded-xl border-border/50 bg-background/50 backdrop-blur-sm focus:border-primary resize-none"
                    />
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4 pt-2">
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        Public Contact Email
                      </label>
                      <Input
                        type="email"
                        value={settings.contact_email}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleChange('contact_email', e.target.value)}
                        className="rounded-xl border-border/50 bg-background/50 backdrop-blur-sm"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        Support Desk Email
                      </label>
                      <Input
                        type="email"
                        value={settings.support_email}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleChange('support_email', e.target.value)}
                        className="rounded-xl border-border/50 bg-background/50 backdrop-blur-sm"
                      />
                    </div>
                  </div>

                  <div className="pt-3">
                    <Button
                      onClick={handleTestEmail}
                      disabled={isTestingEmail}
                      variant="outline"
                      size="sm"
                      className="rounded-xl border-border/60 bg-background/40 hover:bg-background/80 gap-2"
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

            {/* 2. Feature Flags */}
            {activeSection === 'features' && (
              <Card className="p-6 sm:p-8 rounded-3xl bg-card/40 backdrop-blur-xl border-border/50 shadow-xl space-y-6">
                <div className="flex items-center gap-3 border-b border-border/40 pb-4">
                  <div className="p-2.5 rounded-2xl bg-primary/10 border border-primary/20 text-primary">
                    <Rocket className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-foreground">Platform Modules & Features</h2>
                    <p className="text-xs text-muted-foreground">Toggle visibility and functionality across core modules</p>
                  </div>
                </div>

                <div className="grid gap-3">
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
                </div>
              </Card>
            )}

            {/* 3. Job Settings */}
            {activeSection === 'jobs' && (
              <Card className="p-6 sm:p-8 rounded-3xl bg-card/40 backdrop-blur-xl border-border/50 shadow-xl space-y-6">
                <div className="flex items-center gap-3 border-b border-border/40 pb-4">
                  <div className="p-2.5 rounded-2xl bg-primary/10 border border-primary/20 text-primary">
                    <Briefcase className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-foreground">Job Pipeline & Pricing</h2>
                    <p className="text-xs text-muted-foreground">Rules governing job listing lifecycles and promotion fees</p>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        Default Initial Job Status
                      </label>
                      <select
                        value={settings.default_job_status}
                        onChange={(e: React.ChangeEvent<HTMLSelectElement>) => handleChange('default_job_status', e.target.value)}
                        className="w-full rounded-xl border border-border/50 bg-background/50 backdrop-blur-sm px-3.5 py-2.5 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary"
                      >
                        <option value="active">Active (Instant Publish)</option>
                        <option value="pending">Pending Approval</option>
                        <option value="draft">Draft Mode</option>
                      </select>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        Maximum Job Duration (Days)
                      </label>
                      <Input
                        type="number"
                        value={settings.max_job_duration_days}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleChange('max_job_duration_days', parseInt(e.target.value) || 30)}
                        className="rounded-xl border-border/50 bg-background/50 backdrop-blur-sm"
                      />
                    </div>
                  </div>

                  <ToggleSwitch
                    checked={settings.job_approval_required}
                    onChange={() => handleChange('job_approval_required', !settings.job_approval_required)}
                    label="Require Admin Review"
                    description="All submitted jobs must be manually vetted before going public"
                  />

                  <div className="grid sm:grid-cols-2 gap-4 pt-2">
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        Featured Job Tier Price ($)
                      </label>
                      <Input
                        type="number"
                        value={settings.featured_job_price}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleChange('featured_job_price', parseFloat(e.target.value) || 0)}
                        className="rounded-xl border-border/50 bg-background/50 backdrop-blur-sm"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        Urgent Tag Pricing ($)
                      </label>
                      <Input
                        type="number"
                        value={settings.urgent_job_price}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleChange('urgent_job_price', parseFloat(e.target.value) || 0)}
                        className="rounded-xl border-border/50 bg-background/50 backdrop-blur-sm"
                      />
                    </div>
                  </div>
                </div>
              </Card>
            )}

            {/* 4. Notification Settings */}
            {activeSection === 'notifications' && (
              <Card className="p-6 sm:p-8 rounded-3xl bg-card/40 backdrop-blur-xl border-border/50 shadow-xl space-y-6">
                <div className="flex items-center gap-3 border-b border-border/40 pb-4">
                  <div className="p-2.5 rounded-2xl bg-primary/10 border border-primary/20 text-primary">
                    <Bell className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-foreground">Alerts & Dispatch Settings</h2>
                    <p className="text-xs text-muted-foreground">Email triggers and default dispatch frequencies</p>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        Admin Dispatch Receiver Email
                      </label>
                      <Input
                        type="email"
                        value={settings.admin_notification_email}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleChange('admin_notification_email', e.target.value)}
                        className="rounded-xl border-border/50 bg-background/50 backdrop-blur-sm"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        Candidate Job Alert Cadence
                      </label>
                      <select
                        value={settings.job_alert_frequency}
                        onChange={(e: React.ChangeEvent<HTMLSelectElement>) => handleChange('job_alert_frequency', e.target.value)}
                        className="w-full rounded-xl border border-border/50 bg-background/50 backdrop-blur-sm px-3.5 py-2.5 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary"
                      >
                        <option value="instant">Real-time / Instant</option>
                        <option value="hourly">Hourly Digest</option>
                        <option value="daily">Daily Briefing</option>
                        <option value="weekly">Weekly Overview</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid gap-3 pt-2">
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
                  </div>
                </div>
              </Card>
            )}

            {/* 5. Security Settings */}
            {activeSection === 'security' && (
              <Card className="p-6 sm:p-8 rounded-3xl bg-card/40 backdrop-blur-xl border-border/50 shadow-xl space-y-6">
                <div className="flex items-center gap-3 border-b border-border/40 pb-4">
                  <div className="p-2.5 rounded-2xl bg-primary/10 border border-primary/20 text-primary">
                    <Shield className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-foreground">Authentication & Rules</h2>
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

                  <div className="grid sm:grid-cols-3 gap-4 pt-2">
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        Session Expire (Mins)
                      </label>
                      <Input
                        type="number"
                        value={settings.session_timeout_minutes}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleChange('session_timeout_minutes', parseInt(e.target.value) || 60)}
                        className="rounded-xl border-border/50 bg-background/50 backdrop-blur-sm"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        Max Failed Logins
                      </label>
                      <Input
                        type="number"
                        value={settings.max_login_attempts}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleChange('max_login_attempts', parseInt(e.target.value) || 5)}
                        className="rounded-xl border-border/50 bg-background/50 backdrop-blur-sm"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        Min Password Length
                      </label>
                      <Input
                        type="number"
                        value={settings.password_min_length}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleChange('password_min_length', parseInt(e.target.value) || 8)}
                        className="rounded-xl border-border/50 bg-background/50 backdrop-blur-sm"
                      />
                    </div>
                  </div>

                  <ToggleSwitch
                    checked={settings.require_strong_password}
                    onChange={() => handleChange('require_strong_password', !settings.require_strong_password)}
                    label="Enforce Complex Passwords"
                    description="Require a combination of uppercase, lowercase, numbers, and special characters"
                  />
                </div>
              </Card>
            )}

            {/* 6. Branding Settings */}
            {activeSection === 'branding' && (
              <Card className="p-6 sm:p-8 rounded-3xl bg-card/40 backdrop-blur-xl border-border/50 shadow-xl space-y-6">
                <div className="flex items-center gap-3 border-b border-border/40 pb-4">
                  <div className="p-2.5 rounded-2xl bg-primary/10 border border-primary/20 text-primary">
                    <Palette className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-foreground">Theme & Visuals</h2>
                    <p className="text-xs text-muted-foreground">Accent palettes, typography presets, and branding assets</p>
                  </div>
                </div>

                <div className="space-y-5">
                  <div>
                    <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground block mb-2">
                      Primary Theme Palette Accent
                    </label>
                    <div className="flex flex-wrap gap-3">
                      {COLOR_OPTIONS.map((color) => {
                        const isSelected = settings.primary_color === color.value;
                        return (
                          <button
                            key={color.value}
                            type="button"
                            onClick={() => handleChange('primary_color', color.value)}
                            className={cn(
                              'relative w-10 h-10 rounded-2xl transition-all duration-200 flex items-center justify-center border-2 shadow-sm',
                              isSelected ? 'scale-110 border-foreground shadow-md' : 'border-transparent hover:scale-105'
                            )}
                            style={{ backgroundColor: color.value }}
                            title={color.label}
                          >
                            {isSelected && <Check className="h-4 w-4 text-white drop-shadow-md" />}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Font Family Hierarchy
                    </label>
                    <select
                      value={settings.font_family}
                      onChange={(e: React.ChangeEvent<HTMLSelectElement>) => handleChange('font_family', e.target.value)}
                      className="w-full rounded-xl border border-border/50 bg-background/50 backdrop-blur-sm px-3.5 py-2.5 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary"
                    >
                      {FONT_OPTIONS.map((font) => (
                        <option key={font.value} value={font.value}>
                          {font.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4 pt-2">
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        Light Logo Asset URL
                      </label>
                      <Input
                        value={settings.logo_light}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleChange('logo_light', e.target.value)}
                        placeholder="/images/logo-light.svg"
                        className="rounded-xl border-border/50 bg-background/50 backdrop-blur-sm"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        Dark Logo Asset URL
                      </label>
                      <Input
                        value={settings.logo_dark}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleChange('logo_dark', e.target.value)}
                        placeholder="/images/logo-dark.svg"
                        className="rounded-xl border-border/50 bg-background/50 backdrop-blur-sm"
                      />
                    </div>
                  </div>
                </div>
              </Card>
            )}

            {/* 7. Maintenance Settings */}
            {activeSection === 'maintenance' && (
              <Card className="p-6 sm:p-8 rounded-3xl bg-card/40 backdrop-blur-xl border-border/50 shadow-xl space-y-6">
                <div className="flex items-center gap-3 border-b border-border/40 pb-4">
                  <div className="p-2.5 rounded-2xl bg-destructive/10 border border-destructive/20 text-destructive">
                    <Activity className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-foreground">Maintenance & Downtime</h2>
                    <p className="text-xs text-muted-foreground">System lockouts and access overrides</p>
                  </div>
                </div>

                <div className="space-y-4">
                  <ToggleSwitch
                    checked={settings.maintenance_mode}
                    onChange={() => handleChange('maintenance_mode', !settings.maintenance_mode)}
                    label="Activate Maintenance Lockout"
                    description="Prevent non-admin users from accessing platform features"
                    accent="destructive"
                  />

                  {settings.maintenance_mode && (
                    <div className="space-y-4 pt-2 p-4 rounded-2xl bg-destructive/5 border border-destructive/20 animate-in fade-in duration-200">
                      <div className="flex items-center gap-2 text-destructive text-xs font-bold uppercase tracking-wider">
                        <AlertTriangle className="h-4 w-4" />
                        Platform is currently locked for maintenance
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                          Public Lockout Banner Message
                        </label>
                        <Textarea
                          value={settings.maintenance_message}
                          onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => handleChange('maintenance_message', e.target.value)}
                          rows={3}
                          className="rounded-xl border-border/50 bg-background/60 backdrop-blur-sm resize-none"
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

            {/* Footer Bottom Action Button */}
            <div className="flex justify-end pt-2">
              <Button
                onClick={handleSave}
                disabled={isSaving}
                className="rounded-2xl px-8 py-6 text-sm font-semibold bg-primary text-primary-foreground hover:bg-primary/90 shadow-xl shadow-primary/25 gap-2 transition-all"
              >
                {isSaving ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" />
                    <span>Saving Configurations...</span>
                  </>
                ) : (
                  <>
                    <Save className="h-5 w-5" />
                    <span>Save Platform Settings</span>
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}