// src/app/(dashboard)/dashboard/page.tsx

'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  User,
  Briefcase,
  Bookmark,
  Bell,
  Activity,
  Search,
  Eye,
  Trash2,
  Edit,
  X,
  ArrowRight,
  Sparkles,
  CheckCircle2,
  Clock as ClockIcon,
  Zap,
  Target,
  Award,
  Users,
  RefreshCw,
  ArrowUpRight,
  ArrowDownRight,
  Loader2,
  Rocket,
  Globe,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Progress } from '@/components/ui/progress';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';

import { cn } from '@/lib/utils/cn';
import { useAuth } from '@/providers/auth-provider';
import { useToast } from '@/providers/toast-provider';
import { useCountry } from '@/providers/country-provider';
import { createClient } from '@/lib/supabase/client';
import { getCountryName, getCountryFlag } from '@/lib/utils/country';
import { ErrorBoundary } from '@/components/shared/error-boundary';
import { CountrySelector } from '@/components/country/country-selector';

const supabase = createClient();

// ... (Keep all your interfaces: DashboardStats, Profile, SavedJob, Application, Notification, Activity, RecommendedJob)

export default function DashboardPage() {
  // ... (Keep all your existing state, useEffect, and fetch logic)
  
  // I am focusing on the RENDER section below to fix the UI

  return (
    <ErrorBoundary
      variant="hero"
      showReport={true}
      onError={(error) => console.error('Dashboard error:', error)}
      onReset={() => window.location.reload()}
    >
      <DashboardContent />
    </ErrorBoundary>
  );
}

function DashboardContent() {
  // ... (Keep all your hooks and fetch logic exactly as they are)
  // For the sake of this code block, I'm showing the UI structure
  
  const { user, loading: authLoading } = useAuth();
  // ... other hooks

  if (authLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-64 rounded-xl" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-32 rounded-2xl" />)}
        </div>
        <Skeleton className="h-96 rounded-2xl" />
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-12">
      {/* 🟢 CLEAN HEADER (Removed the redundant buttons) */}
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-primary">
            <Sparkles className="h-3.5 w-3.5" />
            AI Engineering Hub
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl lg:text-4xl">
            Welcome back,{' '}
            <span className="bg-linear-to-r from-primary via-primary/80 to-purple-500 bg-clip-text text-transparent">
              {profile?.full_name || 'User'}
            </span>
          </h1>
          <p className="text-sm text-muted-foreground">
            Track your opportunities, applications, and career progress.
          </p>
        </div>

        {/* Just one clear action button */}
        <Link href="/jobs">
          <Button className="h-10 w-full gap-2 rounded-xl shadow-lg shadow-primary/20 sm:w-auto">
            <Search className="h-4 w-4" />
            Find Opportunities
          </Button>
        </Link>
      </header>

      {/* 🟢 COUNTRY SELECTOR & MARKET STATS */}
      <section className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div>
          <CountrySelector variant="full" />
        </div>

        <Card className="rounded-2xl border-primary/10 bg-primary/[0.035] p-5 shadow-sm flex flex-col justify-center">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-primary/20 bg-primary/10 text-primary">
              <Globe className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-muted-foreground">
                Your Job Market
              </p>
              <p className="truncate text-sm font-black">
                {displayCountryFlag} {displayCountryName}
              </p>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-border/40 bg-background/60 p-3">
              <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">In Country</p>
              <p className="mt-1 text-lg font-black text-primary">{stats.jobsInCountry.toLocaleString()}</p>
            </div>
            <div className="rounded-xl border border-border/40 bg-background/60 p-3">
              <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Worldwide</p>
              <p className="mt-1 text-lg font-black text-blue-600">{stats.worldwideJobs.toLocaleString()}</p>
            </div>
          </div>
        </Card>
      </section>

      {/* 🟢 STATS CARDS */}
      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
        <StatsCard
          label="Saved Jobs"
          value={stats.savedJobsCount}
          icon={<Bookmark className="h-4 w-4 text-primary" />}
          color="border-primary/20 bg-primary/10 text-primary"
        />
        <StatsCard
          label="Applications"
          value={stats.applicationsCount}
          icon={<Briefcase className="h-4 w-4 text-purple-400" />}
          color="border-purple-500/20 bg-purple-500/10 text-purple-400"
        />
        <StatsCard
          label="In Review"
          value={stats.pendingApplications}
          icon={<ClockIcon className="h-4 w-4 text-amber-400" />}
          color="border-amber-500/20 bg-amber-500/10 text-amber-400"
          subValue={`${stats.reviewedApplications} reviewed`}
        />
        <StatsCard
          label="Notifications"
          value={stats.unreadNotifications}
          icon={<Bell className="h-4 w-4 text-rose-400" />}
          color="border-rose-500/20 bg-rose-500/10 text-rose-400"
          subValue={stats.unreadNotifications > 0 ? 'Unread' : 'All caught up'}
        />
      </section>

      {/* 🟢 PROFILE COMPLETION (Moved up for visibility) */}
      <Card className="relative overflow-hidden rounded-2xl border-primary/20 bg-linear-to-br from-primary/10 via-background/60 to-purple-500/5 p-5 shadow-sm backdrop-blur-xl sm:p-6">
        <div className="relative z-10 flex flex-col gap-5 lg:flex-row lg:items-center">
          <div className="flex min-w-0 items-center gap-3 sm:gap-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-primary/20 bg-primary/10 text-primary sm:h-12 sm:w-12">
              <Target className="h-5 w-5 sm:h-6 sm:w-6" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm font-bold sm:text-base">Profile Completion</h2>
              <p className="mt-0.5 text-xs text-muted-foreground">Complete your profile to stand out.</p>
            </div>
          </div>

          <div className="flex-1 lg:px-4">
            <div className="mb-2 flex items-center justify-between text-[11px]">
              <span className="text-muted-foreground">Strength</span>
              <span className="font-semibold text-primary">{stats.profileCompletion}%</span>
            </div>
            <Progress value={stats.profileCompletion} className="h-2" />
          </div>

          <Link href="/dashboard/profile/edit">
            <Button size="sm" variant="outline" className="h-9 w-full gap-2 rounded-xl sm:w-auto">
              <Edit className="h-3.5 w-3.5" />
              Update
            </Button>
          </Link>
        </div>
      </Card>

      {/* 🟢 MAIN CONTENT GRID */}
      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
        {/* LEFT COLUMN (Activity, Saved, Apps) */}
        <div className="space-y-6">
           {/* Keep your Tab UI and Tab Content here exactly as they are */}
        </div>
        
        {/* RIGHT COLUMN (Sidebar widgets) */}
        <aside className="space-y-6">
           {/* Keep your Profile Card, Quick Shortcuts, Notifications, Talent Pool here */}
        </aside>
      </div>
    </div>
  );
}
