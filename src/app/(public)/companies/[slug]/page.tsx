'use client';

import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Building2,
  MapPin,
  Globe,
  Users,
  Briefcase,
  Star,
  Calendar,
  CheckCircle2,
  ChevronRight,
  Share2,
  Bookmark,
  BookmarkCheck,
  Linkedin,
  Twitter,
  Github,
  Copy,
  Check,
  Zap,
  Sparkles,
  Clock,
  DollarSign,
  Grid,
  List,
  ShieldCheck,
  Award,
  ArrowUpRight,
  GraduationCap
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils/cn';

// Mock AI Seeker Companies Database
const ALL_COMPANIES = [
  {
    id: '1',
    name: 'Mercor AI',
    slug: 'mercor',
    logoText: 'M',
    description: 'Frontier model evaluation and AI training platform connecting domain experts with high-signal alignment tasks.',
    fullDescription: 'Mercor is a premier AI evaluation partner working with top labs to train, test, and align frontier LLMs. With a network of vetted AI trainers, CoT logic auditors, and software engineers, Mercor delivers human feedback for complex reasoning and coding benchmarks.',
    industry: 'Frontier Model Alignment',
    location: 'Remote (Global)',
    founded: '2020',
    size: '500-1000',
    website: 'https://mercor.com',
    jobsCount: 18,
    rating: 4.8,
    reviewCount: 234,
    isVerified: true,
    isFeatured: true,
    isHiring: true,
    payoutGuarantee: true,
    categories: ['RLHF Evaluation', 'CoT Logic Auditing', 'Code Alignment'],
    perks: ['Platform Guarantee', 'Weekly Payouts', 'Flexible Workload', 'Global Remote', 'Skill Sandboxes'],
    social: {
      linkedin: 'https://linkedin.com/company/mercor',
      twitter: 'https://twitter.com/mercor',
      github: 'https://github.com/mercor',
    },
    benefits: [
      'Competitive hourly rates ($45 - $85/hr)',
      '100% remote asynchronous workflow',
      'Verified platform payment protection via AI Seeker',
      'Access to exclusive frontier model projects',
      'Performance-based rate increases',
      'Direct integration with AI Seeker Skill Badges'
    ],
    culture: 'At Mercor, we prioritize precision, rigorous logic justification, and clarity over raw volume. We empower domain specialists to contribute directly to modern AI safety and capabilities.',
    ratingBreakdown: {
      rubricClarity: 4.9,
      payoutTimeliness: 5.0,
      adminSupport: 4.6,
    },
    jobs: [
      {
        id: 'j1',
        title: 'Chain-of-Thought Math & Logic Auditor',
        slug: 'cot-math-logic-auditor',
        type: 'contract',
        location: 'Remote',
        salary: '$45 - $65/hr',
        postedTime: '2h ago',
        isRemote: true,
        isFeatured: true,
        isUrgent: true,
        category: ['CoT Logic', 'Math'],
        experienceLevel: 'Mid-Senior',
        requiredSkill: 'Mathematical Reasoning Lab',
      },
      {
        id: 'j2',
        title: 'Senior Python & Algorithm AI Trainer',
        slug: 'senior-python-algorithm-trainer',
        type: 'full-time',
        location: 'Remote',
        salary: '$120k - $150k/yr',
        postedTime: '1d ago',
        isRemote: true,
        isFeatured: true,
        isUrgent: false,
        category: ['Code Evaluation', 'Python'],
        experienceLevel: 'Senior',
        requiredSkill: 'Python Code Benchmark Badge',
      },
      {
        id: 'j3',
        title: 'Multimodal Guardrail & Safety Red Teamer',
        slug: 'multimodal-guardrail-red-teamer',
        type: 'contract',
        location: 'Remote',
        salary: '$50 - $75/hr',
        postedTime: '3d ago',
        isRemote: true,
        isFeatured: false,
        isUrgent: false,
        category: ['Red Teaming', 'Safety'],
        experienceLevel: 'Lead',
        requiredSkill: 'Adversarial Testing Certification',
      },
    ]
  },
  {
    id: '2',
    name: 'Scale AI',
    slug: 'scale-ai',
    logoText: 'S',
    description: 'Data annotation and AI infrastructure company providing training data for enterprise machine learning.',
    fullDescription: 'Scale AI provides human-in-the-loop training data for foundational AI models, computer vision, and autonomous systems worldwide.',
    industry: 'Data Annotation & Infrastructure',
    location: 'San Francisco, CA / Remote',
    founded: '2016',
    size: '1000-5000',
    website: 'https://scale.com',
    jobsCount: 32,
    rating: 4.6,
    reviewCount: 156,
    isVerified: true,
    isFeatured: true,
    isHiring: true,
    payoutGuarantee: true,
    categories: ['Data Annotation', 'Computer Vision', 'NLP'],
    perks: ['Global Remote', 'Competitive Pay', 'Career Growth'],
    social: {
      linkedin: 'https://linkedin.com/company/scale-ai',
      twitter: 'https://twitter.com/scale_ai',
    },
    benefits: [
      'Competitive compensation package',
      'Access to enterprise AI pipelines',
      'Flexible contract hours'
    ],
    culture: 'Driven by high throughput, technological excellence, and continuous improvement in model evaluation.',
    ratingBreakdown: {
      rubricClarity: 4.5,
      payoutTimeliness: 4.8,
      adminSupport: 4.4,
    },
    jobs: [
      {
        id: 'j4',
        title: 'Computer Vision & Spatial Annotator',
        slug: 'computer-vision-spatial-annotator',
        type: 'part-time',
        location: 'Remote',
        salary: '$25 - $35/hr',
        postedTime: '5h ago',
        isRemote: true,
        isFeatured: false,
        isUrgent: false,
        category: ['Data Annotation', 'Vision'],
        experienceLevel: 'Entry Level',
      },
    ]
  }
];

