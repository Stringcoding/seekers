// app/(admin)/admin/academy/certificates/page.tsx

'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Award,
  Search,
  Plus,
  Eye,
  Download,
  Trash2,
  X,
  Loader2,
  RefreshCw,
  MoreVertical,
  Calendar,
  User,
  Mail,
  CheckCircle2,
  AlertCircle,
  Filter,
  ChevronDown,
  ChevronUp,
  FileText,
  ExternalLink,
  Copy,
  QrCode,
  Sparkles,
  Users,
  BookOpen,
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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils/cn';
import { createClient } from '@/lib/supabase/client';
import { useToast } from '@/providers/toast-provider';
import { useAuth } from '@/providers/auth-provider';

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
  created_at: string;
  user_name?: string;
  user_email?: string;
  course_title?: string;
  course_slug?: string;
}

interface Course {
  id: string;
  title: string;
  slug: string;
}

interface Stats {
  total: number;
  issued_this_month: number;
  expired: number;
  unique_users: number;
}

// =============================================
// CONSTANTS
// =============================================

const STATUS_OPTIONS = [
  { value: 'all', label: 'All Certificates' },
  { value: 'active', label: 'Active' },
  { value: 'expired', label: 'Expired' },
];

const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest First' },
  { value: 'oldest', label: 'Oldest First' },
  { value: 'user', label: 'By User' },
  { value: 'course', label: 'By Course' },
];

const ITEMS_PER_PAGE = 10;

// =============================================
// COMPONENT
// =============================================

