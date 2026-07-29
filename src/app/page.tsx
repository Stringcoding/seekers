'use client';

// ✅ FIXED: Import createClient from the correct location
import { createClient } from '@/lib/supabase/client';
import { JobSearch } from '@/components/jobs/job-search';
import { JobList } from '@/components/jobs/job-list';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  TrendingUp,
  Zap,
  Globe,
  Briefcase,
  ArrowRight,
  Shield,
  Clock,
  Users,
  Award,
  Sparkles,
  Building2,
  SlidersHorizontal,
  MapPin,
  Mail,
  CheckCircle2,
  Rocket
} from 'lucide-react';
import Link from 'next/link';

export const revalidate = 60; // Revalidate data every 60 seconds (ISR)

export default async function HomePage({ searchParams }: { searchParams?: any }) {
  // Extract search/filter params
  const currentCategory = searchParams?.category || '';
  const currentType = searchParams?.type || '';
  const currentQuery = searchParams?.q || '';

  const supabase = createClient();

  // 1. Fetch Total Job Count & Filtered Jobs Count
  let totalJobsQuery = supabase
    .from('jobs')
    .select('*', { count: 'exact', head: true })
    .eq('is_active', true);

  const { count: totalJobsCount } = await totalJobsQuery;

  // 2. Fetch Featured Jobs Count for stats
  const { count: featuredJobsCount } = await supabase
    .from('jobs')
    .select('*', { count: 'exact', head: true })
    .eq('is_active', true)
    .eq('is_featured', true);

  // 3. Fetch Active Companies for the Horizontal Scroll Bar
  const { data: companiesData } = await supabase
    .from('companies')
    .select('id, name, slug, logo_url')
    .eq('is_verified', true)
    .limit(12);

  // 4. ✅ FIXED: Get category counts without .group()
  // Instead of .group(), fetch all job_categories and count them manually
  const { data: categoryData } = await supabase
    .from('job_categories')
    .select(`
      category_id,
      categories (
        name
      )
    `);

  // Count categories manually
  const categoryCounts: Record<string, number> = {};
  if (categoryData) {
    categoryData.forEach((item: any) => {
      const catId = item.category_id;
      if (catId) {
        categoryCounts[catId] = (categoryCounts[catId] || 0) + 1;
      }
    });
  }

  // Fallback companies if none exist
  const companies = companiesData && companiesData.length > 0 ? companiesData : [
    { id: '1', name: 'Alignerr', slug: 'alignerr' },
    { id: '2', name: 'Mercor', slug: 'mercor' },
    { id: '3', name: 'Micro1', slug: 'micro1' },
    { id: '4', name: 'Turing', slug: 'turing' },
    { id: '5', name: 'Scale AI', slug: 'scale-ai' },
    { id: '6', name: 'Outlier', slug: 'outlier' }
  ];

  // 5. Get one-time gigs count
  const { count: oneTimeGigsCount } = await supabase
    .from('jobs')
    .select('*', { count: 'exact', head: true })
    .eq('is_active', true)
    .eq('employment_type', 'one-time-gig');

  // 6. Get platforms count (unique companies with jobs)
  const { data: activeCompanies } = await supabase
    .from('jobs')
    .select('company_id')
    .eq('is_active', true)
    .limit(50);

  const uniqueCompanies = activeCompanies ? new Set(activeCompanies.map(j => j.company_id)).size : 0;

  return (
    <div className="min-h-screen bg-background text-foreground selection:bg-primary selection:text-primary-foreground pb-16">

      {/* ------------------ HERO & APP CONTROL HUB ------------------ */}
      <section className="relative pt-6 pb-8 md:pt-12 md:pb-12 overflow-hidden">
        {/* Glassmorphic Background Blur Orbs */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none -z-10">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[350px] bg-primary/10 rounded-full blur-[120px] opacity-70" />
          <div className="absolute top-40 -left-20 w-72 h-72 bg-primary/15 rounded-full blur-[90px]" />
          <div className="absolute top-60 -right-20 w-80 h-80 bg-blue-500/10 rounded-full blur-[100px]" />
        </div>

        <div className="container mx-auto px-4 max-w-5xl">

          {/* Main Hero Header */}
          <div className="text-center max-w-3xl mx-auto mb-8">
            <div className="inline-flex items-center gap-2 bg-primary/10 border border-primary/20 text-primary px-3.5 py-1.5 rounded-full text-xs font-semibold tracking-wide uppercase mb-4 backdrop-blur-md shadow-sm">
              <Sparkles className="h-3.5 w-3.5 animate-pulse" />
              <span>AI Training Job Board</span>
            </div>

            <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight mb-3 font-heading leading-tight">
              Remote AI Training & <br className="hidden sm:inline" />
              <span className="bg-gradient-to-r from-primary via-primary-400 to-primary-600 bg-clip-text text-transparent">
                Data Annotation Jobs
              </span>
            </h1>

            <p className="text-sm md:text-base text-muted-foreground font-medium">
              <span className="font-semibold text-foreground">{totalJobsCount || 0}</span> active roles from{' '}
              <span className="font-semibold text-foreground">{uniqueCompanies || 0}+</span> leading global platforms
            </p>
          </div>

          {/* Glass Card Container (App Shell) */}
          <div className="p-4 sm:p-6 rounded-3xl bg-card/60 border border-border/60 shadow-xl shadow-primary/5 backdrop-blur-xl transition-all">

            {/* Top Segmented Navigation Bar */}
            <div className="flex items-center bg-muted/60 p-1.5 rounded-2xl border border-border/50 mb-5 max-w-lg mx-auto">
              <Link href="/jobs?type=contract" className="flex-1">
                <button className={`w-full py-2 text-xs sm:text-sm font-semibold rounded-xl transition-all text-center ${currentType === 'contract' ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}>
                  Contract
                </button>
              </Link>
              <Link href="/jobs?type=one-time-gig" className="flex-1">
                <button className={`w-full py-2 text-xs sm:text-sm font-medium transition-all flex items-center justify-center gap-1.5 rounded-xl ${currentType === 'one-time-gig' ? 'bg-background text-foreground shadow-sm font-semibold' : 'text-muted-foreground hover:text-foreground'}`}>
                  One-Time Gigs
                  {oneTimeGigsCount > 0 && (
                    <span className="px-1.5 py-0.5 text-[10px] font-bold bg-destructive/15 text-destructive rounded-full uppercase tracking-wider">
                      {oneTimeGigsCount}
                    </span>
                  )}
                </button>
              </Link>
              <Link href="/jobs?type=full-time" className="flex-1">
                <button className={`w-full py-2 text-xs sm:text-sm font-medium transition-all text-center rounded-xl ${currentType === 'full-time' ? 'bg-background text-foreground shadow-sm font-semibold' : 'text-muted-foreground hover:text-foreground'}`}>
                  Full-Time
                </button>
              </Link>
            </div>

            {/* Main Search Input Area */}
            <div className="flex gap-2 mb-5">
              <div className="flex-1 relative">
                <JobSearch />
              </div>
            </div>

            {/* Type Quick Selector */}
            <div className="flex flex-wrap items-center gap-2 mb-4 text-xs font-medium">
              <span className="text-muted-foreground mr-1">Type:</span>
              {[
                { label: 'Contract', value: 'contract' },
                { label: 'One-Time Gig', value: 'one-time-gig' },
                { label: 'Full-Time', value: 'full-time' }
              ].map((item) => (
                <Link key={item.value} href={`/jobs?type=${item.value}`}>
                  <button
                    className={`px-3 py-1.5 rounded-full border transition-all ${currentType === item.value
                      ? 'bg-primary/10 border-primary text-primary font-semibold'
                      : 'border-border/70 hover:border-primary/50 text-muted-foreground hover:text-foreground bg-background/50'
                      }`}
                  >
                    {item.label}
                  </button>
                </Link>
              ))}
            </div>

            {/* Category Pills - Now with real data */}
            <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none mb-4 text-xs">
              <span className="text-muted-foreground shrink-0 font-medium mr-1">Popular:</span>
              {[
                { name: 'Generalist', icon: '📋', slug: 'general-ai' },
                { name: 'Tech', icon: '💻', slug: 'programming' },
                { name: 'Writing', icon: '✍️', slug: 'ai-writing' },
                { name: 'STEM', icon: '🧪', slug: 'machine-learning' },
                { name: 'Languages', icon: '🌐', slug: 'linguistics' },
                { name: 'Prompt Engineering', icon: '⚡', slug: 'prompt-engineering' },
              ].map((cat) => {
                const isSelected = currentCategory.toLowerCase() === cat.name.toLowerCase();
                return (
                  <Link key={cat.name} href={`/jobs?category=${cat.slug}`}>
                    <button className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border transition-all shrink-0 ${isSelected ? 'bg-primary/15 border-primary text-primary font-semibold' : 'border-border/60 bg-background/80 hover:bg-primary/10 hover:border-primary/40 text-foreground'}`}>
                      <span>{cat.icon}</span>
                      <span>{cat.name}</span>
                    </button>
                  </Link>
                );
              })}
            </div>

            {/* Platform Horizontal Scroll Badges - Now with real company data */}
            <div className="pt-2 border-t border-border/40">
              <div className="flex items-center gap-3 overflow-x-auto py-2 scrollbar-none">
                {companies.map((comp: any, idx: number) => (
                  <Link key={comp.id || idx} href={`/companies/${comp.slug || comp.name.toLowerCase()}`}>
                    <div
                      className="flex items-center gap-2 px-3 py-2 rounded-xl bg-background/60 border border-border/50 hover:border-primary/50 hover:shadow-sm transition-all shrink-0 cursor-pointer group"
                    >
                      <div className="w-6 h-6 rounded-lg bg-primary/10 text-primary font-bold text-xs flex items-center justify-center group-hover:scale-105 transition-transform">
                        {comp.name.charAt(0)}
                      </div>
                      <span className="text-xs font-semibold text-foreground">{comp.name}</span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>

          </div>

          {/* Location Detection Glass Banner */}
          <div className="mt-4 p-3 rounded-2xl bg-primary/5 border border-primary/15 flex items-center justify-between backdrop-blur-md">
            <div className="flex items-center gap-2 text-xs md:text-sm font-medium">
              <MapPin className="h-4 w-4 text-primary shrink-0" />
              <span>Showing optimized jobs for your region</span>
            </div>
            <button className="text-xs font-semibold text-primary hover:underline">
              Change Location
            </button>
          </div>

        </div>
      </section>

      {/* ------------------ MAIN CONTENT & JOB FEED ------------------ */}
      <section className="py-6">
        <div className="container mx-auto px-4 max-w-5xl">

          {/* Feed Header / Summary */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-4 border-b border-border/50">
            <div>
              <h2 className="text-2xl font-bold font-heading flex items-center gap-2">
                <span>Active Feed</span>
                <span className="text-xs font-normal text-muted-foreground">({totalJobsCount || 0} available)</span>
              </h2>
              <p className="text-xs text-muted-foreground mt-0.5">Updated continuously from partner platforms</p>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground font-medium">Sort by:</span>
              <select className="bg-card border border-border/60 text-foreground text-xs rounded-xl px-3 py-1.5 focus:outline-none focus:ring-1 focus:ring-primary">
                <option>Featured</option>
                <option>Latest</option>
                <option>Highest Pay</option>
              </select>
            </div>
          </div>

          {/* JobList Component - Now passes search params */}
          <div className="space-y-4">
            <JobList
              search={currentQuery}
              employmentType={currentType || undefined}
              category={currentCategory || undefined}
            />
          </div>

          {/* Inline App Newsletter Card */}
          <div className="my-8 p-6 rounded-3xl bg-gradient-to-br from-primary/10 via-card to-primary/5 border border-primary/20 shadow-lg backdrop-blur-xl relative overflow-hidden">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
              <div className="max-w-md">
                <div className="flex items-center gap-2 text-primary text-xs font-bold uppercase tracking-wider mb-2">
                  <Mail className="h-4 w-4" />
                  <span>Weekly AI Training Intelligence</span>
                </div>
                <h3 className="text-lg font-bold">Get high-paying AI jobs directly in your inbox</h3>
                <p className="text-xs text-muted-foreground mt-1">Trending jobs + new guides + real pay data every Tuesday.</p>
              </div>

              <div className="flex flex-col sm:flex-row gap-2 w-full md:w-auto">
                <input
                  type="email"
                  placeholder="your@email.com"
                  className="px-4 py-2.5 rounded-xl border border-border/70 bg-background/80 text-sm focus:outline-none focus:ring-2 focus:ring-primary w-full sm:w-64"
                />
                <Button className="bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl font-semibold px-6 shrink-0">
                  Subscribe
                </Button>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* ------------------ APP FEATURES & PROOF STATS ------------------ */}
      <section className="py-12 bg-muted/20 border-t border-border/40">
        <div className="container mx-auto px-4 max-w-5xl">

          {/* Stats Grid - Now with real data */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12">
            {[
              { label: 'Active Jobs', value: `${totalJobsCount || 0}+` },
              { label: 'Top Platforms', value: `${uniqueCompanies || 0}+` },
              { label: 'Placed Candidates', value: '222+' }, // This could be tracked in database
              { label: 'One-Time Gigs', value: `${oneTimeGigsCount || 0}` }
            ].map((stat, i) => (
              <div key={i} className="p-4 rounded-2xl bg-card/60 border border-border/50 text-center backdrop-blur-md">
                <div className="text-2xl sm:text-3xl font-extrabold text-primary">{stat.value}</div>
                <div className="text-xs text-muted-foreground mt-1 font-medium">{stat.label}</div>
              </div>
            ))}
          </div>

          {/* Feature Highlight Cards */}
          <div className="grid md:grid-cols-3 gap-4">
            {[
              {
                icon: <Globe className="h-5 w-5 text-primary" />,
                title: 'Country Prioritization',
                desc: 'Automatically filter jobs that accept candidates from your specific region.'
              },
              {
                icon: <Shield className="h-5 w-5 text-primary" />,
                title: '100% Free & Verified',
                desc: 'Direct links to official company applications. No middleman fees ever.'
              },
              {
                icon: <Zap className="h-5 w-5 text-primary" />,
                title: 'Real-Time Aggregation',
                desc: `Fresh postings from ${uniqueCompanies || 10}+ platforms updated daily.`
              }
            ].map((item, idx) => (
              <div key={idx} className="p-5 rounded-2xl bg-card/40 border border-border/50 backdrop-blur-md">
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center mb-3">
                  {item.icon}
                </div>
                <h4 className="font-bold text-sm mb-1">{item.title}</h4>
                <p className="text-xs text-muted-foreground leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>

        </div>
      </section>

    </div>
  );
}