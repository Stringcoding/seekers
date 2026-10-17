// src/app/(admin)/admin/insights/page.tsx

import { Suspense } from 'react';
import type { LucideIcon } from 'lucide-react';
import {
  Activity,
  Briefcase,
  Clock,
  Eye,
  Globe,
  GraduationCap,
  MousePointerClick,
  TrendingUp,
  UserPlus,
  Users,
} from 'lucide-react';

import { Card } from '@/components/ui/card';
import { getAnalyticsDashboard } from '@/lib/actions/admin/analytics/get-insights';
import { DateRangeSelector } from './date-range-selector';
import { TrafficChart } from './traffic-chart';

export const dynamic = 'force-dynamic';

type InsightsPageProps = {
  searchParams: Promise<{ days?: string | string[] }>;
};

const VALID_DAY_RANGES = [7, 30, 90, 365] as const;

export default async function InsightsPage({ searchParams }: InsightsPageProps) {
  const params = await searchParams;
  const rawDays = Array.isArray(params.days) ? params.days[0] : params.days;
  const parsedDays = rawDays ? Number.parseInt(rawDays, 10) : 30;
  const validDays = VALID_DAY_RANGES.includes(
    parsedDays as (typeof VALID_DAY_RANGES)[number],
  )
    ? parsedDays
    : 30;

  return (
    <div className="mx-auto max-w-7xl space-y-6 p-4 sm:p-6">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">Insights</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Traffic and engagement data from Google Analytics 4.
          </p>
        </div>
        <DateRangeSelector currentDays={validDays} />
      </div>

      <Suspense key={validDays} fallback={<DashboardSkeleton />}>
        <DashboardData days={validDays} />
      </Suspense>
    </div>
  );
}

