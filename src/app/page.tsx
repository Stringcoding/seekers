import Link from 'next/link';
import { Suspense } from 'react';
import {
  Search,
  SlidersHorizontal,
  HelpCircle,
  Briefcase,
  ChevronRight,
} from 'lucide-react';

export const revalidate = 300;

// ============================================================
// TYPES
// ============================================================

interface PageProps {
  searchParams?: Promise<{
    category?: string;
    type?: string;
    q?: string;
    sort?: string;
    page?: string;
  }>;
}

// Dummy Mock Data for instant preview safety
const MOCK_JOBS = [
  {
    id: '1',
    title: 'Consultant Expert - AI Prompt Evaluator',
    slug: 'consultant-expert-ai-prompt-evaluator',
    company: 'Ethos',
    logo: '⚡',
    type: 'contract',
    category: 'AI Training',
    salary: '$90 - $120',
    salaryType: '/hr',
    location: 'Remote',
    posted: 'Today',
  },
  {
    id: '2',
    title: 'Engagement Leader & Domain Expert',
    slug: 'engagement-leader-domain-expert',
    company: 'Ethos',
    logo: '💼',
    type: 'contract',
    category: 'Business',
    salary: '$90 - $120',
    salaryType: '/hr',
    location: 'Remote',
    posted: 'Today',
  },
  {
    id: '3',
    title: 'Healthcare Strategy Manager Expert',
    slug: 'healthcare-strategy-manager-expert',
    company: 'Ethos',
    logo: '🏥',
    type: 'one-time-gig',
    category: 'Healthcare',
    salary: '$90 - $120',
    salaryType: '/hr',
    location: 'Remote',
    posted: 'Today',
  },
];

const PLATFORMS = [
  { name: 'Alignerr', icon: '🔺' },
  { name: 'Mercor', icon: 'Ⓜ️' },
  { name: 'Micro1', icon: '🇲' },
  { name: 'SME Careers', icon: '🇸' },
  { name: 'Turing', icon: '🇹' },
];

const CATEGORIES = [
  { name: 'Generalist', icon: '📋' },
  { name: 'Tech', icon: '💻' },
  { name: 'Writing', icon: '✍️' },
  { name: 'Language', icon: '🌐' },
];

// Helper class merger
function cn(...classes: (string | boolean | undefined)[]) {
  return classes.filter(Boolean).join(' ');
}

// ============================================================
// JOB FEED COMPONENT
// ============================================================

async function JobFeed({
  searchParams,
}: {
  searchParams?: PageProps['searchParams'];
}) {
  const params = (await searchParams) || {};
  const currentSort = params.sort || 'featured';

  return (
    <div className="mt-6 space-y-4">
      {/* Top Controls Bar */}
      <div className="flex items-center justify-between border-b border-border/40 pb-3">
        <div>
          <h2 className="text-xl font-black text-foreground sm:text-2xl">
            485 Jobs
          </h2>
          <p className="text-xs font-semibold text-muted-foreground">
            of 2317 total • showing global remote roles
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-muted-foreground">Sort by:</span>
          <select
            defaultValue={currentSort}
            className="h-9 rounded-xl border border-border/80 bg-card px-2.5 text-xs font-bold text-foreground outline-none focus:ring-2 focus:ring-emerald-500/20"
          >
            <option value="featured">Featured</option>
            <option value="latest">Latest</option>
            <option value="salary">Top Pay</option>
          </select>
        </div>
      </div>

      {/* App Style Job Cards */}
      <div className="space-y-3.5">
        {MOCK_JOBS.map((job) => (
          <Link key={job.id} href={`/jobs/${job.slug}`} className="block">
            <article className="group relative overflow-hidden rounded-2xl border border-border/60 bg-card p-4 transition-all hover:border-emerald-500/40 hover:shadow-lg hover:shadow-emerald-500/5 sm:p-5">
              {/* Green Left Accent Bar */}
              <div className="absolute inset-y-0 left-0 w-1.5 bg-gradient-to-b from-emerald-400 to-teal-600 rounded-l-2xl" />

              <div className="flex items-start justify-between gap-3 pl-2">
                <div className="flex gap-3">
                  {/* Company Avatar */}
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border/60 bg-muted/40 text-base font-black">
                    {job.logo}
                  </div>

                  {/* Job Details */}
                  <div className="min-w-0">
                    <h3 className="text-base font-black leading-snug tracking-tight text-foreground group-hover:text-emerald-500">
                      {job.title}
                    </h3>

                    <div className="mt-1 flex flex-wrap items-center gap-2 text-xs font-semibold text-muted-foreground">
                      <span className="font-bold text-foreground">{job.company}</span>
                      <span>•</span>
                      <span>🎓 Any</span>
                      <span>•</span>
                      <span className="rounded bg-muted/80 px-1.5 py-0.5 text-[10px] font-bold text-foreground">
                        🆕 {job.posted}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Salary Tag Top Right */}
                <div className="text-right shrink-0">
                  <div className="flex items-center justify-end text-sm font-black text-amber-500">
                    <span>{job.salary}</span>
                    <HelpCircle className="ml-1 h-3.5 w-3.5 text-muted-foreground/60" />
                  </div>
                  <span className="text-[10px] font-bold text-muted-foreground">
                    {job.salaryType}
                  </span>
                </div>
              </div>

              {/* Badges */}
              <div className="mt-3.5 flex flex-wrap gap-1.5 pl-2">
                <span className="rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-2.5 py-1 text-[10px] font-extrabold text-emerald-500">
                  {job.location}
                </span>

                <span className="rounded-xl border border-border/70 bg-muted/30 px-2.5 py-1 text-[10px] font-extrabold text-muted-foreground capitalize">
                  {job.type.replace(/-/g, ' ')}
                </span>

                <span className="rounded-xl border border-sky-500/20 bg-sky-500/10 px-2.5 py-1 text-[10px] font-extrabold text-sky-500">
                  {job.category}
                </span>
              </div>
            </article>
          </Link>
        ))}
      </div>
    </div>
  );
}

