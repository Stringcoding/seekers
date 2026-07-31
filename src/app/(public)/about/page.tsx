'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import Link from 'next/link';
import {
  Sparkles,
  Rocket,
  Users,
  Shield,
  Globe,
  Briefcase,
  Target,
  ArrowRight,
  Clock,
  Building2,
  Mail,
  GraduationCap,
  Trophy,
  AtSign,
  Link as LinkIcon,
  Brain,
  Code,
  CheckCircle2,
  Sparkle,
  Zap,
  BookOpen,
  Loader2,
  Share2,
  Copy,
  Check,
  X,
  ChevronUp,
  ChevronDown,
  Star,
  Heart,
  MessageCircle,
  TrendingUp,
  Award,
  Crown,
  ZapIcon,
  Eye,
  User,
  Calendar,
  MapPin,
  Phone,
  Send,
  RefreshCw,
} from 'lucide-react';
import { FaTwitter, FaFacebook, FaGithub, FaLinkedin } from "react-icons/fa";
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
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';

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
    icon: <Target className="h-5 w-5" />,
    title: 'Mission-Driven',
    description: 'Democratizing access to high-paying, remote AI model training and evaluation roles globally.',
    color: 'from-blue-500/10 via-blue-500/5 to-transparent border-blue-500/20',
    textColor: 'text-blue-500',
  },
  {
    icon: <Users className="h-5 w-5" />,
    title: 'Community First',
    description: 'Empowering specialists and domain experts through transparent pay rates and shared insights.',
    color: 'from-emerald-500/10 via-emerald-500/5 to-transparent border-emerald-500/20',
    textColor: 'text-emerald-500',
  },
  {
    icon: <Shield className="h-5 w-5" />,
    title: 'Trust & Transparency',
    description: 'Rigorous vetting of job listings, eliminating spam and scam posts from unverified sources.',
    color: 'from-purple-500/10 via-purple-500/5 to-transparent border-purple-500/20',
    textColor: 'text-purple-500',
  },
  {
    icon: <Sparkle className="h-5 w-5" />,
    title: 'Continuous Innovation',
    description: 'Pioneering new ways to match niche skills like RLHF, STEM, and bilingual writing with top AI labs.',
    color: 'from-pink-500/10 via-pink-500/5 to-transparent border-pink-500/20',
    textColor: 'text-pink-500',
  },
];

const STATS = [
  { label: 'Platforms Tracked', value: '12+', icon: <Building2 className="h-4 w-4" /> },
  { label: 'Active Openings', value: '1,600+', icon: <Briefcase className="h-4 w-4" /> },
  { label: 'Placed Experts', value: '250+', icon: <Users className="h-4 w-4" /> },
  { label: 'Countries Covered', value: '65+', icon: <Globe className="h-4 w-4" /> },
  { label: 'Community Members', value: '12K+', icon: <Brain className="h-4 w-4" /> },
  { label: 'Specialized Gigs', value: '85+', icon: <Clock className="h-4 w-4" /> },
];

const MILESTONES = [
  {
    year: 'Q1 2024',
    title: 'Platform Aggregator Launch',
    description: 'Rolled out unified tracking across Scale AI, Mercor, Turing, and Outlier.',
    icon: <Rocket className="h-4 w-4" />,
  },
  {
    year: 'Q3 2024',
    title: 'Crossed 10K Talent Network',
    description: 'Built a global network of STEM PhDs, developers, and bilingual writers.',
    icon: <Users className="h-4 w-4" />,
  },
  {
    year: 'Q1 2025',
    title: 'AI Seeker Academy',
    description: 'Launched RLHF, Prompting, and Code Evaluation training modules.',
    icon: <GraduationCap className="h-4 w-4" />,
  },
  {
    year: 'Q1 2026',
    title: 'Direct Talent Matching',
    description: 'Enabled direct platform applications and instant skills verification.',
    icon: <Trophy className="h-4 w-4" />,
  },
];

// =============================================
// COMPONENT
// =============================================

