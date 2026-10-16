'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Settings,
  FileText,
  ArrowRightLeft,
  Activity,
  History,
  Loader2,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { createClient } from '@/lib/supabase/client';

interface OverviewStats {
  settingsConfigured: boolean;
  overrideCount: number;
  redirectCount: number;
  unresolvedAuditCount: number;
  lastChangeAt: string | null;
}

export default function SeoOverviewPage() {
  const [stats, setStats] = useState<OverviewStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const supabase = createClient();
    let cancelled = false;

    (async () => {
      try {
        const [settingsRes, overridesRes, redirectsRes, auditsRes, logRes] =
          await Promise.all([
            supabase
              .from('seo_settings')
              .select('site_title, site_description')
              .eq('singleton_key', 'global')
              .maybeSingle(),
            supabase
              .from('seo_page_overrides')
              .select('*', { count: 'exact', head: true })
              .is('deleted_at', null),
            supabase
              .from('seo_redirects')
              .select('*', { count: 'exact', head: true })
              .is('deleted_at', null),
            supabase
              .from('seo_audit_results')
              .select('*', { count: 'exact', head: true })
              .eq('resolved', false),
            supabase
              .from('seo_change_log')
              .select('changed_at')
              .order('changed_at', { ascending: false })
              .limit(1)
              .maybeSingle(),
          ]);

        if (cancelled) return;

        setStats({
          settingsConfigured: Boolean(
            settingsRes.data?.site_title && settingsRes.data?.site_description,
          ),
          overrideCount: overridesRes.count ?? 0,
          redirectCount: redirectsRes.count ?? 0,
          unresolvedAuditCount: auditsRes.count ?? 0,
          lastChangeAt: logRes.data?.changed_at ?? null,
        });
      } catch (err) {
        console.error('[seo-overview] failed:', err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-48 rounded-xl" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-32 rounded-2xl" />
          ))}
        </div>
      </div>
    );
  }

  const cards = [
    {
      label: 'Global Settings',
      value: stats?.settingsConfigured ? 'Configured' : 'Incomplete',
      icon: <Settings className="h-4 w-4" />,
      href: '/admin/seo/settings',
      ok: stats?.settingsConfigured ?? false,
    },
    {
      label: 'Page Overrides',
      value: String(stats?.overrideCount ?? 0),
      icon: <FileText className="h-4 w-4" />,
      href: '/admin/seo/pages',
      ok: true,
    },
    {
      label: 'Redirects',
      value: String(stats?.redirectCount ?? 0),
      icon: <ArrowRightLeft className="h-4 w-4" />,
      href: '/admin/seo/redirects',
      ok: true,
    },
    {
      label: 'Open Audit Issues',
      value: String(stats?.unresolvedAuditCount ?? 0),
      icon: <Activity className="h-4 w-4" />,
      href: '/admin/seo/audits',
      ok: (stats?.unresolvedAuditCount ?? 0) === 0,
    },
  ];

  return (
    <div className="space-y-6 pb-12">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
          SEO Center
        </h1>
        <p className="text-muted-foreground text-xs sm:text-sm font-medium mt-1">
          Manage how AI Seeker appears in search engines
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((card) => (
          <Link key={card.label} href={card.href}>
            <Card className="p-5 bg-card/60 backdrop-blur-2xl border border-border/40 rounded-2xl shadow-xl hover:border-primary/40 transition-all h-full">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-muted-foreground">
                  {card.label}
                </span>
                <span className="text-muted-foreground">{card.icon}</span>
              </div>
              <div className="flex items-center gap-2 mt-3">
                <span className="text-xl font-extrabold">{card.value}</span>
                {card.ok ? (
                  <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                ) : (
                  <AlertCircle className="h-4 w-4 text-amber-500" />
                )}
              </div>
            </Card>
          </Link>
        ))}
      </div>

      <Card className="p-6 bg-card/60 backdrop-blur-2xl border border-border/40 rounded-2xl shadow-xl">
        <div className="flex items-center gap-2 mb-3">
          <History className="h-4 w-4 text-primary" />
          <h2 className="font-bold">Getting started</h2>
        </div>
        <ol className="space-y-2 text-sm text-muted-foreground list-decimal list-inside">
          <li>
            Configure your global SEO defaults in{' '}
            <Link
              href="/admin/seo/settings"
              className="text-primary font-medium hover:underline"
            >
              Global Settings
            </Link>
            .
          </li>
          <li>
            Add page-level overrides in{' '}
            <Link
              href="/admin/seo/pages"
              className="text-primary font-medium hover:underline"
            >
              Page SEO
            </Link>{' '}
            for any route that needs custom metadata.
          </li>
          <li>
            Watch changes roll in via{' '}
            <Link
              href="/admin/seo/log"
              className="text-primary font-medium hover:underline"
            >
              Change Log
            </Link>
            .
          </li>
        </ol>
      </Card>
    </div>
  );
}