// ============================================================
// MAIN PAGE COMPONENT
// ============================================================

export default async function HomePage({ searchParams }: PageProps) {
  const params = (await searchParams) || {};
  const currentType = params.type || '';

  return (
    <main className="min-h-screen bg-background pb-12 font-sans text-foreground">
      {/* Top Banner */}
      <div className="border-b border-emerald-500/20 bg-emerald-500/10 px-4 py-2 text-center text-xs font-bold text-emerald-600 dark:text-emerald-400">
        <span className="mr-2 rounded bg-emerald-500 px-1.5 py-0.5 text-[10px] font-black text-white">
          NEW
        </span>
        Prove what you know with the Certified AI Training Fundamentals exam.{' '}
        <Link href="/certify" className="underline font-extrabold">
          Get certified
        </Link>
      </div>

      <div className="mx-auto max-w-4xl px-4 pt-6">
        {/* Header */}
        <div className="space-y-1">
          <span className="text-[10px] font-black uppercase tracking-widest text-emerald-500">
            AI TRAINING JOB BOARD
          </span>
          <h1 className="text-3xl font-black tracking-tight sm:text-4xl">
            Remote AI Training & Data Annotation Jobs
          </h1>
          <p className="text-xs font-semibold text-muted-foreground">
            2317 roles from 10 platforms
          </p>
        </div>

        {/* Tab Selection */}
        <div className="mt-6 flex border-b border-border/60 overflow-x-auto scrollbar-none">
          {[
            ['All', ''],
            ['Contract', 'contract'],
            ['One-Time Gigs', 'one-time-gig'],
            ['Full-Time', 'full-time'],
          ].map(([label, value]) => {
            const isActive = currentType === value;
            return (
              <Link
                key={label}
                href={`/?type=${value}`}
                className="relative mr-6 shrink-0 pb-3"
              >
                <span
                  className={cn(
                    'text-xs font-extrabold transition-colors sm:text-sm',
                    isActive
                      ? 'text-emerald-500'
                      : 'text-muted-foreground hover:text-foreground'
                  )}
                >
                  {label}
                  {value === 'one-time-gig' && (
                    <span className="ml-1 text-[9px] font-black uppercase text-amber-500">
                      NEW!
                    </span>
                  )}
                </span>
                {isActive && (
                  <div className="absolute bottom-0 left-0 right-0 h-0.5 rounded-full bg-emerald-500" />
                )}
              </Link>
            );
          })}
        </div>

        {/* Inline Search Bar */}
        <div className="mt-4 flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search by skill, role, or platform..."
              className="h-11 w-full rounded-xl border border-border bg-card pl-10 pr-4 text-xs font-bold text-foreground outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
            />
          </div>
          <button className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-500 text-white shadow-sm hover:bg-emerald-600">
            <SlidersHorizontal className="h-4 w-4" />
          </button>
        </div>

        {/* Popular Categories */}
        <div className="mt-4 flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          <span className="text-xs font-bold text-muted-foreground shrink-0">Popular:</span>
          {CATEGORIES.map((cat) => (
            <button
              key={cat.name}
              className="flex shrink-0 items-center gap-1.5 rounded-full border border-border/80 bg-card px-3 py-1 text-xs font-bold hover:border-emerald-500/40"
            >
              <span>{cat.icon}</span>
              <span>{cat.name}</span>
            </button>
          ))}
        </div>

        {/* Platforms Row */}
        <div className="mt-3 flex gap-2 overflow-x-auto pb-2 scrollbar-none">
          {PLATFORMS.map((platform) => (
            <div
              key={platform.name}
              className="flex shrink-0 items-center gap-2 rounded-xl border border-border/70 bg-card px-3 py-1.5 text-xs font-extrabold shadow-xs"
            >
              <span>{platform.icon}</span>
              <span>{platform.name}</span>
            </div>
          ))}
        </div>

        {/* Job Feed */}
        <Suspense fallback={<div className="p-8 text-center text-xs font-bold">Loading feed...</div>}>
          <JobFeed searchParams={searchParams} />
        </Suspense>
      </div>
    </main>
  );
}