// src/app/(public)/talent-pool/[username]/page.tsx

'use client';

import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import {
  ArrowLeft,
  MapPin,
  Briefcase,
  Globe,
  Mail,
  BadgeCheck,
  Clock,
  Calendar,
  DollarSign,
  Users,
  Star,
  Award,
  Target,
  Zap,
  Shield,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Share2,
  Copy,
  Check,
  ExternalLink,
  Bookmark,
  BookmarkCheck,
  Heart,
  MessageSquare,
  User,
  Building2,
  AtSign,
  Hash,
  Link as LinkIcon,
  Send,
} from 'lucide-react';
import {
  FaLinkedin,
  FaGithub,
  FaTwitter,
  FaInstagram,
  FaYoutube,
} from 'react-icons/fa';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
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
import { cn } from '@/lib/utils/cn';
import { Input } from '@/components/ui/input';
import { useToast } from '@/providers/toast-provider';
import { useAuth } from '@/providers/auth-provider';
import { useCountry } from '@/providers/country-provider';
import { createClient } from '@/lib/supabase/client';
import { ErrorBoundary } from '@/components/shared/error-boundary';

// ============================================
// TYPES
// ============================================

interface TalentProfile {
  id: string;
  user_id: string;
  full_name: string | null;
  username: string | null;
  avatar_url: string | null;
  bio: string | null;
  country: string | null;
  city: string | null;
  experience_level: string | null;
  current_occupation: string | null;
  employer: string | null;
  skills: string[];
  linkedin_url: string | null;
  github_url: string | null;
  website_url: string | null;
  is_verified: boolean;
  created_at: string;
  updated_at: string;
  availability_status: string;
  preferred_roles: string[];
  preferred_countries: string[];
  preferred_employment_types: string[];
  willing_to_relocate: boolean;
  salary_expectation_min: number | null;
  salary_expectation_max: number | null;
  salary_currency: string;
  available_from: string | null;
  last_updated: string;
  total_views?: number;
  total_invites?: number;
  response_rate?: number;
}

interface SimilarTalent {
  id: string;
  full_name: string | null;
  username: string | null;
  avatar_url: string | null;
  country: string | null;
  experience_level: string | null;
  skills: string[];
  availability_status: string;
}

// ============================================
// CONSTANTS
// ============================================

const AVAILABILITY_LABELS: Record<string, string> = {
  'available_now': 'Available Now',
  'open_to_work': 'Open to Work',
  'actively_looking': 'Actively Looking',
  'not_looking': 'Not Looking',
};

const AVAILABILITY_COLORS: Record<string, string> = {
  'available_now': 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30',
  'open_to_work': 'bg-blue-500/15 text-blue-600 dark:text-blue-400 border-blue-500/30',
  'actively_looking': 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30',
  'not_looking': 'bg-muted/30 text-muted-foreground border-border/30',
};

const EXPERIENCE_LABELS: Record<string, string> = {
  'entry': 'Entry Level',
  'junior': 'Junior',
  'mid': 'Mid Level',
  'senior': 'Senior',
  'lead': 'Lead',
  'manager': 'Manager',
  'director': 'Director',
};

const EMPLOYMENT_LABELS: Record<string, string> = {
  'full-time': 'Full-Time',
  'part-time': 'Part-Time',
  'contract': 'Contract',
  'freelance': 'Freelance',
  'one-time-gig': 'One-Time Gig',
  'internship': 'Internship',
};

// ============================================
// CONTENT COMPONENT
// ============================================

