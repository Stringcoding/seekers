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
  Globe2,
  Bot,
  CheckCircle2,
  ArrowUpRight,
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
    <div className="relative min-h-screen overflow-hidden bg-background selection:bg-primary/20">
      {/* ====================================================== */}
      {/* PREMIUM AMBIENT BACKGROUND */}
      {/* ====================================================== */}

      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {/* Main glow */}
        <div className="absolute left-1/2 top-[-12rem] h-[34rem] w-[48rem] -translate-x-1/2 rounded-full bg-primary/[0.09] blur-[120px] sm:h-[42rem] sm:w-[60rem]" />

        {/* Secondary glows */}
        <div className="absolute -right-[12rem] top-[30%] h-[28rem] w-[28rem] rounded-full bg-violet-500/[0.06] blur-[120px]" />
        <div className="absolute -left-[12rem] bottom-[5%] h-[28rem] w-[28rem] rounded-full bg-sky-500/[0.05] blur-[120px]" />

        {/* Grid */}
        <div
          className="absolute inset-0 opacity-[0.035]"
          style={{
            backgroundImage:
              'linear-gradient(to right, currentColor 1px, transparent 1px), linear-gradient(to bottom, currentColor 1px, transparent 1px)',
            backgroundSize: '42px 42px',
          }}
        />

        {/* Radial fade */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,hsl(var(--background))_82%)]" />
      </div>

      {/* ====================================================== */}
      {/* FLOATING AI / MARKETPLACE DETAILS */}
      {/* ====================================================== */}

      <div className="pointer-events-none absolute inset-0 hidden overflow-hidden sm:block">
        <FloatingBadge
          className="left-[7%] top-[23%]"
          icon={Globe2}
          text="Global Opportunities"
        />

        <FloatingBadge
          className="right-[7%] top-[30%]"
          icon={Bot}
          text="AI-Powered"
        />

        <FloatingBadge
          className="bottom-[20%] left-[10%]"
          icon={Briefcase}
          text="Remote Jobs"
        />

        <FloatingBadge
          className="bottom-[18%] right-[10%]"
          icon={Sparkles}
          text="Built for Talent"
        />
      </div>

      {/* ====================================================== */}
      {/* MAIN CONTENT */}
      {/* ====================================================== */}

      <div className="relative z-10 flex min-h-screen items-center justify-center px-3 py-6 sm:px-6 sm:py-10 lg:px-8 lg:py-14">
        <div className="mx-auto w-full max-w-5xl">
          {/* ================================================== */}
          {/* TOP NAV / BACK */}
          {/* ================================================== */}

          <div className="mb-5 flex items-center justify-between sm:mb-7">
            <Link href={backUrl}>
              <Button
                variant="ghost"
                className="group h-10 gap-2 rounded-xl px-3 text-muted-foreground transition-all hover:bg-muted/60 hover:text-foreground"
              >
                <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-0.5" />
                <span>Back</span>
              </Button>
            </Link>

            {/* AI Seeker identity */}
            <div className="hidden items-center gap-2 sm:flex">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10">
                <Sparkles className="h-4 w-4 text-primary" />
              </div>

              <span className="text-sm font-bold tracking-tight">
                AI Seeker
              </span>
            </div>
          </div>

          {/* ================================================== */}
          {/* MAIN CARD */}
          {/* ================================================== */}

          <Card
            className={cn(
              'relative overflow-hidden rounded-[1.75rem] border-border/40',
              'bg-card/65 backdrop-blur-2xl',
              'shadow-[0_25px_100px_-30px_hsl(var(--primary)/0.25)]',
              'sm:rounded-[2.5rem]',
            )}
          >
            {/* Gradient border glow */}
            <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/70 to-transparent" />

            <div className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-primary/[0.06] to-transparent" />

            <div className="relative px-5 py-10 sm:px-10 sm:py-14 lg:px-16 lg:py-16">
              {/* ================================================= */}
              {/* HERO */}
              {/* ================================================= */}

              <div className="mx-auto max-w-3xl text-center">
                {/* Status */}
                <Badge
                  variant="outline"
                  className="mb-6 rounded-full border-primary/20 bg-primary/[0.07] px-3.5 py-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-primary shadow-sm sm:mb-7 sm:px-4 sm:text-xs"
                >
                  <span className="relative mr-2 flex h-2 w-2">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-50" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-primary" />
                  </span>

                  Coming Soon
                </Badge>

                {/* ================================================= */}
                {/* ICON */}
                {/* ================================================= */}

                <div className="relative mx-auto mb-7 h-24 w-24 sm:mb-8 sm:h-32 sm:w-32">
                  {/* Outer glow */}
                  <div className="absolute -inset-5 rounded-[2.5rem] bg-primary/[0.07] blur-2xl" />

                  {/* Ring */}
                  <div className="absolute -inset-2 rounded-[2rem] border border-primary/10" />

                  {/* Animated ring */}
                  <div className="absolute -inset-1 animate-pulse rounded-[2rem] border border-primary/15 [animation-duration:3s]" />

                  {/* Icon */}
                  <div
                    className={cn(
                      'relative flex h-full w-full items-center justify-center',
                      'rounded-[2rem] border border-primary/20',
                      'bg-gradient-to-br from-primary/20 via-primary/10 to-background/30',
                      'shadow-xl shadow-primary/10',
                    )}
                  >
                    <IconComponent className="h-11 w-11 text-primary sm:h-14 sm:w-14" />
                  </div>

                  {/* Top accent */}
                  <div className="absolute -right-2 -top-2 flex h-8 w-8 items-center justify-center rounded-full border border-border/50 bg-background/90 shadow-lg backdrop-blur-xl sm:h-9 sm:w-9">
                    <Sparkles className="h-4 w-4 text-amber-500" />
                  </div>

                  {/* Bottom accent */}
                  <div className="absolute -bottom-2 -left-2 flex h-8 w-8 items-center justify-center rounded-full border border-border/50 bg-background/90 shadow-lg backdrop-blur-xl sm:h-9 sm:w-9">
                    <Bot className="h-4 w-4 text-primary" />
                  </div>
                </div>

                {/* ================================================= */}
                {/* TITLE */}
                {/* ================================================= */}

                <h1 className="mx-auto max-w-3xl text-3xl font-black tracking-[-0.035em] sm:text-5xl lg:text-6xl">
                  {title}
                </h1>

                {/* Page name */}
                {pageName && pageName !== 'This feature' && (
                  <div className="mt-3 flex items-center justify-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-primary/80">
                    <span className="h-px w-5 bg-primary/30" />
                    {pageName}
                    <span className="h-px w-5 bg-primary/30" />
                  </div>
                )}

                {/* Message */}
                <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-muted-foreground sm:mt-6 sm:text-base sm:leading-8">
                  {message}
                </p>

                {/* ================================================= */}
                {/* AI SEEKER TAGLINE */}
                {/* ================================================= */}

                <div className="mx-auto mt-7 flex w-fit items-center gap-2 rounded-full border border-border/40 bg-muted/30 px-3 py-1.5 text-[10px] font-medium text-muted-foreground backdrop-blur-sm sm:text-xs">
                  <Sparkles className="h-3.5 w-3.5 text-primary" />
                  <span>
                    Expanding the future of{' '}
                    <span className="font-semibold text-foreground">
                      AI-powered work
                    </span>
                  </span>
                </div>
              </div>

              {/* ================================================= */}
              {/* FEATURES */}
              {/* ================================================= */}

              <div className="mx-auto mt-10 grid max-w-4xl gap-3 sm:mt-12 sm:grid-cols-3 sm:gap-4">
                <FeaturePreviewCard
                  icon={Sparkles}
                  title="Smarter Experience"
                  description="AI-powered tools designed around your workflow."
                />

                <FeaturePreviewCard
                  icon={Briefcase}
                  title="More Opportunities"
                  description="Discover better remote work and AI opportunities."
                />

                <FeaturePreviewCard
                  icon={Zap}
                  title="Built for Speed"
                  description="A faster, cleaner experience for modern talent."
                />
              </div>

              {/* ================================================= */}
              {/* LAUNCH / NOTIFICATION CARD */}
              {/* ================================================= */}

              <div className="mx-auto mt-5 max-w-4xl sm:mt-6">
                <div className="relative overflow-hidden rounded-2xl border border-primary/15 bg-gradient-to-br from-primary/[0.07] via-background/30 to-violet-500/[0.05] p-4 backdrop-blur-xl sm:rounded-3xl sm:p-5">
                  {/* Card glow */}
                  <div className="pointer-events-none absolute -right-20 -top-20 h-40 w-40 rounded-full bg-primary/[0.08] blur-3xl" />

                  <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex min-w-0 items-start gap-3.5">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-primary/10 bg-primary/10 sm:h-12 sm:w-12">
                        <Bell className="h-5 w-5 text-primary" />
                      </div>

                      <div className="min-w-0">
                        <p className="text-sm font-bold sm:text-base">
                          Be first to know
                        </p>

                        <p className="mt-1 max-w-md text-xs leading-5 text-muted-foreground sm:text-sm">
                          Stay connected with AI Seeker and hear about new
                          opportunities, features, and launches.
                        </p>
                      </div>
                    </div>

                    <Button
                      asChild
                      className="group h-11 w-full shrink-0 rounded-xl px-5 shadow-lg shadow-primary/10 sm:w-auto"
                    >
                      <Link href="/contact">
                        <Mail className="mr-2 h-4 w-4" />
                        Contact Us
                        <ArrowUpRight className="ml-1 h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                      </Link>
                    </Button>
                  </div>
                </div>
              </div>

              {/* ================================================= */}
              {/* TRUST / MARKETPLACE STRIP */}
              {/* ================================================= */}

              <div className="mx-auto mt-7 max-w-4xl">
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  <MiniStat
                    icon={Globe2}
                    label="Global"
                    value="Opportunities"
                  />

                  <MiniStat
                    icon={Briefcase}
                    label="Remote"
                    value="Work"
                  />

                  <MiniStat
                    icon={Bot}
                    label="AI"
                    value="Powered"
                  />

                  <MiniStat
                    icon={Users}
                    label="Talent"
                    value="First"
                  />
                </div>
              </div>

              {/* ================================================= */}
              {/* FOOTER */}
              {/* ================================================= */}

              <div className="mt-8 flex flex-col items-center justify-center gap-2 text-center sm:mt-10 sm:flex-row">
                <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground sm:text-[11px]">
                  <Rocket className="h-3.5 w-3.5 text-primary" />
                  Building the next generation of work
                </div>

                <span className="hidden text-muted-foreground/30 sm:block">
                  •
                </span>

                <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground sm:text-[11px]">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                  Worth the wait
                </div>
              </div>
            </div>
          </Card>

          {/* ================================================== */}
          {/* BRAND FOOTER */}
          {/* ================================================== */}

          <div className="mt-5 flex items-center justify-center gap-2 text-[10px] text-muted-foreground sm:mt-6 sm:text-xs">
            <div className="flex h-6 w-6 items-center justify-center rounded-md bg-primary/10">
              <Sparkles className="h-3 w-3 text-primary" />
            </div>

            <span>
              Powered by{' '}
              <span className="font-semibold text-foreground">AI Seeker</span>
            </span>
          </div>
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
    <div
      className={cn(
        'group relative overflow-hidden rounded-2xl',
        'border border-border/40 bg-muted/[0.07]',
        'p-4 text-center transition-all duration-300',
        'hover:-translate-y-0.5 hover:border-primary/20',
        'hover:bg-primary/[0.035] hover:shadow-lg hover:shadow-primary/[0.04]',
        'sm:p-5',
      )}
    >
      {/* Hover glow */}
      <div className="pointer-events-none absolute -right-8 -top-8 h-20 w-20 rounded-full bg-primary/[0.05] opacity-0 blur-2xl transition-opacity duration-300 group-hover:opacity-100" />

      <div className="relative">
        <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl border border-primary/10 bg-primary/10 transition-transform duration-300 group-hover:scale-105">
          <Icon className="h-5 w-5 text-primary" />
        </div>

        <p className="mt-3 text-sm font-bold">{title}</p>

        <p className="mx-auto mt-1.5 max-w-[18rem] text-[11px] leading-5 text-muted-foreground">
          {description}
        </p>
      </div>
    </div>
  );
}

