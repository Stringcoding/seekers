'use client';

import { useState, useEffect } from 'react';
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
  Loader2
} from 'lucide-react';
import { FaTwitter, FaFacebook, FaGithub, FaLinkedin } from "react-icons/fa";
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils/cn';
import { createClient } from '@/lib/supabase/client';
import { useToast } from '@/providers/toast-provider';

// =============================================
// TYPES
// =============================================

interface TeamMember {
  id: string;
  name: string;
  role: string;
  avatar: string;
  bio: string;
  social: {
    linkedin?: string;
    twitter?: string;
    github?: string;
  };
}

interface Platform {
  id: string;
  name: string;
  slug: string;
  logo_url: string | null;
  is_verified: boolean;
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
  // ✅ FIXED: Use individual toast methods
  const { addError } = useToast();
  const supabase = createClient();

  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [partnerPlatforms, setPartnerPlatforms] = useState<Platform[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Fetch team members and partner platforms
  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);

      try {
        // 1. Fetch team members from profiles with admin/team role
        const { data: teamData, error: teamError } = await supabase
          .from('profiles')
          .select('id, full_name, role, bio, linkedin_url, github_url')
          .in('role', ['admin', 'team'])
          .limit(10);

        if (teamError) throw teamError;

        // Transform team data
        const transformedTeam: TeamMember[] = (teamData || []).map((member: any) => ({
          id: member.id,
          name: member.full_name || 'Team Member',
          role: member.role === 'admin' ? 'Team Lead' : 'Team Member',
          avatar: (member.full_name || 'T').charAt(0).toUpperCase(),
          bio: member.bio || 'Building the future of AI training discovery.',
          social: {
            linkedin: member.linkedin_url || undefined,
            github: member.github_url || undefined,
            twitter: undefined,
          },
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
              social: { linkedin: 'https://linkedin.com', twitter: 'https://twitter.com' },
            },
            {
              id: '2',
              name: 'Sarah Chen',
              role: 'Head of Product',
              avatar: 'SC',
              bio: 'Product leader focused on building AI talent match engines and domain expert training pipelines.',
              social: { linkedin: 'https://linkedin.com' },
            },
            {
              id: '3',
              name: 'Michael Okafor',
              role: 'Lead AI Engineer',
              avatar: 'MO',
              bio: 'Full-stack ML engineer specializing in LLM evaluation frameworks and algorithmic code benchmarks.',
              social: { linkedin: 'https://linkedin.com', github: 'https://github.com' },
            },
            {
              id: '4',
              name: 'Emily Williams',
              role: 'Head of Community',
              avatar: 'EW',
              bio: 'Community builder dedicated to empowering global AI annotators, STEM experts, and linguists.',
              social: { linkedin: 'https://linkedin.com' },
            },
          ]);
        } else {
          setTeamMembers(transformedTeam);
        }

        // 2. Fetch partner platforms (verified companies with jobs)
        const { data: platformData, error: platformError } = await supabase
          .from('companies')
          .select('id, name, slug, logo_url, is_verified')
          .eq('is_verified', true)
          .limit(10);

        if (platformError) throw platformError;

