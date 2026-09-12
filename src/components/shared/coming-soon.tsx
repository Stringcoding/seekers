'use client';

import Link from 'next/link';
import {
  ArrowLeft,
  Rocket,
  Sparkles,
  Mail,
  Bell,
  Clock3,
  LucideIcon,
  GraduationCap,
  Briefcase,
  Newspaper,
  Users,
  Building2,
  Search,
  Zap,
  Target,
  Trophy,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils/cn';

// ============================================================
// ICON MAPPING
// ============================================================

const ICON_MAP: Record<string, LucideIcon> = {
  '🎓': GraduationCap,
  '📚': GraduationCap,
  '📝': Target,
  '🧠': Sparkles,
  '💼': Briefcase,
  '🏢': Building2,
  '📰': Newspaper,
  '🎯': Users,
  '⚡': Zap,
  '🏆': Trophy,
  '🔍': Search,
  '📧': Mail,
};

// ============================================================
// TYPES
// ============================================================

interface ComingSoonProps {
  title?: string;
  message?: string;
  icon?: string;
  pageName?: string;
  backUrl?: string;
}

// ============================================================
// COMPONENT
// ============================================================

export function ComingSoon({
  title = 'Coming Soon',
  message = "We're working hard to bring you something amazing. Stay tuned!",
  icon = '🚧',
  pageName = 'This feature',
  backUrl = '/',
}: ComingSoonProps) {
  const IconComponent = ICON_MAP[icon] || Rocket;

  return (
    <div className="relative min-h-screen overflow-hidden bg-background">
      {/* Ambient Background */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute left-1/2 top-0 h-[600px] w-[900px] -translate-x-1/2 rounded-full bg-primary/[0.08] blur-[150px]" />
        <div className="absolute right-[-180px] top-[35%] h-[450px] w-[450px] rounded-full bg-violet-500/[0.05] blur-[130px]" />
        <div className="absolute bottom-[-180px] left-[-100px] h-[450px] w-[450px] rounded-full bg-sky-500/[0.05] blur-[130px]" />
      </div>

      {/* Floating Orbs */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute left-[15%] top-[20%] h-2 w-2 animate-pulse rounded-full bg-primary/40" />
        <div className="absolute left-[80%] top-[30%] h-3 w-3 animate-pulse rounded-full bg-violet-500/30 [animation-delay:1s]" />
        <div className="absolute left-[25%] top-[70%] h-2 w-2 animate-pulse rounded-full bg-sky-500/40 [animation-delay:2s]" />
        <div className="absolute left-[70%] top-[80%] h-2 w-2 animate-pulse rounded-full bg-primary/30 [animation-delay:3s]" />
      </div>

      {/* Main Content */}
      <div className="relative z-10 flex min-h-screen items-center justify-center px-4 py-12 sm:px-6 lg:px-8">
        <div className="mx-auto w-full max-w-3xl">
          {/* Back Button */}
          <Link href={backUrl}>
            <Button
              variant="ghost"
              className="mb-8 gap-2 rounded-xl text-muted-foreground hover:text-foreground"
            >
              <ArrowLeft className="h-4 w-4" />
              Back
            </Button>
          </Link>

          {/* Main Card */}
          <Card className="relative overflow-hidden rounded-[2rem] border-border/40 bg-card/70 p-8 shadow-2xl backdrop-blur-2xl sm:p-12 lg:p-16">
            {/* Top Gradient Line */}
            <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-primary via-violet-500 to-sky-500" />

            {/* Content */}
            <div className="relative flex flex-col items-center text-center">
              {/* Animated Icon Container */}
              <div className="relative mb-8">
                {/* Pulsing Rings */}
                <div className="absolute inset-0 animate-ping rounded-[2rem] bg-primary/20 [animation-duration:2s]" />
                <div className="absolute inset-0 animate-ping rounded-[2rem] bg-primary/10 [animation-duration:2s] [animation-delay:0.5s]" />

                {/* Icon Box */}
                <div className="relative flex h-24 w-24 items-center justify-center rounded-[2rem] border border-primary/20 bg-gradient-to-br from-primary/20 via-primary/10 to-transparent shadow-xl sm:h-32 sm:w-32">
                  <IconComponent className="h-12 w-12 text-primary sm:h-16 sm:w-16" />
                </div>

                {/* Sparkle Badges */}
                <div className="absolute -right-2 -top-2 flex h-8 w-8 items-center justify-center rounded-full border border-amber-500/20 bg-amber-500/10">
                  <Sparkles className="h-4 w-4 text-amber-500" />
                </div>
                <div className="absolute -bottom-2 -left-2 flex h-8 w-8 items-center justify-center rounded-full border border-emerald-500/20 bg-emerald-500/10">
                  <Bell className="h-4 w-4 text-emerald-500" />
                </div>
              </div>

              {/* Badge */}
              <Badge
                variant="outline"
                className="mb-5 rounded-full border-primary/20 bg-primary/[0.07] px-4 py-1.5 text-xs font-bold uppercase tracking-[0.15em] text-primary"
              >
                <Clock3 className="mr-2 h-3.5 w-3.5" />
                Coming Soon
              </Badge>

              {/* Title */}
              <h1 className="text-3xl font-black tracking-tight sm:text-4xl lg:text-5xl">
                {title}
              </h1>

              {/* Message */}
              <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-muted-foreground sm:text-base">
                {message}
              </p>

              {/* Page Name */}
              {pageName && pageName !== 'This feature' && (
                <p className="mt-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  {pageName}
                </p>
              )}

              {/* Features Preview */}
              <div className="mt-10 grid w-full gap-3 sm:grid-cols-3">
                <FeaturePreviewCard
                  icon={Sparkles}
                  title="Better Experience"
                  description="Polished and refined"
                />
                <FeaturePreviewCard
                  icon={Rocket}
                  title="New Features"
                  description="Fresh capabilities"
                />
                <FeaturePreviewCard
                  icon={Zap}
                  title="Faster Speed"
                  description="Optimized performance"
                />
              </div>

              {/* Notify Me */}
              <div className="mt-10 w-full rounded-2xl border border-border/40 bg-muted/20 p-5">
                <div className="flex flex-col items-center gap-4 sm:flex-row sm:justify-between">
                  <div className="flex items-center gap-3 text-left">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10">
                      <Bell className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm font-bold">
                        Want to be notified?
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Get updates when we launch
                      </p>
                    </div>
                  </div>

                  <div className="flex w-full gap-2 sm:w-auto">
                    <Button
                      asChild
                      className="h-10 flex-1 rounded-xl gap-2 sm:flex-none"
                    >
                      <Link href="/contact">
                        <Mail className="h-4 w-4" />
                        Contact Us
                      </Link>
                    </Button>
                  </div>
                </div>
              </div>

              {/* Bottom Hint */}
              <p className="mt-6 text-[11px] text-muted-foreground">
                🚀 Launching soon · We appreciate your patience
              </p>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

// ============================================================
// FEATURE PREVIEW CARD
// ============================================================

function FeaturePreviewCard({
  icon: Icon,
  title,
  description,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
}) {
  return (
    <div className="rounded-2xl border border-border/40 bg-muted/[0.08] p-4 text-center transition-all duration-300 hover:border-primary/20 hover:bg-muted/[0.15]">
      <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
        <Icon className="h-5 w-5 text-primary" />
      </div>

      <p className="mt-3 text-sm font-bold">{title}</p>
      <p className="mt-1 text-[11px] leading-4 text-muted-foreground">
        {description}
      </p>
    </div>
  );
}

'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  Rocket,
  Sparkles,
  Mail,
  Bell,
  Clock3,
  LucideIcon,
  GraduationCap,
  Briefcase,
  Newspaper,
  Users,
  Building2,
  Search,
  Zap,
  Target,
  Trophy,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils/cn';

// ============================================================
// ICON MAPPING
// ============================================================

const ICON_MAP: Record<string, LucideIcon> = {
  '🎓': GraduationCap,
  '📚': GraduationCap,
  '📝': Target,
  '🧠': Sparkles,
  '💼': Briefcase,
  '🏢': Building2,
  '📰': Newspaper,
  '🎯': Users,
  '⚡': Zap,
  '🏆': Trophy,
  '🔍': Search,
  '📧': Mail,
  '🚧': Rocket,
  '🚀': Rocket,
  '✨': Sparkles,
  '🌟': Sparkles,
};

// ============================================================
// TYPES
// ============================================================

interface ComingSoonProps {
  title?: string;
  message?: string;
  icon?: string;
  pageName?: string;
  backUrl?: string;
}

interface PageVisibilityData {
  is_enabled: boolean;
  coming_soon_title?: string | null;
  coming_soon_message?: string | null;
  coming_soon_icon?: string | null;
  page_name?: string | null;
}

// ============================================================
// COMPONENT
// ============================================================

export function ComingSoon({
  title = 'Coming Soon',
  message = "We're working hard to bring you something amazing. Stay tuned!",
  icon = '🚧',
  pageName = 'This feature',
  backUrl = '/',
}: ComingSoonProps) {
  const IconComponent = ICON_MAP[icon] || Rocket;

  return (
    <div className="relative min-h-screen overflow-hidden bg-background">
      {/* Ambient Background */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute left-1/2 top-0 h-[600px] w-[900px] -translate-x-1/2 rounded-full bg-primary/[0.08] blur-[150px]" />
        <div className="absolute right-[-180px] top-[35%] h-[450px] w-[450px] rounded-full bg-violet-500/[0.05] blur-[130px]" />
        <div className="absolute bottom-[-180px] left-[-100px] h-[450px] w-[450px] rounded-full bg-sky-500/[0.05] blur-[130px]" />
      </div>

      {/* Floating Orbs */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute left-[15%] top-[20%] h-2 w-2 animate-pulse rounded-full bg-primary/40" />
        <div className="absolute left-[80%] top-[30%] h-3 w-3 animate-pulse rounded-full bg-violet-500/30 [animation-delay:1s]" />
        <div className="absolute left-[25%] top-[70%] h-2 w-2 animate-pulse rounded-full bg-sky-500/40 [animation-delay:2s]" />
        <div className="absolute left-[70%] top-[80%] h-2 w-2 animate-pulse rounded-full bg-primary/30 [animation-delay:3s]" />
      </div>

      {/* Main Content */}
      <div className="relative z-10 flex min-h-screen items-center justify-center px-4 py-12 sm:px-6 lg:px-8">
        <div className="mx-auto w-full max-w-3xl">
          {/* Back Button */}
          <Link href={backUrl}>
            <Button
              variant="ghost"
              className="mb-8 gap-2 rounded-xl text-muted-foreground hover:text-foreground"
            >
              <ArrowLeft className="h-4 w-4" />
              Back
            </Button>
          </Link>

          {/* Main Card */}
          <Card className="relative overflow-hidden rounded-[2rem] border-border/40 bg-card/70 p-8 shadow-2xl backdrop-blur-2xl sm:p-12 lg:p-16">
            {/* Top Gradient Line */}
            <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-primary via-violet-500 to-sky-500" />

            {/* Content */}
            <div className="relative flex flex-col items-center text-center">
              {/* Animated Icon Container */}
              <div className="relative mb-8">
                {/* Pulsing Rings */}
                <div className="absolute inset-0 animate-ping rounded-[2rem] bg-primary/20 [animation-duration:2s]" />
                <div className="absolute inset-0 animate-ping rounded-[2rem] bg-primary/10 [animation-duration:2s] [animation-delay:0.5s]" />

                {/* Icon Box */}
                <div className="relative flex h-24 w-24 items-center justify-center rounded-[2rem] border border-primary/20 bg-gradient-to-br from-primary/20 via-primary/10 to-transparent shadow-xl sm:h-32 sm:w-32">
                  <IconComponent className="h-12 w-12 text-primary sm:h-16 sm:w-16" />
                </div>

                {/* Sparkle Badges */}
                <div className="absolute -right-2 -top-2 flex h-8 w-8 items-center justify-center rounded-full border border-amber-500/20 bg-amber-500/10">
                  <Sparkles className="h-4 w-4 text-amber-500" />
                </div>
                <div className="absolute -bottom-2 -left-2 flex h-8 w-8 items-center justify-center rounded-full border border-emerald-500/20 bg-emerald-500/10">
                  <Bell className="h-4 w-4 text-emerald-500" />
                </div>
              </div>

              {/* Badge */}
              <Badge
                variant="outline"
                className="mb-5 rounded-full border-primary/20 bg-primary/[0.07] px-4 py-1.5 text-xs font-bold uppercase tracking-[0.15em] text-primary"
              >
                <Clock3 className="mr-2 h-3.5 w-3.5" />
                Coming Soon
              </Badge>

              {/* Title */}
              <h1 className="text-3xl font-black tracking-tight sm:text-4xl lg:text-5xl">
                {title}
              </h1>

              {/* Message */}
              <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-muted-foreground sm:text-base">
                {message}
              </p>

              {/* Page Name */}
              {pageName && pageName !== 'This feature' && (
                <p className="mt-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  {pageName}
                </p>
              )}

              {/* Features Preview */}
              <div className="mt-10 grid w-full gap-3 sm:grid-cols-3">
                <FeaturePreviewCard
                  icon={Sparkles}
                  title="Better Experience"
                  description="Polished and refined"
                />
                <FeaturePreviewCard
                  icon={Rocket}
                  title="New Features"
                  description="Fresh capabilities"
                />
                <FeaturePreviewCard
                  icon={Zap}
                  title="Faster Speed"
                  description="Optimized performance"
                />
              </div>

              {/* Notify Me */}
              <div className="mt-10 w-full rounded-2xl border border-border/40 bg-muted/20 p-5">
                <div className="flex flex-col items-center gap-4 sm:flex-row sm:justify-between">
                  <div className="flex items-center gap-3 text-left">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10">
                      <Bell className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm font-bold">
                        Want to be notified?
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Get updates when we launch
                      </p>
                    </div>
                  </div>

                  <div className="flex w-full gap-2 sm:w-auto">
                    <Button
                      asChild
                      className="h-10 flex-1 rounded-xl gap-2 sm:flex-none"
                    >
                      <Link href="/contact">
                        <Mail className="h-4 w-4" />
                        Contact Us
                      </Link>
                    </Button>
                  </div>
                </div>
              </div>

              {/* Bottom Hint */}
              <p className="mt-6 text-[11px] text-muted-foreground">
                🚀 Launching soon · We appreciate your patience
              </p>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

// ============================================================
// FEATURE PREVIEW CARD
// ============================================================

function FeaturePreviewCard({
  icon: Icon,
  title,
  description,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
}) {
  return (
    <div className="rounded-2xl border border-border/40 bg-muted/[0.08] p-4 text-center transition-all duration-300 hover:border-primary/20 hover:bg-muted/[0.15]">
      <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
        <Icon className="h-5 w-5 text-primary" />
      </div>

      <p className="mt-3 text-sm font-bold">{title}</p>
      <p className="mt-1 text-[11px] leading-4 text-muted-foreground">
        {description}
      </p>
    </div>
  );
}

// ============================================================
// FULL SCREEN WRAPPER (FIXED - PASSES CUSTOM DATA)
// ============================================================

export function ComingSoonWrapper({
  children,
  pageKey,
}: {
  children: React.ReactNode;
  pageKey: string;
}) {
  const [visibility, setVisibility] = useState<PageVisibilityData | null>(null);

  useEffect(() => {
    fetchPageVisibility(pageKey).then(setVisibility);
  }, [pageKey]);

  // Loading state
  if (visibility === null) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    );
  }

  // Show Coming Soon if disabled (with custom data from DB)
  if (!visibility.is_enabled) {
    return (
      <ComingSoon
        title={visibility.coming_soon_title || undefined}
        message={visibility.coming_soon_message || undefined}
        icon={visibility.coming_soon_icon || undefined}
        pageName={visibility.page_name || undefined}
      />
    );
  }

  return <>{children}</>;
}

// ============================================================
// FETCH PAGE VISIBILITY (FIXED - RETURNS FULL DATA)
// ============================================================

async function fetchPageVisibility(
  pageKey: string
): Promise<PageVisibilityData> {
  try {
    const response = await fetch(`/api/pages/visibility?key=${pageKey}`);

    if (!response.ok) {
      return { is_enabled: true };
    }

    const data = await response.json();

    return {
      is_enabled: data.is_enabled !== false,
      coming_soon_title: data.coming_soon_title || null,
      coming_soon_message: data.coming_soon_message || null,
      coming_soon_icon: data.coming_soon_icon || '🚧',
      page_name: data.page_name || null,
    };
  } catch (error) {
    console.error('Failed to fetch page visibility:', error);
    return { is_enabled: true };
  }
}