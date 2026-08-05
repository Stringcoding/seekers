// app/(dashboard)/dashboard/academy/certificates/page.tsx

'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Award,
  X,
  Download,
  Eye,
  ExternalLink,
  Loader2,
  AlertCircle,
  Calendar,
  CheckCircle2,
  XCircle,
  Search,
  Filter,
  ChevronRight,
  Sparkles,
  Share2,
  Copy,
  Check,
  Star,
  Clock,
  Users,
  BookOpen,
  GraduationCap,
  Trophy,
  Medal,
  Crown,
  Shield,
  Zap,
  TrendingUp,
  BarChart3,
  Printer,
  QrCode,
  Mail,
  Link2,
  Plus,
  RefreshCw,
  ChevronDown,
  ChevronUp,
  MoreVertical,
  Grid3X3,
  List,
} from 'lucide-react';
import { FaFacebook, FaGithub, FaTwitter, FaLinkedin, FaYoutube, FaInstagram } from "react-icons/fa";
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from '@/components/ui/dropdown-menu';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { cn } from '@/lib/utils/cn';
import { createClient } from '@/lib/supabase/client';
import { useToast } from '@/providers/toast-provider';
import { useAuth } from '@/providers/auth-provider';
// ✅ FIX 1: Added Error Boundary import
import { ErrorBoundary } from '@/components/shared/error-boundary';
// ✅ FIX 2: Removed unused getInitials import
import { formatDistanceToNow, format } from '@/lib/utils';

// =============================================
// TYPES
// =============================================

interface Certificate {
  id: string;
  user_id: string;
  course_id: string;
  certificate_number: string;
  issued_at: string;
  expires_at: string | null;
  verification_url: string | null;
  course_title?: string;
  course_slug?: string;
  course_cover?: string;
  course_level?: string;
  user_name?: string;
  user_email?: string;
}

interface CertificateStats {
  total: number;
  active: number;
  expired: number;
  expiringSoon: number;
  uniqueCourses: number;
  recentAwarded: number;
}

// =============================================
// CONSTANTS
// =============================================

const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest First' },
  { value: 'oldest', label: 'Oldest First' },
  { value: 'expiring', label: 'Expiring Soon' },
  { value: 'course', label: 'By Course' },
];

const FILTER_OPTIONS = [
  { value: 'all', label: 'All Certificates', icon: Award },
  { value: 'active', label: 'Active', icon: CheckCircle2 },
  { value: 'expired', label: 'Expired', icon: XCircle },
  { value: 'expiring_soon', label: 'Expiring Soon', icon: Clock },
];

// =============================================
// SUB-COMPONENTS
// =============================================

interface StatsCardProps {
  label: string;
  value: number;
  icon: React.ReactNode;
  color: string;
  subValue?: string;
}

function StatsCard({ label, value, icon, color, subValue }: StatsCardProps) {
  return (
    <Card className={cn(
      "p-4 bg-background/60 backdrop-blur-xl border border-border/50 transition-all",
      "hover:border-primary/20 hover:shadow-lg"
    )}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs text-muted-foreground font-medium">{label}</p>
          <p className="text-2xl font-bold mt-1">{value}</p>
          {subValue && <p className="text-xs text-muted-foreground mt-1">{subValue}</p>}
        </div>
        <div className={cn(
          "h-10 w-10 rounded-full flex items-center justify-center flex-shrink-0",
          color
        )}>
          {icon}
        </div>
      </div>
    </Card>
  );
}

interface CertificateCardProps {
  certificate: Certificate;
  onView: (certificate: Certificate) => void;
  onShare: (certificate: Certificate) => void;
  onCopy: (url: string) => void;
  onDownload: (certificate: Certificate) => void;
}

