// src/app/(public)/about/about-content.tsx

'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ComingSoonWrapper } from '@/components/shared/coming-soon';

import {
  Rocket,
  Users,
  Shield,
  Globe,
  Briefcase,
  ArrowRight,
  Clock,
  Building2,
  Mail,
  GraduationCap,
  Trophy,
  CheckCircle2,
  BookOpen,
  Loader2,
  Share2,
  Copy,
  Check,
  ChevronUp,
  Star,
  Send,
  RefreshCw,
  Award,
  ShieldCheck,
  TrendingUp,
  Compass,
  Layers,
  Terminal,
  Sigma,
  Languages,
  FileSearch,
  Cpu,
} from 'lucide-react';
import { FaTwitter, FaGithub, FaLinkedin } from 'react-icons/fa';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils/cn';
import { createClient } from '@/lib/supabase/client';
import { useToast } from '@/providers/toast-provider';
import { useAuth } from '@/providers/auth-provider';
import { useCountry } from '@/providers/country-provider';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { TooltipProvider } from '@/components/ui/tooltip';
import { ErrorBoundary } from '@/components/shared/error-boundary';

// =============================================
// TYPES
// =============================================

interface TeamMember {
  id: string;
  name: string;
  role: string;
  avatar: string;
  bio: string;
  expertise?: string[];
  certifications?: string[];
  social: {
    linkedin?: string;
    twitter?: string;
    github?: string;
  };
  is_active?: boolean;
}

interface Platform {
  id: string;
  name: string;
  slug: string;
  logo_url: string | null;
  is_verified: boolean;
  job_count?: number;
}

interface Testimonial {
  id: string;
  name: string;
  role: string;
  content: string;
  avatar: string;
  rating: number;
  company?: string;
}

// =============================================
// CONSTANTS
// =============================================

const VALUES = [
  {
    icon: <Compass className="h-5 w-5" />,
    title: 'Mission-Driven',
    description:
      'Democratizing access to high-paying, remote AI model training and evaluation roles globally.',
    gradient: 'from-blue-500/15 via-blue-500/5 to-transparent',
    border: 'border-blue-500/20 hover:border-blue-500/40',
    textColor: 'text-blue-500 dark:text-blue-400',
    glow: 'group-hover:shadow-[0_0_30px_-5px_rgba(59,130,246,0.2)]',
  },
  {
    icon: <Users className="h-5 w-5" />,
    title: 'Community First',
    description:
      'Empowering specialists and domain experts through transparent pay rates and shared insights.',
    gradient: 'from-emerald-500/15 via-emerald-500/5 to-transparent',
    border: 'border-emerald-500/20 hover:border-emerald-500/40',
    textColor: 'text-emerald-500 dark:text-emerald-400',
    glow: 'group-hover:shadow-[0_0_30px_-5px_rgba(16,185,129,0.2)]',
  },
  {
    icon: <ShieldCheck className="h-5 w-5" />,
    title: 'Trust & Transparency',
    description:
      'Rigorous vetting of job listings, eliminating spam and scam posts from unverified sources.',
    gradient: 'from-purple-500/15 via-purple-500/5 to-transparent',
    border: 'border-purple-500/20 hover:border-purple-500/40',
    textColor: 'text-purple-500 dark:text-purple-400',
    glow: 'group-hover:shadow-[0_0_30px_-5px_rgba(168,85,247,0.2)]',
  },
  {
    icon: <Layers className="h-5 w-5" />,
    title: 'Continuous Innovation',
    description:
      'Pioneering structured ways to match niche skills like RLHF, STEM, and bilingual writing with top AI labs.',
    gradient: 'from-pink-500/15 via-pink-500/5 to-transparent',
    border: 'border-pink-500/20 hover:border-pink-500/40',
    textColor: 'text-pink-500 dark:text-pink-400',
    glow: 'group-hover:shadow-[0_0_30px_-5px_rgba(236,72,153,0.2)]',
  },
];

const STATS = [
  { label: 'Platforms Tracked', value: '12+', icon: <Building2 className="h-4 w-4" />, change: '+2 this month' },
  { label: 'Active Openings', value: '1,600+', icon: <Briefcase className="h-4 w-4" />, change: 'Real-time sync' },
  { label: 'Placed Experts', value: '250+', icon: <Users className="h-4 w-4" />, change: '94% satisfaction' },
  { label: 'Countries Covered', value: '65+', icon: <Globe className="h-4 w-4" />, change: 'Global access' },
  { label: 'Talent Network', value: '12K+', icon: <Cpu className="h-4 w-4" />, change: 'Active peers' },
  { label: 'Specialized Gigs', value: '85+', icon: <Clock className="h-4 w-4" />, change: 'Hourly & Project' },
];

const MILESTONES = [
  {
    year: 'Q1 2024',
    title: 'Platform Aggregator Launch',
    description:
      'Rolled out unified tracking across Scale AI, Mercor, Turing, and Outlier.',
    icon: <Rocket className="h-4 w-4" />,
    badge: 'Foundation',
  },
  {
    year: 'Q3 2024',
    title: 'Crossed 10K Talent Network',
    description:
      'Built a global network of STEM PhDs, developers, and bilingual writers.',
    icon: <Users className="h-4 w-4" />,
    badge: 'Milestone',
  },
  {
    year: 'Q1 2025',
    title: 'AI Seeker Academy',
    description:
      'Launched RLHF, Prompting, and Code Evaluation training modules.',
    icon: <GraduationCap className="h-4 w-4" />,
    badge: 'Expansion',
  },
  {
    year: 'Q1 2026',
    title: 'Direct Talent Matching',
    description:
      'Enabled direct platform applications and instant skills verification.',
    icon: <Trophy className="h-4 w-4" />,
    badge: 'Innovation',
  },
];

