// src/app/(admin)/admin/insights/page.tsx
import { Suspense } from 'react';
import { getAnalyticsDashboard } from '@/lib/actions/admin/analytics/get-insights';
import { Card } from '@/components/ui/card';
import { Users, MousePointerClick, Eye, Clock, Activity, Briefcase, GraduationCap, UserPlus } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default function InsightsPage() {
  return (
    <div className="space-y-6 p-6 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">Insights</h1>
          <p className="text-muted-foreground text-sm mt-1">
            Real-time traffic and engagement data from Google Analytics 4.
          </p>
        </div>
      </div>

      <Suspense fallback={<DashboardSkeleton />}>
        <DashboardData days={30} />
      </Suspense>
    </div>
  );
}

async function DashboardData({ days }: { days: number }) {
  const data = await getAnalyticsDashboard(days);

  if (data.error) {
    return (
      <Card className="p-10 text-center text-destructive">
        <p className="font-bold">Error Loading Analytics</p>
        <p className="text-sm mt-2">{data.error}</p>
      </Card>
    );
  }

  const { overview, topPages, events } = data;

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <StatCard
          label="Active Users"
          value={overview.activeUsers.toLocaleString()}
          icon={Users}
          description={`Last ${days} days`}
        />
        <StatCard
          label="Sessions"
          value={overview.sessions.toLocaleString()}
          icon={MousePointerClick}
          description={`Last ${days} days`}
        />
        <StatCard
          label="Page Views"
          value={overview.screenPageViews.toLocaleString()}
          icon={Eye}
          description={`Last ${days} days`}
        />
        <StatCard
          label="Engagement Rate"
          value={`${(overview.engagementRate * 100).toFixed(1)}%`}
          icon={Activity}
          description="Non-bounce sessions"
        />
        <StatCard
          label="Avg. Session"
          value={`${Math.round(overview.averageSessionDuration)}s`}
          icon={Clock}
          description="Time on site"
        />
      </div>

      {/* 🟢 NEW: Custom Events / Conversions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="p-6 bg-card/60 backdrop-blur-xl border-border/40 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-blue-500/10 text-blue-500 rounded-xl">
            <Briefcase className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground font-semibold uppercase">Apply Clicks</p>
            <p className="text-2xl font-black">{events.click_apply.toLocaleString()}</p>
          </div>
        </Card>
        <Card className="p-6 bg-card/60 backdrop-blur-xl border-border/40 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-emerald-500/10 text-emerald-500 rounded-xl">
            <UserPlus className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground font-semibold uppercase">New Sign Ups</p>
            <p className="text-2xl font-black">{events.sign_up.toLocaleString()}</p>
          </div>
        </Card>
        <Card className="p-6 bg-card/60 backdrop-blur-xl border-border/40 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-purple-500/10 text-purple-500 rounded-xl">
            <GraduationCap className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground font-semibold uppercase">Course Enrollments</p>
            <p className="text-2xl font-black">{events.enrollment_success.toLocaleString()}</p>
          </div>
        </Card>
      </div>

      {/* Top Pages Table */}
      <Card className="p-6 bg-card/60 backdrop-blur-xl border-border/40 shadow-sm">
        <h2 className="font-bold text-lg mb-4">Top Landing Pages</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-muted-foreground uppercase bg-muted/30">
              <tr>
                <th className="px-4 py-3 rounded-tl-lg">Page Path</th>
                <th className="px-4 py-3 text-right">Views</th>
                <th className="px-4 py-3 text-right rounded-tr-lg">Unique Users</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/40">
              {topPages.map((page, i) => (
                <tr key={i} className="hover:bg-muted/20">
                  <td className="px-4 py-3 font-mono text-xs text-primary truncate max-w-[300px]">
                    <a href={`https://aiseeker.online${page.path}`} target="_blank" rel="noreferrer" className="hover:underline">
                      {page.path}
                    </a>
                  </td>
                  <td className="px-4 py-3 text-right font-semibold">{page.views.toLocaleString()}</td>
                  <td className="px-4 py-3 text-right text-muted-foreground">{page.users.toLocaleString()}</td>
                </tr>
              ))}
              {topPages.length === 0 && (
                <tr>
                  <td colSpan={3} className="px-4 py-8 text-center text-muted-foreground">
                    No traffic data found for this period yet. (It can take up to 24 hours for Google to process new data).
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

function StatCard({ label, value, icon: Icon, description }: { label: string; value: string; icon: any; description: string }) {
  return (
    <Card className="p-4 bg-card/60 backdrop-blur-xl border-border/40 shadow-sm">
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">{label}</span>
        <Icon className="h-4 w-4 text-primary" />
      </div>
      <div className="text-2xl font-black">{value}</div>
      <p className="text-[10px] text-muted-foreground mt-1">{description}</p>
    </Card>
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {[1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="h-32 bg-muted/40 rounded-xl" />
        ))}
      </div>
      <div className="h-24 bg-muted/40 rounded-xl" />
      <div className="h-96 bg-muted/40 rounded-xl" />
    </div>
  );
}
