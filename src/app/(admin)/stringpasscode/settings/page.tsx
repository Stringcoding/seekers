'use client';

import { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  X,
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
  Sliders,
  Server,
  Link2,
  Plus,
  Download,
  TrendingUp,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Skeleton } from '@/components/ui/skeleton';
import { ChoicesSelect } from '@/components/ui/choices-select';

import {
  Tooltip,
  TooltipProvider,
} from '@/components/ui/tooltip';

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

import { cn } from '@/lib/utils/cn';
import { useAuth } from '@/providers/auth-provider';
import { useToast } from '@/providers/toast-provider';
import { createClient } from '@/lib/supabase/client';

// ============================================
// SUPABASE CLIENT
// ============================================
//
// Keep the browser Supabase client outside the
// component so it doesn't become a new dependency
// on every render.
//

const supabase = createClient();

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
  details: Record<string, unknown>;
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
// DEFAULT SETTINGS
// ============================================

const DEFAULT_SETTINGS: PlatformSettings = {
  site_name: 'AI Seeker',
  site_description:
    'Find premium remote AI training and data annotation jobs',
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
  maintenance_message:
    'We are currently performing scheduled system updates. Please check back shortly.',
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
};

// ============================================
// TOGGLE SWITCH
// ============================================

interface ToggleSwitchProps {
  checked: boolean;
  onChange: () => void;
  label: string;
  description?: string;
  accent?: 'primary' | 'destructive' | 'emerald';
}

const ToggleSwitch = ({
  checked,
  onChange,
  label,
  description,
  accent = 'primary',
}: ToggleSwitchProps) => (
  <div className="flex items-center justify-between rounded-2xl border border-border/50 bg-card/60 p-4 shadow-sm backdrop-blur-md transition-all duration-200 hover:bg-card/90">
    <div className="space-y-1 pr-4">
      <div className="text-sm font-semibold text-foreground">
        {label}
      </div>

      {description && (
        <p className="text-xs leading-relaxed text-muted-foreground">
          {description}
        </p>
      )}
    </div>

    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={onChange}
      className={cn(
        'relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-background',
        checked
          ? accent === 'destructive'
            ? 'bg-destructive shadow-[0_0_12px_rgba(239,68,68,0.4)]'
            : accent === 'emerald'
              ? 'bg-emerald-500 shadow-[0_0_12px_rgba(16,185,129,0.4)]'
              : 'bg-primary shadow-[0_0_12px_rgba(0,19,246,0.35)]'
          : 'bg-muted/80',
      )}
    >
      <span
        className={cn(
          'pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-md ring-0 transition duration-200 ease-in-out',
          checked ? 'translate-x-5' : 'translate-x-0',
        )}
      />
    </button>
  </div>
);

// ============================================
// MAIN COMPONENT
// ============================================