function TalentProfileContent() {
  const params = useParams();
  const router = useRouter();
  const { user } = useAuth();
  // ✅ FIX 1: Use correct property names from useCountry()
  const { selectedCountry, selectedCountryName, selectedCountryFlag } = useCountry();
  const { addError, addSuccess, addInfo } = useToast();
  const supabase = useMemo(() => createClient(), []);
  const fetchTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const username = params.username as string;

  // State
  const [profile, setProfile] = useState<TalentProfile | null>(null);
  const [similarTalents, setSimilarTalents] = useState<SimilarTalent[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [isContactDialogOpen, setIsContactDialogOpen] = useState(false);
  const [contactMessage, setContactMessage] = useState('');
  const [contactSubject, setContactSubject] = useState('');
  const [isSubmittingContact, setIsSubmittingContact] = useState(false);
  const [isShareDialogOpen, setIsShareDialogOpen] = useState(false);
  const [isCopied, setIsCopied] = useState(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'skills' | 'preferences'>('overview');

  // ✅ FIX 3: Use stable current date for time calculations
  const currentDate = useMemo(() => new Date(), []);

  // ============================================
  // FETCH PROFILE - ✅ FIX 2: Properly memoized
  // ============================================

  const fetchProfile = useCallback(async () => {
    if (!username) return;

    setIsLoading(true);

    try {
      const { data: profileData, error: profileError } = await supabase
        .from('profiles')
        .select(`
          id,
          full_name,
          username,
          avatar_url,
          bio,
          country,
          city,
          experience_level,
          current_occupation,
          employer,
          skills,
          linkedin_url,
          github_url,
          website_url,
          is_verified,
          created_at,
          updated_at,
          talent_pool_entries!inner (
            availability_status,
            preferred_roles,
            preferred_countries,
            preferred_employment_types,
            willing_to_relocate,
            salary_expectation_min,
            salary_expectation_max,
            salary_currency,
            available_from,
            last_updated
          )
        `)
        .eq('username', username)
        .eq('opt_in_talent_pool', true)
        .single();

      if (profileError) {
        if (profileError.code === 'PGRST116') {
          router.push('/talent-pool');
          addError('Profile not found');
        }
        throw profileError;
      }

      const entry = profileData.talent_pool_entries[0] || {};

      const transformedProfile: TalentProfile = {
        id: profileData.id,
        user_id: profileData.id,
        full_name: profileData.full_name,
        username: profileData.username,
        avatar_url: profileData.avatar_url,
        bio: profileData.bio,
        country: profileData.country,
        city: profileData.city,
        experience_level: profileData.experience_level,
        current_occupation: profileData.current_occupation,
        employer: profileData.employer,
        skills: profileData.skills || [],
        linkedin_url: profileData.linkedin_url,
        github_url: profileData.github_url,
        website_url: profileData.website_url,
        is_verified: profileData.is_verified || false,
        created_at: profileData.created_at,
        updated_at: profileData.updated_at,
        availability_status: entry.availability_status || 'not_looking',
        preferred_roles: entry.preferred_roles || [],
        preferred_countries: entry.preferred_countries || [],
        preferred_employment_types: entry.preferred_employment_types || [],
        willing_to_relocate: entry.willing_to_relocate || false,
        salary_expectation_min: entry.salary_expectation_min,
        salary_expectation_max: entry.salary_expectation_max,
        salary_currency: entry.salary_currency || '$',
        available_from: entry.available_from,
        last_updated: entry.last_updated || profileData.updated_at,
      };

      setProfile(transformedProfile);

      // Track profile view
      if (user?.id !== profileData.id) {
        await supabase.from('user_activity').insert({
          user_id: user?.id || null,
          action_type: 'view_talent_profile',
          entity_type: 'profile',
          entity_id: profileData.id,
          metadata: {
            viewer_country: selectedCountry,
            timestamp: new Date().toISOString(),
          },
        });
      }

      // Fetch similar talents
      const { data: similarData } = await supabase
        .from('profiles')
        .select(`
          id,
          full_name,
          username,
          avatar_url,
          country,
          experience_level,
          skills,
          talent_pool_entries!inner (
            availability_status
          )
        `)
        .eq('opt_in_talent_pool', true)
        .neq('id', profileData.id)
        .limit(4);

      if (similarData) {
        const transformedSimilar: SimilarTalent[] = similarData.map((item: any) => ({
          id: item.id,
          full_name: item.full_name,
          username: item.username,
          avatar_url: item.avatar_url,
          country: item.country,
          experience_level: item.experience_level,
          skills: item.skills || [],
          availability_status: item.talent_pool_entries[0]?.availability_status || 'not_looking',
        }));
        setSimilarTalents(transformedSimilar);
      }

      // Check if saved
      if (user) {
        const { data: savedData } = await supabase
          .from('saved_talent_profiles')
          .select('id')
          .eq('user_id', user.id)
          .eq('profile_id', profileData.id)
          .maybeSingle();

        setIsSaved(!!savedData);
      }

    } catch (error: any) {
      console.error('Error fetching profile:', error);
      addError('Failed to load profile');
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [username, supabase, user, addError, router, selectedCountry]);

  // ✅ FIX 2: Use debounced effect to prevent cascading renders
  useEffect(() => {
    if (fetchTimeoutRef.current) {
      clearTimeout(fetchTimeoutRef.current);
    }

    fetchTimeoutRef.current = setTimeout(() => {
      if (username) {
        fetchProfile();
      }
    }, 300);

    return () => {
      if (fetchTimeoutRef.current) {
        clearTimeout(fetchTimeoutRef.current);
      }
    };
  }, [username, fetchProfile]);

  // ============================================
  // HANDLE SAVE PROFILE
  // ============================================

  const toggleSaveProfile = async () => {
    if (!user) {
      addError('Please sign in to save profiles');
      return;
    }

    if (!profile) return;

    setIsSaving(true);

    try {
      if (isSaved) {
        const { error } = await supabase
          .from('saved_talent_profiles')
          .delete()
          .eq('user_id', user.id)
          .eq('profile_id', profile.id);

        if (error) throw error;

        setIsSaved(false);
        addSuccess('Profile removed from saved');
      } else {
        const { error } = await supabase
          .from('saved_talent_profiles')
          .insert({
            user_id: user.id,
            profile_id: profile.id,
          });

        if (error) throw error;

        setIsSaved(true);
        addSuccess('Profile saved successfully');
      }
    } catch (error: any) {
      console.error('Error toggling save:', error);
      addError('Failed to update saved status');
    } finally {
      setIsSaving(false);
    }
  };

  // ============================================
  // HANDLE CONTACT
  // ============================================

  const handleContactSubmit = async () => {
    if (!user) {
      addError('Please sign in to contact');
      return;
    }

    if (!profile) return;

    if (!contactMessage.trim() || !contactSubject.trim()) {
      addError('Please fill in all fields');
      return;
    }

    setIsSubmittingContact(true);

    try {
      const { error } = await supabase
        .from('contact_messages')
        .insert({
          user_id: user.id,
          subject: contactSubject,
          message: contactMessage,
          inquiry_type: 'talent_pool',
          status: 'pending',
          priority: 'normal',
          ticket_number: `TALENT-${Date.now().toString(36).toUpperCase()}`,
        });

      if (error) throw error;

      addSuccess('Message sent successfully!');
      setIsContactDialogOpen(false);
      setContactMessage('');
      setContactSubject('');
    } catch (error: any) {
      console.error('Error sending contact:', error);
      addError('Failed to send message');
    } finally {
      setIsSubmittingContact(false);
    }
  };

  // ============================================
  // HANDLE SHARE
  // ============================================

  const handleShare = () => {
    setIsShareDialogOpen(true);
  };

  const handleCopyLink = async () => {
    await navigator.clipboard.writeText(window.location.href);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
    addSuccess('Link copied to clipboard');
  };

  // ============================================
  // GET INITIALS
  // ============================================

  const getInitials = (name: string | null) => {
    if (!name) return 'U';
    return name
      .split(' ')
      .map(word => word[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  // ============================================
  // GET TIME AGO - ✅ FIX 3: Uses stable currentDate
  // ============================================

  const getTimeAgo = useCallback((dateString: string) => {
    const diff = Math.floor((currentDate.getTime() - new Date(dateString).getTime()) / (1000 * 60));
    if (diff < 60) return `${diff}m ago`;
    if (diff < 1440) return `${Math.floor(diff / 60)}h ago`;
    if (diff < 10080) return `${Math.floor(diff / 1440)}d ago`;
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  }, [currentDate]);

  // ============================================
  // LOADING STATE
  // ============================================

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-12 max-w-6xl">
        <Skeleton className="h-6 w-32 mb-6" />
        <div className="grid md:grid-cols-3 gap-8">
          <div className="md:col-span-1 space-y-4">
            <Skeleton className="w-full aspect-square rounded-2xl" />
            <Skeleton className="h-8 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
            <Skeleton className="h-24 w-full" />
          </div>
          <div className="md:col-span-2 space-y-6">
            <Skeleton className="h-12 w-full" />
            <div className="grid grid-cols-2 gap-4">
              <Skeleton className="h-20 w-full" />
              <Skeleton className="h-20 w-full" />
              <Skeleton className="h-20 w-full" />
              <Skeleton className="h-20 w-full" />
            </div>
            <Skeleton className="h-32 w-full" />
            <Skeleton className="h-32 w-full" />
          </div>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="container mx-auto px-4 py-20 text-center max-w-md">
        <div className="p-8 rounded-3xl bg-card/40 border border-destructive/20">
          <AlertCircle className="h-12 w-12 text-destructive mx-auto mb-4" />
          <h1 className="text-2xl font-bold mb-2">Profile Not Found</h1>
          <p className="text-muted-foreground text-sm mb-6">
            This talent profile is not available or has been removed.
          </p>
          <Link href="/talent-pool">
            <Button className="gap-2 rounded-xl">
              <ArrowLeft className="h-4 w-4" />
              Browse Talent Pool
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  // ============================================
  // MAIN RENDER
  // ============================================

  return (
    <TooltipProvider>
      <div className="min-h-screen bg-background text-foreground">
        {/* Background Glow */}
        <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[450px] bg-gradient-to-b from-primary/10 via-primary/[0.03] to-transparent rounded-full blur-[140px]" />
        </div>

        <div className="container mx-auto px-4 py-8 max-w-6xl">
          {/* Navigation */}
          <div className="flex items-center justify-between mb-8">
            <Link
              href="/talent-pool"
              className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors group"
            >
              <ArrowLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform" />
              Back to Talent Directory
            </Link>

            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handleShare}
                className="gap-2 rounded-xl border-border/60"
              >
                <Share2 className="h-4 w-4" />
                Share
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={toggleSaveProfile}
                disabled={isSaving}
                className="gap-2 rounded-xl border-border/60"
              >
                {isSaved ? (
                  <>
                    <BookmarkCheck className="h-4 w-4 text-primary" />
                    Saved
                  </>
                ) : (
                  <>
                    <Bookmark className="h-4 w-4" />
                    Save
                  </>
                )}
              </Button>
              {user?.id !== profile.user_id && (
                <Button
                  size="sm"
                  onClick={() => setIsContactDialogOpen(true)}
                  className="gap-2 rounded-xl"
                >
                  <Mail className="h-4 w-4" />
                  Contact
                </Button>
              )}
            </div>
          </div>

          {/* Profile Grid */}
          <div className="grid md:grid-cols-3 gap-8">
            {/* Left Sidebar */}
            <div className="md:col-span-1 space-y-6">
              {/* Profile Card */}
              <Card className="p-6 bg-card/60 backdrop-blur-xl border border-border/40 rounded-2xl text-center">
                <div className="relative inline-block mx-auto">
                  <div className="w-32 h-32 rounded-2xl bg-gradient-to-br from-primary/20 to-primary/5 border border-primary/30 flex items-center justify-center text-4xl font-bold text-primary overflow-hidden mx-auto">
                    {profile.avatar_url ? (
                      <Image
                        src={profile.avatar_url}
                        alt={profile.full_name || 'User'}
                        width={128}
                        height={128}
                        className="w-full h-full object-cover"
                        unoptimized
                      />
                    ) : (
                      getInitials(profile.full_name)
                    )}
                  </div>
                  {profile.is_verified && (
                    <div className="absolute -bottom-1 -right-1 bg-emerald-500 rounded-full p-1 border-2 border-background">
                      <BadgeCheck className="h-5 w-5 text-white" />
                    </div>
                  )}
                </div>

                <h1 className="text-2xl font-bold mt-4">{profile.full_name || 'Anonymous'}</h1>
                <p className="text-sm text-muted-foreground">@{profile.username || 'user'}</p>

                {profile.current_occupation && (
                  <div className="mt-2 flex items-center justify-center gap-1.5 text-sm text-muted-foreground">
                    <Briefcase className="h-4 w-4" />
                    <span>
                      {profile.current_occupation}
                      {profile.employer && ` at ${profile.employer}`}
                    </span>
                  </div>
                )}

                {(profile.country || profile.city) && (
                  <div className="mt-1 flex items-center justify-center gap-1.5 text-sm text-muted-foreground">
                    <MapPin className="h-4 w-4" />
                    <span>
                      {profile.city && `${profile.city}, `}
                      {profile.country || 'Location not specified'}
                    </span>
                  </div>
                )}

                <div className="mt-4 flex flex-wrap justify-center gap-2">
                  <Badge className={AVAILABILITY_COLORS[profile.availability_status]}>
                    {AVAILABILITY_LABELS[profile.availability_status]}
                  </Badge>
                  {profile.experience_level && (
                    <Badge variant="outline" className="text-[10px] font-semibold capitalize">
                      {EXPERIENCE_LABELS[profile.experience_level] || profile.experience_level}
                    </Badge>
                  )}
                </div>

                <div className="mt-4 pt-4 border-t border-border/40 grid grid-cols-3 gap-2 text-center">
                  <div>
                    <div className="text-sm font-bold">{profile.skills?.length || 0}</div>
                    <div className="text-[10px] text-muted-foreground">Skills</div>
                  </div>
                  <div>
                    <div className="text-sm font-bold">{profile.preferred_roles?.length || 0}</div>
                    <div className="text-[10px] text-muted-foreground">Roles</div>
                  </div>
                  <div>
                    <div className="text-sm font-bold">{profile.preferred_countries?.length || 0}</div>
                    <div className="text-[10px] text-muted-foreground">Countries</div>
                  </div>
                </div>

                {/* Social Links */}
                {(profile.linkedin_url || profile.github_url || profile.website_url) && (
                  <div className="mt-4 pt-4 border-t border-border/40">
                    <div className="flex justify-center gap-2">
                      {profile.linkedin_url && (
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <a
                              href={profile.linkedin_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="p-2 rounded-xl bg-muted/30 border border-border/60 hover:bg-primary/10 hover:border-primary/30 transition-all text-muted-foreground hover:text-primary"
                            >
                              <FaLinkedin className="h-4 w-4" />
                            </a>
                          </TooltipTrigger>
                          <TooltipContent>LinkedIn</TooltipContent>
                        </Tooltip>
                      )}
                      {profile.github_url && (
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <a
                              href={profile.github_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="p-2 rounded-xl bg-muted/30 border border-border/60 hover:bg-primary/10 hover:border-primary/30 transition-all text-muted-foreground hover:text-primary"
                            >
                              <FaGithub className="h-4 w-4" />
                            </a>
                          </TooltipTrigger>
                          <TooltipContent>GitHub</TooltipContent>
                        </Tooltip>
                      )}
                      {profile.website_url && (
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <a
                              href={profile.website_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="p-2 rounded-xl bg-muted/30 border border-border/60 hover:bg-primary/10 hover:border-primary/30 transition-all text-muted-foreground hover:text-primary"
                            >
                              <Globe className="h-4 w-4" />
                            </a>
                          </TooltipTrigger>
                          <TooltipContent>Website</TooltipContent>
                        </Tooltip>
                      )}
                    </div>
                  </div>
                )}

                <div className="mt-4 text-xs text-muted-foreground">
                  <span className="flex items-center justify-center gap-1.5">
                    <Clock className="h-3.5 w-3.5" />
                    Updated {getTimeAgo(profile.last_updated)}
                  </span>
                </div>
              </Card>

              {/* Quick Stats */}
              <Card className="p-4 bg-card/60 backdrop-blur-xl border border-border/40 rounded-2xl">
                <div className="grid grid-cols-3 gap-2 text-center">
                  <div>
                    <div className="text-lg font-bold text-primary">{profile.total_views || 0}</div>
                    <div className="text-[10px] text-muted-foreground">Profile Views</div>
                  </div>
                  <div>
                    <div className="text-lg font-bold text-blue-500">{profile.total_invites || 0}</div>
                    <div className="text-[10px] text-muted-foreground">Invites</div>
                  </div>
                  <div>
                    <div className="text-lg font-bold text-emerald-500">{profile.response_rate || 0}%</div>
                    <div className="text-[10px] text-muted-foreground">Response Rate</div>
                  </div>
                </div>
              </Card>
            </div>

            {/* Right Content */}
            <div className="md:col-span-2 space-y-6">
              {/* Bio */}
              {profile.bio && (
                <Card className="p-6 bg-card/60 backdrop-blur-xl border border-border/40 rounded-2xl">
                  <h2 className="text-sm font-bold mb-3">About</h2>
                  <p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-wrap">
                    {profile.bio}
                  </p>
                </Card>
              )}

              {/* Tabs */}
              <Card className="p-6 bg-card/60 backdrop-blur-xl border border-border/40 rounded-2xl">
                <div className="flex border-b border-border/40 mb-6">
                  <button
                    onClick={() => setActiveTab('overview')}
                    className={cn(
                      'px-4 py-2 text-sm font-medium transition-all border-b-2 -mb-px',
                      activeTab === 'overview'
                        ? 'border-primary text-primary'
                        : 'border-transparent text-muted-foreground hover:text-foreground'
                    )}
                  >
                    Overview
                  </button>
                  <button
                    onClick={() => setActiveTab('skills')}
                    className={cn(
                      'px-4 py-2 text-sm font-medium transition-all border-b-2 -mb-px',
                      activeTab === 'skills'
                        ? 'border-primary text-primary'
                        : 'border-transparent text-muted-foreground hover:text-foreground'
                    )}
                  >
                    Skills &amp; Expertise
                  </button>
                  <button
                    onClick={() => setActiveTab('preferences')}
                    className={cn(
                      'px-4 py-2 text-sm font-medium transition-all border-b-2 -mb-px',
                      activeTab === 'preferences'
                        ? 'border-primary text-primary'
                        : 'border-transparent text-muted-foreground hover:text-foreground'
                    )}
                  >
                    Preferences
                  </button>
                </div>

                {/* Overview Tab */}
                {activeTab === 'overview' && (
                  <div className="space-y-6">
                    {/* Roles */}
                    {profile.preferred_roles && profile.preferred_roles.length > 0 && (
                      <div>
                        <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">
                          Preferred Roles
                        </h3>
                        <div className="flex flex-wrap gap-2">
                          {profile.preferred_roles.map((role) => (
                            <Badge key={role} className="bg-primary/10 text-primary border-primary/20">
                              {role}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Countries */}
                    {profile.preferred_countries && profile.preferred_countries.length > 0 && (
                      <div>
                        <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">
                          Preferred Locations
                        </h3>
                        <div className="flex flex-wrap gap-2">
                          {profile.preferred_countries.map((country) => (
                            <Badge key={country} variant="outline" className="bg-muted/30">
                              <Globe className="h-3 w-3 mr-1 text-muted-foreground" />
                              {country}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Employment Types */}
                    {profile.preferred_employment_types && profile.preferred_employment_types.length > 0 && (
                      <div>
                        <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">
                          Preferred Employment Types
                        </h3>
                        <div className="flex flex-wrap gap-2">
                          {profile.preferred_employment_types.map((type) => (
                            <Badge key={type} variant="outline" className="bg-muted/30">
                              <Briefcase className="h-3 w-3 mr-1 text-muted-foreground" />
                              {EMPLOYMENT_LABELS[type] || type}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Salary */}
                    {(profile.salary_expectation_min || profile.salary_expectation_max) && (
                      <div>
                        <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">
                          Salary Expectation
                        </h3>
                        <div className="p-4 rounded-xl bg-muted/20 border border-border/30">
                          <div className="text-lg font-bold text-emerald-600 dark:text-emerald-400">
                            {profile.salary_expectation_min && profile.salary_expectation_max
                              ? `${profile.salary_currency} ${profile.salary_expectation_min.toLocaleString()} - ${profile.salary_currency} ${profile.salary_expectation_max.toLocaleString()}`
                              : profile.salary_expectation_min
                                ? `${profile.salary_currency} ${profile.salary_expectation_min.toLocaleString()}+`
                                : `Up to ${profile.salary_currency} ${profile.salary_expectation_max?.toLocaleString()}`
                            }
                          </div>
                          <div className="text-xs text-muted-foreground mt-1">Annual compensation target</div>
                        </div>
                      </div>
                    )}

                    {/* Relocation */}
                    <div className="flex items-center gap-3 p-4 rounded-xl bg-muted/20 border border-border/30">
                      <Globe className="h-5 w-5 text-primary" />
                      <div>
                        <div className="text-sm font-semibold">Relocation</div>
                        <div className="text-xs text-muted-foreground">
                          {profile.willing_to_relocate
                            ? '✅ Willing to relocate for the right opportunity'
                            : '❌ Not willing to relocate'}
                        </div>
                      </div>
                    </div>

                    {/* Available From */}
                    {profile.available_from && (
                      <div className="flex items-center gap-3 p-4 rounded-xl bg-muted/20 border border-border/30">
                        <Calendar className="h-5 w-5 text-primary" />
                        <div>
                          <div className="text-sm font-semibold">Available From</div>
                          <div className="text-xs text-muted-foreground">
                            {new Date(profile.available_from).toLocaleDateString('en-US', {
                              month: 'long',
                              day: 'numeric',
                              year: 'numeric',
                            })}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Skills Tab */}
                {activeTab === 'skills' && (
                  <div className="space-y-6">
                    {profile.skills && profile.skills.length > 0 ? (
                      <div className="flex flex-wrap gap-2">
                        {profile.skills.map((skill) => (
                          <Badge key={skill} className="px-3 py-1.5 text-sm bg-primary/10 text-primary border-primary/20">
                            {skill}
                          </Badge>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-8 text-muted-foreground text-sm">
                        No skills listed yet.
                      </div>
                    )}
                  </div>
                )}

                {/* Preferences Tab */}
                {activeTab === 'preferences' && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="p-4 rounded-xl bg-muted/20 border border-border/30">
                        <div className="text-xs text-muted-foreground">Availability</div>
                        <div className="mt-1 font-semibold">
                          <Badge className={AVAILABILITY_COLORS[profile.availability_status]}>
                            {AVAILABILITY_LABELS[profile.availability_status]}
                          </Badge>
                        </div>
                      </div>
                      <div className="p-4 rounded-xl bg-muted/20 border border-border/30">
                        <div className="text-xs text-muted-foreground">Experience Level</div>
                        <div className="mt-1 font-semibold capitalize">
                          {EXPERIENCE_LABELS[profile.experience_level || ''] || profile.experience_level || 'Not specified'}
                        </div>
                      </div>
                    </div>

                    {/* Preferred Roles */}
                    {profile.preferred_roles && profile.preferred_roles.length > 0 && (
                      <div className="p-4 rounded-xl bg-muted/20 border border-border/30">
                        <div className="text-xs text-muted-foreground mb-2">Preferred Roles</div>
                        <div className="flex flex-wrap gap-2">
                          {profile.preferred_roles.map((role) => (
                            <Badge key={role} className="bg-primary/10 text-primary border-primary/20">
                              {role}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Preferred Countries */}
                    {profile.preferred_countries && profile.preferred_countries.length > 0 && (
                      <div className="p-4 rounded-xl bg-muted/20 border border-border/30">
                        <div className="text-xs text-muted-foreground mb-2">Preferred Countries</div>
                        <div className="flex flex-wrap gap-2">
                          {profile.preferred_countries.map((country) => (
                            <Badge key={country} variant="outline" className="bg-muted/30">
                              {country}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Employment Types */}
                    {profile.preferred_employment_types && profile.preferred_employment_types.length > 0 && (
                      <div className="p-4 rounded-xl bg-muted/20 border border-border/30">
                        <div className="text-xs text-muted-foreground mb-2">Preferred Employment Types</div>
                        <div className="flex flex-wrap gap-2">
                          {profile.preferred_employment_types.map((type) => (
                            <Badge key={type} variant="outline" className="bg-muted/30">
                              {EMPLOYMENT_LABELS[type] || type}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </Card>

              {/* Similar Talents */}
              {similarTalents.length > 0 && (
                <div>
                  <h3 className="text-sm font-bold mb-4 flex items-center gap-2">
                    <Users className="h-4 w-4 text-primary" />
                    Similar Specialists
                  </h3>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    {similarTalents.map((talent) => (
                      <Link key={talent.id} href={`/talent-pool/${talent.username}`}>
                        <Card className="p-4 bg-card/60 backdrop-blur-xl border border-border/40 rounded-2xl hover:border-primary/40 hover:shadow-lg transition-all text-center group">
                          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary/20 to-primary/5 border border-primary/30 flex items-center justify-center text-sm font-bold text-primary overflow-hidden mx-auto group-hover:scale-105 transition-transform">
                            {talent.avatar_url ? (
                              <Image
                                src={talent.avatar_url}
                                alt={talent.full_name || 'User'}
                                width={48}
                                height={48}
                                className="w-full h-full object-cover"
                                unoptimized
                              />
                            ) : (
                              getInitials(talent.full_name)
                            )}
                          </div>
                          <div className="mt-2 font-semibold text-sm truncate">{talent.full_name || 'Anonymous'}</div>
                          <div className="text-[10px] text-muted-foreground truncate">{talent.country || 'Location not specified'}</div>
                          <Badge className={AVAILABILITY_COLORS[talent.availability_status]}>
                            {AVAILABILITY_LABELS[talent.availability_status]}
                          </Badge>
                        </Card>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Contact Dialog */}
        <Dialog open={isContactDialogOpen} onOpenChange={setIsContactDialogOpen}>
          <DialogContent className="max-w-md rounded-3xl bg-card/95 backdrop-blur-2xl border-border/40 shadow-2xl">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Mail className="h-5 w-5 text-primary" />
                Contact {profile.full_name}
              </DialogTitle>
              <DialogDescription>
                Send a professional message to inquire about opportunities.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 pt-2">
              <div>
                <label className="text-xs font-semibold uppercase text-muted-foreground mb-1.5 block">
                  Subject
                </label>
                <Input
                  placeholder="e.g. Opportunity at [Company]"
                  value={contactSubject}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setContactSubject(e.target.value)}
                  className="rounded-xl bg-background/50 border-border/60"
                />
              </div>
              <div>
                <label className="text-xs font-semibold uppercase text-muted-foreground mb-1.5 block">
                  Message
                </label>
                <textarea
                  placeholder="Introduce yourself and explain why you&apos;re reaching out..."
                  value={contactMessage}
                  onChange={(e) => setContactMessage(e.target.value)}
                  rows={5}
                  className="w-full rounded-xl border border-border/60 bg-background/50 p-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 resize-none"
                />
              </div>
            </div>

            <DialogFooter className="gap-2">
              <Button variant="outline" onClick={() => setIsContactDialogOpen(false)} className="rounded-xl">
                Cancel
              </Button>
              <Button
                onClick={handleContactSubmit}
                disabled={isSubmittingContact}
                className="rounded-xl gap-2"
              >
                {isSubmittingContact ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Sending...
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4" />
                    Send Message
                  </>
                )}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Share Dialog */}
        <Dialog open={isShareDialogOpen} onOpenChange={setIsShareDialogOpen}>
          <DialogContent className="max-w-md rounded-3xl bg-card/95 backdrop-blur-2xl border-border/40 shadow-2xl">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Share2 className="h-5 w-5 text-primary" />
                Share Profile
              </DialogTitle>
              <DialogDescription>
                Share {profile.full_name}&apos;s talent profile with your network.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 pt-2">
              <div className="flex items-center gap-2 p-1.5 rounded-2xl bg-muted/60 border border-border/80">
                <Input
                  value={typeof window !== 'undefined' ? window.location.href : ''}
                  readOnly
                  className="border-0 bg-transparent text-xs focus-visible:ring-0 shadow-none"
                />
                <Button size="sm" onClick={handleCopyLink} className="gap-1.5 font-semibold shrink-0 rounded-xl">
                  {isCopied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  {isCopied ? 'Copied' : 'Copy'}
                </Button>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <Button
                  variant="outline"
                  className="gap-2 text-xs font-semibold rounded-xl"
                  onClick={() => window.open(
                    `https://twitter.com/intent/tweet?text=Check out ${profile.full_name} on AI Seeker Talent Pool&url=${encodeURIComponent(window.location.href)}`,
                    '_blank'
                  )}
                >
                  <FaTwitter className="h-4 w-4 text-sky-500" />
                  Twitter
                </Button>
                <Button
                  variant="outline"
                  className="gap-2 text-xs font-semibold rounded-xl"
                  onClick={() => window.open(
                    `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(window.location.href)}`,
                    '_blank'
                  )}
                >
                  <FaLinkedin className="h-4 w-4 text-blue-600" />
                  LinkedIn
                </Button>
                <Button
                  variant="outline"
                  className="gap-2 text-xs font-semibold rounded-xl"
                  onClick={() => window.open(
                    `mailto:?subject=AI Talent Profile - ${profile.full_name}&body=Check out this talent profile: ${window.location.href}`,
                    '_blank'
                  )}
                >
                  <Mail className="h-4 w-4 text-primary" />
                  Email
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </TooltipProvider>
  );
}

// ============================================
// MAIN EXPORT WITH ERROR BOUNDARY
// ============================================

export default function TalentProfilePage() {
  return (
    <ErrorBoundary
      variant="hero"
      showReport={true}
      onError={(error, errorInfo) => {
        console.error('Talent profile page error:', error);
        if (typeof window !== 'undefined' && process.env.NODE_ENV === 'production') {
          // Send to error tracking
        }
      }}
      onReset={() => {
        window.location.reload();
      }}
    >
      <TalentProfileContent />
    </ErrorBoundary>
  );
}