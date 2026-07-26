'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  Building2,
  MapPin,
  Briefcase,
  Users,
  Star,
  CheckCircle,
  Sparkles,
  Zap,
  Award,
  Globe,
  ArrowRight,
  Eye,
  Bookmark,
  BookmarkCheck,
  Share2,
  Calendar,
  Clock,
  DollarSign,
  Crown,
  Check,
  Copy,
  Loader2
} from 'lucide-react';
import { FaTwitter, FaFacebook, FaGithub, FaLinkedin, FaYoutube, FaInstagram } from "react-icons/fa";
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { cn } from '@/lib/utils/cn';
import { useToast } from '@/providers/toast-provider';

// =============================================
// TYPES
// =============================================

export interface CompanyDetailData {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  fullDescription?: string;
  logo_url: string | null;
  website_url: string | null;
  referral_program?: string | null;
  is_verified?: boolean;
  is_featured?: boolean;
  founded_year?: number | null;
  headquarters?: string | null;
  company_size?: string | null;
  created_at?: string;
  updated_at?: string;
  job_count?: number;
  rating?: number;
  review_count?: number;
  is_hiring?: boolean;
  industries?: string[];
  perks?: string[];
  benefits?: string[];
  culture?: string;
  social?: {
    linkedin?: string;
    twitter?: string;
    github?: string;
    youtube?: string;
    instagram?: string;
    facebook?: string;
  };
  jobs?: Array<{
    id: string;
    title: string;
    slug: string;
    location: string;
    is_remote: boolean;
    salary: string;
    type: string;
    is_featured: boolean;
    is_urgent: boolean;
    posted_at: string;
    [key: string]: any;
  }>;
  reviews?: Array<{
    id: string;
    author: string;
    authorAvatar?: string;
    role: string;
    rating: number;
    content: string;
    comment?: string;
    date: string;
    isVerified: boolean;
    [key: string]: any;
  }>;
}

export interface CompanyDetailProps {
  company: CompanyDetailData;
  className?: string;
  onSave?: (companyId: string) => void;
  onShare?: (companyId: string) => void;
  isSaved?: boolean;
  loading?: boolean;
}

// =============================================
// COMPONENT
// =============================================