        if (platformData && platformData.length > 0) {
          setPartnerPlatforms(platformData);
        } else {
          // Fallback platforms
          setPartnerPlatforms([
            { id: '1', name: 'Mercor', slug: 'mercor', logo_url: null, is_verified: true },
            { id: '2', name: 'Scale AI', slug: 'scale-ai', logo_url: null, is_verified: true },
            { id: '3', name: 'Outlier', slug: 'outlier', logo_url: null, is_verified: true },
            { id: '4', name: 'Turing', slug: 'turing', logo_url: null, is_verified: true },
            { id: '5', name: 'Alignerr', slug: 'alignerr', logo_url: null, is_verified: true },
          ]);
        }

      } catch (error: any) {
        console.error('Error fetching about page data:', error);
        addError('Failed to load some content');

        // Set fallback data
        setTeamMembers([
          {
            id: '1',
            name: 'Alex Johnson',
            role: 'Founder & CEO',
            avatar: 'AJ',
            bio: 'Ex-Google AI researcher with 10+ years of experience in machine learning and RLHF dataset curation.',
            social: { linkedin: 'https://linkedin.com', twitter: 'https://twitter.com' },
          },
          {
            id: '2',
            name: 'Sarah Chen',
            role: 'Head of Product',
            avatar: 'SC',
            bio: 'Product leader focused on building AI talent match engines and domain expert training pipelines.',
            social: { linkedin: 'https://linkedin.com' },
          },
          {
            id: '3',
            name: 'Michael Okafor',
            role: 'Lead AI Engineer',
            avatar: 'MO',
            bio: 'Full-stack ML engineer specializing in LLM evaluation frameworks and algorithmic code benchmarks.',
            social: { linkedin: 'https://linkedin.com', github: 'https://github.com' },
          },
          {
            id: '4',
            name: 'Emily Williams',
            role: 'Head of Community',
            avatar: 'EW',
            bio: 'Community builder dedicated to empowering global AI annotators, STEM experts, and linguists.',
            social: { linkedin: 'https://linkedin.com' },
          },
        ]);
        setPartnerPlatforms([
          { id: '1', name: 'Mercor', slug: 'mercor', logo_url: null, is_verified: true },
          { id: '2', name: 'Scale AI', slug: 'scale-ai', logo_url: null, is_verified: true },
          { id: '3', name: 'Outlier', slug: 'outlier', logo_url: null, is_verified: true },
          { id: '4', name: 'Turing', slug: 'turing', logo_url: null, is_verified: true },
          { id: '5', name: 'Alignerr', slug: 'alignerr', logo_url: null, is_verified: true },
        ]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [supabase, addError]);

  // Loading state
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

  return (
    <div className="min-h-screen bg-background text-foreground">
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
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="border-b bg-muted/20 py-8">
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
                <div className="text-lg md:text-xl font-bold text-foreground tracking-tight">{stat.value}</div>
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
          <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-4 opacity-80">
            {partnerPlatforms.map((platform) => (
              <span
                key={platform.id}
                className="px-3 py-1 bg-muted/50 border rounded-lg text-xs font-medium text-muted-foreground hover:text-foreground transition-colors"
              >
                {platform.name}
              </span>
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
                  className="p-4 rounded-xl bg-muted/20 border hover:border-primary/30 transition-all space-y-1.5"
                >
                  <div className="text-primary">{item.icon}</div>
                  <h3 className="font-semibold text-xs sm:text-sm">{item.title}</h3>
                  <p className="text-[11px] text-muted-foreground leading-snug">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Our Core Values Section */}
      <section className="py-16 bg-muted/30 border-y">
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
                  'p-5 rounded-xl border bg-gradient-to-b transition-all hover:shadow-sm space-y-2.5',
                  value.color
                )}
              >
                <div className={cn('p-2 rounded-lg bg-background border inline-block shadow-2xs', value.textColor)}>
                  {value.icon}
                </div>
                <h3 className="font-semibold text-sm">{value.title}</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  {value.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Milestones Section */}
      <section className="py-16">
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
              <div key={index} className="p-5 rounded-xl bg-background border hover:border-primary/30 transition-all space-y-2 relative">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-primary px-2 py-0.5 rounded-full bg-primary/10">
                    {milestone.year}
                  </span>
                  <div className="text-muted-foreground">{milestone.icon}</div>
                </div>
                <h3 className="font-semibold text-sm pt-1">{milestone.title}</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">{milestone.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Team Section */}
      <section className="py-16 bg-muted/20 border-t">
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
              <div key={member.id} className="p-5 rounded-xl bg-background border hover:border-primary/30 transition-all text-center space-y-3">
                <div className="w-16 h-16 mx-auto rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center text-lg font-bold text-primary">
                  {member.avatar}
                </div>
                <div>
                  <h3 className="font-semibold text-sm">{member.name}</h3>
                  <p className="text-xs font-medium text-primary">{member.role}</p>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed line-clamp-3">
                  {member.bio}
                </p>
                <div className="flex justify-center gap-1.5 pt-1">
                  {member.social?.linkedin && (
                    <a
                      href={member.social.linkedin}
                      target="_blank"
                      rel="noreferrer"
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
    </div>
  );
} 