const DOMAIN_TRACKS = [
  {
    icon: <Terminal className="h-5 w-5 text-blue-500" />,
    title: 'Code Reviewers',
    desc: 'Python, C++, System Design & Algorithmic Benchmark Evaluation.',
    badge: 'Engineering',
  },
  {
    icon: <Sigma className="h-5 w-5 text-purple-500" />,
    title: 'STEM Specialists',
    desc: 'Advanced Mathematics, Physics, Chemistry & Quantum Computing.',
    badge: 'Science',
  },
  {
    icon: <Languages className="h-5 w-5 text-emerald-500" />,
    title: 'Bilingual AI Writers',
    desc: 'Nuanced Localization, Cultural Context & Creative Writing.',
    badge: 'Linguistics',
  },
  {
    icon: <FileSearch className="h-5 w-5 text-pink-500" />,
    title: 'Prompt Evaluators',
    desc: 'RLHF, Red Teaming, Adversarial Testing & Quality Auditing.',
    badge: 'AI Safety',
  },
];

// =============================================
// CONTENT COMPONENT
// =============================================

function AboutContent() {
  const { addError, addSuccess, addInfo } = useToast();
  const { user } = useAuth();
  const { selectedCountry } = useCountry();
  const supabase = createClient();

  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [partnerPlatforms, setPartnerPlatforms] = useState<Platform[]>([]);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isShareDialogOpen, setIsShareDialogOpen] = useState(false);
  const [isCopied, setIsCopied] = useState(false);
  const [selectedMember, setSelectedMember] = useState<TeamMember | null>(null);
  const [isMemberModalOpen, setIsMemberModalOpen] = useState(false);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [isSubscribing, setIsSubscribing] = useState(false);
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [showBackToTop, setShowBackToTop] = useState(false);
  const [animatedStats, setAnimatedStats] = useState(false);

  const statsRef = useRef<HTMLDivElement>(null);
  const fetchedRef = useRef(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setAnimatedStats(true);
          }
        });
      },
      { threshold: 0.25 },
    );

    const currentStatsRef = statsRef.current;

    if (currentStatsRef) {
      observer.observe(currentStatsRef);
    }

    return () => {
      if (currentStatsRef) {
        observer.unobserve(currentStatsRef);
      }
    };
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      setShowBackToTop(window.scrollY > 400);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const fetchData = useCallback(async () => {
    try {
      const { data: teamData, error: teamError } = await supabase
        .from('profiles')
        .select(
          'id, full_name, role, bio, linkedin_url, github_url, avatar_url, is_active',
        )
        .in('role', ['admin', 'team'])
        .order('created_at', { ascending: true });

      if (teamError) throw teamError;

      const activeTeam = (teamData || []).filter(
        (member) => member.is_active !== false,
      );

      const transformedTeam: TeamMember[] = activeTeam.map((member: any) => ({
        id: member.id,
        name: member.full_name || 'Team Member',
        role: member.role === 'admin' ? 'Team Lead' : 'Team Member',
        avatar:
          member.avatar_url ||
          (member.full_name || 'T').charAt(0).toUpperCase(),
        bio:
          member.bio ||
          'Building the future of AI training discovery and verified matching.',
        expertise: ['AI Training', 'Machine Learning', 'Community Building'],
        certifications: ['AI Seeker Certified'],
        social: {
          linkedin: member.linkedin_url || undefined,
          github: member.github_url || undefined,
          twitter: undefined,
        },
        is_active: member.is_active !== false,
      }));

      if (transformedTeam.length === 0) {
        setTeamMembers([
          {
            id: '1',
            name: 'Alex Johnson',
            role: 'Founder & CEO',
            avatar: 'AJ',
            bio: 'Ex-Google AI researcher with 10+ years of experience in machine learning and RLHF dataset curation.',
            expertise: ['Machine Learning', 'RLHF', 'AI Research'],
            certifications: ['PhD Computer Science', 'Google AI Certified'],
            social: {
              linkedin: 'https://linkedin.com',
              twitter: 'https://twitter.com',
            },
          },
          {
            id: '2',
            name: 'Sarah Chen',
            role: 'Head of Product',
            avatar: 'SC',
            bio: 'Product leader focused on building AI talent match engines and domain expert training pipelines.',
            expertise: ['Product Strategy', 'AI Platforms', 'UX Design'],
            certifications: ['MBA', 'Product Management Certified'],
            social: { linkedin: 'https://linkedin.com' },
          },
          {
            id: '3',
            name: 'Michael Okafor',
            role: 'Lead AI Engineer',
            avatar: 'MO',
            bio: 'Full-stack ML engineer specializing in LLM evaluation frameworks and algorithmic code benchmarks.',
            expertise: ['LLM Evaluation', 'ML Engineering', 'Python'],
            certifications: ['ML Engineer Certified', 'AWS Certified'],
            social: {
              linkedin: 'https://linkedin.com',
              github: 'https://github.com',
            },
          },
          {
            id: '4',
            name: 'Emily Williams',
            role: 'Head of Community',
            avatar: 'EW',
            bio: 'Community builder dedicated to empowering global AI annotators, STEM experts, and linguists.',
            expertise: ['Community Management', 'Content Strategy', 'AI Ethics'],
            certifications: ['Community Management Certified'],
            social: { linkedin: 'https://linkedin.com' },
          },
        ]);
      } else {
        setTeamMembers(transformedTeam);
      }

      const { data: platformData, error: platformError } = await supabase
        .from('companies')
        .select('id, name, slug, logo_url, is_verified')
        .eq('is_verified', true)
        .is('deleted_at', null)
        .order('name', { ascending: true })
        .limit(10);

      if (platformError) throw platformError;

      if (platformData && platformData.length > 0) {
        const platformsWithCounts = await Promise.all(
          platformData.map(async (platform: any) => {
            const { count } = await supabase
              .from('jobs')
              .select('*', { count: 'exact', head: true })
              .eq('company_id', platform.id)
              .eq('is_active', true)
              .eq('status', 'published');

            return {
              ...platform,
              job_count: count || 0,
            };
          }),
        );
        setPartnerPlatforms(platformsWithCounts);
      } else {
        setPartnerPlatforms([
          { id: '1', name: 'Mercor', slug: 'mercor', logo_url: null, is_verified: true, job_count: 28 },
          { id: '2', name: 'Scale AI', slug: 'scale-ai', logo_url: null, is_verified: true, job_count: 42 },
          { id: '3', name: 'Outlier', slug: 'outlier', logo_url: null, is_verified: true, job_count: 35 },
          { id: '4', name: 'Turing', slug: 'turing', logo_url: null, is_verified: true, job_count: 50 },
          { id: '5', name: 'Alignerr', slug: 'alignerr', logo_url: null, is_verified: true, job_count: 19 },
        ]);
      }

      setTestimonials([
        {
          id: '1',
          name: 'Dr. Aris V.',
          role: 'CoT Math Evaluator',
          content:
            'AI Seeker completely streamlined how I find high-paying AI training contracts. The transparency and verification give me total peace of mind.',
          avatar: 'AV',
          rating: 5,
          company: 'Scale AI',
        },
        {
          id: '2',
          name: 'Maya S.',
          role: 'Red Teaming Specialist',
          content:
            'The best platform for discovering specialized AI evaluation gigs. I can easily filter by my domain expertise and connect instantly.',
          avatar: 'MS',
          rating: 5,
          company: 'Mercor',
        },
        {
          id: '3',
          name: 'James K.',
          role: 'Full-Stack Code Trainer',
          content:
            'Finding stable remote hourly work in LLM evaluation has never been smoother. The salary and hourly rates listed are accurate and verified.',
          avatar: 'JK',
          rating: 5,
          company: 'Turing',
        },
      ]);

      await supabase.from('user_activity').insert({
        user_id: user?.id || null,
        action_type: 'view_page',
        entity_type: 'page',
        metadata: {
          page: 'about',
          timestamp: new Date().toISOString(),
          country: selectedCountry,
        },
      });
    } catch (error: any) {
      console.error('Error fetching about page data:', error);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [supabase, user, selectedCountry]);

  useEffect(() => {
    if (!fetchedRef.current) {
      fetchedRef.current = true;

      const timer = setTimeout(() => {
        fetchData();
      }, 0);

      return () => clearTimeout(timer);
    }
  }, [fetchData]);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await fetchData();
    addSuccess('Information refreshed successfully');
  };

  const handleNewsletterSignup = async () => {
    if (!newsletterEmail.trim()) {
      addError('Please enter your email address');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newsletterEmail)) {
      addError('Please enter a valid email address');
      return;
    }

    setIsSubscribing(true);

    try {
      const { error } = await supabase.from('subscribers').insert({
        email: newsletterEmail.trim(),
        country: selectedCountry || null,
        subscribed_at: new Date().toISOString(),
        is_active: true,
      });

      if (error) throw error;

      setIsSubscribed(true);
      addSuccess('Successfully subscribed to AI Seeker insights!');
    } catch (error: any) {
      if (error.code === '23505') {
        addInfo('This email is already registered to our newsletter.');
        setIsSubscribed(true);
      } else {
        console.error('Error subscribing:', error);
        addError('Failed to subscribe. Please try again.');
      }
    } finally {
      setIsSubscribing(false);
    }
  };

  const handleCopyLink = async () => {
    await navigator.clipboard.writeText(window.location.href);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
    addSuccess('Link copied to clipboard!');
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background text-foreground flex flex-col items-center justify-center p-4 sm:p-6">
        <div className="w-full max-w-5xl space-y-8 animate-pulse">
          <div className="text-center space-y-4">
            <Skeleton className="h-6 w-40 mx-auto rounded-full" />
            <Skeleton className="h-12 w-3/4 mx-auto rounded-xl" />
            <Skeleton className="h-6 w-1/2 mx-auto rounded-lg" />
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {[...Array(6)].map((_, i) => (
              <Skeleton key={i} className="h-24 rounded-2xl" />
            ))}
          </div>
          <div className="grid md:grid-cols-2 gap-6 pt-6">
            <Skeleton className="h-80 rounded-3xl" />
            <Skeleton className="h-80 rounded-3xl" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <TooltipProvider>
      <div className="min-h-screen bg-background text-foreground relative selection:bg-primary/20 selection:text-primary overflow-x-hidden">
        {/* Ambient Background Glows */}
        <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[450px] bg-gradient-to-b from-primary/10 via-primary/[0.03] to-transparent rounded-full blur-[140px]" />
          <div className="absolute top-[35%] -left-32 w-96 h-96 bg-blue-500/10 rounded-full blur-[120px]" />
          <div className="absolute top-[65%] -right-32 w-96 h-96 bg-purple-500/10 rounded-full blur-[120px]" />
        </div>

        {/* 1. HERO HEADER */}
        <section className="relative pt-16 pb-14 md:pt-24 md:pb-20 border-b border-border/40 backdrop-blur-xs">
          <div className="container mx-auto px-4 sm:px-6 relative z-10">
            <div className="max-w-4xl mx-auto text-center space-y-6">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-primary/10 border border-primary/25 backdrop-blur-md text-primary text-xs font-semibold shadow-xs">
                <ShieldCheck className="h-3.5 w-3.5" />
                <span>Enterprise Platform & Talent Hub</span>
                <span className="w-1.5 h-1.5 rounded-full bg-primary" />
              </div>

              <h1 className="text-3xl sm:text-5xl md:text-6xl font-extrabold tracking-tight leading-[1.1]">
                Empowering the Human Intelligence{' '}
                <br className="hidden sm:inline" />
                <span className="bg-gradient-to-r from-primary via-primary/80 to-purple-600 bg-clip-text text-transparent">
                  Behind Frontier AI Systems
                </span>
              </h1>

              <p className="text-muted-foreground text-sm sm:text-base md:text-lg leading-relaxed max-w-2xl mx-auto">
                AI Seeker is the premier verified aggregator connecting elite
                STEM experts, software engineers, linguists, and researchers
                with top-tier AI training platforms worldwide.
              </p>

              <div className="flex flex-col sm:flex-row flex-wrap items-center justify-center gap-3 pt-2">
                <Link href="/jobs" className="w-full sm:w-auto">
                  <Button
                    size="default"
                    className="w-full sm:w-auto gap-2 shadow-lg shadow-primary/20 hover:shadow-xl hover:shadow-primary/30 transition-all text-xs font-semibold"
                  >
                    Explore Verified Roles
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
                <Button
                  size="default"
                  variant="outline"
                  className="w-full sm:w-auto gap-2 backdrop-blur-md bg-background/50 border-border/80 text-xs font-medium"
                  onClick={() => setIsShareDialogOpen(true)}
                >
                  <Share2 className="h-4 w-4 text-primary" />
                  Share Platform
                </Button>
                <Button
                  size="default"
                  variant="ghost"
                  className="w-full sm:w-auto gap-2 text-xs font-medium text-muted-foreground hover:text-foreground"
                  onClick={handleRefresh}
                  disabled={isRefreshing}
                >
                  {isRefreshing ? (
                    <Loader2 className="h-4 w-4 animate-spin text-primary" />
                  ) : (
                    <RefreshCw className="h-4 w-4" />
                  )}
                  Refresh Data
                </Button>
              </div>
            </div>
          </div>
        </section>

        {/* 2. TELEMETRY & OPERATIONS METRICS */}
        <section
          ref={statsRef}
          className="border-b border-border/40 bg-muted/20 backdrop-blur-md py-8 sm:py-10 relative"
        >
          <div className="container mx-auto px-4 sm:px-6">
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
              {STATS.map((stat, index) => (
                <div
                  key={index}
                  className={cn(
                    'p-4 rounded-2xl bg-background/60 border border-border/60 shadow-xs backdrop-blur-md hover:border-primary/40 hover:bg-background/80 transition-all duration-300 group flex flex-col justify-between min-w-0',
                    animatedStats
                      ? 'opacity-100 translate-y-0'
                      : 'opacity-0 translate-y-4',
                  )}
                  style={{ transitionDelay: `${index * 70}ms` }}
                >
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <div className="p-2 rounded-xl bg-primary/10 text-primary group-hover:scale-105 transition-transform shrink-0">
                      {stat.icon}
                    </div>
                    <span className="text-[10px] font-semibold text-emerald-600 dark:text-emerald-400 px-2 py-0.5 rounded-full bg-emerald-500/10 truncate">
                      {stat.change}
                    </span>
                  </div>
                  <div>
                    <div className="text-xl sm:text-2xl font-black text-foreground tracking-tight">
                      {stat.value}
                    </div>
                    <div className="text-[11px] font-medium text-muted-foreground mt-0.5">
                      {stat.label}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 3. VERIFIED PLATFORMS INDEX */}
        <section className="py-8 border-b border-border/40 bg-background/50">
          <div className="container mx-auto px-4 sm:px-6 text-center">
            <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground/80 mb-5">
              Trusted Aggregation Across Industry-Leading AI Labs & Platforms
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3.5">
              {partnerPlatforms.map((platform) => (
                <Link key={platform.id} href={`/companies/${platform.slug}`}>
                  <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-muted/40 border border-border/60 hover:border-primary/40 hover:bg-muted/80 backdrop-blur-md transition-all group shadow-2xs">
                    {platform.logo_url ? (
                      <div className="relative w-4 h-4 shrink-0">
                        <Image
                          src={platform.logo_url}
                          alt={platform.name}
                          fill
                          className="object-contain"
                          sizes="16px"
                        />
                      </div>
                    ) : (
                      <Building2 className="h-4 w-4 text-primary group-hover:scale-105 transition-transform shrink-0" />
                    )}
                    <span className="text-xs font-semibold text-foreground group-hover:text-primary transition-colors">
                      {platform.name}
                    </span>
                    {platform.job_count !== undefined &&
                      platform.job_count > 0 && (
                        <Badge
                          variant="secondary"
                          className="text-[9px] px-1.5 py-0 bg-primary/10 text-primary border-0 font-bold"
                        >
                          {platform.job_count} active
                        </Badge>
                      )}
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* 4. CORE PURPOSE & SPECIALIZED DOMAINS */}
        <section className="py-16 md:py-24 relative">
          <div className="container mx-auto px-4 sm:px-6">
            <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-start max-w-6xl mx-auto">
              <div className="lg:col-span-5 space-y-6 lg:sticky lg:top-24">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-secondary text-secondary-foreground text-xs font-semibold">
                  <Compass className="h-3.5 w-3.5 text-primary" />
                  Our Core Purpose
                </div>

                <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight leading-tight">
                  Bridging the Gap Between Elite Talent & Frontier AI Labs
                </h2>

                <p className="text-muted-foreground text-sm sm:text-base leading-relaxed">
                  Frontier Large Language Models (LLMs) rely heavily on
                  specialized human expertise for Reinforcement Learning from
                  Human Feedback (RLHF), complex code generation benchmarks,
                  mathematical reasoning, and domain alignment.
                </p>

                <p className="text-muted-foreground text-sm sm:text-base leading-relaxed">
                  Historically, finding these high-paying, remote hourly
                  contracts meant navigating dozens of fragmented job boards,
                  unverified forms, and outdated listings. AI Seeker solves this
                  by providing a unified, secure, and rigorously vetted portal.
                </p>

                <div className="pt-2 flex flex-col sm:flex-row flex-wrap gap-3">
                  <Link href="/jobs" className="w-full sm:w-auto">
                    <Button
                      size="default"
                      className="w-full sm:w-auto gap-2 text-xs font-semibold shadow-md"
                    >
                      <Briefcase className="h-4 w-4" />
                      Browse Open Positions
                    </Button>
                  </Link>
                  <Link href="/sign-up" className="w-full sm:w-auto">
                    <Button
                      variant="outline"
                      size="default"
                      className="w-full sm:w-auto gap-2 text-xs font-semibold"
                    >
                      <Users className="h-4 w-4 text-primary" />
                      Join Talent Network
                    </Button>
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
                {DOMAIN_TRACKS.map((item, index) => (
                  <div
                    key={index}
                    className="p-5 sm:p-6 rounded-2xl bg-gradient-to-br from-background/80 via-background/40 to-muted/20 border border-border/80 shadow-sm backdrop-blur-xl hover:border-primary/40 transition-all duration-300 group space-y-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="p-2.5 rounded-xl bg-muted/60 border border-border/60 group-hover:scale-105 transition-transform">
                        {item.icon}
                      </div>
                      <Badge
                        variant="secondary"
                        className="text-[10px] font-semibold"
                      >
                        {item.badge}
                      </Badge>
                    </div>
                    <div>
                      <h3 className="font-bold text-sm sm:text-base text-foreground group-hover:text-primary transition-colors">
                        {item.title}
                      </h3>
                      <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                        {item.desc}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 5. OPERATING PRINCIPLES & MILESTONES */}
        <section className="py-16 md:py-24 bg-muted/20 border-y border-border/40 backdrop-blur-md">
          <div className="container mx-auto px-4 sm:px-6 max-w-7xl space-y-16">
            {/* Principles */}
            <div>
              <div className="text-center max-w-2xl mx-auto mb-10 space-y-3">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-secondary text-secondary-foreground text-xs font-semibold">
                  <Shield className="h-3.5 w-3.5 text-primary" />
                  Guiding Principles
                </div>
                <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight">
                  What Drives Our Platform
                </h2>
                <p className="text-muted-foreground text-sm sm:text-base">
                  Our uncompromising commitment to transparency, security, and
                  community empowerment.
                </p>
              </div>

              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {VALUES.map((val, index) => (
                  <div
                    key={index}
                    className={cn(
                      'p-6 rounded-3xl border bg-gradient-to-b backdrop-blur-xl transition-all duration-300 group flex flex-col justify-between space-y-4 relative overflow-hidden',
                      val.gradient,
                      val.border,
                      val.glow,
                    )}
                  >
                    <div className="absolute -right-8 -bottom-8 w-32 h-32 bg-primary/5 rounded-full blur-2xl group-hover:bg-primary/10 transition-colors" />

                    <div className="space-y-3 relative z-10">
                      <div
                        className={cn(
                          'p-3 rounded-2xl bg-background/80 border border-border/80 shadow-xs inline-block group-hover:scale-105 transition-transform',
                          val.textColor,
                        )}
                      >
                        {val.icon}
                      </div>
                      <h3 className="font-bold text-base sm:text-lg text-foreground group-hover:text-primary transition-colors">
                        {val.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                        {val.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Milestones */}
            <div className="pt-4 border-t border-border/40">
              <div className="text-center max-w-2xl mx-auto mb-10 space-y-3">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-semibold">
                  <TrendingUp className="h-3.5 w-3.5" />
                  Growth & Evolution
                </div>
                <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight">
                  Our Milestones
                </h2>
                <p className="text-muted-foreground text-sm sm:text-base">
                  How AI Seeker has scaled to become a trusted hub for AI
                  talent aggregation.
                </p>
              </div>

              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {MILESTONES.map((m, index) => (
                  <div
                    key={index}
                    className="p-6 rounded-2xl bg-background/80 border border-border/80 shadow-sm backdrop-blur-xl hover:border-primary/40 transition-all duration-300 group space-y-4 flex flex-col justify-between"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="inline-flex items-center gap-1.5 text-xs font-black text-primary px-3 py-1 rounded-full bg-primary/10 border border-primary/20">
                        {m.icon}
                        <span>{m.year}</span>
                      </div>
                      <Badge
                        variant="outline"
                        className="text-[10px] font-semibold text-muted-foreground"
                      >
                        {m.badge}
                      </Badge>
                    </div>
                    <div className="space-y-1.5">
                      <h3 className="font-bold text-sm sm:text-base text-foreground group-hover:text-primary transition-colors">
                        {m.title}
                      </h3>
                      <p className="text-xs text-muted-foreground leading-relaxed">
                        {m.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 6. COMMUNITY TESTIMONIALS */}
        <section className="py-16 md:py-24">
          <div className="container mx-auto px-4 sm:px-6">
            <div className="text-center max-w-2xl mx-auto mb-12 space-y-3">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-semibold">
                <Star className="h-3.5 w-3.5 fill-primary" />
                Community Success Stories
              </div>
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight">
                Trusted by Top-Tier AI Specialists
              </h2>
              <p className="text-muted-foreground text-sm sm:text-base">
                Discover how domain experts and developers accelerate their AI
                training careers with AI Seeker.
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-6 max-w-6xl mx-auto">
              {testimonials.map((t) => (
                <div
                  key={t.id}
                  className="p-6 rounded-2xl bg-background/80 border border-border/80 shadow-sm backdrop-blur-xl hover:border-primary/40 hover:shadow-md transition-all duration-300 flex flex-col justify-between space-y-4 group"
                >
                  <div className="space-y-4">
                    <div className="flex items-center gap-1">
                      {[...Array(t.rating)].map((_, i) => (
                        <Star
                          key={i}
                          className="h-4 w-4 text-amber-500 fill-amber-500"
                        />
                      ))}
                    </div>
                    <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed italic">
                      &quot;{t.content}&quot;
                    </p>
                  </div>

                  <div className="flex items-center gap-3 pt-4 border-t border-border/40">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary/20 to-primary/5 border border-primary/30 flex items-center justify-center text-xs font-black text-primary shrink-0">
                      {t.avatar}
                    </div>
                    <div className="min-w-0">
                      <div className="font-bold text-xs sm:text-sm text-foreground truncate">
                        {t.name}
                      </div>
                      <div className="text-[11px] text-muted-foreground font-medium truncate">
                        {t.role} •{' '}
                        <span className="text-primary font-semibold">
                          {t.company}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 7. LEADERSHIP DIRECTORY */}
        <section className="py-16 md:py-24 bg-muted/20 border-t border-border/40 backdrop-blur-md">
          <div className="container mx-auto px-4 sm:px-6">
            <div className="text-center max-w-2xl mx-auto mb-12 space-y-3">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-secondary text-secondary-foreground text-xs font-semibold">
                <Users className="h-3.5 w-3.5 text-primary" />
                Leadership
              </div>
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight">
                Meet the Minds Behind AI Seeker
              </h2>
              <p className="text-muted-foreground text-sm sm:text-base">
                Engineers, researchers, and community advocates dedicated to
                empowering global AI talent.
              </p>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 max-w-7xl mx-auto">
              {teamMembers.map((member) => (
                <div
                  key={member.id}
                  className="p-6 rounded-3xl bg-background/80 border border-border/80 shadow-sm backdrop-blur-xl hover:border-primary/40 hover:shadow-lg transition-all duration-300 text-center space-y-4 cursor-pointer group flex flex-col justify-between"
                  onClick={() => {
                    setSelectedMember(member);
                    setIsMemberModalOpen(true);
                  }}
                >
                  <div className="space-y-3">
                    <div className="w-20 h-20 mx-auto rounded-2xl bg-gradient-to-br from-primary/20 to-primary/5 border border-primary/30 flex items-center justify-center text-xl font-black text-primary group-hover:scale-105 group-hover:shadow-md transition-all duration-300">
                      {member.avatar}
                    </div>
                    <div>
                      <h3 className="font-bold text-base text-foreground group-hover:text-primary transition-colors">
                        {member.name}
                      </h3>
                      <p className="text-xs font-semibold text-primary mt-0.5">
                        {member.role}
                      </p>
                    </div>
                    <p className="text-xs text-muted-foreground leading-relaxed line-clamp-2">
                      {member.bio}
                    </p>
                  </div>

                  <div className="flex justify-center items-center gap-2 pt-3 border-t border-border/40">
                    {member.social?.linkedin && (
                      <a
                        href={member.social.linkedin}
                        target="_blank"
                        rel="noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        aria-label={`${member.name} on LinkedIn`}
                        className="p-2 rounded-xl bg-muted/60 border border-border/60 hover:bg-primary/10 hover:text-primary transition-all text-muted-foreground"
                      >
                        <FaLinkedin className="h-3.5 w-3.5" />
                      </a>
                    )}
                    {member.social?.twitter && (
                      <a
                        href={member.social.twitter}
                        target="_blank"
                        rel="noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        aria-label={`${member.name} on X`}
                        className="p-2 rounded-xl bg-muted/60 border border-border/60 hover:bg-primary/10 hover:text-primary transition-all text-muted-foreground"
                      >
                        <FaTwitter className="h-3.5 w-3.5" />
                      </a>
                    )}
                    {member.social?.github && (
                      <a
                        href={member.social.github}
                        target="_blank"
                        rel="noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        aria-label={`${member.name} on GitHub`}
                        className="p-2 rounded-xl bg-muted/60 border border-border/60 hover:bg-primary/10 hover:text-primary transition-all text-muted-foreground"
                      >
                        <FaGithub className="h-3.5 w-3.5" />
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 8. NEWSLETTER DISPATCH */}
        <section className="py-16 md:py-20 bg-background/60 border-t border-border/40 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-96 h-96 bg-primary/10 rounded-full blur-3xl pointer-events-none" />

          <div className="container mx-auto px-4 sm:px-6 max-w-3xl text-center relative z-10 space-y-6">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-semibold">
                <Mail className="h-3.5 w-3.5" />
                Weekly Briefing
              </div>
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight">
                Subscribe to AI Seeker Dispatch
              </h2>
              <p className="text-muted-foreground text-sm sm:text-base max-w-xl mx-auto leading-relaxed">
                Get weekly curated remote AI training contracts, pay rate
                benchmarks, and verified platform alerts directly in your inbox.
              </p>
            </div>

            {isSubscribed ? (
              <div className="p-6 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 space-y-2 max-w-md mx-auto">
                <CheckCircle2 className="h-8 w-8 text-emerald-500 mx-auto" />
                <h3 className="font-bold text-sm text-emerald-600 dark:text-emerald-400">
                  Subscription Confirmed!
                </h3>
                <p className="text-xs text-muted-foreground">
                  Thank you for joining our community newsletter.
                </p>
              </div>
            ) : (
              <div className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
                <Input
                  type="email"
                  placeholder="Enter your professional email"
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  className="h-11 bg-background/80 backdrop-blur-md"
                />
                <Button
                  onClick={handleNewsletterSignup}
                  disabled={isSubscribing}
                  className="h-11 px-6 font-semibold shrink-0 gap-2 shadow-md shadow-primary/20"
                >
                  {isSubscribing ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Send className="h-4 w-4" />
                  )}
                  Subscribe
                </Button>
              </div>
            )}
          </div>
        </section>

        {/* 9. CLOSING CALL TO ACTION */}
        <section className="py-20 md:py-24 bg-primary text-primary-foreground relative overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.15),transparent_50%)] pointer-events-none" />

          <div className="container mx-auto px-4 sm:px-6 relative z-10 text-center max-w-3xl space-y-6">
            <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-primary-foreground/10 border border-primary-foreground/20 text-primary-foreground text-xs font-semibold backdrop-blur-md">
              <Briefcase className="h-3.5 w-3.5" />
              Start Your AI Career Today
            </div>

            <h2 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight">
              Ready to Shape the Future of Frontier AI Models?
            </h2>

            <p className="text-primary-foreground/80 text-sm sm:text-base max-w-xl mx-auto leading-relaxed">
              Join thousands of vetted specialists finding high-paying remote
              hourly work across Scale AI, Mercor, Outlier, and Turing.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
              <Link href="/sign-up" className="w-full sm:w-auto">
                <Button
                  size="lg"
                  variant="secondary"
                  className="w-full sm:w-auto font-bold gap-2 shadow-xl"
                >
                  Create Free Account
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="/jobs" className="w-full sm:w-auto">
                <Button
                  size="lg"
                  variant="outline"
                  className="w-full sm:w-auto font-semibold border-primary-foreground/30 hover:bg-primary-foreground/10 text-primary-foreground"
                >
                  Browse Open Positions
                </Button>
              </Link>
            </div>
          </div>
        </section>

        {/* FOOTER */}
        <footer className="border-t border-border/40 py-8 text-center text-xs text-muted-foreground bg-background/50">
          <div className="container mx-auto px-4 space-y-2">
            <p>
              AI Seeker is an independent verified aggregator connecting elite
              talent with top-tier AI training and research platforms worldwide.
            </p>
            <p className="text-[11px]">
              &copy; {new Date().getFullYear()} AI Seeker. All rights reserved.
            </p>
          </div>
        </footer>

        {/* BACK TO TOP */}
        {showBackToTop && (
          <button
            onClick={scrollToTop}
            className="fixed bottom-6 right-6 p-3 rounded-full bg-primary text-primary-foreground shadow-lg shadow-primary/30 hover:bg-primary/90 transition-all duration-300 z-50 group"
            aria-label="Back to top"
          >
            <ChevronUp className="h-5 w-5 group-hover:-translate-y-0.5 transition-transform" />
          </button>
        )}

        {/* SHARE DIALOG */}
        <Dialog open={isShareDialogOpen} onOpenChange={setIsShareDialogOpen}>
          <DialogContent className="max-w-md rounded-3xl p-6 bg-background/95 backdrop-blur-2xl border border-border/80">
            <DialogHeader className="space-y-2">
              <DialogTitle className="text-xl font-extrabold flex items-center gap-2">
                <Share2 className="h-5 w-5 text-primary" />
                Share AI Seeker
              </DialogTitle>
              <DialogDescription className="text-xs text-muted-foreground">
                Spread the word about the premier AI training job aggregator
                with your network.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 pt-2">
              <div className="flex items-center gap-2 p-1.5 rounded-2xl bg-muted/60 border border-border/80">
                <Input
                  value={
                    typeof window !== 'undefined' ? window.location.href : ''
                  }
                  readOnly
                  className="border-0 bg-transparent text-xs focus-visible:ring-0 shadow-none"
                />
                <Button
                  size="sm"
                  onClick={handleCopyLink}
                  className="gap-1.5 font-semibold shrink-0"
                >
                  {isCopied ? (
                    <Check className="h-3.5 w-3.5" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                  {isCopied ? 'Copied' : 'Copy'}
                </Button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <Button
                  variant="outline"
                  className="gap-2 text-xs font-semibold"
                  onClick={() =>
                    window.open(
                      `https://twitter.com/intent/tweet?text=Discover remote AI training careers on AI Seeker&url=${encodeURIComponent(window.location.href)}`,
                      '_blank',
                    )
                  }
                >
                  <FaTwitter className="h-4 w-4 text-sky-500" />
                  Twitter / X
                </Button>
                <Button
                  variant="outline"
                  className="gap-2 text-xs font-semibold"
                  onClick={() =>
                    window.open(
                      `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(window.location.href)}`,
                      '_blank',
                    )
                  }
                >
                  <FaLinkedin className="h-4 w-4 text-blue-600" />
                  LinkedIn
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* TEAM MEMBER MODAL */}
        <Dialog open={isMemberModalOpen} onOpenChange={setIsMemberModalOpen}>
          <DialogContent className="max-w-md rounded-3xl p-6 bg-background/95 backdrop-blur-2xl border border-border/80">
            {selectedMember && (
              <div className="space-y-5">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary/20 to-primary/5 border border-primary/30 flex items-center justify-center text-lg font-black text-primary shrink-0 shadow-sm">
                    {selectedMember.avatar}
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-lg font-extrabold text-foreground truncate">
                      {selectedMember.name}
                    </h3>
                    <p className="text-xs font-semibold text-primary">
                      {selectedMember.role}
                    </p>
                  </div>
                </div>

                <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                  {selectedMember.bio}
                </p>

                {selectedMember.expertise &&
                  selectedMember.expertise.length > 0 && (
                    <div className="space-y-2">
                      <h4 className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                        Core Expertise
                      </h4>
                      <div className="flex flex-wrap gap-1.5">
                        {selectedMember.expertise.map((exp) => (
                          <Badge
                            key={exp}
                            variant="secondary"
                            className="text-[10px] font-semibold"
                          >
                            {exp}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}

                {selectedMember.certifications &&
                  selectedMember.certifications.length > 0 && (
                    <div className="space-y-2">
                      <h4 className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                        Credentials
                      </h4>
                      <div className="flex flex-wrap gap-1.5">
                        {selectedMember.certifications.map((cert) => (
                          <Badge
                            key={cert}
                            variant="outline"
                            className="text-[10px] font-semibold border-primary/30 text-primary"
                          >
                            <Award className="h-3 w-3 mr-1" />
                            {cert}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}

                <div className="flex items-center gap-2 pt-3 border-t border-border/40">
                  {selectedMember.social?.linkedin && (
                    <a
                      href={selectedMember.social.linkedin}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={`${selectedMember.name} on LinkedIn`}
                      className="p-2.5 rounded-xl bg-muted/60 border border-border/60 hover:bg-primary/10 hover:text-primary transition-all text-muted-foreground"
                    >
                      <FaLinkedin className="h-4 w-4" />
                    </a>
                  )}
                  {selectedMember.social?.twitter && (
                    <a
                      href={selectedMember.social.twitter}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={`${selectedMember.name} on X`}
                      className="p-2.5 rounded-xl bg-muted/60 border border-border/60 hover:bg-primary/10 hover:text-primary transition-all text-muted-foreground"
                    >
                      <FaTwitter className="h-4 w-4" />
                    </a>
                  )}
                  {selectedMember.social?.github && (
                    <a
                      href={selectedMember.social.github}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={`${selectedMember.name} on GitHub`}
                      className="p-2.5 rounded-xl bg-muted/60 border border-border/60 hover:bg-primary/10 hover:text-primary transition-all text-muted-foreground"
                    >
                      <FaGithub className="h-4 w-4" />
                    </a>
                  )}
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </TooltipProvider>
  );
}

// =============================================
// EXPORT — ComingSoonWrapper + ErrorBoundary preserved
// =============================================

export default function AboutContentWrapper() {
  return (
    <ErrorBoundary
      variant="hero"
      showReport={true}
      onError={(error, errorInfo) => {
        console.error('About page error:', error);
        if (
          typeof window !== 'undefined' &&
          process.env.NODE_ENV === 'production'
        ) {
          // Send to your error tracking service
        }
      }}
      onReset={() => {
        window.location.reload();
      }}
    >
      <ComingSoonWrapper pageKey="about">
        <AboutContent />
      </ComingSoonWrapper>
    </ErrorBoundary>
  );
}