export const CompanyDetail = ({
  company,
  className,
  onSave,
  onShare,
  isSaved = false,
  loading = false,
}: CompanyDetailProps) => {
  const { toast } = useToast();
  const [isSavedState, setIsSavedState] = useState(isSaved);
  const [activeTab, setActiveTab] = useState('overview');
  const [isCopied, setIsCopied] = useState(false);

  // Get initials for logo placeholder
  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(word => word.charAt(0))
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  // Format company size
  const formatCompanySize = (size: string | null | undefined) => {
    if (!size) return 'Unknown';
    return size + ' employees';
  };

  // Logo gradient generator
  const getLogoGradient = (name: string) => {
    const gradients = [
      'from-blue-500/20 via-indigo-500/15 to-purple-500/20 border-blue-500/30 text-blue-400',
      'from-emerald-500/20 via-teal-500/15 to-cyan-500/20 border-emerald-500/30 text-emerald-400',
      'from-purple-500/20 via-fuchsia-500/15 to-pink-500/20 border-purple-500/30 text-purple-400',
      'from-amber-500/20 via-orange-500/15 to-yellow-500/20 border-amber-500/30 text-amber-400',
      'from-rose-500/20 via-pink-500/15 to-red-500/20 border-rose-500/30 text-rose-400',
    ];
    let hash = 0;
    for (let i = 0; i < name.length; i++) {
      hash = name.charCodeAt(i) + ((hash << 5) - hash);
    }
    return gradients[Math.abs(hash) % gradients.length];
  };

  // Handle copy link
  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setIsCopied(true);
      toast.addSuccess('Link copied to clipboard');
      setTimeout(() => setIsCopied(false), 3000);
    } catch {
      toast.addError('Failed to copy link');
    }
  };

  // Handle save toggle
  const handleSave = () => {
    const newSavedState = !isSavedState;
    setIsSavedState(newSavedState);
    onSave?.(company.id);
    toast.addSuccess(newSavedState ? 'Company saved successfully' : 'Company removed from saved');
  };

  // Handle share
  const handleShare = () => {
    onShare?.(company.id);
    if (typeof navigator !== 'undefined' && navigator.share) {
      navigator.share({
        title: `${company.name} - Company`,
        text: `Check out ${company.name} on AI Seeker`,
        url: `${window.location.origin}/companies/${company.slug}`,
      }).catch(() => { });
    }
  };

  // Get rating distribution
  const getRatingDistribution = () => {
    if (!company.reviews || company.reviews.length === 0) {
      return { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    }
    const distribution: Record<number, number> = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    company.reviews.forEach((review) => {
      const rating = review.rating || 5;
      distribution[rating] = (distribution[rating] || 0) + 1;
    });
    return distribution;
  };

  // Get average rating
  const getAverageRating = () => {
    if (!company.reviews || company.reviews.length === 0) return company.rating || 0;
    const sum = company.reviews.reduce((acc, review) => acc + (review.rating || 0), 0);
    return sum / company.reviews.length;
  };

  const ratingDistribution = getRatingDistribution();
  const averageRating = getAverageRating();

  // Loading state
  if (loading) {
    return (
      <div className={cn('space-y-6', className)}>
        <Card className="p-8 rounded-3xl bg-white/5 backdrop-blur-2xl border border-white/10 shadow-2xl space-y-6">
          <div className="flex items-center gap-6">
            <Skeleton className="h-20 w-20 rounded-2xl bg-white/10" />
            <div className="space-y-3 flex-1">
              <Skeleton className="h-8 w-1/2 bg-white/10 rounded-xl" />
              <Skeleton className="h-4 w-1/3 bg-white/10 rounded-xl" />
            </div>
          </div>
          <Skeleton className="h-24 w-full bg-white/10 rounded-2xl" />
        </Card>
      </div>
    );
  }

  return (
    <div className={cn('space-y-6', className)}>
      {/* Header Banner Card */}
      <Card className="p-8 rounded-3xl bg-white/5 backdrop-blur-2xl border border-white/10 shadow-2xl relative overflow-hidden">
        {/* Ambient background glow */}
        <div className="absolute -top-32 -right-32 w-64 h-64 bg-primary/20 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col md:flex-row md:items-start gap-6 relative z-10">
          {/* Logo */}
          <div className={cn(
            'w-20 h-20 rounded-2xl bg-gradient-to-br flex items-center justify-center text-2xl font-bold border flex-shrink-0 shadow-xl',
            getLogoGradient(company.name)
          )}>
            {company.logo_url ? (
              <img
                src={company.logo_url}
                alt={company.name}
                className="w-16 h-16 rounded-xl object-cover"
                onError={(e) => {
                  (e.target as HTMLImageElement).style.display = 'none';
                }}
              />
            ) : (
              getInitials(company.name)
            )}
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <h1 className="text-2xl md:text-3xl font-extrabold font-heading text-foreground tracking-tight">
                    {company.name}
                  </h1>
                  {company.is_verified && (
                    <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-mono text-xs font-bold border border-emerald-500/30 flex items-center gap-1 shadow-sm">
                      <CheckCircle className="h-3.5 w-3.5 text-emerald-400" />
                      Verified
                    </span>
                  )}
                  {company.is_featured && (
                    <span className="px-2.5 py-0.5 rounded-full bg-gradient-to-r from-amber-500/20 to-primary/20 border border-amber-500/40 text-amber-300 font-mono text-xs font-bold flex items-center gap-1 shadow-sm">
                      <Crown className="h-3.5 w-3.5 text-amber-400" />
                      Featured
                    </span>
                  )}
                  {company.is_hiring && (
                    <span className="px-2.5 py-0.5 rounded-full bg-primary/20 text-primary font-mono text-xs font-bold border border-primary/30 animate-pulse flex items-center gap-1">
                      <Zap className="h-3 w-3" />
                      Hiring
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-4 mt-3 text-sm text-muted-foreground">
                  <span className="flex items-center gap-1.5 font-mono text-foreground font-medium">
                    <Briefcase className="h-4 w-4 text-primary" />
                    {company.job_count || 0} open positions
                  </span>
                  {company.headquarters && (
                    <>
                      <span className="w-1.5 h-1.5 rounded-full bg-muted-foreground/30" />
                      <span className="flex items-center gap-1.5">
                        <MapPin className="h-4 w-4 text-muted-foreground" />
                        {company.headquarters}
                      </span>
                    </>
                  )}
                  {company.company_size && (
                    <>
                      <span className="w-1.5 h-1.5 rounded-full bg-muted-foreground/30" />
                      <span className="flex items-center gap-1.5">
                        <Users className="h-4 w-4 text-muted-foreground" />
                        {formatCompanySize(company.company_size)}
                      </span>
                    </>
                  )}
                  {company.founded_year && (
                    <>
                      <span className="w-1.5 h-1.5 rounded-full bg-muted-foreground/30" />
                      <span className="flex items-center gap-1.5">
                        <Calendar className="h-4 w-4 text-muted-foreground" />
                        Est. {company.founded_year}
                      </span>
                    </>
                  )}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2">
                <button
                  onClick={handleSave}
                  className="p-2.5 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/15 transition-all text-muted-foreground hover:text-foreground backdrop-blur-xl shadow-sm"
                  aria-label={isSavedState ? 'Remove from saved' : 'Save company'}
                >
                  {isSavedState ? (
                    <BookmarkCheck className="h-5 w-5 text-primary" />
                  ) : (
                    <Bookmark className="h-5 w-5" />
                  )}
                </button>
                <button
                  onClick={handleShare}
                  className="p-2.5 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/15 transition-all text-muted-foreground hover:text-foreground backdrop-blur-xl shadow-sm"
                  aria-label="Share company"
                >
                  <Share2 className="h-5 w-5" />
                </button>
                <button
                  onClick={handleCopyLink}
                  className="p-2.5 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/15 transition-all text-muted-foreground hover:text-foreground backdrop-blur-xl shadow-sm"
                  aria-label="Copy link"
                >
                  {isCopied ? (
                    <Check className="h-5 w-5 text-emerald-400" />
                  ) : (
                    <Copy className="h-5 w-5" />
                  )}
                </button>
                {company.website_url && (
                  <Link href={company.website_url} target="_blank" rel="noopener noreferrer">
                    <Button variant="outline" size="sm" className="rounded-2xl gap-1.5 bg-white/5 border-white/10 hover:bg-white/15 hover:border-primary/40 backdrop-blur-xl h-10 px-4">
                      <Globe className="h-4 w-4" />
                      Website
                    </Button>
                  </Link>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Description */}
        {company.description && (
          <p className="text-muted-foreground mt-5 leading-relaxed relative z-10 text-base">
            {company.description}
          </p>
        )}

        {/* Perks Tags */}
        {company.perks && company.perks.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-5 relative z-10">
            {company.perks.map((perk) => (
              <span key={perk} className="px-3 py-1 rounded-xl bg-white/5 border border-white/10 text-muted-foreground text-xs font-medium backdrop-blur-xl">
                {perk}
              </span>
            ))}
          </div>
        )}
      </Card>

      {/* Tabs Navigation */}
      <Tabs defaultValue="overview" onValueChange={setActiveTab} className="space-y-6">
        <div className="p-1.5 rounded-2xl bg-white/5 backdrop-blur-2xl border border-white/10 inline-flex w-full md:w-auto shadow-lg">
          <TabsList className="bg-transparent gap-2 h-auto p-0 w-full justify-start">
            <TabsTrigger
              value="overview"
              className="rounded-xl px-5 py-2.5 text-sm font-semibold transition-all data-[state=active]:bg-gradient-to-r data-[state=active]:from-primary data-[state=active]:to-purple-600 data-[state=active]:text-white data-[state=active]:shadow-lg text-muted-foreground"
            >
              Overview
            </TabsTrigger>
            <TabsTrigger
              value="jobs"
              className="rounded-xl px-5 py-2.5 text-sm font-semibold transition-all data-[state=active]:bg-gradient-to-r data-[state=active]:from-primary data-[state=active]:to-purple-600 data-[state=active]:text-white data-[state=active]:shadow-lg text-muted-foreground"
            >
              Jobs ({company.job_count || (company.jobs ? company.jobs.length : 0)})
            </TabsTrigger>
            <TabsTrigger
              value="reviews"
              className="rounded-xl px-5 py-2.5 text-sm font-semibold transition-all data-[state=active]:bg-gradient-to-r data-[state=active]:from-primary data-[state=active]:to-purple-600 data-[state=active]:text-white data-[state=active]:shadow-lg text-muted-foreground"
            >
              Reviews ({company.review_count || (company.reviews ? company.reviews.length : 0)})
            </TabsTrigger>
          </TabsList>
        </div>

        {/* Overview Tab Content */}
        <TabsContent value="overview" className="space-y-6 focus-visible:outline-none">
          {/* About Company */}
          <Card className="p-8 rounded-3xl bg-white/5 backdrop-blur-2xl border border-white/10 shadow-xl space-y-4">
            <h2 className="text-xl font-bold font-heading text-foreground">About {company.name}</h2>
            <p className="text-muted-foreground leading-relaxed whitespace-pre-wrap text-base">
              {company.fullDescription || company.description || 'No detailed description available.'}
            </p>
          </Card>

          {/* Company Details Metadata */}
          <Card className="p-8 rounded-3xl bg-white/5 backdrop-blur-2xl border border-white/10 shadow-xl">
            <h2 className="text-xl font-bold font-heading text-foreground mb-6">Company Details</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {company.industries && company.industries.length > 0 && (
                <div className="space-y-2">
                  <span className="text-xs uppercase font-mono tracking-wider text-muted-foreground">Industries</span>
                  <div className="flex flex-wrap gap-2">
                    {company.industries.map((industry) => (
                      <span key={industry} className="px-3 py-1 rounded-xl bg-white/5 border border-white/10 text-xs font-semibold text-foreground backdrop-blur-xl">
                        {industry}
                      </span>
                    ))}
                  </div>
                </div>
              )}
              {company.headquarters && (
                <div className="space-y-1">
                  <span className="text-xs uppercase font-mono tracking-wider text-muted-foreground">Headquarters</span>
                  <p className="font-semibold text-foreground text-sm">{company.headquarters}</p>
                </div>
              )}
              {company.company_size && (
                <div className="space-y-1">
                  <span className="text-xs uppercase font-mono tracking-wider text-muted-foreground">Company Size</span>
                  <p className="font-semibold text-foreground text-sm">{formatCompanySize(company.company_size)}</p>
                </div>
              )}
              {company.founded_year && (
                <div className="space-y-1">
                  <span className="text-xs uppercase font-mono tracking-wider text-muted-foreground">Founded</span>
                  <p className="font-semibold text-foreground text-sm">{company.founded_year}</p>
                </div>
              )}
            </div>
          </Card>

          {/* Culture */}
          {company.culture && (
            <Card className="p-8 rounded-3xl bg-white/5 backdrop-blur-2xl border border-white/10 shadow-xl space-y-4">
              <h2 className="text-xl font-bold font-heading text-foreground">Our Culture</h2>
              <p className="text-muted-foreground leading-relaxed text-base">{company.culture}</p>
            </Card>
          )}

          {/* Benefits & Perks */}
          {company.benefits && company.benefits.length > 0 && (
            <Card className="p-8 rounded-3xl bg-white/5 backdrop-blur-2xl border border-white/10 shadow-xl">
              <h2 className="text-xl font-bold font-heading text-foreground mb-6 flex items-center gap-2.5">
                <Award className="h-5 w-5 text-primary" />
                Benefits & Perks
              </h2>
              <div className="grid md:grid-cols-2 gap-4">
                {company.benefits.map((benefit) => (
                  <div key={benefit} className="flex items-center gap-3 p-3 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-xl">
                    <div className="w-6 h-6 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center flex-shrink-0">
                      <Check className="h-3.5 w-3.5" />
                    </div>
                    <span className="text-sm font-medium text-foreground">{benefit}</span>
                  </div>
                ))}
              </div>
            </Card>
          )}

          {/* Social Links */}
          {company.social && Object.values(company.social).some(v => v) && (
            <Card className="p-8 rounded-3xl bg-white/5 backdrop-blur-2xl border border-white/10 shadow-xl">
              <h2 className="text-xl font-bold font-heading text-foreground mb-4">Connect on Socials</h2>
              <div className="flex flex-wrap gap-3">
                {company.social.linkedin && (
                  <Link href={company.social.linkedin} target="_blank" className="p-3 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/15 hover:text-primary transition-all text-muted-foreground backdrop-blur-xl">
                    <FaLinkedin className="h-5 w-5" />
                  </Link>
                )}
                {company.social.twitter && (
                  <Link href={company.social.twitter} target="_blank" className="p-3 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/15 hover:text-primary transition-all text-muted-foreground backdrop-blur-xl">
                    <FaTwitter className="h-5 w-5" />
                  </Link>
                )}
                {company.social.github && (
                  <Link href={company.social.github} target="_blank" className="p-3 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/15 hover:text-primary transition-all text-muted-foreground backdrop-blur-xl">
                    <FaGithub className="h-5 w-5" />
                  </Link>
                )}
                {company.social.youtube && (
                  <Link href={company.social.youtube} target="_blank" className="p-3 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/15 hover:text-primary transition-all text-muted-foreground backdrop-blur-xl">
                    <FaYoutube className="h-5 w-5" />
                  </Link>
                )}
                {company.social.instagram && (
                  <Link href={company.social.instagram} target="_blank" className="p-3 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/15 hover:text-primary transition-all text-muted-foreground backdrop-blur-xl">
                    <FaInstagram className="h-5 w-5" />
                  </Link>
                )}
              </div>
            </Card>
          )}
        </TabsContent>

        {/* Jobs Tab Content */}
        <TabsContent value="jobs" className="space-y-4 focus-visible:outline-none">
          {company.jobs && company.jobs.length > 0 ? (
            company.jobs.map((job) => (
              <Link key={job.id || job.slug} href={`/jobs/${job.slug}`} className="block">
                <Card className="p-6 rounded-3xl bg-white/5 backdrop-blur-2xl border border-white/10 hover:border-primary/40 hover:bg-white/[0.07] hover:shadow-2xl transition-all group">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h4 className="font-bold text-lg group-hover:text-primary transition-colors text-foreground">
                          {job.title}
                        </h4>
                        {job.is_featured && (
                          <span className="px-2.5 py-0.5 rounded-full bg-primary/20 text-primary font-mono text-[10px] font-bold border border-primary/30 flex items-center gap-1">
                            <Sparkles className="h-2.5 w-2.5" />
                            Featured
                          </span>
                        )}
                        {job.is_urgent && (
                          <span className="px-2.5 py-0.5 rounded-full bg-rose-500/20 text-rose-300 font-mono text-[10px] font-bold border border-rose-500/30 animate-pulse flex items-center gap-1">
                            <Zap className="h-2.5 w-2.5 text-rose-400" />
                            Urgent
                          </span>
                        )}
                      </div>
                      <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5 text-muted-foreground" />
                          {job.is_remote ? 'Remote' : job.location}
                        </span>
                        <span className="w-1 h-1 rounded-full bg-muted-foreground/30" />
                        <span className="flex items-center gap-1">
                          <Briefcase className="h-3.5 w-3.5 text-primary" />
                          {job.type ? job.type.replace('-', ' ').replace(/\b\w/g, (l: string) => l.toUpperCase()) : 'Full-time'}
                        </span>
                        {job.salary && (
                          <>
                            <span className="w-1 h-1 rounded-full bg-muted-foreground/30" />
                            <span className="flex items-center gap-1 font-mono text-foreground font-medium">
                              <DollarSign className="h-3.5 w-3.5 text-emerald-400" />
                              {job.salary}
                            </span>
                          </>
                        )}
                        {job.posted_at && (
                          <>
                            <span className="w-1 h-1 rounded-full bg-muted-foreground/30" />
                            <span className="flex items-center gap-1">
                              <Clock className="h-3.5 w-3.5" />
                              {new Date(job.posted_at).toLocaleDateString()}
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                    <Button size="sm" className="rounded-2xl gap-2 bg-gradient-to-r from-primary to-purple-600 text-white shadow-lg shadow-primary/20 hover:scale-105 transition-all">
                      View Position
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </div>
                </Card>
              </Link>
            ))
          ) : (
            <Card className="p-12 text-center rounded-3xl bg-white/5 backdrop-blur-2xl border border-white/10">
              <div className="w-16 h-16 mx-auto rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center mb-4 text-primary">
                <Briefcase className="h-8 w-8" />
              </div>
              <h3 className="text-lg font-bold text-foreground mb-1">No open positions</h3>
              <p className="text-muted-foreground text-sm">
                {company.name} doesn't have any active openings listed right now. Check back later!
              </p>
            </Card>
          )}
        </TabsContent>

        {/* Reviews Tab Content */}
        <TabsContent value="reviews" className="space-y-6 focus-visible:outline-none">
          {company.reviews && company.reviews.length > 0 ? (
            <>
              {/* Rating Summary Card */}
              <Card className="p-8 rounded-3xl bg-white/5 backdrop-blur-2xl border border-white/10 shadow-xl">
                <div className="flex flex-col md:flex-row gap-8 items-center">
                  <div className="text-center md:text-left">
                    <div className="text-5xl font-extrabold text-primary font-mono tracking-tight">{averageRating.toFixed(1)}</div>
                    <div className="flex gap-1 mt-2 justify-center md:justify-start">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className={cn(
                          'h-4 w-4',
                          i < Math.round(averageRating)
                            ? 'text-amber-400 fill-amber-400'
                            : 'text-muted-foreground/30'
                        )} />
                      ))}
                    </div>
                    <div className="text-xs text-muted-foreground mt-1.5 font-medium">
                      Based on {company.reviews.length} reviews
                    </div>
                  </div>
                  <div className="flex-1 w-full space-y-2 border-t md:border-t-0 md:border-l border-white/10 pt-6 md:pt-0 md:pl-8">
                    {[5, 4, 3, 2, 1].map((star) => {
                      const count = ratingDistribution[star] || 0;
                      const percentage = company.reviews && company.reviews.length > 0
                        ? (count / company.reviews.length) * 100
                        : 0;
                      return (
                        <div key={star} className="flex items-center gap-3 text-xs">
                          <span className="w-4 font-mono font-bold text-foreground">{star}</span>
                          <Star className="h-3.5 w-3.5 text-amber-400 fill-amber-400" />
                          <div className="flex-1 h-2 rounded-full bg-white/5 border border-white/10 overflow-hidden">
                            <div
                              className="h-full bg-gradient-to-r from-primary to-purple-600 rounded-full transition-all"
                              style={{ width: `${percentage}%` }}
                            />
                          </div>
                          <span className="text-muted-foreground w-8 font-mono text-right">
                            {count}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </Card>

              {/* Individual Reviews */}
              {company.reviews.map((review) => (
                <Card key={review.id || review.author} className="p-6 rounded-3xl bg-white/5 backdrop-blur-2xl border border-white/10 shadow-xl">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-primary/20 to-purple-500/20 border border-primary/30 flex items-center justify-center text-sm font-bold text-primary flex-shrink-0 shadow-inner">
                      {review.authorAvatar || getInitials(review.author || 'Anonymous')}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-bold text-foreground">{review.author || 'Anonymous User'}</span>
                        {review.isVerified && (
                          <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-mono text-[10px] font-bold border border-emerald-500/30 flex items-center gap-1">
                            <CheckCircle className="h-2.5 w-2.5 text-emerald-400" />
                            Verified Employee
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground mt-1">
                        <span>{review.role || 'Team Member'}</span>
                        {review.date && (
                          <>
                            <span className="w-1 h-1 rounded-full bg-muted-foreground/30" />
                            <span>{review.date}</span>
                          </>
                        )}
                      </div>
                      <div className="flex gap-1 mt-2">
                        {[...Array(5)].map((_, i) => (
                          <Star key={i} className={cn(
                            'h-3.5 w-3.5',
                            i < (review.rating || 5)
                              ? 'text-amber-400 fill-amber-400'
                              : 'text-muted-foreground/30'
                          )} />
                        ))}
                      </div>
                      <p className="text-muted-foreground mt-3 text-sm leading-relaxed">
                        {review.content || review.comment}
                      </p>
                    </div>
                  </div>
                </Card>
              ))}
            </>
          ) : (
            <Card className="p-12 text-center rounded-3xl bg-white/5 backdrop-blur-2xl border border-white/10">
              <div className="w-16 h-16 mx-auto rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center mb-4 text-amber-400">
                <Star className="h-8 w-8" />
              </div>
              <h3 className="text-lg font-bold text-foreground mb-1">No reviews yet</h3>
              <p className="text-muted-foreground text-sm">
                Be the first to share your experience working at {company.name}!
              </p>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default CompanyDetail;