async function DashboardData({ days }: { days: number }) {
  const data = await getAnalyticsDashboard(days);

  if ('error' in data) {
    return (
      <Card className="p-10 text-center text-destructive">
        <p className="font-bold">Error Loading Analytics</p>
        <p className="mt-2 text-sm">{data.error}</p>
      </Card>
    );
  }

  const { overview, topPages, events, timeSeries, acquisition } = data;

  return (
    <div className="space-y-6">
      <section aria-label="Analytics overview" className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        <StatCard label="Active Users" value={overview.activeUsers.toLocaleString()} icon={Users} description={`Last ${days} days`} />
        <StatCard label="Sessions" value={overview.sessions.toLocaleString()} icon={MousePointerClick} description={`Last ${days} days`} />
        <StatCard label="Page Views" value={overview.screenPageViews.toLocaleString()} icon={Eye} description={`Last ${days} days`} />
        <StatCard label="Engagement Rate" value={`${(overview.engagementRate * 100).toFixed(1)}%`} icon={Activity} description="Engaged sessions" />
        <StatCard label="Avg. Session" value={`${Math.round(overview.averageSessionDuration)}s`} icon={Clock} description="Average session duration" />
      </section>

      <section aria-label="Traffic analytics" className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="border-border/40 bg-card/60 p-4 shadow-sm backdrop-blur-xl sm:p-6 lg:col-span-2">
          <div className="mb-6 flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-primary" aria-hidden="true" />
            <h2 className="text-lg font-bold">Traffic Trend</h2>
          </div>
          <TrafficChart data={timeSeries} />
        </Card>

        <Card className="border-border/40 bg-card/60 p-4 shadow-sm backdrop-blur-xl sm:p-6">
          <div className="mb-6 flex items-center gap-2">
            <Globe className="h-4 w-4 text-primary" aria-hidden="true" />
            <h2 className="text-lg font-bold">Traffic Sources</h2>
          </div>
          <div className="space-y-4">
            {acquisition.map((item) => (
              <div key={item.channel} className="flex items-center justify-between gap-4">
                <span className="text-sm font-medium text-muted-foreground">{item.channel}</span>
                <span className="font-bold tabular-nums">{item.sessions.toLocaleString()}</span>
              </div>
            ))}
            {acquisition.length === 0 && (
              <p className="py-4 text-center text-sm text-muted-foreground">No acquisition data yet.</p>
            )}
          </div>
        </Card>
      </section>

      <section aria-label="Tracked events" className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <EventCard label="Apply Clicks" value={events.click_apply} icon={Briefcase} iconClassName="bg-blue-500/10 text-blue-500" />
        <EventCard label="New Sign Ups" value={events.sign_up} icon={UserPlus} iconClassName="bg-emerald-500/10 text-emerald-500" />
        <EventCard label="Course Enrollments" value={events.enrollment_success} icon={GraduationCap} iconClassName="bg-purple-500/10 text-purple-500" />
      </section>

      <Card className="border-border/40 bg-card/60 p-4 shadow-sm backdrop-blur-xl sm:p-6">
        <h2 className="mb-4 text-lg font-bold">Top Landing Pages</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-muted/30 text-xs uppercase text-muted-foreground">
              <tr>
                <th scope="col" className="rounded-tl-lg px-4 py-3">Page Path</th>
                <th scope="col" className="px-4 py-3 text-right">Views</th>
                <th scope="col" className="rounded-tr-lg px-4 py-3 text-right">Unique Users</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/40">
              {topPages.map((page) => (
                <tr key={page.path} className="hover:bg-muted/20">
                  <td className="max-w-[300px] truncate px-4 py-3 font-mono text-xs text-primary">
                    <a href={`https://aiseeker.online${page.path}`} target="_blank" rel="noopener noreferrer" className="hover:underline">
                      {page.path}
                    </a>
                  </td>
                  <td className="px-4 py-3 text-right font-semibold tabular-nums">{page.views.toLocaleString()}</td>
                  <td className="px-4 py-3 text-right text-muted-foreground tabular-nums">{page.users.toLocaleString()}</td>
                </tr>
              ))}
              {topPages.length === 0 && (
                <tr>
                  <td colSpan={3} className="px-4 py-8 text-center text-muted-foreground">
                    No traffic data found for this period yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

function StatCard({
  label,
  value,
  icon: Icon,
  description,
}: {
  label: string;
  value: string;
  icon: LucideIcon;
  description: string;
}) {
  return (
    <Card className="border-border/40 bg-card/60 p-4 shadow-sm backdrop-blur-xl">
      <div className="mb-2 flex items-center justify-between gap-2">
        <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{label}</span>
        <Icon className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
      </div>
      <div className="text-2xl font-black tabular-nums">{value}</div>
      <p className="mt-1 text-[10px] text-muted-foreground">{description}</p>
    </Card>
  );
}

function EventCard({
  label,
  value,
  icon: Icon,
  iconClassName,
}: {
  label: string;
  value: number;
  icon: LucideIcon;
  iconClassName: string;
}) {
  return (
    <Card className="flex items-center gap-4 border-border/40 bg-card/60 p-6 shadow-sm backdrop-blur-xl">
      <div className={`rounded-xl p-3 ${iconClassName}`}>
        <Icon className="h-6 w-6" aria-hidden="true" />
      </div>
      <div className="min-w-0">
        <p className="text-xs font-semibold uppercase text-muted-foreground">{label}</p>
        <p className="text-2xl font-black tabular-nums">{value.toLocaleString()}</p>
      </div>
    </Card>
  );
}

function DashboardSkeleton() {
  return (
    <div className="animate-pulse space-y-6" aria-label="Loading analytics">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        {[1, 2, 3, 4, 5].map((item) => (
          <div key={item} className="h-32 rounded-xl bg-muted/40" />
        ))}
      </div>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="h-[400px] rounded-xl bg-muted/40 lg:col-span-2" />
        <div className="h-[400px] rounded-xl bg-muted/40" />
      </div>
      <div className="h-24 rounded-xl bg-muted/40" />
      <div className="h-96 rounded-xl bg-muted/40" />
    </div>
  );
}