export default function AboutPage() {
  const { addError, addSuccess, addInfo } = useToast();
  const { user } = useAuth();
  const { country } = useCountry();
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
  const countryCode = country?.code || null;

  // ============================================
  // INTERSECTION OBSERVER FOR STATS
  // ============================================

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setAnimatedStats(true);
          }
        });
      },
      { threshold: 0.5 }
    );

    if (statsRef.current) {
      observer.observe(statsRef.current);
    }

    return () => {
      if (statsRef.current) {
        observer.unobserve(statsRef.current);
      }
    };
  }, []);

  // ============================================
  // BACK TO TOP
  // ============================================

  useEffect(() => {
    const handleScroll = () => {
      setShowBackToTop(window.scrollY > 500);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // ============================================
  // FETCH DATA
  // ============================================

  const fetchData = useCallback(async () => {
    setIsLoading(true);

    try {
      // 1. Fetch team members from profiles with active status
      const { data: teamData, error: teamError } = await supabase
        .from('profiles')
        .select('id, full_name, role, bio, linkedin_url, github_url, avatar_url, is_active')
        .in('role', ['admin', 'team'])
        .order('created_at', { ascending: true });

      if (teamError) throw teamError;

      // Filter active team members
      const activeTeam = (teamData || []).filter(member => member.is_active !== false);

      // Transform team data
      const transformedTeam: TeamMember[] = activeTeam.map((member: any) => ({
        id: member.id,
        name: member.full_name || 'Team Member',
        role: member.role === 'admin' ? 'Team Lead' : 'Team Member',
        avatar: member.avatar_url || (member.full_name || 'T').charAt(0).toUpperCase(),
        bio: member.bio || 'Building the future of AI training discovery.',
        expertise: ['AI Training', 'Machine Learning', 'Community Building'],
        certifications: ['AI Seeker Certified'],
        social: {
          linkedin: member.linkedin_url || undefined,
          github: member.github_url || undefined,
          twitter: undefined,
        },
        is_active: member.is_active !== false,
      }));

      // Fallback team members if none exist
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
            social: { linkedin: 'https://linkedin.com', twitter: 'https://twitter.com' },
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
            social: { linkedin: 'https://linkedin.com', github: 'https://github.com' },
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

      // 2. Fetch partner platforms with job counts
      const { data: platformData, error: platformError } = await supabase
        .from('companies')
        .select('id, name, slug, logo_url, is_verified')
        .eq('is_verified', true)
        .order('name', { ascending: true })
        .limit(10);

      if (platformError) throw platformError;

      if (platformData && platformData.length > 0) {
        // Get job counts for each platform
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
          })
        );
        setPartnerPlatforms(platformsWithCounts);
      } else {
        // Fallback platforms
        setPartnerPlatforms([
          { id: '1', name: 'Mercor', slug: 'mercor', logo_url: null, is_verified: true, job_count: 25 },
          { id: '2', name: 'Scale AI', slug: 'scale-ai', logo_url: null, is_verified: true, job_count: 30 },
          { id: '3', name: 'Outlier', slug: 'outlier', logo_url: null, is_verified: true, job_count: 20 },
          { id: '4', name: 'Turing', slug: 'turing', logo_url: null, is_verified: true, job_count: 45 },
          { id: '5', name: 'Alignerr', slug: 'alignerr', logo_url: null, is_verified: true, job_count: 15 },
        ]);
      }

      // 3. Fetch testimonials (if you have a testimonials table)
      // For now, use fallback testimonials
      setTestimonials([
        {
          id: '1',
          name: 'Dr. Aris V.',
          role: 'CoT Math Evaluator',
          content: 'AI Seeker has completely transformed how I find AI training opportunities. The platform is intuitive and the pay is transparent.',
          avatar: 'AV',
          rating: 5,
          company: 'Scale AI',
        },
        {
          id: '2',
          name: 'Maya S.',
          role: 'Red Teaming Specialist',
          content: 'The best platform for finding specialized AI evaluation roles. I\'ve been able to work with top-tier AI labs consistently.',
          avatar: 'MS',
          rating: 5,
          company: 'Mercor',
        },
        {
          id: '3',
          name: 'James K.',
          role: 'Data Annotator',
          content: 'Thanks to AI Seeker, I\'ve found stable remote work in data annotation. The platform makes it easy to find opportunities that match my skills.',
          avatar: 'JK',
          rating: 4,
          company: 'Outlier',
        },
      ]);

      // 4. Track page view
      if (!isLoading) {
        await supabase.from('user_activity').insert({
          user_id: user?.id || null,
          action_type: 'view_page',
          entity_type: 'page',
          metadata: {
            page: 'about',
            timestamp: new Date().toISOString(),
            country: countryCode,
          },
        });
      }

    } catch (error: any) {
      console.error('Error fetching about page data:', error);
      addError('Failed to load some content');

      // Set fallback data if needed
      if (teamMembers.length === 0) {
        setTeamMembers([
          {
            id: '1',
            name: 'Alex Johnson',
            role: 'Founder & CEO',
            avatar: 'AJ',
            bio: 'Ex-Google AI researcher with 10+ years of experience in machine learning and RLHF dataset curation.',
            expertise: ['Machine Learning', 'RLHF', 'AI Research'],
            certifications: ['PhD Computer Science', 'Google AI Certified'],
            social: { linkedin: 'https://linkedin.com', twitter: 'https://twitter.com' },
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
            social: { linkedin: 'https://linkedin.com', github: 'https://github.com' },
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
      }

      if (partnerPlatforms.length === 0) {
        setPartnerPlatforms([
          { id: '1', name: 'Mercor', slug: 'mercor', logo_url: null, is_verified: true, job_count: 25 },
          { id: '2', name: 'Scale AI', slug: 'scale-ai', logo_url: null, is_verified: true, job_count: 30 },
          { id: '3', name: 'Outlier', slug: 'outlier', logo_url: null, is_verified: true, job_count: 20 },
          { id: '4', name: 'Turing', slug: 'turing', logo_url: null, is_verified: true, job_count: 45 },
          { id: '5', name: 'Alignerr', slug: 'alignerr', logo_url: null, is_verified: true, job_count: 15 },
        ]);
      }
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [supabase, addError, user, countryCode, isLoading]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // ============================================
  // NEWSLETTER SIGNUP
  // ============================================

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
      const { error } = await supabase
        .from('subscribers')
        .insert({
          email: newsletterEmail.trim(),
          country: countryCode || null,
          subscribed_at: new Date().toISOString(),
          is_active: true,
        });

      if (error) throw error;

      setIsSubscribed(true);
      addSuccess('Successfully subscribed to the newsletter!');
    } catch (error: any) {
      // Check if it's a duplicate email error
      if (error.code === '23505') {
        addInfo('This email is already subscribed to our newsletter.');
        setIsSubscribed(true);
      } else {
        console.error('Error subscribing:', error);
        addError('Failed to subscribe. Please try again.');
      }
    } finally {
      setIsSubscribing(false);
    }
  };

  // ============================================
  // SHARE
  // ============================================

  const handleShare = () => {
    setIsShareDialogOpen(true);
  };

  const handleCopyLink = async () => {
    const url = window.location.href;
    await navigator.clipboard.writeText(url);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  // ============================================
  // REFRESH
  // ============================================

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await fetchData();
    addSuccess('Content refreshed');
  };

  // ============================================
  // COUNT UP ANIMATION
  // ============================================

  const CountUp = ({ target, label, suffix = '' }: { target: number; label: string; suffix?: string }) => {
    const [count, setCount] = useState(0);

    useEffect(() => {
      if (!animatedStats) return;

      let start = 0;
      const duration = 2000;
      const increment = target / (duration / 16);

      const timer = setInterval(() => {
        start += increment;
        if (start >= target) {
          setCount(target);
          clearInterval(timer);
        } else {
          setCount(Math.floor(start));
        }
      }, 16);

      return () => clearInterval(timer);
    }, [animatedStats, target]);

    return (
      <div className="text-center">
        <div className="text-3xl font-bold text-primary">
          {count}{suffix}
        </div>
        <div className="text-xs text-muted-foreground mt-1">{label}</div>
      </div>
    );
  };

  // ============================================
  // LOADING STATE
  // ============================================

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background text-foreground">
        <section className="relative overflow-hidden bg-gradient-to-b from-primary/5 via-primary/[0.02] to-background pt-16 pb-16 md:pt-24 md:pb-20 border-b">
          <div className="container mx-auto px-4">
            <div className="max-w-3xl mx-auto text-center space-y-4">
              <Skeleton className="h-6 w-32 mx-auto" />
              <Skeleton className="h-12 w-96 mx-auto" />
              <Skeleton className="h-6 w-72 mx-auto" />
            </div>
          </div>
        </section>
        <section className="py-8">
          <div className="container mx-auto px-4">
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              {[...Array(6)].map((_, i) => (
                <Skeleton key={i} className="h-20 rounded-xl" />
              ))}
            </div>
          </div>
        </section>
        <section className="py-16">
          <div className="container mx-auto px-4">
            <div className="grid md:grid-cols-2 gap-10 max-w-5xl mx-auto">
              <Skeleton className="h-64 rounded-xl" />
              <div className="grid grid-cols-2 gap-3">
                {[...Array(4)].map((_, i) => (
                  <Skeleton key={i} className="h-32 rounded-xl" />
                ))}
              </div>
            </div>
          </div>
        </section>
      </div>
    );
  }

  // ============================================
  // MAIN RENDER
  // ============================================

  return (
    <TooltipProvider>
      <div className="min-h-screen bg-background text-foreground">
        {/* Background Ambient Glow */}
        <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
          <div className="absolute top-20 left-1/2 -translate-x-1/2 w-[800px] h-[300px] bg-primary/5 rounded-full blur-[120px]" />
          <div className="absolute top-60 -right-20 w-80 h-80 bg-blue-500/5 rounded-full blur-[100px]" />
          <div className="absolute bottom-20 -left-20 w-80 h-80 bg-purple-500/5 rounded-full blur-[100px]" />
        </div>

        {/* Hero Section */}
        <section className="relative overflow-hidden bg-gradient-to-b from-primary/5 via-primary/[0.02] to-background pt-16 pb-16 md:pt-24 md:pb-20 border-b">
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <div className="absolute -top-32 -right-32 w-96 h-96 bg-primary/10 rounded-full blur-3xl" />
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary/5 rounded-full blur-3xl" />
          </div>

          <div className="container mx-auto px-4 relative">
            <div className="max-w-3xl mx-auto text-center space-y-4">
              <Badge variant="outline" className="px-3 py-1 bg-background/80 backdrop-blur-xs border-primary/20 text-primary rounded-full text-xs font-semibold">
                <Sparkles className="h-3.5 w-3.5 mr-1.5 text-primary" />
                About AI Seeker
              </Badge>

              <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight">
                Building the Gateway to <br />
                <span className="bg-gradient-to-r from-primary via-primary/80 to-purple-600 bg-clip-text text-transparent">
                  Next-Gen AI Training Careers
                </span>
              </h1>

              <p className="text-muted-foreground text-sm sm:text-base md:text-lg leading-relaxed max-w-2xl mx-auto">
                AI Seeker connects domain experts, software engineers, linguists, and researchers directly with leading AI platforms and frontier research labs.
              </p>

              {/* Quick Actions */}
              <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
                <Button size="sm" className="gap-2 text-xs" onClick={handleShare}>
                  <Share2 className="h-3.5 w-3.5" />
                  Share
                </Button>
                <Button size="sm" variant="outline" className="gap-2 text-xs" onClick={handleRefresh} disabled={isRefreshing}>
                  {isRefreshing ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <RefreshCw className="h-3.5 w-3.5" />
                  )}
                  Refresh
                </Button>
              </div>
            </div>
          </div>
        </section>

        {/* Stats Section */}
        <section ref={statsRef} className="border-b bg-muted/20 py-8">
          <div className="container mx-auto px-4">
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              {STATS.map((stat, index) => (
                <div
                  key={index}
                  className="p-3.5 rounded-xl bg-background border shadow-2xs hover:border-primary/30 transition-all text-center group"
                >
                  <div className="flex justify-center text-primary mb-1.5 group-hover:scale-110 transition-transform">
                    {stat.icon}
                  </div>
                  <div className="text-lg md:text-xl font-bold text-foreground tracking-tight">
                    {stat.value}
                  </div>
                  <div className="text-[11px] text-muted-foreground font-medium">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Partner Platforms Banner */}
        <section className="py-6 border-b bg-background">
          <div className="container mx-auto px-4">
            <p className="text-center text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-4">
              Aggregating Opportunities Across Leading Platforms
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-4">
              {partnerPlatforms.map((platform) => (
                <Link key={platform.id} href={`/companies/${platform.slug}`}>
                  <div className="flex items-center gap-1.5 px-3 py-1.5 bg-muted/50 border rounded-lg text-xs font-medium text-muted-foreground hover:text-foreground hover:border-primary/30 transition-all group">
                    {platform.logo_url ? (
                      <img src={platform.logo_url} alt={platform.name} className="w-4 h-4 object-contain" />
                    ) : (
                      <Building2 className="h-3 w-3 group-hover:text-primary transition-colors" />
                    )}
                    <span className="group-hover:text-primary transition-colors">{platform.name}</span>
                    {platform.job_count !== undefined && (
                      <Badge variant="secondary" className="text-[8px] px-1.5 py-0">
                        {platform.job_count}
                      </Badge>
                    )}
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Story & Value Prop Section */}
        <section className="py-16 md:py-20">
          <div className="container mx-auto px-4">
            <div className="grid md:grid-cols-2 gap-10 items-center max-w-5xl mx-auto">
              <div className="space-y-4">
                <Badge variant="secondary" className="text-xs">Our Purpose</Badge>
                <h2 className="text-2xl md:text-3xl font-bold tracking-tight">
                  Empowering Humans Behind the AI Revolution
                </h2>
                <p className="text-muted-foreground text-sm leading-relaxed">
                  Frontier Large Language Models (LLMs) depend on specialized human intelligence for Reinforcement Learning from Human Feedback (RLHF), code evaluation, mathematical reasoning, and translation.
                </p>
                <p className="text-muted-foreground text-sm leading-relaxed">
                  However, finding these high-paying flexible opportunities across scattered platforms used to be chaotic. AI Seeker aggregates, verifies, and simplifies access to top AI training contracts, gigs, and full-time roles in one place.
                </p>

                <div className="pt-2 flex flex-wrap gap-3">
                  <Link href="/jobs">
                    <Button size="sm" className="gap-2 text-xs">
                      Explore AI Roles
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Button>
                  </Link>
                  <Link href="/sign-up">
                    <Button variant="outline" size="sm" className="gap-2 text-xs">
                      Join Talent Pool
                      <Users className="h-3.5 w-3.5" />
                    </Button>
                  </Link>
                </div>
              </div>

              {/* Feature Cards Grid */}
              <div className="grid grid-cols-2 gap-3">
                {[
                  { icon: <Code className="h-5 w-5" />, title: 'Code Reviewers', desc: 'Python, C++, System Design' },
                  { icon: <Brain className="h-5 w-5" />, title: 'STEM Specialists', desc: 'Math, Physics & Chemistry' },
                  { icon: <Globe className="h-5 w-5" />, title: 'Bilingual AI', desc: 'Translation & Localization' },
                  { icon: <BookOpen className="h-5 w-5" />, title: 'Prompt Evaluation', desc: 'RLHF & Quality Auditing' },
                ].map((item, index) => (
                  <div
                    key={index}
                    className="p-4 rounded-xl bg-muted/20 border hover:border-primary/30 transition-all space-y-1.5 group"
                  >
                    <div className="text-primary group-hover:scale-110 transition-transform">{item.icon}</div>
                    <h3 className="font-semibold text-xs sm:text-sm">{item.title}</h3>
                    <p className="text-[11px] text-muted-foreground leading-snug">{item.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Testimonials Section */}
        <section className="py-16 bg-muted/20 border-y">
          <div className="container mx-auto px-4">
            <div className="text-center max-w-xl mx-auto mb-10 space-y-2">
              <Badge variant="outline" className="text-xs">Testimonials</Badge>
              <h2 className="text-2xl md:text-3xl font-bold tracking-tight">What Our Community Says</h2>
              <p className="text-muted-foreground text-xs sm:text-sm">
                Real experiences from AI trainers and evaluators who found success through AI Seeker.
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-4 max-w-5xl mx-auto">
              {testimonials.map((testimonial) => (
                <div key={testimonial.id} className="p-5 rounded-xl bg-background border hover:border-primary/30 transition-all space-y-3">
                  <div className="flex items-center gap-1">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className={cn('h-3.5 w-3.5', i < testimonial.rating ? 'text-amber-500 fill-current' : 'text-muted-foreground/30')} />
                    ))}
                  </div>
                  <p className="text-xs text-muted-foreground leading-relaxed">"{testimonial.content}"</p>
                  <div className="flex items-center gap-3 pt-2 border-t border-border/40">
                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-xs font-bold text-primary">
                      {testimonial.avatar}
                    </div>
                    <div>
                      <div className="font-semibold text-xs">{testimonial.name}</div>
                      <div className="text-[10px] text-muted-foreground">{testimonial.role} • {testimonial.company}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Our Core Values Section */}
        <section className="py-16">
          <div className="container mx-auto px-4">
            <div className="text-center max-w-xl mx-auto mb-10 space-y-2">
              <Badge variant="outline" className="text-xs">Core Principles</Badge>
              <h2 className="text-2xl md:text-3xl font-bold tracking-tight">What Drives AI Seeker</h2>
              <p className="text-muted-foreground text-xs sm:text-sm">
                Principles guiding how we curate opportunities and serve our community.
              </p>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 max-w-6xl mx-auto">
              {VALUES.map((value, index) => (
                <div
                  key={index}
                  className={cn(
                    'p-5 rounded-xl border bg-gradient-to-b transition-all hover:shadow-sm hover:border-primary/40 space-y-2.5 group',
                    value.color
                  )}
                >
                  <div className={cn('p-2 rounded-lg bg-background border inline-block shadow-2xs group-hover:scale-110 transition-transform', value.textColor)}>
                    {value.icon}
                  </div>
                  <h3 className="font-semibold text-sm group-hover:text-primary transition-colors">{value.title}</h3>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {value.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Milestones Section */}
        <section className="py-16 bg-muted/20 border-y">
          <div className="container mx-auto px-4">
            <div className="text-center max-w-xl mx-auto mb-10 space-y-2">
              <Badge variant="outline" className="text-xs">Roadmap & Growth</Badge>
              <h2 className="text-2xl md:text-3xl font-bold tracking-tight">Key Milestones</h2>
              <p className="text-muted-foreground text-xs sm:text-sm">
                Our continuous evolution in shaping the AI training job market.
              </p>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 max-w-6xl mx-auto">
              {MILESTONES.map((milestone, index) => (
                <div key={index} className="p-5 rounded-xl bg-background border hover:border-primary/30 transition-all space-y-2 group">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-primary px-2 py-0.5 rounded-full bg-primary/10">
                      {milestone.year}
                    </span>
                    <div className="text-muted-foreground group-hover:scale-110 transition-transform">{milestone.icon}</div>
                  </div>
                  <h3 className="font-semibold text-sm pt-1 group-hover:text-primary transition-colors">{milestone.title}</h3>
                  <p className="text-xs text-muted-foreground leading-relaxed">{milestone.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Team Section */}
        <section className="py-16">
          <div className="container mx-auto px-4">
            <div className="text-center max-w-xl mx-auto mb-10 space-y-2">
              <Badge variant="outline" className="text-xs">Leadership</Badge>
              <h2 className="text-2xl md:text-3xl font-bold tracking-tight">Meet the Team</h2>
              <p className="text-muted-foreground text-xs sm:text-sm">
                Engineers, researchers, and community creators building AI Seeker.
              </p>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 max-w-6xl mx-auto">
              {teamMembers.map((member) => (
                <div
                  key={member.id}
                  className="p-5 rounded-xl bg-background border hover:border-primary/30 transition-all text-center space-y-3 cursor-pointer group"
                  onClick={() => {
                    setSelectedMember(member);
                    setIsMemberModalOpen(true);
                  }}
                >
                  <div className="w-16 h-16 mx-auto rounded-full bg-gradient-to-br from-primary/20 to-primary/5 border border-primary/20 flex items-center justify-center text-lg font-bold text-primary group-hover:scale-110 transition-transform">
                    {member.avatar}
                  </div>
                  <div>
                    <h3 className="font-semibold text-sm group-hover:text-primary transition-colors">{member.name}</h3>
                    <p className="text-xs font-medium text-primary">{member.role}</p>
                  </div>
                  <p className="text-xs text-muted-foreground leading-relaxed line-clamp-2">
                    {member.bio}
                  </p>
                  <div className="flex justify-center gap-1.5 pt-1">
                    {member.social?.linkedin && (
                      <a
                        href={member.social.linkedin}
                        target="_blank"
                        rel="noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="p-1.5 rounded-md hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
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
                        className="p-1.5 rounded-md hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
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
                        className="p-1.5 rounded-md hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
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

        {/* Newsletter Section */}
        <section className="py-16 bg-muted/20 border-y">
          <div className="container mx-auto px-4 max-w-2xl text-center space-y-6">
            <div className="space-y-2">
              <Badge variant="outline" className="text-xs">Stay Updated</Badge>
              <h2 className="text-2xl md:text-3xl font-bold tracking-tight">Join Our Newsletter</h2>
              <p className="text-muted-foreground text-sm">
                Get the latest AI job opportunities, industry insights, and platform updates delivered to your inbox.
              </p>
            </div>

            {isSubscribed ? (
              <div className="p-6 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
                <CheckCircle2 className="h-8 w-8 text-emerald-500 mx-auto mb-2" />
                <h3 className="font-semibold text-emerald-600 dark:text-emerald-400">Subscribed Successfully!</h3>
                <p className="text-xs text-muted-foreground mt-1">You'll receive our next newsletter soon.</p>
              </div>
            ) : (
              <div className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
                <Input
                  type="email"
                  placeholder="Enter your email"
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  className="flex-1"
                />
                <Button
                  onClick={handleNewsletterSignup}
                  disabled={isSubscribing}
                  className="gap-2 shrink-0"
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

        {/* Call to Action Footer Section */}
        <section className="py-16 bg-primary text-primary-foreground relative overflow-hidden">
          <div className="container mx-auto px-4 relative z-10">
            <div className="max-w-2xl mx-auto text-center space-y-5">
              <Badge className="bg-primary-foreground/10 text-primary-foreground border-primary-foreground/20 text-xs">
                <Sparkles className="h-3.5 w-3.5 mr-1" />
                Start Your AI Career
              </Badge>

              <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight">
                Ready to Shape the Next Generation of AI Models?
              </h2>

              <p className="text-primary-foreground/80 text-xs sm:text-sm max-w-lg mx-auto">
                Browse vetted remote positions across writing, code evaluation, mathematics, and bilingual AI training.
              </p>

              <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
                <Link href="/sign-up">
                  <Button size="lg" variant="secondary" className="w-full sm:w-auto text-xs font-semibold gap-2">
                    <Sparkles className="h-4 w-4" />
                    Create Free Account
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
                <Link href="/jobs">
                  <Button size="lg" variant="outline" className="w-full sm:w-auto text-xs font-semibold border-primary-foreground/30 hover:bg-primary-foreground/10 text-primary-foreground">
                    View Open Positions
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Footer Disclaimer */}
        <footer className="border-t py-6 text-center text-[11px] text-muted-foreground bg-background">
          <p>AI Seeker is an independent job discovery platform connecting talent with AI research and training partners worldwide.</p>
        </footer>

        {/* Back to Top Button */}
        {showBackToTop && (
          <button
            onClick={scrollToTop}
            className="fixed bottom-6 right-6 p-3 rounded-full bg-primary text-primary-foreground shadow-lg hover:bg-primary/90 transition-all z-50"
          >
            <ChevronUp className="h-5 w-5" />
          </button>
        )}

        {/* Share Dialog */}
        <Dialog open={isShareDialogOpen} onOpenChange={setIsShareDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Share AI Seeker</DialogTitle>
              <DialogDescription>
                Share AI Seeker with your network
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="flex gap-2">
                <Input
                  value={typeof window !== 'undefined' ? window.location.href : ''}
                  readOnly
                  className="flex-1"
                />
                <Button variant="outline" onClick={handleCopyLink}>
                  {isCopied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                </Button>
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  className="flex-1 gap-2"
                  onClick={() => {
                    window.open(
                      `https://twitter.com/intent/tweet?text=AI Seeker - Discover next-gen AI training careers&url=${encodeURIComponent(window.location.href)}`,
                      '_blank'
                    );
                  }}
                >
                  <FaTwitter className="h-4 w-4" />
                  Twitter
                </Button>
                <Button
                  variant="outline"
                  className="flex-1 gap-2"
                  onClick={() => {
                    window.open(
                      `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(window.location.href)}`,
                      '_blank'
                    );
                  }}
                >
                  <FaLinkedin className="h-4 w-4" />
                  LinkedIn
                </Button>
                <Button
                  variant="outline"
                  className="flex-1 gap-2"
                  onClick={() => {
                    window.open(
                      `mailto:?subject=AI Seeker - Discover AI Training Careers&body=Check out AI Seeker: ${window.location.href}`,
                      '_blank'
                    );
                  }}
                >
                  <Mail className="h-4 w-4" />
                  Email
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* Team Member Detail Modal */}
        <Dialog open={isMemberModalOpen} onOpenChange={setIsMemberModalOpen}>
          <DialogContent className="max-w-md">
            {selectedMember && (
              <>
                <DialogHeader>
                  <DialogTitle className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center text-sm font-bold text-primary">
                      {selectedMember.avatar}
                    </div>
                    <div>
                      <div className="font-bold">{selectedMember.name}</div>
                      <div className="text-xs text-muted-foreground font-normal">{selectedMember.role}</div>
                    </div>
                  </DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <p className="text-sm text-muted-foreground">{selectedMember.bio}</p>
                  
                  {selectedMember.expertise && selectedMember.expertise.length > 0 && (
                    <div>
                      <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Expertise</h4>
                      <div className="flex flex-wrap gap-1.5">
                        {selectedMember.expertise.map((skill) => (
                          <Badge key={skill} variant="secondary" className="text-[10px]">
                            {skill}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}

                  {selectedMember.certifications && selectedMember.certifications.length > 0 && (
                    <div>
                      <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Certifications</h4>
                      <div className="flex flex-wrap gap-1.5">
                        {selectedMember.certifications.map((cert) => (
                          <Badge key={cert} variant="outline" className="text-[10px]">
                            <Award className="h-3 w-3 mr-1" />
                            {cert}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="flex gap-2 pt-2 border-t">
                    {selectedMember.social?.linkedin && (
                      <a
                        href={selectedMember.social.linkedin}
                        target="_blank"
                        rel="noreferrer"
                        className="p-2 rounded-lg border hover:bg-muted transition-colors"
                      >
                        <FaLinkedin className="h-4 w-4 text-primary" />
                      </a>
                    )}
                    {selectedMember.social?.twitter && (
                      <a
                        href={selectedMember.social.twitter}
                        target="_blank"
                        rel="noreferrer"
                        className="p-2 rounded-lg border hover:bg-muted transition-colors"
                      >
                        <FaTwitter className="h-4 w-4 text-sky-500" />
                      </a>
                    )}
                    {selectedMember.social?.github && (
                      <a
                        href={selectedMember.social.github}
                        target="_blank"
                        rel="noreferrer"
                        className="p-2 rounded-lg border hover:bg-muted transition-colors"
                      >
                        <FaGithub className="h-4 w-4" />
                      </a>
                    )}
                  </div>
                </div>
              </>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </TooltipProvider>
  );
}