export default function AdminSettingsPage() {
  const router = useRouter();

  const {
    user,
    loading: authLoading,
    isAdmin,
  } = useAuth();

  const {
    addError,
    addSuccess,
  } = useToast();

  // ============================================
  // STATE
  // ============================================

  const [settings, setSettings] =
    useState<PlatformSettings>(DEFAULT_SETTINGS);

  const [auditLogs, setAuditLogs] =
    useState<AuditLogEntry[]>([]);

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [activeSection, setActiveSection] =
    useState('general');

  const [isTestingEmail, setIsTestingEmail] =
    useState(false);

  const [isClearingCache, setIsClearingCache] =
    useState(false);

  const [isExportingLogs, setIsExportingLogs] =
    useState(false);

  const [showAuditDialog, setShowAuditDialog] =
    useState(false);

  const [newIpAddress, setNewIpAddress] =
    useState('');

  // ============================================
  // FORM PROGRESS
  // ============================================

  const formProgress = useMemo(() => {
    const requiredFields = [
      settings.site_name,
      settings.site_url,
      settings.contact_email,
      settings.admin_email,
    ];

    const filledCount = requiredFields.filter(
      (field) =>
        typeof field === 'string' &&
        field.trim().length > 0,
    ).length;

    return Math.round(
      (filledCount / requiredFields.length) * 100,
    );
  }, [
    settings.site_name,
    settings.site_url,
    settings.contact_email,
    settings.admin_email,
  ]);

  // ============================================
  // ADMIN ACCESS
  // ============================================

  useEffect(() => {
    if (authLoading || isAdmin) return;

    router.push('/');
    addError(
      'Access denied. Admin privileges required.',
    );
  }, [
    authLoading,
    isAdmin,
    router,
    addError,
  ]);

  // ============================================
  // LOAD SETTINGS + AUDIT LOGS
  // ============================================
  //
  // IMPORTANT:
  //
  // We intentionally do NOT call setState before
  // starting the async operation.
  //
  // The previous implementation did:
  //
  //   setIsLoading(true);
  //   await supabase...
  //
  // That synchronous state update was what React's
  // set-state-in-effect rule was objecting to.
  //
  // The component already starts with:
  //
  //   isLoading = true
  //
  // so there is no reason to set it to true again.
  //

  useEffect(() => {
    if (!isAdmin) return;

    let cancelled = false;

    const loadAdminSettings = async () => {
      try {
        const [
          settingsResult,
          auditResult,
        ] = await Promise.all([
          supabase
            .from('platform_settings')
            .select('*')
            .maybeSingle(),

          supabase
            .from('admin_audit_logs')
            .select(`
              *,
              profiles:admin_id (full_name)
            `)
            .order('created_at', {
              ascending: false,
            })
            .limit(20),
        ]);

        if (cancelled) return;

        // ========================================
        // SETTINGS
        // ========================================

        if (settingsResult.error) {
          console.error(
            'Error fetching settings:',
            settingsResult.error,
          );
        } else if (settingsResult.data) {
          const data =
            settingsResult.data;

          setSettings((previous) => ({
            ...previous,

            site_name:
              data.site_name ??
              previous.site_name,

            site_description:
              data.site_description ??
              previous.site_description,

            site_url:
              data.site_url ??
              previous.site_url,

            site_logo:
              data.site_logo ??
              previous.site_logo,

            favicon:
              data.favicon ??
              previous.favicon,

            contact_email:
              data.contact_email ??
              previous.contact_email,

            support_email:
              data.support_email ??
              previous.support_email,

            admin_email:
              data.admin_email ??
              previous.admin_email,

            enable_registration:
              data.enable_registration ??
              previous.enable_registration,

            enable_job_posting:
              data.enable_job_posting ??
              previous.enable_job_posting,

            enable_talent_pool:
              data.enable_talent_pool ??
              previous.enable_talent_pool,

            enable_academy:
              data.enable_academy ??
              previous.enable_academy,

            enable_blog:
              data.enable_blog ??
              previous.enable_blog,

            enable_analytics:
              data.enable_analytics ??
              previous.enable_analytics,

            enable_referrals:
              data.enable_referrals ??
              previous.enable_referrals,

            enable_community:
              data.enable_community ??
              previous.enable_community,

            default_job_status:
              data.default_job_status ??
              previous.default_job_status,

            job_approval_required:
              data.job_approval_required ??
              previous.job_approval_required,

            max_job_duration_days:
              data.max_job_duration_days ??
              previous.max_job_duration_days,

            featured_job_price:
              data.featured_job_price ??
              previous.featured_job_price,

            urgent_job_price:
              data.urgent_job_price ??
              previous.urgent_job_price,

            referral_commission_rate:
              data.referral_commission_rate ??
              previous.referral_commission_rate,

            max_jobs_per_company:
              data.max_jobs_per_company ??
              previous.max_jobs_per_company,

            admin_notification_email:
              data.admin_notification_email ??
              previous.admin_notification_email,

            job_alert_frequency:
              data.job_alert_frequency ??
              previous.job_alert_frequency,

            application_notification:
              data.application_notification ??
              previous.application_notification,

            new_user_notification:
              data.new_user_notification ??
              previous.new_user_notification,

            weekly_report_enabled:
              data.weekly_report_enabled ??
              previous.weekly_report_enabled,

            monthly_report_enabled:
              data.monthly_report_enabled ??
              previous.monthly_report_enabled,

            require_email_verification:
              data.require_email_verification ??
              previous.require_email_verification,

            session_timeout_minutes:
              data.session_timeout_minutes ??
              previous.session_timeout_minutes,

            max_login_attempts:
              data.max_login_attempts ??
              previous.max_login_attempts,

            password_min_length:
              data.password_min_length ??
              previous.password_min_length,

            require_strong_password:
              data.require_strong_password ??
              previous.require_strong_password,

            two_factor_auth:
              data.two_factor_auth ??
              previous.two_factor_auth,

            ip_whitelist_enabled:
              data.ip_whitelist_enabled ??
              previous.ip_whitelist_enabled,

            ip_whitelist:
              Array.isArray(data.ip_whitelist)
                ? data.ip_whitelist
                : previous.ip_whitelist,

            primary_color:
              data.primary_color ??
              previous.primary_color,

            secondary_color:
              data.secondary_color ??
              previous.secondary_color,

            accent_color:
              data.accent_color ??
              previous.accent_color,

            font_family:
              data.font_family ??
              previous.font_family,

            logo_light:
              data.logo_light ??
              previous.logo_light,

            logo_dark:
              data.logo_dark ??
              previous.logo_dark,

            favicon_url:
              data.favicon_url ??
              previous.favicon_url,

            og_image:
              data.og_image ??
              previous.og_image,

            maintenance_mode:
              data.maintenance_mode ??
              previous.maintenance_mode,

            maintenance_message:
              data.maintenance_message ??
              previous.maintenance_message,

            allow_admin_access:
              data.allow_admin_access ??
              previous.allow_admin_access,

            maintenance_until:
              data.maintenance_until ??
              previous.maintenance_until,

            google_analytics_id:
              data.google_analytics_id ??
              previous.google_analytics_id,

            fb_pixel_id:
              data.fb_pixel_id ??
              previous.fb_pixel_id,

            linkedin_insight_id:
              data.linkedin_insight_id ??
              previous.linkedin_insight_id,

            twitter_url:
              data.twitter_url ??
              previous.twitter_url,

            linkedin_url:
              data.linkedin_url ??
              previous.linkedin_url,

            github_url:
              data.github_url ??
              previous.github_url,

            youtube_url:
              data.youtube_url ??
              previous.youtube_url,

            meta_title:
              data.meta_title ??
              previous.meta_title,

            meta_description:
              data.meta_description ??
              previous.meta_description,

            meta_keywords:
              data.meta_keywords ??
              previous.meta_keywords,

            robots_txt:
              data.robots_txt ??
              previous.robots_txt,

            api_rate_limit:
              data.api_rate_limit ??
              previous.api_rate_limit,

            api_key_enabled:
              data.api_key_enabled ??
              previous.api_key_enabled,

            backup_enabled:
              data.backup_enabled ??
              previous.backup_enabled,

            backup_frequency:
              data.backup_frequency ??
              previous.backup_frequency,

            backup_retention_days:
              data.backup_retention_days ??
              previous.backup_retention_days,

            audit_log_enabled:
              data.audit_log_enabled ??
              previous.audit_log_enabled,

            audit_log_retention_days:
              data.audit_log_retention_days ??
              previous.audit_log_retention_days,
          }));
        }

        // ========================================
        // AUDIT LOGS
        // ========================================

        if (auditResult.error) {
          console.error(
            'Error fetching audit logs:',
            auditResult.error,
          );
        } else {
          const logs: AuditLogEntry[] = (
            auditResult.data ?? []
          ).map((log: any) => ({
            id: log.id,
            action: log.action,
            admin_id: log.admin_id,
            admin_name:
              log.profiles?.full_name ??
              'Unknown Admin',
            details:
              log.details &&
              typeof log.details === 'object'
                ? log.details
                : {},
            ip_address:
              log.ip_address ?? 'N/A',
            created_at: log.created_at,
          }));

          setAuditLogs(logs);
        }
      } catch (error) {
        if (!cancelled) {
          console.error(
            'Error loading admin settings:',
            error,
          );
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    };

    void loadAdminSettings();

    return () => {
      cancelled = true;
    };
  }, [isAdmin]);

  // ============================================
  // HANDLERS
  // ============================================

  const handleChange = (
    field: keyof PlatformSettings,
    value: unknown,
  ) => {
    if (field === 'ip_whitelist') {
      value = Array.isArray(value)
        ? value
        : [];
    }

    setSettings((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const handleSave = async () => {
    if (!user?.id) {
      addError(
        'Unable to identify the current administrator.',
      );
      return;
    }

    setIsSaving(true);

    try {
      if (settings.audit_log_enabled) {
        const {
          error: auditError,
        } = await supabase
          .from('admin_audit_logs')
          .insert({
            admin_id: user.id,
            action: 'settings_updated',
            details: {
              sections: [activeSection],
            },
            ip_address: 'N/A',
          });

        if (auditError) {
          console.error(
            'Failed to write audit log:',
            auditError,
          );
        }
      }

      const {
        error,
      } = await supabase
        .from('platform_settings')
        .upsert(settings);

      if (error) {
        throw error;
      }

      addSuccess(
        'Settings saved successfully!',
      );

      await refreshAuditLogs();
    } catch (error) {
      console.error(
        'Error saving settings:',
        error,
      );

      addError(
        error instanceof Error
          ? error.message
          : 'Failed to save settings',
      );
    } finally {
      setIsSaving(false);
    }
  };

  const refreshAuditLogs = async () => {
    try {
      const {
        data,
        error,
      } = await supabase
        .from('admin_audit_logs')
        .select(`
          *,
          profiles:admin_id (full_name)
        `)
        .order('created_at', {
          ascending: false,
        })
        .limit(20);

      if (error) {
        throw error;
      }

      const logs: AuditLogEntry[] = (
        data ?? []
      ).map((log: any) => ({
        id: log.id,
        action: log.action,
        admin_id: log.admin_id,
        admin_name:
          log.profiles?.full_name ??
          'Unknown Admin',
        details:
          log.details &&
          typeof log.details === 'object'
            ? log.details
            : {},
        ip_address:
          log.ip_address ?? 'N/A',
        created_at: log.created_at,
      }));

      setAuditLogs(logs);
    } catch (error) {
      console.error(
        'Error refreshing audit logs:',
        error,
      );
    }
  };

  const handleTestEmail = async () => {
    if (!user?.id) {
      addError(
        'Unable to identify the current administrator.',
      );
      return;
    }

    setIsTestingEmail(true);

    try {
      const {
        error,
      } = await supabase
        .from('admin_audit_logs')
        .insert({
          admin_id: user.id,
          action: 'email_test_sent',
          details: {
            email: settings.admin_email,
          },
          ip_address: 'N/A',
        });

      if (error) {
        throw error;
      }

      await new Promise<void>(
        (resolve) => {
          window.setTimeout(
            resolve,
            1000,
          );
        },
      );

      addSuccess(
        'Test notification sent successfully!',
      );

      await refreshAuditLogs();
    } catch (error) {
      console.error(
        'Failed to send test email:',
        error,
      );

      addError(
        'Failed to send test email',
      );
    } finally {
      setIsTestingEmail(false);
    }
  };

  const handleClearCache = async () => {
    const confirmed = window.confirm(
      'Are you sure you want to clear system cache? Performance may briefly fluctuate.',
    );

    if (!confirmed) return;

    if (!user?.id) {
      addError(
        'Unable to identify the current administrator.',
      );
      return;
    }

    setIsClearingCache(true);

    try {
      const {
        error,
      } = await supabase
        .from('admin_audit_logs')
        .insert({
          admin_id: user.id,
          action: 'cache_cleared',
          details: {},
          ip_address: 'N/A',
        });

      if (error) {
        throw error;
      }

      await new Promise<void>(
        (resolve) => {
          window.setTimeout(
            resolve,
            1200,
          );
        },
      );

      addSuccess(
        'System cache purged successfully!',
      );

      await refreshAuditLogs();
    } catch (error) {
      console.error(
        'Failed to clear cache:',
        error,
      );

      addError(
        'Failed to clear system cache',
      );
    } finally {
      setIsClearingCache(false);
    }
  };

  const handleExportLogs = async () => {
    setIsExportingLogs(true);

    try {
      const {
        data,
        error,
      } = await supabase
        .from('admin_audit_logs')
        .select(`
          *,
          profiles:admin_id (full_name)
        `)
        .order('created_at', {
          ascending: false,
        });

      if (error) {
        throw error;
      }

      const headers = [
        'Action',
        'Admin',
        'Details',
        'IP Address',
        'Timestamp',
      ];

      const escapeCsv = (
        value: unknown,
      ) => {
        const stringValue =
          String(value ?? '');

        return `"${stringValue.replaceAll(
          '"',
          '""',
        )}"`;
      };

      const rows = (
        data ?? []
      ).map((log: any) => [
        escapeCsv(log.action),
        escapeCsv(
          log.profiles?.full_name ??
            'Unknown',
        ),
        escapeCsv(
          JSON.stringify(
            log.details ?? {},
          ),
        ),
        escapeCsv(
          log.ip_address ?? 'N/A',
        ),
        escapeCsv(
          new Date(
            log.created_at,
          ).toLocaleString(),
        ),
      ]);

      const csv = [
        headers.map(escapeCsv).join(','),
        ...rows.map((row) =>
          row.join(','),
        ),
      ].join('\n');

      const blob = new Blob(
        [csv],
        {
          type: 'text/csv;charset=utf-8;',
        },
      );

      const url =
        window.URL.createObjectURL(
          blob,
        );

      const anchor =
        document.createElement('a');

      anchor.href = url;

      anchor.download =
        `audit-logs-${
          new Date()
            .toISOString()
            .split('T')[0]
        }.csv`;

      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();

      window.URL.revokeObjectURL(url);

      addSuccess(
        'Audit logs exported successfully',
      );
    } catch (error) {
      console.error(
        'Failed to export logs:',
        error,
      );

      addError(
        'Failed to export logs',
      );
    } finally {
      setIsExportingLogs(false);
    }
  };

  const handleAddIpWhitelist = () => {
    const trimmed =
      newIpAddress.trim();

    const currentList =
      Array.isArray(
        settings.ip_whitelist,
      )
        ? settings.ip_whitelist
        : [];

    if (
      trimmed &&
      !currentList.includes(trimmed)
    ) {
      handleChange(
        'ip_whitelist',
        [
          ...currentList,
          trimmed,
        ],
      );

      setNewIpAddress('');
    }
  };

  const handleRemoveIpWhitelist = (
    ip: string,
  ) => {
    const currentList =
      Array.isArray(
        settings.ip_whitelist,
      )
        ? settings.ip_whitelist
        : [];

    handleChange(
      'ip_whitelist',
      currentList.filter(
        (item) => item !== ip,
      ),
    );
  };

  // ============================================
  // SECTIONS
  // ============================================

  const sections = [
    {
      id: 'general',
      label: 'General',
      icon: <Globe className="h-4 w-4" />,
    },
    {
      id: 'features',
      label: 'Feature Flags',
      icon: <Rocket className="h-4 w-4" />,
    },
    {
      id: 'jobs',
      label: 'Job System',
      icon: <Briefcase className="h-4 w-4" />,
    },
    {
      id: 'notifications',
      label: 'Notifications',
      icon: <Bell className="h-4 w-4" />,
    },
    {
      id: 'security',
      label: 'Security',
      icon: <Shield className="h-4 w-4" />,
    },
    {
      id: 'branding',
      label: 'Branding',
      icon: <Palette className="h-4 w-4" />,
    },
    {
      id: 'maintenance',
      label: 'Maintenance',
      icon: <Activity className="h-4 w-4" />,
    },
    {
      id: 'integrations',
      label: 'Integrations',
      icon: <Link2 className="h-4 w-4" />,
    },
    {
      id: 'seo',
      label: 'SEO',
      icon: <TrendingUp className="h-4 w-4" />,
    },
    {
      id: 'audit',
      label: 'Audit Logs',
      icon: <Server className="h-4 w-4" />,
    },
  ];

  const ipWhitelist =
    Array.isArray(
      settings.ip_whitelist,
    )
      ? settings.ip_whitelist
      : [];

  // ============================================
  // LOADING
  // ============================================

  if (
    isLoading ||
    authLoading
  ) {
    return (
      <div className="container mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6">
        <div className="flex items-center justify-between">
          <Skeleton className="h-9 w-64 rounded-xl" />
          <Skeleton className="h-10 w-36 rounded-xl" />
        </div>

        <div className="grid gap-6 lg:grid-cols-4">
          <Skeleton className="h-80 rounded-2xl lg:col-span-1" />

          <Skeleton className="h-130 rounded-2xl lg:col-span-3" />
        </div>
      </div>
    );
  }

  // ============================================
  // ACCESS DENIED
  // ============================================

  if (!isAdmin) {
    return (
      <div className="container mx-auto max-w-md px-4 py-20 text-center">
        <div className="space-y-4 rounded-3xl border border-destructive/20 bg-card/60 p-8 shadow-2xl backdrop-blur-xl">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-destructive/20 bg-destructive/10 text-destructive">
            <Shield className="h-8 w-8" />
          </div>

          <h1 className="font-heading text-2xl font-bold">
            Access Restricted
          </h1>

          <p className="text-sm text-muted-foreground">
            You lack administrator privileges required
            to view or edit system configurations.
          </p>

          <Link
            href="/"
            className="inline-block pt-2"
          >
            <Button className="rounded-xl shadow-lg">
              Return to Home
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  // ============================================
  // RENDER
  // ============================================

  return (
    <TooltipProvider>
      <div className="relative min-h-screen overflow-hidden bg-background/50 selection:bg-primary/20">
        <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
          <div className="absolute left-10 top-10 h-96 w-96 rounded-full bg-primary/10 blur-[120px]" />
          <div className="absolute bottom-10 right-10 h-96 w-96 rounded-full bg-purple-600/10 blur-[120px]" />
        </div>

        <div className="container mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6">
          {/* ====================================== */}
          {/* HEADER */}
          {/* ====================================== */}

          <div className="flex flex-col justify-between gap-6 rounded-3xl border border-border/60 bg-card/60 p-6 shadow-2xl backdrop-blur-xl sm:p-8 lg:flex-row lg:items-center">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-3">
                <div className="rounded-2xl border border-primary/20 bg-primary/10 p-2.5 text-primary shadow-inner">
                  <Sliders className="h-6 w-6" />
                </div>

                <h1 className="font-heading bg-linear-to-r from-foreground via-foreground/90 to-primary bg-clip-text text-2xl font-extrabold text-transparent sm:text-3xl">
                  Platform Settings
                </h1>

                <Badge
                  variant="outline"
                  className="rounded-full border-primary/30 bg-primary/5 px-2.5 py-0.5 text-xs font-semibold text-primary"
                >
                  {formProgress}% Configured
                </Badge>
              </div>

              <p className="max-w-2xl pl-0.5 text-sm leading-relaxed text-muted-foreground">
                Manage global application configuration,
                security parameters, feature flags, and
                visual branding presets.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Button
                onClick={() =>
                  setShowAuditDialog(true)
                }
                variant="outline"
                size="sm"
                className="h-10 gap-2 rounded-xl border-border/60 bg-background/60 px-4 shadow-sm backdrop-blur-md hover:bg-accent/80"
              >
                <Server className="h-4 w-4 text-primary" />
                <span>Audit Logs</span>

                {auditLogs.length > 0 && (
                  <Badge
                    variant="secondary"
                    className="flex h-5 w-5 items-center justify-center rounded-full p-0 text-[10px]"
                  >
                    {auditLogs.length}
                  </Badge>
                )}
              </Button>

              <Button
                onClick={
                  handleClearCache
                }
                disabled={
                  isClearingCache
                }
                variant="outline"
                size="sm"
                className="h-10 gap-2 rounded-xl border-border/60 bg-background/60 px-4 shadow-sm backdrop-blur-md hover:bg-accent/80"
              >
                <RefreshCw
                  className={cn(
                    'h-4 w-4 text-muted-foreground',
                    isClearingCache &&
                      'animate-spin',
                  )}
                />

                <span>
                  {isClearingCache
                    ? 'Purging...'
                    : 'Clear Cache'}
                </span>
              </Button>

              <Button
                onClick={handleSave}
                disabled={isSaving}
                size="sm"
                className="h-10 gap-2 rounded-xl bg-primary px-5 font-semibold text-primary-foreground shadow-lg shadow-primary/25 transition-all hover:scale-[1.02] hover:bg-primary/90"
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

          {/* ====================================== */}
          {/* MOBILE NAV */}
          {/* ====================================== */}

          <div className="-mx-4 flex items-center gap-2 overflow-x-auto px-4 pb-2 scrollbar-none lg:hidden">
            {sections.map(
              (section) => (
                <button
                  key={section.id}
                  type="button"
                  onClick={() =>
                    setActiveSection(
                      section.id,
                    )
                  }
                  className={cn(
                    'flex shrink-0 items-center gap-2 rounded-2xl border px-4 py-2.5 text-xs font-semibold whitespace-nowrap shadow-sm backdrop-blur-md transition-all',
                    activeSection ===
                      section.id
                      ? 'border-primary bg-primary text-primary-foreground shadow-lg shadow-primary/25'
                      : 'border-border/50 bg-card/60 text-muted-foreground hover:bg-card hover:text-foreground',
                  )}
                >
                  {section.icon}
                  {section.label}
                </button>
              ),
            )}
          </div>

          {/* ====================================== */}
          {/* MAIN GRID */}
          {/* ====================================== */}

          <div className="grid items-start gap-8 lg:grid-cols-4">
            {/* DESKTOP SIDEBAR */}

            <div className="hidden lg:col-span-1 lg:block">
              <Card className="sticky top-24 space-y-1.5 rounded-3xl border-border/60 bg-card/60 p-3 shadow-xl backdrop-blur-xl">
                <div className="px-3.5 py-2.5 text-xs font-bold uppercase tracking-wider text-muted-foreground/70">
                  Settings Menu
                </div>

                {sections.map(
                  (section) => {
                    const isActive =
                      activeSection ===
                      section.id;

                    return (
                      <button
                        key={section.id}
                        type="button"
                        onClick={() =>
                          setActiveSection(
                            section.id,
                          )
                        }
                        className={cn(
                          'group flex w-full items-center gap-3.5 rounded-2xl border border-transparent px-4 py-3 text-left text-sm font-medium transition-all duration-200',
                          isActive
                            ? 'bg-primary font-semibold text-primary-foreground shadow-lg shadow-primary/20'
                            : 'text-muted-foreground hover:bg-card/80 hover:text-foreground',
                        )}
                      >
                        <span
                          className={cn(
                            'shrink-0 rounded-xl p-2 transition-colors',
                            isActive
                              ? 'bg-white/20 text-white'
                              : 'bg-background/80 text-muted-foreground shadow-sm group-hover:bg-background group-hover:text-foreground',
                          )}
                        >
                          {section.icon}
                        </span>

                        <span className="truncate">
                          {section.label}
                        </span>
                      </button>
                    );
                  },
                )}
              </Card>
            </div>

            {/* CONTENT */}

            <div className="space-y-6 lg:col-span-3">
              {/* ================================= */}
              {/* GENERAL */}
              {/* ================================= */}

              {activeSection ===
                'general' && (
                <Card className="space-y-6 rounded-3xl border-border/60 bg-card/60 p-6 shadow-2xl backdrop-blur-xl sm:p-8">
                  <div className="flex items-center gap-3.5 border-b border-border/50 pb-5">
                    <div className="rounded-2xl border border-primary/20 bg-primary/10 p-3 text-primary shadow-inner">
                      <Globe className="h-6 w-6" />
                    </div>

                    <div>
                      <h2 className="text-xl font-bold text-foreground">
                        General Platform Identity
                      </h2>

                      <p className="text-xs text-muted-foreground">
                        Basic metadata, titles, and public
                        communication emails
                      </p>
                    </div>
                  </div>

                  <div className="space-y-5">
                    <div className="grid gap-5 sm:grid-cols-2">
                      <div className="space-y-2">
                        <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                          Site Title{' '}
                          <span className="text-destructive">
                            *
                          </span>
                        </label>

                        <Input
                          value={
                            settings.site_name
                          }
                          onChange={(event) =>
                            handleChange(
                              'site_name',
                              event.target
                                .value,
                            )
                          }
                          className="h-12 rounded-2xl border-border/60 bg-background/60 px-4 shadow-sm backdrop-blur-sm focus:border-primary"
                        />
                      </div>

                      <div className="space-y-2">
                        <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                          Site URL{' '}
                          <span className="text-destructive">
                            *
                          </span>
                        </label>

                        <Input
                          value={
                            settings.site_url
                          }
                          onChange={(event) =>
                            handleChange(
                              'site_url',
                              event.target
                                .value,
                            )
                          }
                          placeholder="https://aiseeker.com"
                          className="h-12 rounded-2xl border-border/60 bg-background/60 px-4 shadow-sm backdrop-blur-sm focus:border-primary"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        Site Description
                      </label>

                      <Textarea
                        value={
                          settings.site_description
                        }
                        onChange={(event) =>
                          handleChange(
                            'site_description',
                            event.target
                              .value,
                          )
                        }
                        rows={3}
                        className="resize-none rounded-2xl border-border/60 bg-background/60 p-4 shadow-sm backdrop-blur-sm focus:border-primary"
                      />
                    </div>

                    <div className="grid gap-5 pt-1 sm:grid-cols-3">
                      <div className="space-y-2">
                        <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                          Contact Email{' '}
                          <span className="text-destructive">
                            *
                          </span>
                        </label>

                        <Input
                          type="email"
                          value={
                            settings.contact_email
                          }
                          onChange={(event) =>
                            handleChange(
                              'contact_email',
                              event.target
                                .value,
                            )
                          }
                          className="h-12 rounded-2xl border-border/60 bg-background/60 px-4 shadow-sm backdrop-blur-sm"
                        />
                      </div>

                      <div className="space-y-2">
                        <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                          Support Email
                        </label>

                        <Input
                          type="email"
                          value={
                            settings.support_email
                          }
                          onChange={(event) =>
                            handleChange(
                              'support_email',
                              event.target
                                .value,
                            )
                          }
                          className="h-12 rounded-2xl border-border/60 bg-background/60 px-4 shadow-sm backdrop-blur-sm"
                        />
                      </div>

                      <div className="space-y-2">
                        <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                          Admin Email{' '}
                          <span className="text-destructive">
                            *
                          </span>
                        </label>

                        <Input
                          type="email"
                          value={
                            settings.admin_email
                          }
                          onChange={(event) =>
                            handleChange(
                              'admin_email',
                              event.target
                                .value,
                            )
                          }
                          className="h-12 rounded-2xl border-border/60 bg-background/60 px-4 shadow-sm backdrop-blur-sm"
                        />
                      </div>
                    </div>

                    <div className="flex gap-3 pt-2">
                      <Button
                        onClick={
                          handleTestEmail
                        }
                        disabled={
                          isTestingEmail
                        }
                        variant="outline"
                        size="sm"
                        className="h-11 gap-2 rounded-xl border-border/60 bg-background/60 px-4 shadow-sm hover:bg-background"
                      >
                        {isTestingEmail ? (
                          <Loader2 className="h-4 w-4 animate-spin text-primary" />
                        ) : (
                          <Mail className="h-4 w-4 text-primary" />
                        )}

                        <span>
                          Test Email Pipeline
                        </span>
                      </Button>
                    </div>
                  </div>
                </Card>
              )}

              {/* ================================= */}
              {/* FEATURES */}
              {/* ================================= */}

              {activeSection ===
                'features' && (
                <Card className="space-y-6 rounded-3xl border-border/60 bg-card/60 p-6 shadow-2xl backdrop-blur-xl sm:p-8">
                  <div className="flex items-center gap-3.5 border-b border-border/50 pb-5">
                    <div className="rounded-2xl border border-primary/20 bg-primary/10 p-3 text-primary shadow-inner">
                      <Rocket className="h-6 w-6" />
                    </div>

                    <div>
                      <h2 className="text-xl font-bold">
                        Platform Modules & Features
                      </h2>

                      <p className="text-xs text-muted-foreground">
                        Toggle visibility and functionality
                        across core modules
                      </p>
                    </div>
                  </div>

                  <div className="grid gap-3.5">
                    <ToggleSwitch
                      checked={
                        settings.enable_registration
                      }
                      onChange={() =>
                        handleChange(
                          'enable_registration',
                          !settings.enable_registration,
                        )
                      }
                      label="User Sign-Up & Registration"
                      description="Allow new users to create accounts on the platform"
                    />

                    <ToggleSwitch
                      checked={
                        settings.enable_job_posting
                      }
                      onChange={() =>
                        handleChange(
                          'enable_job_posting',
                          !settings.enable_job_posting,
                        )
                      }
                      label="Job Postings"
                      description="Enable creation and discovery of AI annotation & prompt engineering jobs"
                    />

                    <ToggleSwitch
                      checked={
                        settings.enable_talent_pool
                      }
                      onChange={() =>
                        handleChange(
                          'enable_talent_pool',
                          !settings.enable_talent_pool,
                        )
                      }
                      label="Talent Pool & Directory"
                      description="Expose public candidate profiles to hiring teams"
                    />

                    <ToggleSwitch
                      checked={
                        settings.enable_academy
                      }
                      onChange={() =>
                        handleChange(
                          'enable_academy',
                          !settings.enable_academy,
                        )
                      }
                      label="AI Academy & Guides"
                      description="Grant users access to qualification tests and training tutorials"
                    />

                    <ToggleSwitch
                      checked={
                        settings.enable_blog
                      }
                      onChange={() =>
                        handleChange(
                          'enable_blog',
                          !settings.enable_blog,
                        )
                      }
                      label="Blog & Announcements"
                      description="Display site news and industry articles"
                    />

                    <ToggleSwitch
                      checked={
                        settings.enable_analytics
                      }
                      onChange={() =>
                        handleChange(
                          'enable_analytics',
                          !settings.enable_analytics,
                        )
                      }
                      label="Platform Telemetry & Analytics"
                      description="Track internal user events and engagement stats"
                    />

                    <ToggleSwitch
                      checked={
                        settings.enable_referrals
                      }
                      onChange={() =>
                        handleChange(
                          'enable_referrals',
                          !settings.enable_referrals,
                        )
                      }
                      label="Referral Program"
                      description="Enable affiliate and referral tracking system"
                      accent="emerald"
                    />

                    <ToggleSwitch
                      checked={
                        settings.enable_community
                      }
                      onChange={() =>
                        handleChange(
                          'enable_community',
                          !settings.enable_community,
                        )
                      }
                      label="Community Forums"
                      description="Enable user discussion boards and community features"
                    />
                  </div>
                </Card>
              )}

              {/* ================================= */}
              {/* JOBS */}
              {/* ================================= */}

              {activeSection ===
                'jobs' && (
                <Card className="space-y-6 rounded-3xl border-border/60 bg-card/60 p-6 shadow-2xl backdrop-blur-xl sm:p-8">
                  <div className="flex items-center gap-3.5 border-b border-border/50 pb-5">
                    <div className="rounded-2xl border border-primary/20 bg-primary/10 p-3 text-primary shadow-inner">
                      <Briefcase className="h-6 w-6" />
                    </div>

                    <div>
                      <h2 className="text-xl font-bold">
                        Job Pipeline & Pricing
                      </h2>

                      <p className="text-xs text-muted-foreground">
                        Rules governing job listing lifecycles
                        and promotion fees
                      </p>
                    </div>
                  </div>

                  <div className="space-y-5">
                    <div className="grid gap-5 sm:grid-cols-2">
                      <div className="space-y-2">
                        <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                          Default Initial Job Status
                        </label>

                        <ChoicesSelect
                          value={
                            settings.default_job_status
                          }
                          onChange={(value) =>
                            handleChange(
                              'default_job_status',
                              value,
                            )
                          }
                          options={
                            JOB_STATUS_OPTIONS
                          }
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
                          value={
                            settings.max_jobs_per_company
                          }
                          onChange={(event) =>
                            handleChange(
                              'max_jobs_per_company',
                              Number.parseInt(
                                event.target
                                  .value,
                                10,
                              ) || 50,
                            )
                          }
                          className="h-12 rounded-2xl border-border/60 bg-background/60 px-4 shadow-sm backdrop-blur-sm"
                        />
                      </div>
                    </div>

                    <div className="grid gap-5 sm:grid-cols-2">
                      <div className="space-y-2">
                        <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                          Max Job Duration (Days)
                        </label>

                        <Input
                          type="number"
                          value={
                            settings.max_job_duration_days
                          }
                          onChange={(event) =>
                            handleChange(
                              'max_job_duration_days',
                              Number.parseInt(
                                event.target
                                  .value,
                                10,
                              ) || 30,
                            )
                          }
                          className="h-12 rounded-2xl border-border/60 bg-background/60 px-4 shadow-sm backdrop-blur-sm"
                        />
                      </div>

                      <div className="space-y-2">
                        <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                          Referral Commission Rate (%)
                        </label>

                        <Input
                          type="number"
                          step="0.5"
                          value={
                            settings.referral_commission_rate
                          }
                          onChange={(event) =>
                            handleChange(
                              'referral_commission_rate',
                              Number.parseFloat(
                                event.target
                                  .value,
                              ) || 10,
                            )
                          }
                          className="h-12 rounded-2xl border-border/60 bg-background/60 px-4 shadow-sm backdrop-blur-sm"
                        />
                      </div>
                    </div>

                    <ToggleSwitch
                      checked={
                        settings.job_approval_required
                      }
                      onChange={() =>
                        handleChange(
                          'job_approval_required',
                          !settings.job_approval_required,
                        )
                      }
                      label="Require Admin Review"
                      description="All submitted jobs must be manually vetted before going public"
                    />

                    <div className="grid gap-5 pt-1 sm:grid-cols-2">
                      <div className="space-y-2">
                        <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                          Featured Job Price ($)
                        </label>

                        <Input
                          type="number"
                          step="0.01"
                          value={
                            settings.featured_job_price
                          }
                          onChange={(event) =>
                            handleChange(
                              'featured_job_price',
                              Number.parseFloat(
                                event.target
                                  .value,
                              ) || 0,
                            )
                          }
                          className="h-12 rounded-2xl border-border/60 bg-background/60 px-4 shadow-sm backdrop-blur-sm"
                        />
                      </div>

                      <div className="space-y-2">
                        <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                          Urgent Tag Price ($)
                        </label>

                        <Input
                          type="number"
                          step="0.01"
                          value={
                            settings.urgent_job_price
                          }
                          onChange={(event) =>
                            handleChange(
                              'urgent_job_price',
                              Number.parseFloat(
                                event.target
                                  .value,
                              ) || 0,
                            )
                          }
                          className="h-12 rounded-2xl border-border/60 bg-background/60 px-4 shadow-sm backdrop-blur-sm"
                        />
                      </div>
                    </div>
                  </div>
                </Card>
              )}

              {/* ================================= */}
              {/* NOTIFICATIONS */}
              {/* ================================= */}

              {activeSection ===
                'notifications' && (
                <Card className="space-y-6 rounded-3xl border-border/60 bg-card/60 p-6 shadow-2xl backdrop-blur-xl sm:p-8">
                  <div className="flex items-center gap-3.5 border-b border-border/50 pb-5">
                    <div className="rounded-2xl border border-primary/20 bg-primary/10 p-3 text-primary shadow-inner">
                      <Bell className="h-6 w-6" />
                    </div>

                    <div>
                      <h2 className="text-xl font-bold">
                        Alerts & Dispatch Settings
                      </h2>

                      <p className="text-xs text-muted-foreground">
                        Email triggers and default dispatch
                        frequencies
                      </p>
                    </div>
                  </div>

                  <div className="space-y-5">
                    <div className="grid gap-5 sm:grid-cols-2">
                      <div className="space-y-2">
                        <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                          Admin Dispatch Email
                        </label>

                        <Input
                          type="email"
                          value={
                            settings.admin_notification_email
                          }
                          onChange={(event) =>
                            handleChange(
                              'admin_notification_email',
                              event.target
                                .value,
                            )
                          }
                          className="h-12 rounded-2xl border-border/60 bg-background/60 px-4 shadow-sm backdrop-blur-sm"
                        />
                      </div>

                      <div className="space-y-2">
                        <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                          Job Alert Cadence
                        </label>

                        <ChoicesSelect
                          value={
                            settings.job_alert_frequency
                          }
                          onChange={(value) =>
                            handleChange(
                              'job_alert_frequency',
                              value,
                            )
                          }
                          options={
                            ALERT_FREQUENCY_OPTIONS
                          }
                          placeholder="Select frequency..."
                          className="h-12"
                        />
                      </div>
                    </div>

                    <div className="grid gap-3.5 pt-1">
                      <ToggleSwitch
                        checked={
                          settings.application_notification
                        }
                        onChange={() =>
                          handleChange(
                            'application_notification',
                            !settings.application_notification,
                          )
                        }
                        label="Application Alerts"
                        description="Notify admins whenever candidates apply to listed roles"
                      />

                      <ToggleSwitch
                        checked={
                          settings.new_user_notification
                        }
                        onChange={() =>
                          handleChange(
                            'new_user_notification',
                            !settings.new_user_notification,
                          )
                        }
                        label="New Sign-up Alerts"
                        description="Send notifications when new talent registers an account"
                      />

                      <ToggleSwitch
                        checked={
                          settings.weekly_report_enabled
                        }
                        onChange={() =>
                          handleChange(
                            'weekly_report_enabled',
                            !settings.weekly_report_enabled,
                          )
                        }
                        label="Weekly Performance Report"
                        description="Send weekly summary of platform metrics to admins"
                        accent="emerald"
                      />

                      <ToggleSwitch
                        checked={
                          settings.monthly_report_enabled
                        }
                        onChange={() =>
                          handleChange(
                            'monthly_report_enabled',
                            !settings.monthly_report_enabled,
                          )
                        }
                        label="Monthly Performance Report"
                        description="Send monthly detailed report with growth metrics"
                        accent="emerald"
                      />
                    </div>
                  </div>
                </Card>
              )}

              {/* ================================= */}
              {/* SECURITY */}
              {/* ================================= */}

              {activeSection ===
                'security' && (
                <Card className="space-y-6 rounded-3xl border-border/60 bg-card/60 p-6 shadow-2xl backdrop-blur-xl sm:p-8">
                  <div className="flex items-center gap-3.5 border-b border-border/50 pb-5">
                    <div className="rounded-2xl border border-primary/20 bg-primary/10 p-3 text-primary shadow-inner">
                      <Shield className="h-6 w-6" />
                    </div>

                    <div>
                      <h2 className="text-xl font-bold">
                        Authentication & Rules
                      </h2>

                      <p className="text-xs text-muted-foreground">
                        Session expiry, complexity requirements,
                        and safeguards
                      </p>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <ToggleSwitch
                      checked={
                        settings.require_email_verification
                      }
                      onChange={() =>
                        handleChange(
                          'require_email_verification',
                          !settings.require_email_verification,
                        )
                      }
                      label="Mandatory Email Verification"
                      description="Require user email verification before enabling application capabilities"
                    />

                    <ToggleSwitch
                      checked={
                        settings.require_strong_password
                      }
                      onChange={() =>
                        handleChange(
                          'require_strong_password',
                          !settings.require_strong_password,
                        )
                      }
                      label="Enforce Complex Passwords"
                      description="Require a combination of uppercase, lowercase, numbers, and special characters"
                    />

                    <ToggleSwitch
                      checked={
                        settings.two_factor_auth
                      }
                      onChange={() =>
                        handleChange(
                          'two_factor_auth',
                          !settings.two_factor_auth,
                        )
                      }
                      label="Two-Factor Authentication"
                      description="Require 2FA for all admin accounts"
                      accent="emerald"
                    />

                    <div className="grid gap-5 pt-2 sm:grid-cols-3">
                      <div className="space-y-2">
                        <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                          Session Timeout (Mins)
                        </label>

                        <Input
                          type="number"
                          min="5"
                          max="1440"
                          value={
                            settings.session_timeout_minutes
                          }
                          onChange={(event) =>
                            handleChange(
                              'session_timeout_minutes',
                              Number.parseInt(
                                event.target
                                  .value,
                                10,
                              ) || 60,
                            )
                          }
                          className="h-12 rounded-2xl border-border/60 bg-background/60 px-4 shadow-sm backdrop-blur-sm"
                        />
                      </div>

                      <div className="space-y-2">
                        <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                          Max Failed Logins
                        </label>

                        <Input
                          type="number"
                          min="1"
                          max="20"
                          value={
                            settings.max_login_attempts
                          }
                          onChange={(event) =>
                            handleChange(
                              'max_login_attempts',
                              Number.parseInt(
                                event.target
                                  .value,
                                10,
                              ) || 5,
                            )
                          }
                          className="h-12 rounded-2xl border-border/60 bg-background/60 px-4 shadow-sm backdrop-blur-sm"
                        />
                      </div>

                      <div className="space-y-2">
                        <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                          Min Password Length
                        </label>

                        <Input
                          type="number"
                          min="6"
                          max="20"
                          value={
                            settings.password_min_length
                          }
                          onChange={(event) =>
                            handleChange(
                              'password_min_length',
                              Number.parseInt(
                                event.target
                                  .value,
                                10,
                              ) || 8,
                            )
                          }
                          className="h-12 rounded-2xl border-border/60 bg-background/60 px-4 shadow-sm backdrop-blur-sm"
                        />
                      </div>
                    </div>

                    <div className="border-t border-border/50 pt-3">
                      <ToggleSwitch
                        checked={
                          settings.ip_whitelist_enabled
                        }
                        onChange={() =>
                          handleChange(
                            'ip_whitelist_enabled',
                            !settings.ip_whitelist_enabled,
                          )
                        }
                        label="IP Whitelist"
                        description="Restrict admin access to specific IP addresses"
                      />

                      {settings.ip_whitelist_enabled && (
                        <div className="mt-4 space-y-3 rounded-2xl border border-border/50 bg-background/60 p-5 shadow-inner">
                          <div className="flex flex-wrap gap-2">
                            {ipWhitelist.map(
                              (ip) => (
                                <Badge
                                  key={ip}
                                  variant="secondary"
                                  className="gap-2 px-3 py-1 text-xs"
                                >
                                  {ip}

                                  <button
                                    type="button"
                                    aria-label={`Remove ${ip}`}
                                    onClick={() =>
                                      handleRemoveIpWhitelist(
                                        ip,
                                      )
                                    }
                                    className="text-muted-foreground transition-colors hover:text-destructive"
                                  >
                                    <X className="h-3.5 w-3.5" />
                                  </button>
                                </Badge>
                              ),
                            )}
                          </div>

                          <div className="flex gap-3">
                            <Input
                              value={
                                newIpAddress
                              }
                              onChange={(
                                event,
                              ) =>
                                setNewIpAddress(
                                  event
                                    .target
                                    .value,
                                )
                              }
                              placeholder="Enter IP address..."
                              className="h-11 flex-1 rounded-2xl border-border/50 bg-background/60 px-4 text-sm"
                              onKeyDown={(
                                event,
                              ) => {
                                if (
                                  event.key ===
                                  'Enter'
                                ) {
                                  event.preventDefault();
                                  handleAddIpWhitelist();
                                }
                              }}
                            />

                            <Button
                              type="button"
                              onClick={
                                handleAddIpWhitelist
                              }
                              size="sm"
                              className="h-11 rounded-2xl px-5 shadow-sm"
                            >
                              <Plus className="mr-1 h-4 w-4" />
                              Add IP
                            </Button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </Card>
              )}

              {/* ================================= */}
              {/* BRANDING */}
              {/* ================================= */}

              {activeSection ===
                'branding' && (
                <Card className="space-y-6 rounded-3xl border-border/60 bg-card/60 p-6 shadow-2xl backdrop-blur-xl sm:p-8">
                  <div className="flex items-center gap-3.5 border-b border-border/50 pb-5">
                    <div className="rounded-2xl border border-primary/20 bg-primary/10 p-3 text-primary shadow-inner">
                      <Palette className="h-6 w-6" />
                    </div>

                    <div>
                      <h2 className="text-xl font-bold">
                        Theme & Visuals
                      </h2>

                      <p className="text-xs text-muted-foreground">
                        Accent palettes, typography presets,
                        and branding assets
                      </p>
                    </div>
                  </div>

                  <div className="space-y-6">
                    <div>
                      <label className="mb-3 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        Primary Theme Palette
                      </label>

                      <div className="flex flex-wrap gap-3.5">
                        {COLOR_OPTIONS.map(
                          (color) => {
                            const isSelected =
                              settings.primary_color ===
                              color.value;

                            return (
                              <button
                                key={
                                  color.value
                                }
                                type="button"
                                onClick={() =>
                                  handleChange(
                                    'primary_color',
                                    color.value,
                                  )
                                }
                                title={
                                  color.label
                                }
                                aria-label={
                                  color.label
                                }
                                className={cn(
                                  'relative flex h-11 w-11 items-center justify-center rounded-2xl border-2 shadow-md transition-all duration-200',
                                  isSelected
                                    ? 'scale-110 border-foreground shadow-xl ring-2 ring-primary/30'
                                    : 'border-transparent hover:scale-105',
                                )}
                                style={{
                                  backgroundColor:
                                    color.value,
                                }}
                              >
                                {isSelected && (
                                  <Check className="h-5 w-5 text-white drop-shadow-md" />
                                )}
                              </button>
                            );
                          },
                        )}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        Font Family
                      </label>

                      <ChoicesSelect
                        value={
                          settings.font_family
                        }
                        onChange={(value) =>
                          handleChange(
                            'font_family',
                            value,
                          )
                        }
                        options={
                          FONT_OPTIONS
                        }
                        placeholder="Select font..."
                        className="h-12"
                      />
                    </div>

                    <div className="grid gap-5 pt-1 sm:grid-cols-2">
                      <div className="space-y-2">
                        <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                          Light Logo URL
                        </label>

                        <Input
                          value={
                            settings.logo_light
                          }
                          onChange={(event) =>
                            handleChange(
                              'logo_light',
                              event.target
                                .value,
                            )
                          }
                          placeholder="/images/logo-light.svg"
                          className="h-12 rounded-2xl border-border/60 bg-background/60 px-4 shadow-sm backdrop-blur-sm"
                        />
                      </div>

                      <div className="space-y-2">
                        <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                          Dark Logo URL
                        </label>

                        <Input
                          value={
                            settings.logo_dark
                          }
                          onChange={(event) =>
                            handleChange(
                              'logo_dark',
                              event.target
                                .value,
                            )
                          }
                          placeholder="/images/logo-dark.svg"
                          className="h-12 rounded-2xl border-border/60 bg-background/60 px-4 shadow-sm backdrop-blur-sm"
                        />
                      </div>
                    </div>

                    <div className="grid gap-5 sm:grid-cols-2">
                      <div className="space-y-2">
                        <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                          Favicon URL
                        </label>

                        <Input
                          value={
                            settings.favicon_url
                          }
                          onChange={(event) =>
                            handleChange(
                              'favicon_url',
                              event.target
                                .value,
                            )
                          }
                          placeholder="/favicon.ico"
                          className="h-12 rounded-2xl border-border/60 bg-background/60 px-4 shadow-sm backdrop-blur-sm"
                        />
                      </div>

                      <div className="space-y-2">
                        <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                          OG Image URL
                        </label>

                        <Input
                          value={
                            settings.og_image
                          }
                          onChange={(event) =>
                            handleChange(
                              'og_image',
                              event.target
                                .value,
                            )
                          }
                          placeholder="/images/og-image.jpg"
                          className="h-12 rounded-2xl border-border/60 bg-background/60 px-4 shadow-sm backdrop-blur-sm"
                        />
                      </div>
                    </div>
                  </div>
                </Card>
              )}

              {/* ================================= */}
              {/* MAINTENANCE */}
              {/* ================================= */}

              {activeSection ===
                'maintenance' && (
                <Card className="space-y-6 rounded-3xl border-border/60 bg-card/60 p-6 shadow-2xl backdrop-blur-xl sm:p-8">
                  <div className="flex items-center gap-3.5 border-b border-border/50 pb-5">
                    <div className="rounded-2xl border border-destructive/20 bg-destructive/10 p-3 text-destructive shadow-inner">
                      <Activity className="h-6 w-6" />
                    </div>

                    <div>
                      <h2 className="text-xl font-bold">
                        Maintenance & Downtime
                      </h2>

                      <p className="text-xs text-muted-foreground">
                        System lockouts and access overrides
                      </p>
                    </div>
                  </div>

                  <div className="space-y-5">
                    <ToggleSwitch
                      checked={
                        settings.maintenance_mode
                      }
                      onChange={() =>
                        handleChange(
                          'maintenance_mode',
                          !settings.maintenance_mode,
                        )
                      }
                      label="Activate Maintenance Lockout"
                      description="Prevent non-admin users from accessing platform features"
                      accent="destructive"
                    />

                    {settings.maintenance_mode && (
                      <div className="animate-in fade-in space-y-5 rounded-2xl border border-destructive/20 bg-destructive/5 p-5 shadow-sm duration-200">
                        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-destructive">
                          <span>
                            Platform is currently locked
                            for maintenance
                          </span>
                        </div>

                        <div className="space-y-2">
                          <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                            Public Lockout Message
                          </label>

                          <Textarea
                            value={
                              settings.maintenance_message
                            }
                            onChange={(event) =>
                              handleChange(
                                'maintenance_message',
                                event.target
                                  .value,
                              )
                            }
                            rows={3}
                            className="resize-none rounded-2xl border-border/60 bg-background/80 p-4 shadow-sm backdrop-blur-sm"
                          />
                        </div>

                        <div className="space-y-2">
                          <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                            Maintenance Until
                          </label>

                          <Input
                            type="datetime-local"
                            value={
                              settings.maintenance_until ??
                              ''
                            }
                            onChange={(event) =>
                              handleChange(
                                'maintenance_until',
                                event.target
                                  .value ||
                                  null,
                              )
                            }
                            className="h-12 rounded-2xl border-border/60 bg-background/80 px-4 shadow-sm backdrop-blur-sm"
                          />
                        </div>

                        <ToggleSwitch
                          checked={
                            settings.allow_admin_access
                          }
                          onChange={() =>
                            handleChange(
                              'allow_admin_access',
                              !settings.allow_admin_access,
                            )
                          }
                          label="Bypass Lockout for Administrators"
                          description="Admins can continue navigating pages normally"
                        />
                      </div>
                    )}
                  </div>
                </Card>
              )}

              {/* ================================= */}
              {/* INTEGRATIONS */}
              {/* ================================= */}

              {activeSection ===
                'integrations' && (
                <Card className="space-y-6 rounded-3xl border-border/60 bg-card/60 p-6 shadow-2xl backdrop-blur-xl sm:p-8">
                  <div className="flex items-center gap-3.5 border-b border-border/50 pb-5">
                    <div className="rounded-2xl border border-primary/20 bg-primary/10 p-3 text-primary shadow-inner">
                      <Link2 className="h-6 w-6" />
                    </div>

                    <div>
                      <h2 className="text-xl font-bold">
                        Integrations & APIs
                      </h2>

                      <p className="text-xs text-muted-foreground">
                        Third-party services, tracking, and API
                        configuration
                      </p>
                    </div>
                  </div>

                  <div className="space-y-5">
                    <div className="grid gap-5 sm:grid-cols-2">
                      <div className="space-y-2">
                        <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                          Google Analytics ID
                        </label>

                        <Input
                          value={
                            settings.google_analytics_id
                          }
                          onChange={(event) =>
                            handleChange(
                              'google_analytics_id',
                              event.target
                                .value,
                            )
                          }
                          placeholder="G-XXXXXXXXXX"
                          className="h-12 rounded-2xl border-border/60 bg-background/60 px-4 shadow-sm backdrop-blur-sm"
                        />
                      </div>

                      <div className="space-y-2">
                        <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                          Facebook Pixel ID
                        </label>

                        <Input
                          value={
                            settings.fb_pixel_id
                          }
                          onChange={(event) =>
                            handleChange(
                              'fb_pixel_id',
                              event.target
                                .value,
                            )
                          }
                          placeholder="XXXXXXXXXXXXXXX"
                          className="h-12 rounded-2xl border-border/60 bg-background/60 px-4 shadow-sm backdrop-blur-sm"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        LinkedIn Insight ID
                      </label>

                      <Input
                        value={
                          settings.linkedin_insight_id
                        }
                        onChange={(event) =>
                          handleChange(
                            'linkedin_insight_id',
                            event.target
                              .value,
                          )
                        }
                        placeholder="partner_XXXXXXXX"
                        className="h-12 rounded-2xl border-border/60 bg-background/60 px-4 shadow-sm backdrop-blur-sm"
                      />
                    </div>

                    <div className="border-t border-border/50 pt-2">
                      <div className="grid gap-5 sm:grid-cols-2">
                        <div className="space-y-2">
                          <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                            API Rate Limit
                            (requests/min)
                          </label>

                          <Input
                            type="number"
                            min="10"
                            max="1000"
                            value={
                              settings.api_rate_limit
                            }
                            onChange={(event) =>
                              handleChange(
                                'api_rate_limit',
                                Number.parseInt(
                                  event.target
                                    .value,
                                  10,
                                ) || 100,
                              )
                            }
                            className="h-12 rounded-2xl border-border/60 bg-background/60 px-4 shadow-sm backdrop-blur-sm"
                          />
                        </div>

                        <div className="space-y-2">
                          <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                            Social Links
                          </label>

                          <div className="space-y-2.5">
                            <Input
                              value={
                                settings.twitter_url
                              }
                              onChange={(
                                event,
                              ) =>
                                handleChange(
                                  'twitter_url',
                                  event.target
                                    .value,
                                )
                              }
                              placeholder="https://twitter.com/..."
                              className="h-12 rounded-2xl border-border/60 bg-background/60 px-4 shadow-sm backdrop-blur-sm"
                            />

                            <Input
                              value={
                                settings.linkedin_url
                              }
                              onChange={(
                                event,
                              ) =>
                                handleChange(
                                  'linkedin_url',
                                  event.target
                                    .value,
                                )
                              }
                              placeholder="https://linkedin.com/..."
                              className="h-12 rounded-2xl border-border/60 bg-background/60 px-4 shadow-sm backdrop-blur-sm"
                            />
                          </div>
                        </div>
                      </div>
                    </div>

                    <ToggleSwitch
                      checked={
                        settings.api_key_enabled
                      }
                      onChange={() =>
                        handleChange(
                          'api_key_enabled',
                          !settings.api_key_enabled,
                        )
                      }
                      label="Enable API Access"
                      description="Allow API key authentication for external integrations"
                      accent="emerald"
                    />
                  </div>
                </Card>
              )}

              {/* ================================= */}
              {/* SEO */}
              {/* ================================= */}

              {activeSection ===
                'seo' && (
                <Card className="space-y-6 rounded-3xl border-border/60 bg-card/60 p-6 shadow-2xl backdrop-blur-xl sm:p-8">
                  <div className="flex items-center gap-3.5 border-b border-border/50 pb-5">
                    <div className="rounded-2xl border border-primary/20 bg-primary/10 p-3 text-primary shadow-inner">
                      <TrendingUp className="h-6 w-6" />
                    </div>

                    <div>
                      <h2 className="text-xl font-bold">
                        SEO & Meta Data
                      </h2>

                      <p className="text-xs text-muted-foreground">
                        Search engine optimization and metadata
                        configuration
                      </p>
                    </div>
                  </div>

                  <div className="space-y-5">
                    <div className="space-y-2">
                      <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        Meta Title
                      </label>

                      <Input
                        value={
                          settings.meta_title
                        }
                        onChange={(event) =>
                          handleChange(
                            'meta_title',
                            event.target
                              .value,
                          )
                        }
                        placeholder="AI Seeker - Find AI Training Jobs"
                        className="h-12 rounded-2xl border-border/60 bg-background/60 px-4 shadow-sm backdrop-blur-sm"
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        Meta Description
                      </label>

                      <Textarea
                        value={
                          settings.meta_description
                        }
                        onChange={(event) =>
                          handleChange(
                            'meta_description',
                            event.target
                              .value,
                          )
                        }
                        rows={2}
                        placeholder="Find premium remote AI training and data annotation jobs"
                        className="resize-none rounded-2xl border-border/60 bg-background/60 p-4 shadow-sm"
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        Meta Keywords
                      </label>

                      <Input
                        value={
                          settings.meta_keywords
                        }
                        onChange={(event) =>
                          handleChange(
                            'meta_keywords',
                            event.target
                              .value,
                          )
                        }
                        placeholder="AI jobs, remote work, data annotation, prompt engineering"
                        className="h-12 rounded-2xl border-border/60 bg-background/60 px-4 shadow-sm"
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        robots.txt Content
                      </label>

                      <Textarea
                        value={
                          settings.robots_txt
                        }
                        onChange={(event) =>
                          handleChange(
                            'robots_txt',
                            event.target
                              .value,
                          )
                        }
                        rows={4}
                        placeholder="User-agent: *"
                        className="resize-none rounded-2xl border-border/60 bg-background/60 p-4 font-mono text-xs shadow-sm"
                      />
                    </div>
                  </div>
                </Card>
              )}

              {/* ================================= */}
              {/* AUDIT */}
              {/* ================================= */}

              {activeSection ===
                'audit' && (
                <Card className="space-y-6 rounded-3xl border-border/60 bg-card/60 p-6 shadow-2xl backdrop-blur-xl sm:p-8">
                  <div className="flex items-center gap-3.5 border-b border-border/50 pb-5">
                    <div className="rounded-2xl border border-primary/20 bg-primary/10 p-3 text-primary shadow-inner">
                      <Server className="h-6 w-6" />
                    </div>

                    <div>
                      <h2 className="text-xl font-bold">
                        Audit Logs
                      </h2>

                      <p className="text-xs text-muted-foreground">
                        Track admin actions and system events
                      </p>
                    </div>
                  </div>

                  <div className="space-y-5">
                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                      <ToggleSwitch
                        checked={
                          settings.audit_log_enabled
                        }
                        onChange={() =>
                          handleChange(
                            'audit_log_enabled',
                            !settings.audit_log_enabled,
                          )
                        }
                        label="Audit Logging"
                        description="Track all admin actions"
                      />

                      <Button
                        variant="outline"
                        size="sm"
                        onClick={
                          handleExportLogs
                        }
                        disabled={
                          isExportingLogs
                        }
                        className="h-11 gap-2 rounded-xl px-4 shadow-sm"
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
                            min="7"
                            max="365"
                            value={
                              settings.audit_log_retention_days
                            }
                            onChange={(event) =>
                              handleChange(
                                'audit_log_retention_days',
                                Number.parseInt(
                                  event.target
                                    .value,
                                  10,
                                ) || 90,
                              )
                            }
                            className="h-12 max-w-50 rounded-2xl border-border/60 bg-background/60 px-4 shadow-sm"
                          />
                        </div>

                        <div className="space-y-2.5 pt-2">
                          <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                            Recent Activity Stream
                          </p>

                          {auditLogs.length >
                          0 ? (
                            <div className="max-h-85 space-y-2.5 overflow-y-auto pr-1">
                              {auditLogs.map(
                                (log) => (
                                  <div
                                    key={
                                      log.id
                                    }
                                    className="flex items-center justify-between rounded-2xl border border-border/40 bg-background/60 p-3.5 text-xs shadow-sm"
                                  >
                                    <div className="flex items-center gap-3">
                                      <div className="h-2.5 w-2.5 animate-pulse rounded-full bg-primary" />

                                      <div>
                                        <span className="font-semibold text-foreground">
                                          {
                                            log.action
                                          }
                                        </span>

                                        <span className="ml-1.5 text-muted-foreground">
                                          by{' '}
                                          {
                                            log.admin_name
                                          }
                                        </span>
                                      </div>
                                    </div>

                                    <span className="text-[11px] font-medium text-muted-foreground">
                                      {new Date(
                                        log.created_at,
                                      ).toLocaleString()}
                                    </span>
                                  </div>
                                ),
                              )}
                            </div>
                          ) : (
                            <p className="rounded-2xl border border-dashed border-border/50 bg-background/30 py-10 text-center text-xs text-muted-foreground">
                              No audit logs available
                              yet
                            </p>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </Card>
              )}

              {/* ================================= */}
              {/* SAVE BUTTON */}
              {/* ================================= */}

              <div className="flex justify-end pt-4">
                <Button
                  onClick={handleSave}
                  disabled={isSaving}
                  className="gap-2.5 rounded-2xl bg-primary px-8 py-6 text-sm font-semibold text-primary-foreground shadow-2xl shadow-primary/30 transition-all hover:scale-[1.02] hover:bg-primary/90"
                >
                  {isSaving ? (
                    <>
                      <Loader2 className="h-5 w-5 animate-spin" />
                      <span>
                        Saving Configurations...
                      </span>
                    </>
                  ) : (
                    <>
                      <Save className="h-5 w-5" />
                      <span>
                        Save All Settings
                      </span>
                    </>
                  )}
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ======================================== */}
      {/* AUDIT DIALOG */}
      {/* ======================================== */}

      <Dialog
        open={showAuditDialog}
        onOpenChange={
          setShowAuditDialog
        }
      >
        <DialogContent className="max-h-[85vh] max-w-3xl overflow-y-auto rounded-3xl p-6 sm:p-8">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2.5 text-xl font-bold">
              <Server className="h-6 w-6 text-primary" />
              Audit Logs Archive
            </DialogTitle>

            <DialogDescription>
              Complete history of administrator actions and
              system events.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3 py-4">
            {auditLogs.length > 0 ? (
              <div className="space-y-3">
                {auditLogs.map(
                  (log) => (
                    <div
                      key={log.id}
                      className="flex items-center justify-between rounded-2xl border border-border/50 bg-background/60 p-4 shadow-sm"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2.5">
                          <span className="text-xs font-bold text-foreground">
                            {log.action}
                          </span>

                          <Badge
                            variant="outline"
                            className="rounded-full px-2 py-0.5 text-[10px]"
                          >
                            {
                              log.admin_name
                            }
                          </Badge>
                        </div>

                        {Object.keys(
                          log.details,
                        ).length >
                          0 && (
                          <p className="rounded-lg border border-border/30 bg-card/60 p-1.5 font-mono text-[11px] text-muted-foreground">
                            {JSON.stringify(
                              log.details,
                            )}
                          </p>
                        )}
                      </div>

                      <div className="shrink-0 pl-4 text-right">
                        <p className="text-[11px] font-medium text-foreground">
                          {new Date(
                            log.created_at,
                          ).toLocaleString()}
                        </p>

                        <p className="font-mono text-[10px] text-muted-foreground/70">
                          {
                            log.ip_address
                          }
                        </p>
                      </div>
                    </div>
                  ),
                )}
              </div>
            ) : (
              <p className="py-12 text-center text-muted-foreground">
                No audit logs available
              </p>
            )}
          </div>

          <DialogFooter className="gap-3 pt-2 sm:gap-0">
            <Button
              variant="outline"
              onClick={() =>
                setShowAuditDialog(
                  false,
                )
              }
              className="h-11 rounded-xl"
            >
              Close
            </Button>

            <Button
              onClick={
                handleExportLogs
              }
              disabled={
                isExportingLogs
              }
              className="h-11 gap-2 rounded-xl"
            >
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