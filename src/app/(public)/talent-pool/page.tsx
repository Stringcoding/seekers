// src/app/(public)/talent-pool/page.tsx

'use client';

import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  Users as UsersIcon,
  Search,
  Filter,
  MapPin,
  Briefcase,
  Globe,
  Star,
  BadgeCheck,
  Sparkles,
  ArrowRight,
  X,
  Loader2,
  ChevronDown,
  ChevronUp,
  Eye,
  Mail,
  UserPlus,
  TrendingUp,
  Award,
  Target,
  Zap,
  Shield,
  Clock,
  Calendar,
  DollarSign,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Grid3x3,
  List,
  SlidersHorizontal,
  User,
  Building2,
  AtSign,
  Hash,
  Link as LinkIcon,
  ExternalLink,
  Copy,
  Check,
  Trash2,
  MoreVertical,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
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
  is_verified: boolean;
  availability_status: string;
  preferred_roles: string[];
  preferred_countries: string[];
  willing_to_relocate: boolean;
  salary_expectation_min: number | null;
  salary_expectation_max: number | null;
  salary_currency: string;
  last_updated: string;
  match_score?: number;
}

interface TalentPoolStats {
  total: number;
  available_now: number;
  countries: number;
  skills: number;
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

const EXPERIENCE_LEVELS = [
  { value: 'all', label: 'All Levels' },
  { value: 'entry', label: 'Entry Level' },
  { value: 'junior', label: 'Junior' },
  { value: 'mid', label: 'Mid Level' },
  { value: 'senior', label: 'Senior' },
  { value: 'lead', label: 'Lead' },
  { value: 'director', label: 'Director' },
];

const SORT_OPTIONS = [
  { value: 'relevance', label: 'Most Relevant' },
  { value: 'recent', label: 'Recently Updated' },
  { value: 'availability', label: 'Availability' },
  { value: 'experience', label: 'Experience Level' },
];

const ITEMS_PER_PAGE = 12;

// ============================================
// SUB-COMPONENTS
// ============================================

function TalentCardSkeleton() {
  return (
    <Card className="p-6 bg-card/60 backdrop-blur-xl border border-border/40 rounded-2xl animate-pulse">
      <div className="flex items-start gap-4">
        <Skeleton className="w-14 h-14 rounded-2xl shrink-0" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-5 w-32" />
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-3 w-40" />
        </div>
      </div>
      <div className="mt-4 space-y-3">
        <div className="flex gap-2">
          <Skeleton className="h-6 w-20 rounded-full" />
          <Skeleton className="h-6 w-16 rounded-full" />
        </div>
        <div className="flex flex-wrap gap-1.5">
          <Skeleton className="h-5 w-16 rounded-full" />
          <Skeleton className="h-5 w-20 rounded-full" />
          <Skeleton className="h-5 w-14 rounded-full" />
        </div>
      </div>
    </Card>
  );
}

function TalentCard({ profile }: { profile: TalentProfile }) {
  const [isSaved, setIsSaved] = useState(false);

  const getAvailabilityBadge = (status: string) => {
    const className = AVAILABILITY_COLORS[status] || AVAILABILITY_COLORS['not_looking'];
    return (
      <Badge className={cn('text-[10px] font-semibold', className)}>
        {AVAILABILITY_LABELS[status] || status}
      </Badge>
    );
  };

  const getInitials = (name: string | null) => {
    if (!name) return 'U';
    return name
      .split(' ')
      .map(word => word[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const formatSalary = (min: number | null, max: number | null, currency: string) => {
    if (min && max) {
      return `${currency}${min.toLocaleString()} - ${currency}${max.toLocaleString()}`;
    }
    if (min) return `${currency}${min.toLocaleString()}+`;
    if (max) return `Up to ${currency}${max.toLocaleString()}`;
    return null;
  };

  return (
    <Link href={`/talent-pool/${profile.username || profile.id}`}>
      <Card className="p-6 bg-card/60 backdrop-blur-xl border border-border/40 rounded-2xl hover:border-primary/40 hover:shadow-xl transition-all duration-300 group h-full flex flex-col">
        {/* Header */}
        <div className="flex items-start gap-4">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary/20 to-primary/5 border border-primary/30 flex items-center justify-center text-xl font-bold text-primary overflow-hidden shrink-0 group-hover:scale-105 transition-transform">
            {profile.avatar_url ? (
              <Image
                src={profile.avatar_url}
                alt={profile.full_name || 'User'}
                width={56}
                height={56}
                className="w-full h-full object-cover"
                unoptimized
              />
            ) : (
              getInitials(profile.full_name)
            )}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="font-bold text-lg truncate">{profile.full_name || 'Anonymous'}</h3>
              {profile.is_verified && (
                <BadgeCheck className="h-4 w-4 text-emerald-500 shrink-0" />
              )}
            </div>
            <p className="text-sm text-muted-foreground truncate">@{profile.username || 'user'}</p>
            <p className="text-xs text-muted-foreground mt-0.5 truncate">
              {profile.current_occupation || 'AI Specialist'}
              {profile.employer && ` at ${profile.employer}`}
            </p>
          </div>
          {profile.match_score && profile.match_score > 70 && (
            <Badge className="bg-primary/10 text-primary border-primary/20 shrink-0">
              <Star className="h-3 w-3 mr-1 fill-primary" />
              {profile.match_score}% Match
            </Badge>
          )}
        </div>

        {/* Details */}
        <div className="mt-4 space-y-3 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            {getAvailabilityBadge(profile.availability_status)}
            {profile.experience_level && (
              <Badge variant="outline" className="text-[10px] font-semibold capitalize">
                {profile.experience_level}
              </Badge>
            )}
            {profile.willing_to_relocate && (
              <Badge variant="outline" className="text-[10px] font-semibold text-blue-500 border-blue-500/30 bg-blue-500/5">
                <Globe className="h-3 w-3 mr-1" />
                Willing to Relocate
              </Badge>
            )}
          </div>

          {/* Location */}
          {(profile.country || profile.city) && (
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <MapPin className="h-3.5 w-3.5" />
              <span>
                {profile.city && `${profile.city}, `}
                {profile.country || 'Location not specified'}
              </span>
            </div>
          )}

          {/* Skills */}
          {profile.skills && profile.skills.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {profile.skills.slice(0, 4).map((skill) => (
                <Badge key={skill} variant="secondary" className="text-[10px] font-medium">
                  {skill}
                </Badge>
              ))}
              {profile.skills.length > 4 && (
                <Badge variant="secondary" className="text-[10px] font-medium">
                  +{profile.skills.length - 4}
                </Badge>
              )}
            </div>
          )}

          {/* Preferred Roles */}
          {profile.preferred_roles && profile.preferred_roles.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {profile.preferred_roles.slice(0, 2).map((role) => (
                <Badge key={role} variant="outline" className="text-[10px] font-medium text-muted-foreground">
                  {role}
                </Badge>
              ))}
              {profile.preferred_roles.length > 2 && (
                <Badge variant="outline" className="text-[10px] font-medium text-muted-foreground">
                  +{profile.preferred_roles.length - 2}
                </Badge>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="mt-4 pt-4 border-t border-border/40 flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Clock className="h-3.5 w-3.5" />
            <span>Updated {new Date(profile.last_updated).toLocaleDateString()}</span>
          </div>
          {profile.salary_expectation_min && profile.salary_expectation_max && (
            <div className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
              {formatSalary(
                profile.salary_expectation_min,
                profile.salary_expectation_max,
                profile.salary_currency || '$'
              )}
            </div>
          )}
        </div>
      </Card>
    </Link>
  );
}

// ============================================
// FILTERS COMPONENT
// ============================================

function TalentFilters({
  filters,
  setFilters,
  onReset,
  total,
}: {
  filters: any;
  setFilters: (filters: any) => void;
  onReset: () => void;
  total: number;
}) {
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const updateFilter = (key: string, value: any) => {
    setFilters({ ...filters, [key]: value });
  };

  const hasActiveFilters = () => {
    return (
      filters.search ||
      filters.experience !== 'all' ||
      filters.availability !== 'all' ||
      filters.role ||
      filters.country ||
      filters.hasSkills
    );
  };

  return (
    <>
      {/* Desktop Filters */}
      <div className="hidden md:block">
        <div className="flex flex-wrap items-center gap-3">
          {/* Search */}
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by name, skills, or role..."
              value={filters.search}
              onChange={(e) => updateFilter('search', e.target.value)}
              className="pl-9 h-10 bg-background/50 border-border/60 rounded-xl text-sm"
            />
          </div>

          {/* Filters */}
          <Select
            value={filters.experience}
            onValueChange={(value) => updateFilter('experience', value)}
          >
            <SelectTrigger className="w-[140px] h-10 rounded-xl border-border/60 bg-background/50 text-xs">
              <SelectValue placeholder="Experience" />
            </SelectTrigger>
            <SelectContent>
              {EXPERIENCE_LEVELS.map((level) => (
                <SelectItem key={level.value} value={level.value}>
                  {level.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            value={filters.availability}
            onValueChange={(value) => updateFilter('availability', value)}
          >
            <SelectTrigger className="w-[140px] h-10 rounded-xl border-border/60 bg-background/50 text-xs">
              <SelectValue placeholder="Availability" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Availability</SelectItem>
              <SelectItem value="available_now">Available Now</SelectItem>
              <SelectItem value="open_to_work">Open to Work</SelectItem>
              <SelectItem value="actively_looking">Actively Looking</SelectItem>
            </SelectContent>
          </Select>

          <Select
            value={filters.role}
            onValueChange={(value) => updateFilter('role', value)}
          >
            <SelectTrigger className="w-[150px] h-10 rounded-xl border-border/60 bg-background/50 text-xs">
              <SelectValue placeholder="Role" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="">All Roles</SelectItem>
              <SelectItem value="AI Trainer">AI Trainer</SelectItem>
              <SelectItem value="Data Annotator">Data Annotator</SelectItem>
              <SelectItem value="Prompt Engineer">Prompt Engineer</SelectItem>
              <SelectItem value="Machine Learning Engineer">ML Engineer</SelectItem>
              <SelectItem value="Data Scientist">Data Scientist</SelectItem>
              <SelectItem value="Software Engineer">Software Engineer</SelectItem>
              <SelectItem value="NLP Engineer">NLP Engineer</SelectItem>
              <SelectItem value="Computer Vision Engineer">CV Engineer</SelectItem>
            </SelectContent>
          </Select>

          <Select
            value={filters.country}
            onValueChange={(value) => updateFilter('country', value)}
          >
            <SelectTrigger className="w-[140px] h-10 rounded-xl border-border/60 bg-background/50 text-xs">
              <SelectValue placeholder="Country" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="">All Countries</SelectItem>
              <SelectItem value="United States">United States</SelectItem>
              <SelectItem value="United Kingdom">United Kingdom</SelectItem>
              <SelectItem value="Canada">Canada</SelectItem>
              <SelectItem value="Nigeria">Nigeria</SelectItem>
              <SelectItem value="India">India</SelectItem>
              <SelectItem value="Germany">Germany</SelectItem>
              <SelectItem value="France">France</SelectItem>
              <SelectItem value="Spain">Spain</SelectItem>
              <SelectItem value="Australia">Australia</SelectItem>
            </SelectContent>
          </Select>

          {hasActiveFilters() && (
            <Button
              variant="ghost"
              size="sm"
              onClick={onReset}
              className="h-10 px-3 rounded-xl text-xs text-muted-foreground hover:text-foreground"
            >
              <X className="h-3.5 w-3.5 mr-1" />
              Clear Filters
            </Button>
          )}
        </div>
      </div>

      {/* Mobile Filter Toggle */}
      <div className="md:hidden">
        <Button
          variant="outline"
          className="w-full gap-2 rounded-xl border-border/60"
          onClick={() => setIsMobileOpen(true)}
        >
          <SlidersHorizontal className="h-4 w-4" />
          Filters
          {hasActiveFilters() && (
            <Badge variant="secondary" className="ml-1">
              {Object.values(filters).filter(v => v && v !== 'all').length}
            </Badge>
          )}
        </Button>
      </div>

      {/* Mobile Filters Drawer */}
      {isMobileOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex justify-end md:hidden animate-in fade-in-50">
          <div className="w-full max-w-sm bg-background h-full shadow-2xl flex flex-col p-6 overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b">
              <h3 className="font-bold text-lg">Filter Talent</h3>
              <button
                onClick={() => setIsMobileOpen(false)}
                className="p-1.5 rounded-lg hover:bg-muted"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-4 mt-6 flex-1">
              <div>
                <label className="text-xs font-semibold uppercase text-muted-foreground mb-2 block">
                  Search
                </label>
                <Input
                  placeholder="Search by name, skills..."
                  value={filters.search}
                  onChange={(e) => updateFilter('search', e.target.value)}
                  className="bg-background/50 border-border/60 rounded-xl"
                />
              </div>

              <div>
                <label className="text-xs font-semibold uppercase text-muted-foreground mb-2 block">
                  Experience
                </label>
                <Select
                  value={filters.experience}
                  onValueChange={(value) => updateFilter('experience', value)}
                >
                  <SelectTrigger className="h-10 rounded-xl border-border/60 bg-background/50">
                    <SelectValue placeholder="Experience" />
                  </SelectTrigger>
                  <SelectContent>
                    {EXPERIENCE_LEVELS.map((level) => (
                      <SelectItem key={level.value} value={level.value}>
                        {level.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="text-xs font-semibold uppercase text-muted-foreground mb-2 block">
                  Availability
                </label>
                <Select
                  value={filters.availability}
                  onValueChange={(value) => updateFilter('availability', value)}
                >
                  <SelectTrigger className="h-10 rounded-xl border-border/60 bg-background/50">
                    <SelectValue placeholder="Availability" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All</SelectItem>
                    <SelectItem value="available_now">Available Now</SelectItem>
                    <SelectItem value="open_to_work">Open to Work</SelectItem>
                    <SelectItem value="actively_looking">Actively Looking</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="text-xs font-semibold uppercase text-muted-foreground mb-2 block">
                  Role
                </label>
                <Select
                  value={filters.role}
                  onValueChange={(value) => updateFilter('role', value)}
                >
                  <SelectTrigger className="h-10 rounded-xl border-border/60 bg-background/50">
                    <SelectValue placeholder="Role" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">All Roles</SelectItem>
                    <SelectItem value="AI Trainer">AI Trainer</SelectItem>
                    <SelectItem value="Data Annotator">Data Annotator</SelectItem>
                    <SelectItem value="Prompt Engineer">Prompt Engineer</SelectItem>
                    <SelectItem value="ML Engineer">ML Engineer</SelectItem>
                    <SelectItem value="Data Scientist">Data Scientist</SelectItem>
                    <SelectItem value="Software Engineer">Software Engineer</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="text-xs font-semibold uppercase text-muted-foreground mb-2 block">
                  Country
                </label>
                <Select
                  value={filters.country}
                  onValueChange={(value) => updateFilter('country', value)}
                >
                  <SelectTrigger className="h-10 rounded-xl border-border/60 bg-background/50">
                    <SelectValue placeholder="Country" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">All Countries</SelectItem>
                    <SelectItem value="United States">United States</SelectItem>
                    <SelectItem value="United Kingdom">United Kingdom</SelectItem>
                    <SelectItem value="Canada">Canada</SelectItem>
                    <SelectItem value="Nigeria">Nigeria</SelectItem>
                    <SelectItem value="India">India</SelectItem>
                    <SelectItem value="Germany">Germany</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="text-xs font-semibold uppercase text-muted-foreground mb-2 block">
                  Skills (comma separated)
                </label>
                <Input
                  placeholder="e.g. Python, NLP, RLHF"
                  value={filters.hasSkills}
                  onChange={(e) => updateFilter('hasSkills', e.target.value)}
                  className="bg-background/50 border-border/60 rounded-xl"
                />
              </div>
            </div>

            <div className="pt-6 border-t flex gap-2">
              <Button variant="outline" onClick={onReset} className="flex-1 rounded-xl">
                Reset
              </Button>
              <Button onClick={() => setIsMobileOpen(false)} className="flex-1 rounded-xl">
                Apply Filters
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

// ============================================
// MAIN PAGE COMPONENT
// ============================================

function TalentPoolDirectoryContent() {
  const { user } = useAuth();
  // ✅ FIX 1: Use correct property name from useCountry()
  const { selectedCountry, selectedCountryName, selectedCountryFlag } = useCountry();
  const { addError, addSuccess, addInfo } = useToast();
  const supabase = useMemo(() => createClient(), []);
  const fetchTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // State
  const [profiles, setProfiles] = useState<TalentProfile[]>([]);
  const [stats, setStats] = useState<TalentPoolStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [sortBy, setSortBy] = useState('relevance');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [isContactDialogOpen, setIsContactDialogOpen] = useState(false);
  const [selectedProfile, setSelectedProfile] = useState<TalentProfile | null>(null);

  // Filters
  const [filters, setFilters] = useState({
    search: '',
    experience: 'all',
    availability: 'all',
    role: '',
    country: '',
    hasSkills: '',
  });

  // ============================================
  // FETCH DATA - ✅ FIX 2: Memoized fetch function
  // ============================================

  const fetchTalentPool = useCallback(async () => {
    // Prevent multiple simultaneous requests
    if (isRefreshing) return;

    setIsLoading(true);

    try {
      // Build query
      let query = supabase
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
          is_verified,
          created_at,
          updated_at,
          talent_pool_entries!inner (
            availability_status,
            preferred_roles,
            preferred_countries,
            willing_to_relocate,
            salary_expectation_min,
            salary_expectation_max,
            salary_currency,
            last_updated
          )
        `)
        .eq('opt_in_talent_pool', true)
        .eq('talent_pool_entries.is_active', true);

      // Apply search
      if (filters.search) {
        const searchTerm = filters.search.trim();
        query = query.or(
          `full_name.ilike.%${searchTerm}%,` +
          `username.ilike.%${searchTerm}%,` +
          `bio.ilike.%${searchTerm}%,` +
          `skills.cs.{${searchTerm}}`
        );
      }

      // Apply experience filter
      if (filters.experience !== 'all') {
        query = query.eq('experience_level', filters.experience);
      }

      // Apply availability filter
      if (filters.availability !== 'all') {
        query = query.eq('talent_pool_entries.availability_status', filters.availability);
      }

      // Apply role filter
      if (filters.role) {
        query = query.contains('talent_pool_entries.preferred_roles', [filters.role]);
      }

      // Apply country filter
      if (filters.country) {
        query = query.eq('country', filters.country);
      }

      // Apply skills filter
      if (filters.hasSkills) {
        const skills = filters.hasSkills.split(',').map(s => s.trim());
        skills.forEach(skill => {
          query = query.contains('skills', [skill]);
        });
      }

      // Apply sorting
      switch (sortBy) {
        case 'recent':
          query = query.order('talent_pool_entries.last_updated', { ascending: false });
          break;
        case 'availability':
          query = query.order('talent_pool_entries.availability_status', { ascending: true });
          break;
        case 'experience':
          query = query.order('experience_level', { ascending: true });
          break;
        case 'relevance':
        default:
          query = query
            .order('is_verified', { ascending: false })
            .order('updated_at', { ascending: false });
          break;
      }

      // Pagination
      const from = (currentPage - 1) * ITEMS_PER_PAGE;
      const to = from + ITEMS_PER_PAGE - 1;
      query = query.range(from, to);

      const { data, error, count } = await query;

      if (error) throw error;

      // Transform data
      const transformedProfiles: TalentProfile[] = (data || []).map((profile: any) => {
        const entry = profile.talent_pool_entries[0] || {};
        return {
          id: profile.id,
          user_id: profile.id,
          full_name: profile.full_name,
          username: profile.username,
          avatar_url: profile.avatar_url,
          bio: profile.bio,
          country: profile.country,
          city: profile.city,
          experience_level: profile.experience_level,
          current_occupation: profile.current_occupation,
          employer: profile.employer,
          skills: profile.skills || [],
          linkedin_url: profile.linkedin_url,
          github_url: profile.github_url,
          is_verified: profile.is_verified || false,
          availability_status: entry.availability_status || 'not_looking',
          preferred_roles: entry.preferred_roles || [],
          preferred_countries: entry.preferred_countries || [],
          willing_to_relocate: entry.willing_to_relocate || false,
          salary_expectation_min: entry.salary_expectation_min,
          salary_expectation_max: entry.salary_expectation_max,
          salary_currency: entry.salary_currency || '$',
          last_updated: entry.last_updated || profile.updated_at || new Date().toISOString(),
        };
      });

      setProfiles(transformedProfiles);
      setTotalCount(count || 0);

      // Calculate stats
      const total = transformedProfiles.length;
      const availableNow = transformedProfiles.filter(p => p.availability_status === 'available_now').length;
      const countries = new Set(transformedProfiles.map(p => p.country).filter(Boolean)).size;
      const allSkills = new Set();
      transformedProfiles.forEach(p => p.skills?.forEach(s => allSkills.add(s)));

      setStats({
        total,
        available_now: availableNow,
        countries,
        skills: allSkills.size,
      });

    } catch (error: any) {
      console.error('Error fetching talent pool:', error);
      addError('Failed to load talent pool');
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [supabase, filters, sortBy, currentPage, addError, isRefreshing]);

  // ✅ FIX 2: Use debounced effect to prevent cascading renders
  useEffect(() => {
    // Clear any pending timeout
    if (fetchTimeoutRef.current) {
      clearTimeout(fetchTimeoutRef.current);
    }

    // Debounce the fetch call
    fetchTimeoutRef.current = setTimeout(() => {
      fetchTalentPool();
    }, 300);

    return () => {
      if (fetchTimeoutRef.current) {
        clearTimeout(fetchTimeoutRef.current);
      }
    };
  }, [fetchTalentPool]);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await fetchTalentPool();
    addSuccess('Talent pool refreshed');
  };

  const resetFilters = () => {
    setFilters({
      search: '',
      experience: 'all',
      availability: 'all',
      role: '',
      country: '',
      hasSkills: '',
    });
    setCurrentPage(1);
  };

  const getTimeAgo = (dateString: string) => {
    const diff = Math.floor((Date.now() - new Date(dateString).getTime()) / (1000 * 60));
    if (diff < 60) return `${diff}m ago`;
    if (diff < 1440) return `${Math.floor(diff / 60)}h ago`;
    if (diff < 10080) return `${Math.floor(diff / 1440)}d ago`;
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  // ============================================
  // LOADING STATE
  // ============================================

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-12 max-w-6xl">
        <div className="text-center mb-12 space-y-4">
          <Skeleton className="h-10 w-48 mx-auto" />
          <Skeleton className="h-5 w-96 mx-auto" />
          <Skeleton className="h-14 w-full max-w-xl mx-auto" />
        </div>
        <div className="flex gap-3 mb-8">
          <Skeleton className="h-10 flex-1" />
          <Skeleton className="h-10 w-32" />
          <Skeleton className="h-10 w-32" />
          <Skeleton className="h-10 w-32" />
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <TalentCardSkeleton key={i} />
          ))}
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

        {/* Hero Section */}
        <section className="relative pt-16 pb-12 md:pt-24 md:pb-20 border-b border-border/40 backdrop-blur-xs">
          <div className="container mx-auto px-4 max-w-6xl">
            <div className="text-center max-w-3xl mx-auto space-y-6">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-primary/10 border border-primary/25 backdrop-blur-md text-primary text-xs font-semibold shadow-sm">
                <UsersIcon className="h-3.5 w-3.5" />
                <span>AI Talent Directory</span>
                {stats && (
                  <Badge className="bg-primary/20 text-primary border-primary/30 text-[10px]">
                    {stats.total} Specialists
                  </Badge>
                )}
              </div>

              <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight font-heading">
                Discover Elite <br />
                <span className="bg-gradient-to-r from-primary via-primary/80 to-purple-600 bg-clip-text text-transparent">
                  AI Training Specialists
                </span>
              </h1>

              {/* ✅ FIX 3: Escaped apostrophe */}
              <p className="text-muted-foreground text-sm sm:text-base leading-relaxed max-w-2xl mx-auto">
                Connect with verified AI training experts, prompt engineers, and data annotation specialists ready for your next project.
              </p>

              {/* Stats Bar */}
              {stats && (
                <div className="grid grid-cols-3 gap-4 pt-4 max-w-lg mx-auto">
                  <div className="p-3 rounded-xl bg-card/50 border border-border/40">
                    <div className="text-2xl font-bold text-primary">{stats.total}</div>
                    <div className="text-xs text-muted-foreground">Specialists</div>
                  </div>
                  <div className="p-3 rounded-xl bg-card/50 border border-border/40">
                    <div className="text-2xl font-bold text-emerald-500">{stats.available_now}</div>
                    <div className="text-xs text-muted-foreground">Available Now</div>
                  </div>
                  <div className="p-3 rounded-xl bg-card/50 border border-border/40">
                    <div className="text-2xl font-bold text-blue-500">{stats.countries}</div>
                    <div className="text-xs text-muted-foreground">Countries</div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Main Content */}
        <section className="container mx-auto px-4 py-8 max-w-6xl">
          {/* Filters Bar */}
          <div className="space-y-4 mb-8">
            <TalentFilters
              filters={filters}
              setFilters={setFilters}
              onReset={resetFilters}
              total={totalCount}
            />

            {/* Results Info & Controls */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pt-4 border-t border-border/40">
              <p className="text-sm text-muted-foreground">
                Showing <span className="font-bold text-foreground">{profiles.length}</span> of{' '}
                <span className="font-bold text-foreground">{totalCount}</span> specialists
              </p>

              <div className="flex items-center gap-2 w-full sm:w-auto">
                <Select value={sortBy} onValueChange={setSortBy}>
                  <SelectTrigger className="w-[150px] h-9 rounded-xl border-border/60 bg-background/50 text-xs">
                    <SelectValue placeholder="Sort by" />
                  </SelectTrigger>
                  <SelectContent>
                    {SORT_OPTIONS.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <div className="flex border border-border/60 rounded-xl overflow-hidden bg-background/50">
                  <button
                    onClick={() => setViewMode('grid')}
                    className={cn(
                      'p-2 transition-all',
                      viewMode === 'grid' ? 'bg-primary text-primary-foreground' : 'hover:bg-muted text-muted-foreground'
                    )}
                  >
                    <Grid3x3 className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => setViewMode('list')}
                    className={cn(
                      'p-2 transition-all',
                      viewMode === 'list' ? 'bg-primary text-primary-foreground' : 'hover:bg-muted text-muted-foreground'
                    )}
                  >
                    <List className="h-4 w-4" />
                  </button>
                </div>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleRefresh}
                  disabled={isRefreshing}
                  className="h-9 w-9 rounded-xl border-border/60 p-0"
                >
                  {isRefreshing ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <RefreshCw className="h-4 w-4" />
                  )}
                </Button>
              </div>
            </div>
          </div>

          {/* Results Grid */}
          {profiles.length > 0 ? (
            <div
              className={cn(
                'grid gap-6',
                viewMode === 'grid' ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3' : 'grid-cols-1'
              )}
            >
              {profiles.map((profile) => (
                <TalentCard key={profile.id} profile={profile} />
              ))}
            </div>
          ) : (
            /* Empty State */
            <div className="text-center py-20 px-4 bg-card/40 backdrop-blur-xl rounded-3xl border border-dashed border-border/80">
              <div className="w-16 h-16 mx-auto rounded-2xl bg-muted/30 border border-border/40 flex items-center justify-center mb-5 text-muted-foreground">
                <UsersIcon className="h-8 w-8" />
              </div>
              <h3 className="text-xl font-bold mb-2">No specialists found</h3>
              <p className="text-muted-foreground text-sm max-w-md mx-auto mb-6">
                We couldn&apos;t find any AI specialists matching your search criteria. Try adjusting your filters.
              </p>
              {(filters.search || filters.experience !== 'all' || filters.availability !== 'all' || filters.role || filters.country || filters.hasSkills) && (
                <Button variant="outline" onClick={resetFilters} className="gap-2 rounded-xl">
                  <X className="h-4 w-4" />
                  Clear All Filters
                </Button>
              )}
            </div>
          )}

          {/* Pagination */}
          {totalCount > ITEMS_PER_PAGE && (
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-8 mt-8 border-t border-border/40">
              <p className="text-sm text-muted-foreground">
                Showing <span className="font-bold text-foreground">{(currentPage - 1) * ITEMS_PER_PAGE + 1}</span> to{' '}
                <span className="font-bold text-foreground">{Math.min(currentPage * ITEMS_PER_PAGE, totalCount)}</span> of{' '}
                <span className="font-bold text-foreground">{totalCount}</span> specialists
              </p>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className="rounded-xl text-xs font-semibold"
                >
                  Previous
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage(p => p + 1)}
                  disabled={currentPage * ITEMS_PER_PAGE >= totalCount}
                  className="rounded-xl text-xs font-semibold"
                >
                  Next
                </Button>
              </div>
            </div>
          )}

          {/* Call to Action */}
          {!user && (
            <Card className="mt-12 p-8 bg-gradient-to-br from-primary/10 via-card/80 to-purple-500/10 border border-primary/30 rounded-3xl text-center shadow-xl">
              <div className="max-w-2xl mx-auto space-y-4">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/20 border border-primary/30 text-primary text-xs font-semibold">
                  <UserPlus className="h-3.5 w-3.5" />
                  <span>Join the Talent Pool</span>
                </div>
                <h3 className="text-2xl font-bold">Get Discovered by Top AI Employers</h3>
                <p className="text-muted-foreground text-sm">
                  Create your profile and get matched with high-paying AI training opportunities.
                </p>
                <div className="flex flex-wrap justify-center gap-3 pt-2">
                  <Link href="/sign-up">
                    <Button className="gap-2 rounded-xl shadow-lg shadow-primary/25 font-semibold">
                      <UserPlus className="h-4 w-4" />
                      Sign Up Free
                    </Button>
                  </Link>
                  <Link href="/dashboard/talent-pool">
                    <Button variant="outline" className="gap-2 rounded-xl border-border/60">
                      <UsersIcon className="h-4 w-4" />
                      Learn More
                    </Button>
                  </Link>
                </div>
              </div>
            </Card>
          )}

          {/* Footer */}
          <div className="mt-12 pt-8 border-t border-border/40 flex flex-wrap justify-between items-center gap-4 text-xs text-muted-foreground">
            <div className="flex items-center gap-4">
              <span>🔒 Verified profiles only</span>
              <span>🔄 Updated in real-time</span>
              <span>🌍 {stats?.countries || 0}+ countries</span>
            </div>
            <div>
              <span className="font-medium">AI Seeker Talent Directory</span>
            </div>
          </div>
        </section>
      </div>
    </TooltipProvider>
  );
}

// ============================================
// MAIN EXPORT WITH ERROR BOUNDARY
// ============================================

export default function TalentPoolDirectoryPage() {
  return (
    <ErrorBoundary
      variant="hero"
      showReport={true}
      onError={(error, errorInfo) => {
        console.error('Talent pool directory error:', error);
        if (typeof window !== 'undefined' && process.env.NODE_ENV === 'production') {
          // Send to error tracking
        }
      }}
      onReset={() => {
        window.location.reload();
      }}
    >
      <TalentPoolDirectoryContent />
    </ErrorBoundary>
  );
}