function CertificateCard({
  certificate,
  onView,
  onShare,
  onCopy,
  onDownload
}: CertificateCardProps) {
  const [isCopied, setIsCopied] = useState(false);

  const getStatus = () => {
    if (!certificate.expires_at) return { label: 'Active', color: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20', icon: CheckCircle2 };
    const now = new Date();
    const expiry = new Date(certificate.expires_at);
    const days = Math.ceil((expiry.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

    if (days < 0) return { label: 'Expired', color: 'bg-rose-500/10 text-rose-500 border-rose-500/20', icon: XCircle };
    if (days <= 7) return { label: `Expires in ${days}d`, color: 'bg-amber-500/10 text-amber-500 border-amber-500/20', icon: Clock };
    return { label: 'Active', color: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20', icon: CheckCircle2 };
  };

  const status = getStatus();

  const handleCopy = async () => {
    if (certificate.verification_url) {
      await navigator.clipboard.writeText(certificate.verification_url);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
      onCopy(certificate.verification_url);
    }
  };

  return (
    <Card className={cn(
      "overflow-hidden bg-background/60 backdrop-blur-xl border transition-all hover:shadow-lg group",
      status.label === 'Expired' ? 'border-rose-500/20 opacity-60' : 'border-border/50 hover:border-primary/30'
    )}>
      {/* Header - Certificate Badge */}
      <div className="relative p-4 bg-gradient-to-br from-primary/5 to-primary/10 border-b">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
              <Award className="h-6 w-6 text-primary" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Certificate</p>
              <p className="font-mono text-xs font-medium">
                {certificate.certificate_number}
              </p>
            </div>
          </div>
          <Badge className={cn("flex items-center gap-1", status.color)}>
            <status.icon className="h-3 w-3" />
            {status.label}
          </Badge>
        </div>

        {/* Quick Actions Overlay */}
        <div className="absolute top-3 right-3 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="secondary"
                  size="icon"
                  className="h-7 w-7 bg-black/50 hover:bg-black/70 text-white border-0"
                  onClick={() => onView(certificate)}
                >
                  <Eye className="h-3.5 w-3.5" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>View details</TooltipContent>
            </Tooltip>
          </TooltipProvider>
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="secondary"
                  size="icon"
                  className="h-7 w-7 bg-black/50 hover:bg-black/70 text-white border-0"
                  onClick={() => onShare(certificate)}
                >
                  <Share2 className="h-3.5 w-3.5" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Share</TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
      </div>

      {/* Content */}
      <div className="p-4 space-y-3">
        {/* Course Info */}
        <div>
          <p className="text-xs text-muted-foreground">Course</p>
          <Link
            href={`/academy/${certificate.course_slug}`}
            className="font-medium text-sm hover:text-primary transition-colors line-clamp-1 flex items-center gap-1"
          >
            {certificate.course_title || 'Unknown Course'}
            <ExternalLink className="h-3 w-3 text-muted-foreground" />
          </Link>
          {certificate.course_level && (
            <Badge variant="outline" className="text-[10px] mt-0.5">
              {certificate.course_level}
            </Badge>
          )}
        </div>

        <Separator />

        {/* Dates */}
        <div className="grid grid-cols-2 gap-2 text-xs">
          <div>
            <p className="text-muted-foreground">Issued</p>
            <p className="font-medium">
              {format(new Date(certificate.issued_at), 'MMM d, yyyy')}
            </p>
            <p className="text-[10px] text-muted-foreground">
              {formatDistanceToNow(new Date(certificate.issued_at), { addSuffix: true })}
            </p>
          </div>
          <div>
            <p className="text-muted-foreground">Expires</p>
            <p className="font-medium">
              {certificate.expires_at
                ? format(new Date(certificate.expires_at), 'MMM d, yyyy')
                : 'Never'}
            </p>
            {certificate.expires_at && (
              <p className="text-[10px] text-muted-foreground">
                {formatDistanceToNow(new Date(certificate.expires_at), { addSuffix: true })}
              </p>
            )}
          </div>
        </div>

        <Separator />

        {/* Actions */}
        <div className="flex flex-wrap gap-1.5">
          <Button
            variant="outline"
            size="sm"
            className="h-7 text-xs gap-1 flex-1"
            onClick={() => onView(certificate)}
          >
            <Eye className="h-3.5 w-3.5" />
            View
          </Button>
          {certificate.verification_url && (
            <>
              <Button
                variant="outline"
                size="sm"
                className="h-7 text-xs gap-1 flex-1"
                onClick={handleCopy}
              >
                {isCopied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-500" />
                    Copied!
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    Copy Link
                  </>
                )}
              </Button>
              <Link href={certificate.verification_url} target="_blank" className="flex-1">
                <Button variant="outline" size="sm" className="h-7 text-xs gap-1 w-full">
                  <ExternalLink className="h-3.5 w-3.5" />
                  Verify
                </Button>
              </Link>
            </>
          )}
        </div>
      </div>
    </Card>
  );
}

// =============================================
// CONTENT COMPONENT
// =============================================

function CertificatesContent() {
  const router = useRouter();
  const { addError, addSuccess } = useToast();
  const { user } = useAuth();
  const supabase = createClient();

  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [sortBy, setSortBy] = useState('newest');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [stats, setStats] = useState<CertificateStats>({
    total: 0,
    active: 0,
    expired: 0,
    expiringSoon: 0,
    uniqueCourses: 0,
    recentAwarded: 0,
  });
  const [selectedCertificate, setSelectedCertificate] = useState<Certificate | null>(null);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [isShareDialogOpen, setIsShareDialogOpen] = useState(false);
  const [shareUrl, setShareUrl] = useState('');
  const [copiedLink, setCopiedLink] = useState(false);

  // ============================================
  // FETCH CERTIFICATES
  // ============================================

  const fetchCertificates = useCallback(async () => {
    if (!user) return;

    setIsLoading(true);

    try {
      const { data, error } = await supabase
        .from('academy_certificates')
        .select(`
          *,
          courses:course_id (title, slug, cover_image, level)
        `)
        .eq('user_id', user.id)
        .order('issued_at', { ascending: false });

      if (error) throw error;

      const transformedCertificates: Certificate[] = (data || []).map((item: any) => ({
        ...item,
        course_title: item.courses?.title || 'Unknown Course',
        course_slug: item.courses?.slug || '',
        course_cover: item.courses?.cover_image || null,
        course_level: item.courses?.level || '',
      }));

      setCertificates(transformedCertificates);

      // Calculate stats
      const total = transformedCertificates.length;
      const now = new Date();
      const active = transformedCertificates.filter(c =>
        !c.expires_at || new Date(c.expires_at) > now
      ).length;
      const expired = total - active;
      const expiringSoon = transformedCertificates.filter(c => {
        if (!c.expires_at) return false;
        const days = Math.ceil((new Date(c.expires_at).getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
        return days > 0 && days <= 7;
      }).length;
      const uniqueCourses = new Set(transformedCertificates.map(c => c.course_id)).size;
      const recentAwarded = transformedCertificates.filter(c => {
        const days = Math.ceil((now.getTime() - new Date(c.issued_at).getTime()) / (1000 * 60 * 60 * 24));
        return days <= 30;
      }).length;

      setStats({
        total,
        active,
        expired,
        expiringSoon,
        uniqueCourses,
        recentAwarded,
      });

    } catch (error: any) {
      console.error('Error fetching certificates:', error);
      addError('Failed to load certificates');
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [user, supabase, addError]);

  useEffect(() => {
    if (user) {
      fetchCertificates();
    }
  }, [user, fetchCertificates]);

  // ============================================
  // FILTER & SORT CERTIFICATES
  // ============================================

  const filteredCertificates = useMemo(() => {
    let filtered = [...certificates];

    // Search
    if (searchQuery) {
      filtered = filtered.filter(cert =>
        cert.course_title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        cert.certificate_number.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Status filter
    const now = new Date();
    if (filterStatus === 'active') {
      filtered = filtered.filter(c => !c.expires_at || new Date(c.expires_at) > now);
    } else if (filterStatus === 'expired') {
      filtered = filtered.filter(c => c.expires_at && new Date(c.expires_at) <= now);
    } else if (filterStatus === 'expiring_soon') {
      filtered = filtered.filter(c => {
        if (!c.expires_at) return false;
        const days = Math.ceil((new Date(c.expires_at).getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
        return days > 0 && days <= 7;
      });
    }

    // Sort
    switch (sortBy) {
      case 'newest':
        filtered.sort((a, b) => new Date(b.issued_at).getTime() - new Date(a.issued_at).getTime());
        break;
      case 'oldest':
        filtered.sort((a, b) => new Date(a.issued_at).getTime() - new Date(b.issued_at).getTime());
        break;
      case 'expiring':
        filtered.sort((a, b) => {
          if (!a.expires_at) return 1;
          if (!b.expires_at) return -1;
          return new Date(a.expires_at).getTime() - new Date(b.expires_at).getTime();
        });
        break;
      case 'course':
        filtered.sort((a, b) => (a.course_title || '').localeCompare(b.course_title || ''));
        break;
      default:
        break;
    }

    return filtered;
  }, [certificates, searchQuery, filterStatus, sortBy]);

  // ============================================
  // COPY VERIFICATION LINK
  // ============================================

  const copyVerificationLink = async (url: string) => {
    await navigator.clipboard.writeText(url);
    setCopiedLink(true);
    addSuccess('Verification link copied to clipboard');
    setTimeout(() => setCopiedLink(false), 2000);
  };

  // ============================================
  // SHARE CERTIFICATE
  // ============================================

  const handleShare = (certificate: Certificate) => {
    setSelectedCertificate(certificate);
    setShareUrl(certificate.verification_url || '');
    setIsShareDialogOpen(true);
  };

  const handleView = (certificate: Certificate) => {
    setSelectedCertificate(certificate);
    setIsViewDialogOpen(true);
  };

  const handleDownload = (certificate: Certificate) => {
    addSuccess('PDF download coming soon!');
  };

  const getShareLink = (platform: string) => {
    const url = shareUrl;
    const text = `I earned a certificate in "${selectedCertificate?.course_title}"! 🎓 Verify it here:`;

    switch (platform) {
      case 'linkedin':
        return `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`;
      case 'twitter':
        return `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`;
      case 'facebook':
        return `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`;
      case 'email':
        return `mailto:?subject=My Certificate&body=${encodeURIComponent(text + '\n\n' + url)}`;
      default:
        return url;
    }
  };

  // ============================================
  // GET STATUS BADGE
  // ============================================

  const getStatusInfo = (certificate: Certificate) => {
    if (!certificate.expires_at) return { label: 'Active', color: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20', icon: CheckCircle2 };
    const now = new Date();
    const expiry = new Date(certificate.expires_at);
    const days = Math.ceil((expiry.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

    if (days < 0) return { label: 'Expired', color: 'bg-rose-500/10 text-rose-500 border-rose-500/20', icon: XCircle };
    if (days <= 7) return { label: `Expires in ${days}d`, color: 'bg-amber-500/10 text-amber-500 border-amber-500/20', icon: Clock };
    return { label: 'Active', color: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20', icon: CheckCircle2 };
  };

  // ============================================
  // LOADING STATE
  // ============================================

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-24 w-full" />
          ))}
        </div>
        <Skeleton className="h-12 w-full" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => (
            <Skeleton key={i} className="h-64 w-full" />
          ))}
        </div>
      </div>
    );
  }

  // ============================================
  // MAIN RENDER
  // ============================================

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
              My Certificates
            </h1>
            <p className="text-muted-foreground text-sm mt-1">
              View and manage your earned certificates • {stats.total} total
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setIsRefreshing(true);
                fetchCertificates();
                addSuccess('Certificates refreshed');
              }}
              disabled={isRefreshing}
              className="gap-2"
            >
              {isRefreshing ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <RefreshCw className="h-4 w-4" />
              )}
              Refresh
            </Button>
            <Link href="/academy">
              <Button className="gap-2 shadow-lg shadow-primary/20">
                <Sparkles className="h-4 w-4" />
                Browse Courses
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      {stats.total > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
          <StatsCard
            label="Total"
            value={stats.total}
            icon={<Award className="h-5 w-5 text-blue-500" />}
            color="bg-blue-500/10"
          />
          <StatsCard
            label="Active"
            value={stats.active}
            icon={<CheckCircle2 className="h-5 w-5 text-emerald-500" />}
            color="bg-emerald-500/10"
          />
          <StatsCard
            label="Expired"
            value={stats.expired}
            icon={<XCircle className="h-5 w-5 text-rose-500" />}
            color="bg-rose-500/10"
          />
          <StatsCard
            label="Expiring Soon"
            value={stats.expiringSoon}
            icon={<Clock className="h-5 w-5 text-amber-500" />}
            color="bg-amber-500/10"
          />
          <StatsCard
            label="Courses"
            value={stats.uniqueCourses}
            icon={<BookOpen className="h-5 w-5 text-purple-500" />}
            color="bg-purple-500/10"
          />
          <StatsCard
            label="Recent (30d)"
            value={stats.recentAwarded}
            icon={<Sparkles className="h-5 w-5 text-cyan-500" />}
            color="bg-cyan-500/10"
          />
        </div>
      )}

      {/* Filters */}
      <Card className="p-4 bg-background/60 backdrop-blur-xl border border-border/50">
        <div className="flex flex-col gap-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by course or certificate number..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 h-10 bg-background/50 border-border/60 rounded-xl focus:ring-2 focus:ring-primary/20"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            <div className="flex gap-2 flex-wrap">
              <Select value={filterStatus} onValueChange={setFilterStatus}>
                <SelectTrigger className="h-10 w-[150px] rounded-xl border-border/60 bg-background/50">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  {FILTER_OPTIONS.map((option) => {
                    const Icon = option.icon;
                    return (
                      <SelectItem key={option.value} value={option.value}>
                        <span className="flex items-center gap-2">
                          <Icon className="h-3.5 w-3.5" />
                          {option.label}
                        </span>
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>

              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="h-10 w-[150px] rounded-xl border-border/60 bg-background/50">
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

              <div className="flex gap-1">
                <Button
                  variant={viewMode === 'grid' ? 'default' : 'ghost'}
                  size="icon"
                  className="h-10 w-10 rounded-xl"
                  onClick={() => setViewMode('grid')}
                >
                  <Grid3X3 className="h-4 w-4" />
                </Button>
                <Button
                  variant={viewMode === 'list' ? 'default' : 'ghost'}
                  size="icon"
                  className="h-10 w-10 rounded-xl"
                  onClick={() => setViewMode('list')}
                >
                  <List className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>

          {/* Active Filters */}
          {(filterStatus !== 'all' || searchQuery) && (
            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-border/30">
              <span className="text-xs text-muted-foreground">Active filters:</span>
              {filterStatus !== 'all' && (
                <Badge variant="secondary" className="text-xs gap-1">
                  Status: {FILTER_OPTIONS.find(s => s.value === filterStatus)?.label}
                  <button onClick={() => setFilterStatus('all')}>
                    <X className="h-3 w-3 ml-1 hover:text-destructive" />
                  </button>
                </Badge>
              )}
              {searchQuery && (
                <Badge variant="secondary" className="text-xs gap-1">
                  Search: {searchQuery}
                  <button onClick={() => setSearchQuery('')}>
                    <X className="h-3 w-3 ml-1 hover:text-destructive" />
                  </button>
                </Badge>
              )}
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setFilterStatus('all');
                  setSearchQuery('');
                  setSortBy('newest');
                }}
                className="h-6 text-xs text-muted-foreground hover:text-foreground"
              >
                Clear all
              </Button>
            </div>
          )}
        </div>
      </Card>

      {/* Certificate List */}
      {filteredCertificates.length > 0 ? (
        viewMode === 'grid' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredCertificates.map((certificate) => (
              <CertificateCard
                key={certificate.id}
                certificate={certificate}
                onView={handleView}
                onShare={handleShare}
                onCopy={copyVerificationLink}
                onDownload={handleDownload}
              />
            ))}
          </div>
        ) : (
          <Card className="overflow-hidden bg-background/60 backdrop-blur-xl border border-border/50">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border/50 bg-muted/20">
                    <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                      Certificate
                    </th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                      Course
                    </th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                      Status
                    </th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                      Issued
                    </th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                      Expires
                    </th>
                    <th className="text-right px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filteredCertificates.map((certificate) => {
                    const status = getStatusInfo(certificate);
                    const StatusIcon = status.icon;
                    return (
                      <tr
                        key={certificate.id}
                        className="border-b border-border/30 hover:bg-muted/20 transition-colors"
                      >
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <Award className="h-4 w-4 text-amber-500" />
                            <span className="font-mono text-xs font-medium">
                              {certificate.certificate_number}
                            </span>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <Link
                            href={`/academy/${certificate.course_slug}`}
                            className="hover:text-primary transition-colors flex items-center gap-1"
                          >
                            {certificate.course_title}
                            <ExternalLink className="h-3 w-3 text-muted-foreground" />
                          </Link>
                        </td>
                        <td className="px-4 py-3">
                          <Badge className={cn("flex items-center gap-1", status.color)}>
                            <StatusIcon className="h-3 w-3" />
                            {status.label}
                          </Badge>
                        </td>
                        <td className="px-4 py-3 text-xs">
                          {format(new Date(certificate.issued_at), 'MMM d, yyyy')}
                        </td>
                        <td className="px-4 py-3 text-xs">
                          {certificate.expires_at
                            ? format(new Date(certificate.expires_at), 'MMM d, yyyy')
                            : 'Never'}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="flex items-center justify-end gap-1">
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-muted-foreground hover:text-primary"
                              onClick={() => handleView(certificate)}
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-muted-foreground hover:text-primary"
                              onClick={() => handleShare(certificate)}
                            >
                              <Share2 className="h-4 w-4" />
                            </Button>
                            {certificate.verification_url && (
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 text-muted-foreground hover:text-primary"
                                onClick={() => copyVerificationLink(certificate.verification_url!)}
                              >
                                <Copy className="h-4 w-4" />
                              </Button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <div className="px-4 py-3 border-t border-border/50 bg-muted/10">
              <div className="flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-muted-foreground">
                <span>
                  Showing {filteredCertificates.length} of {certificates.length} certificates
                </span>
                <span>
                  Last updated: {new Date().toLocaleTimeString()}
                </span>
              </div>
            </div>
          </Card>
        )
      ) : (
        <div className="text-center py-16 border rounded-xl bg-muted/10">
          <div className="flex flex-col items-center gap-3">
            <div className="h-16 w-16 rounded-full bg-muted/20 flex items-center justify-center">
              <Award className="h-8 w-8 text-muted-foreground/60" />
            </div>
            <h3 className="text-xl font-semibold">No certificates found</h3>
            <p className="text-sm text-muted-foreground max-w-md">
              {searchQuery || filterStatus !== 'all'
                ? 'Try adjusting your search or filters to see more results'
                : 'Complete a course and pass the exam to earn your first certificate!'}
            </p>
            {(searchQuery || filterStatus !== 'all') ? (
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setFilterStatus('all');
                  setSearchQuery('');
                }}
                className="mt-2"
              >
                Clear filters
              </Button>
            ) : (
              <Link href="/academy">
                <Button className="mt-2 gap-2">
                  <Sparkles className="h-4 w-4" />
                  Browse Courses
                </Button>
              </Link>
            )}
          </div>
        </div>
      )}

      {/* View Certificate Dialog */}
      <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
        <DialogContent className="sm:max-w-lg">
          {selectedCertificate && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <Award className="h-5 w-5 text-primary" />
                  Certificate Details
                </DialogTitle>
              </DialogHeader>

              <div className="space-y-4 py-4">
                {/* Certificate Preview */}
                <div className="p-6 text-center bg-gradient-to-br from-primary/5 via-background to-primary/5 rounded-xl border border-primary/20">
                  <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-3">
                    <Award className="h-8 w-8 text-primary" />
                  </div>
                  <h3 className="font-bold text-lg">{selectedCertificate.certificate_number}</h3>
                  <p className="text-sm text-muted-foreground">Certificate Number</p>
                  <div className="mt-2 flex items-center justify-center gap-2">
                    <Badge className={cn("flex items-center gap-1", getStatusInfo(selectedCertificate).color)}>
                      {(() => {
                        const StatusIcon = getStatusInfo(selectedCertificate).icon;
                        return <StatusIcon className="h-3 w-3" />;
                      })()}
                      {getStatusInfo(selectedCertificate).label}
                    </Badge>
                  </div>
                </div>

                <Separator />

                {/* Details */}
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-xs text-muted-foreground">Course</p>
                    <p className="font-medium">{selectedCertificate.course_title}</p>
                    {selectedCertificate.course_level && (
                      <Badge variant="outline" className="text-[10px] mt-0.5">
                        {selectedCertificate.course_level}
                      </Badge>
                    )}
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Status</p>
                    <Badge className={cn("flex items-center gap-1 mt-1", getStatusInfo(selectedCertificate).color)}>
                      {(() => {
                        const StatusIcon = getStatusInfo(selectedCertificate).icon;
                        return <StatusIcon className="h-3 w-3" />;
                      })()}
                      {getStatusInfo(selectedCertificate).label}
                    </Badge>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Issued</p>
                    <p className="font-medium">
                      {format(new Date(selectedCertificate.issued_at), 'MMMM d, yyyy')}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {formatDistanceToNow(new Date(selectedCertificate.issued_at), { addSuffix: true })}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Expires</p>
                    <p className="font-medium">
                      {selectedCertificate.expires_at
                        ? format(new Date(selectedCertificate.expires_at), 'MMMM d, yyyy')
                        : 'Never'}
                    </p>
                    {selectedCertificate.expires_at && (
                      <p className="text-xs text-muted-foreground">
                        {formatDistanceToNow(new Date(selectedCertificate.expires_at), { addSuffix: true })}
                      </p>
                    )}
                  </div>
                </div>

                <Separator />

                {/* Actions */}
                <div className="flex flex-col gap-2">
                  <Link href={`/academy/certificate/verify/${selectedCertificate.certificate_number}`} target="_blank">
                    <Button variant="outline" className="w-full gap-2">
                      <ExternalLink className="h-4 w-4" />
                      View Public Verification
                    </Button>
                  </Link>
                  {selectedCertificate.verification_url && (
                    <Button
                      variant="outline"
                      className="w-full gap-2"
                      onClick={() => {
                        copyVerificationLink(selectedCertificate.verification_url!);
                        addSuccess('Verification link copied');
                      }}
                    >
                      <Copy className="h-4 w-4" />
                      Copy Verification Link
                    </Button>
                  )}
                  <Button
                    variant="outline"
                    className="w-full gap-2"
                    onClick={() => {
                      handleShare(selectedCertificate);
                      setIsViewDialogOpen(false);
                    }}
                  >
                    <Share2 className="h-4 w-4" />
                    Share Certificate
                  </Button>
                </div>
              </div>

              <DialogFooter>
                <Button variant="outline" onClick={() => setIsViewDialogOpen(false)}>
                  Close
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Share Dialog */}
      <Dialog open={isShareDialogOpen} onOpenChange={setIsShareDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Share2 className="h-5 w-5 text-primary" />
              Share Certificate
            </DialogTitle>
            <DialogDescription>
              Share your achievement with the world!
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="p-3 bg-muted/20 rounded-lg border border-border/50">
              <p className="text-xs text-muted-foreground mb-1">Verification Link</p>
              <div className="flex items-center gap-2">
                <p className="text-sm font-mono truncate flex-1">{shareUrl}</p>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 flex-shrink-0"
                  onClick={() => {
                    copyVerificationLink(shareUrl);
                    addSuccess('Link copied');
                  }}
                >
                  {copiedLink ? (
                    <Check className="h-4 w-4 text-emerald-500" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <Button
                variant="outline"
                className="gap-2"
                onClick={() => window.open(getShareLink('linkedin'), '_blank')}
              >
                <FaLinkedin className="h-4 w-4 text-blue-600" />
                LinkedIn
              </Button>
              <Button
                variant="outline"
                className="gap-2"
                onClick={() => window.open(getShareLink('twitter'), '_blank')}
              >
                <FaTwitter className="h-4 w-4 text-sky-500" />
                Twitter
              </Button>
              <Button
                variant="outline"
                className="gap-2"
                onClick={() => window.open(getShareLink('facebook'), '_blank')}
              >
                <FaFacebook className="h-4 w-4 text-blue-600" />
                Facebook
              </Button>
              <Button
                variant="outline"
                className="gap-2"
                onClick={() => window.open(getShareLink('email'), '_blank')}
              >
                <Mail className="h-4 w-4 text-muted-foreground" />
                Email
              </Button>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsShareDialogOpen(false)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// =============================================
// ✅ FIX: MAIN EXPORT WITH ERROR BOUNDARY
// =============================================

export default function MyCertificatesPage() {
  return (
    <ErrorBoundary 
      variant="hero"
      showReport={true}
      onError={(error, errorInfo) => {
        console.error('Certificates page error:', error);
        if (typeof window !== 'undefined' && process.env.NODE_ENV === 'production') {
          // Send to error tracking
        }
      }}
      onReset={() => {
        window.location.reload();
      }}
    >
      <CertificatesContent />
    </ErrorBoundary>
  );
}