export default function AdminCertificatesPage() {
  const router = useRouter();
  const { user, isAdmin, loading: authLoading } = useAuth();
  const { addError, addSuccess } = useToast();
  const supabase = createClient();

  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState('newest');
  const [courseFilter, setCourseFilter] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [certificateToDelete, setCertificateToDelete] = useState<Certificate | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isIssuingDialogOpen, setIsIssuingDialogOpen] = useState(false);
  const [isIssuing, setIsIssuing] = useState(false);
  const [issueFormData, setIssueFormData] = useState({
    user_id: '',
    course_id: '',
  });
  const [users, setUsers] = useState<{ id: string; full_name: string; email: string }[]>([]);
  const [selectedCertificate, setSelectedCertificate] = useState<Certificate | null>(null);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [filterOpen, setFilterOpen] = useState(false);
  const [isCopied, setIsCopied] = useState(false);

  // Check admin access
  useEffect(() => {
    if (!authLoading && !isAdmin) {
      router.push('/');
      addError('Access denied. Admin privileges required.');
    }
  }, [user, authLoading, isAdmin, router, addError]);

  // ============================================
  // FETCH CERTIFICATES
  // ============================================

  const fetchCertificates = useCallback(async () => {
    if (!isAdmin) return;

    setIsLoading(true);

    try {
      let query = supabase
        .from('academy_certificates')
        .select(`
          *,
          profiles:user_id (full_name, email),
          courses:course_id (title, slug)
        `, { count: 'exact' });

      // Search
      if (searchQuery) {
        query = query.or(
          `profiles.full_name.ilike.%${searchQuery}%,` +
          `profiles.email.ilike.%${searchQuery}%,` +
          `courses.title.ilike.%${searchQuery}%,` +
          `certificate_number.ilike.%${searchQuery}%`
        );
      }

      // Status filter
      if (statusFilter === 'active') {
        query = query.is('expires_at', null).or(`expires_at.gt.${new Date().toISOString()}`);
      } else if (statusFilter === 'expired') {
        query = query.not('expires_at', 'is', null).lt('expires_at', new Date().toISOString());
      }

      // Course filter
      if (courseFilter !== 'all') {
        query = query.eq('course_id', courseFilter);
      }

      // Sort
      switch (sortBy) {
        case 'newest':
          query = query.order('issued_at', { ascending: false });
          break;
        case 'oldest':
          query = query.order('issued_at', { ascending: true });
          break;
        case 'user':
          query = query.order('profiles.full_name', { ascending: true });
          break;
        case 'course':
          query = query.order('courses.title', { ascending: true });
          break;
        default:
          query = query.order('issued_at', { ascending: false });
      }

      // Pagination
      const from = (currentPage - 1) * ITEMS_PER_PAGE;
      const to = from + ITEMS_PER_PAGE - 1;
      query = query.range(from, to);

      const { data, error, count } = await query;

      if (error) throw error;

      // Transform data
      const transformedCertificates: Certificate[] = (data || []).map((item: any) => ({
        ...item,
        user_name: item.profiles?.full_name || 'Unknown User',
        user_email: item.profiles?.email || '',
        course_title: item.courses?.title || 'Unknown Course',
        course_slug: item.courses?.slug || '',
      }));

      setCertificates(transformedCertificates);
      setTotalCount(count || 0);

    } catch (error: any) {
      console.error('Error fetching certificates:', error);
      addError('Failed to load certificates');
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [isAdmin, supabase, addError, searchQuery, statusFilter, courseFilter, sortBy, currentPage]);

  // ============================================
  // FETCH STATS
  // ============================================

  const fetchStats = useCallback(async () => {
    if (!isAdmin) return;

    try {
      const { data, error } = await supabase
        .from('academy_certificates')
        .select('issued_at, expires_at, user_id');

      if (error) throw error;

      const total = data.length;
      const now = new Date();
      const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
      
      const issued_this_month = data.filter(c => 
        new Date(c.issued_at) >= monthStart
      ).length;

      const expired = data.filter(c => 
        c.expires_at && new Date(c.expires_at) < now
      ).length;

      const unique_users = new Set(data.map(c => c.user_id)).size;

      setStats({
        total,
        issued_this_month,
        expired,
        unique_users,
      });

    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  }, [isAdmin, supabase]);

  // ============================================
  // FETCH COURSES AND USERS
  // ============================================

  const fetchCourses = useCallback(async () => {
    if (!isAdmin) return;

    try {
      const { data, error } = await supabase
        .from('academy_courses')
        .select('id, title, slug')
        .eq('is_published', true)
        .order('title');

      if (error) throw error;

      setCourses(data || []);
    } catch (error) {
      console.error('Error fetching courses:', error);
    }
  }, [isAdmin, supabase]);

  const fetchUsers = useCallback(async () => {
    if (!isAdmin) return;

    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('id, full_name, email')
        .order('full_name');

      if (error) throw error;

      setUsers(data || []);
    } catch (error) {
      console.error('Error fetching users:', error);
    }
  }, [isAdmin, supabase]);

  useEffect(() => {
    if (isAdmin) {
      fetchCertificates();
      fetchStats();
      fetchCourses();
      fetchUsers();
    }
  }, [isAdmin, fetchCertificates, fetchStats, fetchCourses, fetchUsers]);

  // Reset page on filter change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, statusFilter, courseFilter, sortBy]);

  // ============================================
  // ISSUE CERTIFICATE
  // ============================================

  const handleIssueCertificate = async () => {
    if (!issueFormData.user_id || !issueFormData.course_id) {
      addError('Please select both a user and a course');
      return;
    }

    setIsIssuing(true);

    try {
      // Check if certificate already exists
      const { data: existing } = await supabase
        .from('academy_certificates')
        .select('id')
        .eq('user_id', issueFormData.user_id)
        .eq('course_id', issueFormData.course_id)
        .single();

      if (existing) {
        addError('This user already has a certificate for this course');
        setIsIssuing(false);
        return;
      }

      // Generate certificate number
      const timestamp = Date.now().toString(36).toUpperCase();
      const random = Math.random().toString(36).substring(2, 6).toUpperCase();
      const certificateNumber = `AIS-${timestamp.slice(-4)}-${random}`;

      // Generate verification URL
      const verificationUrl = `${window.location.origin}/academy/certificate/verify/${certificateNumber}`;

      const { error } = await supabase
        .from('academy_certificates')
        .insert({
          user_id: issueFormData.user_id,
          course_id: issueFormData.course_id,
          certificate_number: certificateNumber,
          issued_at: new Date().toISOString(),
          expires_at: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString(), // 3 months
          verification_url: verificationUrl,
        });

      if (error) throw error;

      addSuccess(`Certificate issued successfully!`);
      setIsIssuingDialogOpen(false);
      setIssueFormData({ user_id: '', course_id: '' });
      fetchCertificates();
      fetchStats();

    } catch (error: any) {
      console.error('Error issuing certificate:', error);
      addError('Failed to issue certificate');
    } finally {
      setIsIssuing(false);
    }
  };

  // ============================================
  // DELETE CERTIFICATE
  // ============================================

  const handleDeleteCertificate = async () => {
    if (!certificateToDelete) return;

    setIsDeleting(true);

    try {
      const { error } = await supabase
        .from('academy_certificates')
        .delete()
        .eq('id', certificateToDelete.id);

      if (error) throw error;

      addSuccess('Certificate deleted successfully');
      setDeleteDialogOpen(false);
      setCertificateToDelete(null);
      fetchCertificates();
      fetchStats();

    } catch (error: any) {
      console.error('Error deleting certificate:', error);
      addError('Failed to delete certificate');
    } finally {
      setIsDeleting(false);
    }
  };

  // ============================================
  // COPY VERIFICATION URL
  // ============================================

  const copyVerificationUrl = async (url: string) => {
    await navigator.clipboard.writeText(url);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
    addSuccess('Verification URL copied to clipboard');
  };

  // ============================================
  // GET STATUS BADGE
  // ============================================

  const getStatusBadge = (certificate: Certificate) => {
    const now = new Date();
    const expiresAt = certificate.expires_at ? new Date(certificate.expires_at) : null;

    if (expiresAt && expiresAt < now) {
      return <Badge variant="destructive" className="text-xs">Expired</Badge>;
    }
    
    return (
      <Badge className="bg-emerald-500/10 text-emerald-500 border-emerald-500/20 text-xs">
        <CheckCircle2 className="h-3 w-3 mr-1" />
        Active
      </Badge>
    );
  };

  // ============================================
  // GET TIME AGO
  // ============================================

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

  if (isLoading || authLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-10 w-32" />
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-24 w-full" />
          ))}
        </div>
        <div className="flex gap-4">
          <Skeleton className="h-10 flex-1" />
          <Skeleton className="h-10 w-32" />
        </div>
        <div className="space-y-4">
          {[...Array(5)].map((_, i) => (
            <Skeleton key={i} className="h-16 w-full" />
          ))}
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return null;
  }

  // ============================================
  // MAIN RENDER
  // ============================================

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Certificates</h1>
          <p className="text-muted-foreground text-sm">
            Manage course certificates • {totalCount} total certificates
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setIsRefreshing(true);
              fetchCertificates();
              fetchStats();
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
          <Button onClick={() => setIsIssuingDialogOpen(true)} className="gap-2">
            <Plus className="h-4 w-4" />
            Issue Certificate
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="p-4 bg-background/60 backdrop-blur-xl border border-border/50">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Total Issued</p>
                <p className="text-2xl font-bold">{stats.total}</p>
              </div>
              <Award className="h-8 w-8 text-muted-foreground/60" />
            </div>
          </Card>
          <Card className="p-4 bg-emerald-500/5 border-emerald-500/20">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Issued This Month</p>
                <p className="text-2xl font-bold text-emerald-500">{stats.issued_this_month}</p>
              </div>
              <Sparkles className="h-8 w-8 text-emerald-500/60" />
            </div>
          </Card>
          <Card className="p-4 bg-rose-500/5 border-rose-500/20">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Expired</p>
                <p className="text-2xl font-bold text-rose-500">{stats.expired}</p>
              </div>
              <AlertCircle className="h-8 w-8 text-rose-500/60" />
            </div>
          </Card>
          <Card className="p-4 bg-blue-500/5 border-blue-500/20">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Unique Users</p>
                <p className="text-2xl font-bold text-blue-500">{stats.unique_users}</p>
              </div>
              <Users className="h-8 w-8 text-blue-500/60" />
            </div>
          </Card>
        </div>
      )}

      {/* Filters */}
      <Card className="p-4 bg-background/60 backdrop-blur-xl border border-border/50">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by user, email, course, or certificate number..."
              value={searchQuery}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchQuery(e.target.value)}
              className="pl-9 h-10 bg-background/50 border-border/60 rounded-xl"
            />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="h-10 w-[150px] rounded-xl border-border/60 bg-background/50">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              {STATUS_OPTIONS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={courseFilter} onValueChange={setCourseFilter}>
            <SelectTrigger className="h-10 w-[150px] rounded-xl border-border/60 bg-background/50">
              <SelectValue placeholder="Course" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Courses</SelectItem>
              {courses.map((course) => (
                <SelectItem key={course.id} value={course.id}>
                  {course.title}
                </SelectItem>
              ))}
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
        </div>
      </Card>

      {/* Certificates Table */}
      <Card className="overflow-hidden bg-background/60 backdrop-blur-xl border border-border/50">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border/50 bg-muted/20">
                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Certificate
                </th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  User / Course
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
              {certificates.length > 0 ? (
                certificates.map((certificate) => (
                  <tr
                    key={certificate.id}
                    className="border-b border-border/30 hover:bg-muted/20 transition-colors"
                  >
                    <td className="px-4 py-3">
                      <div>
                        <div className="font-mono text-xs font-medium">
                          {certificate.certificate_number}
                        </div>
                        <div className="text-xs text-muted-foreground mt-0.5">
                          <span className="flex items-center gap-1">
                            <QrCode className="h-3 w-3" />
                            <button
                              onClick={() => copyVerificationUrl(certificate.verification_url || '')}
                              className="hover:text-primary transition-colors"
                            >
                              Verify
                            </button>
                          </span>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div>
                        <div className="font-medium">{certificate.user_name}</div>
                        <div className="text-xs text-muted-foreground">{certificate.user_email}</div>
                        <div className="text-xs text-primary mt-0.5">
                          {certificate.course_title}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      {getStatusBadge(certificate)}
                    </td>
                    <td className="px-4 py-3">
                      <div>
                        <div className="text-sm">{getTimeAgo(certificate.issued_at)}</div>
                        <div className="text-xs text-muted-foreground">
                          {new Date(certificate.issued_at).toLocaleDateString()}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      {certificate.expires_at ? (
                        <div>
                          <div className="text-sm">
                            {new Date(certificate.expires_at).toLocaleDateString()}
                          </div>
                          <div className="text-xs text-muted-foreground">
                            {getTimeAgo(certificate.expires_at)}
                          </div>
                        </div>
                      ) : (
                        <span className="text-xs text-muted-foreground">Never</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-muted-foreground hover:text-primary"
                          onClick={() => {
                            setSelectedCertificate(certificate);
                            setIsViewDialogOpen(true);
                          }}
                          title="View certificate"
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Link
                          href={`/academy/certificate/verify/${certificate.certificate_number}`}
                          target="_blank"
                        >
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-muted-foreground hover:text-primary"
                            title="View on site"
                          >
                            <ExternalLink className="h-4 w-4" />
                          </Button>
                        </Link>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-muted-foreground hover:text-primary"
                          onClick={() => copyVerificationUrl(certificate.verification_url || '')}
                          title="Copy verification URL"
                        >
                          <Copy className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-muted-foreground hover:text-destructive"
                          onClick={() => {
                            setCertificateToDelete(certificate);
                            setDeleteDialogOpen(true);
                          }}
                          title="Delete"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="px-4 py-12 text-center">
                    <div className="flex flex-col items-center gap-2">
                      <Award className="h-8 w-8 text-muted-foreground/60" />
                      <p className="text-sm font-medium">No certificates found</p>
                      <p className="text-xs text-muted-foreground">
                        {searchQuery ? 'Try adjusting your search' : 'Issue certificates to students'}
                      </p>
                      {!searchQuery && (
                        <Button
                          size="sm"
                          onClick={() => setIsIssuingDialogOpen(true)}
                          className="mt-2 gap-2"
                        >
                          <Plus className="h-4 w-4" />
                          Issue Certificate
                        </Button>
                      )}
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="px-4 py-3 border-t border-border/50 bg-muted/10">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>
              Showing <span className="font-semibold text-foreground">{certificates.length}</span> of{' '}
              <span className="font-semibold text-foreground">{totalCount}</span> certificates
            </span>
            <span>
              Last updated: {new Date().toLocaleTimeString()}
            </span>
          </div>
        </div>
      </Card>

      {/* Pagination */}
      {totalCount > ITEMS_PER_PAGE && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            Showing {(currentPage - 1) * ITEMS_PER_PAGE + 1} to{' '}
            {Math.min(currentPage * ITEMS_PER_PAGE, totalCount)} of {totalCount} certificates
          </p>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              disabled={currentPage === 1}
            >
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage(p => p + 1)}
              disabled={currentPage * ITEMS_PER_PAGE >= totalCount}
            >
              Next
            </Button>
          </div>
        </div>
      )}

      {/* Issue Certificate Dialog */}
      <Dialog open={isIssuingDialogOpen} onOpenChange={setIsIssuingDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Issue Certificate</DialogTitle>
            <DialogDescription>
              Issue a certificate to a user who has completed a course.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label className="text-sm font-semibold">User</Label>
              <Select
                value={issueFormData.user_id}
                onValueChange={(value) => setIssueFormData(prev => ({ ...prev, user_id: value }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select a user..." />
                </SelectTrigger>
                <SelectContent>
                  {users.map((user) => (
                    <SelectItem key={user.id} value={user.id}>
                      {user.full_name || user.email} ({user.email})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label className="text-sm font-semibold">Course</Label>
              <Select
                value={issueFormData.course_id}
                onValueChange={(value) => setIssueFormData(prev => ({ ...prev, course_id: value }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select a course..." />
                </SelectTrigger>
                <SelectContent>
                  {courses.map((course) => (
                    <SelectItem key={course.id} value={course.id}>
                      {course.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="text-xs text-muted-foreground bg-muted/30 p-3 rounded-lg">
              <AlertCircle className="h-3.5 w-3.5 inline mr-1 text-primary" />
              The certificate will be valid for 3 months from the date of issue.
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsIssuingDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleIssueCertificate} disabled={isIssuing}>
              {isIssuing ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Issuing...
                </>
              ) : (
                <>
                  <Award className="h-4 w-4 mr-2" />
                  Issue Certificate
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Certificate</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete the certificate for "{certificateToDelete?.user_name}" in "{certificateToDelete?.course_title}"? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleDeleteCertificate}
              disabled={isDeleting}
            >
              {isDeleting ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Deleting...
                </>
              ) : (
                <>
                  <Trash2 className="h-4 w-4 mr-2" />
                  Delete Certificate
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* View Certificate Dialog */}
      <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
        <DialogContent className="max-w-md">
          {selectedCertificate && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <Award className="h-5 w-5 text-primary" />
                  Certificate Details
                </DialogTitle>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="p-6 text-center bg-gradient-to-br from-primary/5 via-background to-primary/5 rounded-lg border border-primary/20">
                  <Award className="h-16 w-16 text-primary mx-auto mb-4" />
                  <h3 className="font-bold text-lg">{selectedCertificate.certificate_number}</h3>
                  <p className="text-sm text-muted-foreground">Certificate Number</p>
                </div>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <p className="text-xs text-muted-foreground">User</p>
                    <p className="font-medium">{selectedCertificate.user_name}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Email</p>
                    <p className="font-medium">{selectedCertificate.user_email}</p>
                  </div>
                  <div className="col-span-2">
                    <p className="text-xs text-muted-foreground">Course</p>
                    <p className="font-medium">{selectedCertificate.course_title}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Issued</p>
                    <p className="font-medium">
                      {new Date(selectedCertificate.issued_at).toLocaleDateString()}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Status</p>
                    {getStatusBadge(selectedCertificate)}
                  </div>
                </div>
                <div className="flex flex-col gap-2 pt-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full gap-2"
                    onClick={() => copyVerificationUrl(selectedCertificate.verification_url || '')}
                  >
                    <Copy className="h-4 w-4" />
                    Copy Verification URL
                  </Button>
                  <Link
                    href={`/academy/certificate/verify/${selectedCertificate.certificate_number}`}
                    target="_blank"
                    className="w-full"
                  >
                    <Button variant="outline" size="sm" className="w-full gap-2">
                      <ExternalLink className="h-4 w-4" />
                      View on Site
                    </Button>
                  </Link>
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
    </div>
  );
}