export default function CompanyDetailPage() {
  const params = useParams();
  const router = useRouter();
  const slug = params.slug as string;

  const [isSaved, setIsSaved] = useState(false);
  const [isCopied, setIsCopied] = useState(false);
  const [activeTab, setActiveTab] = useState<'jobs' | 'about' | 'reviews'>('jobs');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  // Find Company
  const company = ALL_COMPANIES.find(c => c.slug === slug) || ALL_COMPANIES[0];

  if (!company) {
    router.push('/companies');
    return null;
  }

  const handleCopyLink = () => {
    if (typeof window !== 'undefined') {
      navigator.clipboard.writeText(window.location.href);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    }
  };

  const handleShare = () => {
    if (typeof navigator !== 'undefined' && navigator.share) {
      navigator.share({
        title: `${company.name} - AI Partner Profile`,
        text: `Explore verified AI contract tasks with ${company.name} on AI Seeker`,
        url: window.location.href,
      });
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground">

      {/* Top Breadcrumb */}
      <div className="border-b bg-muted/20">
        <div className="container mx-auto px-4 py-3 max-w-6xl">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Link href="/" className="hover:text-primary transition-colors">Home</Link>
            <ChevronRight className="h-3 w-3" />
            <Link href="/companies" className="hover:text-primary transition-colors">AI Labs & Employers</Link>
            <ChevronRight className="h-3 w-3" />
            <span className="text-foreground font-medium truncate">{company.name}</span>
          </div>
        </div>
      </div>

      {/* Hero Header */}
      <section className="relative overflow-hidden bg-gradient-to-br from-primary/5 via-background to-muted/20 border-b">
        <div className="container mx-auto px-4 py-8 md:py-12 max-w-6xl">
          <div className="grid lg:grid-cols-3 gap-8 items-start">

            <div className="lg:col-span-2 space-y-4">
              <div className="flex items-start gap-4 sm:gap-6">

                {/* Logo Avatar */}
                <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center text-2xl sm:text-3xl font-extrabold text-primary shrink-0 shadow-sm">
                  {company.logoText}
                </div>

                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight">
                      {company.name}
                    </h1>
                    {company.isVerified && (
                      <Badge variant="secondary" className="text-[10px] bg-emerald-500/10 text-emerald-600 border-emerald-500/20 gap-1 px-2 py-0.5">
                        <CheckCircle2 className="h-3 w-3" /> AI Seeker Verified
                      </Badge>
                    )}
                    {company.payoutGuarantee && (
                      <Badge variant="outline" className="text-[10px] bg-primary/10 text-primary border-primary/20 gap-1 px-2 py-0.5">
                        <ShieldCheck className="h-3 w-3" /> Guaranteed Payouts
                      </Badge>
                    )}
                  </div>

                  <p className="text-xs sm:text-sm text-muted-foreground max-w-2xl leading-relaxed">
                    {company.description}
                  </p>

                  <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground pt-1">
                    <span className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5" /> {company.location}</span>
                    <span className="flex items-center gap-1"><Building2 className="h-3.5 w-3.5" /> {company.size}</span>
                    <span className="flex items-center gap-1"><Calendar className="h-3.5 w-3.5" /> Est. {company.founded}</span>
                    <span className="flex items-center gap-1"><Star className="h-3.5 w-3.5 text-amber-500 fill-current" /> {company.rating} ({company.reviewCount} contractor reviews)</span>
                  </div>
                </div>
              </div>

              {/* Tag Badges */}
              <div className="flex flex-wrap gap-1.5 pt-2">
                {company.categories.map((cat) => (
                  <Badge key={cat} variant="secondary" className="text-[11px] px-2.5 py-0.5">
                    {cat}
                  </Badge>
                ))}
                {company.perks.map((perk) => (
                  <Badge key={perk} variant="outline" className="text-[11px] px-2.5 py-0.5 text-muted-foreground">
                    {perk}
                  </Badge>
                ))}
              </div>
            </div>

            {/* Quick Action Card */}
            <div className="p-5 rounded-2xl bg-background border shadow-sm space-y-3">
              <h3 className="font-bold text-sm flex items-center gap-1.5">
                <Sparkles className="h-4 w-4 text-primary" /> Fast-Track Applications
              </h3>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Applicants with verified AI Seeker Academy skill badges receive priority review from {company.name}.
              </p>

              <Button size="sm" className="w-full text-xs font-bold gap-2 h-9" asChild>
                <a href="#open-positions">
                  <Briefcase className="h-3.5 w-3.5" /> View {company.jobsCount} Open Tasks
                </a>
              </Button>

              <div className="grid grid-cols-2 gap-2 pt-1">
                <Button variant="outline" size="sm" asChild className="text-xs gap-1.5 h-8">
                  <a href={company.website} target="_blank" rel="noopener noreferrer">
                    <Globe className="h-3 w-3" /> Website <ArrowUpRight className="h-3 w-3 text-muted-foreground" />
                  </a>
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setIsSaved(!isSaved)}
                  className="text-xs gap-1.5 h-8"
                >
                  {isSaved ? (
                    <><BookmarkCheck className="h-3 w-3 text-primary fill-primary" /> Saved</>
                  ) : (
                    <><Bookmark className="h-3 w-3" /> Save Partner</>
                  )}
                </Button>
              </div>

              <div className="flex items-center gap-2 pt-1 border-t text-xs">
                <Button variant="ghost" size="sm" onClick={handleCopyLink} className="flex-1 text-[11px] h-7 gap-1">
                  {isCopied ? <Check className="h-3 w-3 text-emerald-500" /> : <Copy className="h-3 w-3" />}
                  {isCopied ? 'Link Copied' : 'Copy Link'}
                </Button>
                <Button variant="ghost" size="sm" onClick={handleShare} className="flex-1 text-[11px] h-7 gap-1">
                  <Share2 className="h-3 w-3" /> Share
                </Button>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* Tabs Bar */}
      <div className="border-b bg-background sticky top-0 z-10">
        <div className="container mx-auto px-4 max-w-6xl">
          <div className="flex gap-2">
            <button
              onClick={() => setActiveTab('jobs')}
              className={cn(
                'px-4 py-3 text-xs sm:text-sm font-bold transition-all relative',
                activeTab === 'jobs'
                  ? 'text-primary'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              Open AI Tasks ({company.jobsCount})
              {activeTab === 'jobs' && (
                <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary" />
              )}
            </button>
            <button
              onClick={() => setActiveTab('about')}
              className={cn(
                'px-4 py-3 text-xs sm:text-sm font-bold transition-all relative',
                activeTab === 'about'
                  ? 'text-primary'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              About & Evaluation Standards
              {activeTab === 'about' && (
                <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary" />
              )}
            </button>
            <button
              onClick={() => setActiveTab('reviews')}
              className={cn(
                'px-4 py-3 text-xs sm:text-sm font-bold transition-all relative',
                activeTab === 'reviews'
                  ? 'text-primary'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              Contractor Experience ({company.reviewCount})
              {activeTab === 'reviews' && (
                <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Main Tab Content */}
      <div id="open-positions" className="container mx-auto px-4 py-8 max-w-6xl">

        {/* TAB 1: JOBS & TASKS */}
        {activeTab === 'jobs' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b pb-4">
              <div>
                <h2 className="text-lg font-extrabold tracking-tight">Active Evaluation Projects & Open Roles</h2>
                <p className="text-xs text-muted-foreground">
                  Direct contracts vetted by AI Seeker. All hourly tasks include verified payout protection.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1 p-1 bg-muted/40 rounded-lg border">
                  <button
                    onClick={() => setViewMode('grid')}
                    className={cn(
                      'p-1.5 rounded text-xs transition-all',
                      viewMode === 'grid' ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'
                    )}
                    title="Grid view"
                  >
                    <Grid className="h-3.5 w-3.5" />
                  </button>
                  <button
                    onClick={() => setViewMode('list')}
                    className={cn(
                      'p-1.5 rounded text-xs transition-all',
                      viewMode === 'list' ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'
                    )}
                    title="List view"
                  >
                    <List className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>

            {/* Job Grid / List */}
            {company.jobs && company.jobs.length > 0 ? (
              <div className={cn(
                'grid gap-4',
                viewMode === 'grid' ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1'
              )}>
                {company.jobs.map((job) => (
                  <div key={job.id} className="p-5 rounded-xl bg-background border hover:border-primary/30 transition-all space-y-3 shadow-xs hover:shadow-md">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <Link href={`/jobs/${job.slug}`} className="font-bold text-sm sm:text-base hover:text-primary transition-colors line-clamp-1">
                          {job.title}
                        </Link>
                        <div className="flex flex-wrap items-center gap-3 mt-1 text-xs text-muted-foreground">
                          <span className="flex items-center gap-1"><DollarSign className="h-3 w-3 text-emerald-500" /> {job.salary}</span>
                          <span className="flex items-center gap-1"><MapPin className="h-3 w-3" /> {job.location}</span>
                          <span className="flex items-center gap-1"><Clock className="h-3 w-3" /> {job.postedTime}</span>
                        </div>
                      </div>
                      <Badge variant="secondary" className="text-[10px] shrink-0 capitalize">
                        {job.type}
                      </Badge>
                    </div>

                    {/* Skill Badge Recommendation */}
                    {job.requiredSkill && (
                      <div className="p-2 rounded-lg bg-primary/5 border border-primary/10 text-[11px] text-primary flex items-center gap-1.5">
                        <GraduationCap className="h-3.5 w-3.5 shrink-0" />
                        <span>Recommended Certificate: <strong>{job.requiredSkill}</strong></span>
                      </div>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t">
                      <div className="flex flex-wrap gap-1">
                        {job.category.map((cat) => (
                          <Badge key={cat} variant="outline" className="text-[10px] px-2 py-0">
                            {cat}
                          </Badge>
                        ))}
                      </div>

                      <Button size="sm" asChild className="text-xs h-7 gap-1 font-semibold">
                        <Link href={`/jobs/${job.slug}`}>
                          Apply Task <ChevronRight className="h-3 w-3" />
                        </Link>
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 border rounded-xl bg-muted/10">
                <Briefcase className="h-8 w-8 mx-auto text-muted-foreground/50 mb-2" />
                <h3 className="text-sm font-bold">No active public tasks right now</h3>
                <p className="text-xs text-muted-foreground">Check back shortly or complete Academy sandbox evaluations for invite-only roles.</p>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: ABOUT */}
        {activeTab === 'about' && (
          <div className="space-y-6 max-w-4xl">
            <div className="p-6 rounded-xl bg-background border space-y-3">
              <h2 className="text-base font-extrabold tracking-tight">About {company.name}</h2>
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                {company.fullDescription}
              </p>
            </div>

            <div className="p-6 rounded-xl bg-background border space-y-3">
              <h2 className="text-base font-extrabold tracking-tight">Evaluation Philosophy & Culture</h2>
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                {company.culture}
              </p>
            </div>

            <div className="p-6 rounded-xl bg-background border space-y-4">
              <h2 className="text-base font-extrabold tracking-tight">Contractor Guarantees & Perks</h2>
              <div className="grid sm:grid-cols-2 gap-3">
                {company.benefits.map((benefit, index) => (
                  <div key={index} className="flex items-start gap-2 text-xs text-muted-foreground">
                    <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                    <span>{benefit}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-6 rounded-xl bg-background border space-y-3">
              <h2 className="text-base font-extrabold tracking-tight">Official Links & Socials</h2>
              <div className="flex flex-wrap gap-3">
                {company.social.linkedin && (
                  <a href={company.social.linkedin} target="_blank" rel="noopener noreferrer" className="p-2 rounded-lg border hover:bg-muted text-xs flex items-center gap-1.5">
                    <Linkedin className="h-3.5 w-3.5 text-primary" /> LinkedIn Profile
                  </a>
                )}
                {company.social.twitter && (
                  <a href={company.social.twitter} target="_blank" rel="noopener noreferrer" className="p-2 rounded-lg border hover:bg-muted text-xs flex items-center gap-1.5">
                    <Twitter className="h-3.5 w-3.5 text-sky-500" /> Twitter Updates
                  </a>
                )}
                {company.social.github && (
                  <a href={company.social.github} target="_blank" rel="noopener noreferrer" className="p-2 rounded-lg border hover:bg-muted text-xs flex items-center gap-1.5">
                    <Github className="h-3.5 w-3.5" /> Open Benchmarks
                  </a>
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: REVIEWS & CONTRACTOR EXPERIENCE */}
        {activeTab === 'reviews' && (
          <div className="space-y-6 max-w-4xl">
            {/* Rating Summary Card */}
            <div className="p-6 rounded-xl bg-background border grid sm:grid-cols-3 gap-6 items-center">
              <div className="text-center sm:border-r sm:pr-6">
                <div className="text-4xl font-black text-foreground">{company.rating}</div>
                <div className="flex justify-center gap-0.5 my-1">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className={cn('h-3.5 w-3.5', i < Math.floor(company.rating) ? 'text-amber-500 fill-current' : 'text-muted-foreground/30')} />
                  ))}
                </div>
                <div className="text-[11px] text-muted-foreground">Based on {company.reviewCount} contractor logs</div>
              </div>

              <div className="sm:col-span-2 space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Rubric Clarity & Guidelines</span>
                  <span className="font-bold">{company.ratingBreakdown.rubricClarity} / 5.0</span>
                </div>
                <div className="w-full bg-muted h-1.5 rounded-full overflow-hidden">
                  <div className="bg-primary h-full rounded-full" style={{ width: `${(company.ratingBreakdown.rubricClarity / 5) * 100}%` }} />
                </div>

                <div className="flex items-center justify-between pt-1">
                  <span className="text-muted-foreground">Payout Timeliness</span>
                  <span className="font-bold">{company.ratingBreakdown.payoutTimeliness} / 5.0</span>
                </div>
                <div className="w-full bg-muted h-1.5 rounded-full overflow-hidden">
                  <div className="bg-emerald-500 h-full rounded-full" style={{ width: `${(company.ratingBreakdown.payoutTimeliness / 5) * 100}%` }} />
                </div>

                <div className="flex items-center justify-between pt-1">
                  <span className="text-muted-foreground">Admin & Slack Support</span>
                  <span className="font-bold">{company.ratingBreakdown.adminSupport} / 5.0</span>
                </div>
                <div className="w-full bg-muted h-1.5 rounded-full overflow-hidden">
                  <div className="bg-amber-500 h-full rounded-full" style={{ width: `${(company.ratingBreakdown.adminSupport / 5) * 100}%` }} />
                </div>
              </div>
            </div>

            {/* Individual Reviews */}
            <div className="space-y-3">
              {[
                {
                  author: 'Dr. Aris V.',
                  role: 'CoT Math Evaluator',
                  date: 'Feb 2026',
                  text: 'The mathematical justification guidelines are clear. Direct payout processing through AI Seeker takes all the friction out of weekly contracting.',
                  rating: 5,
                },
                {
                  author: 'Maya S.',
                  role: 'Red Teaming Specialist',
                  date: 'Jan 2026',
                  text: 'High-quality prompt rubrics with minimal ambiguity. Admins reply quickly on task questions.',
                  rating: 4,
                }
              ].map((rev, idx) => (
                <div key={idx} className="p-4 rounded-xl bg-background border space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="font-bold text-foreground">{rev.author}</span>
                      <span className="text-muted-foreground ml-2">• {rev.role}</span>
                    </div>
                    <span className="text-[10px] text-muted-foreground">{rev.date}</span>
                  </div>
                  <p className="text-muted-foreground leading-normal">{rev.text}</p>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}