// ============================================================
// FLOATING BADGE
// ============================================================

function FloatingBadge({
  icon: Icon,
  text,
  className,
}: {
  icon: LucideIcon;
  text: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'absolute flex items-center gap-2 rounded-full',
        'border border-border/30 bg-card/40 px-3 py-2',
        'text-[10px] font-medium text-muted-foreground',
        'shadow-xl backdrop-blur-xl',
        className,
      )}
    >
      <Icon className="h-3.5 w-3.5 text-primary" />
      {text}
    </div>
  );
}

// ============================================================
// MINI STAT
// ============================================================

function MiniStat({
  icon: Icon,
  label,
  value,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
}) {
  return (
    <div className="flex min-w-0 items-center justify-center gap-2 rounded-xl border border-border/30 bg-muted/[0.05] px-2.5 py-2.5">
      <Icon className="h-3.5 w-3.5 shrink-0 text-primary/80" />

      <div className="min-w-0 text-left">
        <p className="truncate text-[9px] uppercase tracking-wider text-muted-foreground">
          {label}
        </p>

        <p className="truncate text-[10px] font-bold text-foreground">
          {value}
        </p>
      </div>
    </div>
  );
}

// ============================================================
// FULL SCREEN WRAPPER
// ============================================================

export function ComingSoonWrapper({
  children,
  pageKey,
}: {
  children: React.ReactNode;
  pageKey: string;
}) {
  const [visibility, setVisibility] = useState<PageVisibilityData | null>(
    null,
  );

  useEffect(() => {
    fetchPageVisibility(pageKey).then(setVisibility);
  }, [pageKey]);

  // Loading state
  if (visibility === null) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="relative">
          <div className="absolute -inset-4 rounded-full bg-primary/10 blur-xl" />

          <div className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-primary/20 bg-card/80 shadow-lg">
            <div className="h-5 w-5 animate-spin rounded-full border-2 border-primary/20 border-t-primary" />
          </div>
        </div>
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
// FETCH PAGE VISIBILITY
// ============================================================

async function fetchPageVisibility(
  pageKey: string,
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