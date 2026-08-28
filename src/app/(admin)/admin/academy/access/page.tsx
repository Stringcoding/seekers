'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Edit,
  Loader2,
  Lock,
  Plus,
  Progress as _Progress,
  RefreshCw,
  Save,
  Search,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Target,
  Trash2,
  Unlock,
  Users,
  X,
  XCircle,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { Progress } from '@/components/ui/progress';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { cn } from '@/lib/utils/cn';
import { createClient } from '@/lib/supabase/client';
import { useToast } from '@/providers/toast-provider';
import { useAuth } from '@/providers/auth-provider';
import { ErrorBoundary } from '@/components/shared/error-boundary';

const supabase = createClient();

// =============================================
// TYPES
// =============================================

type ResourceType = 'exam' | 'course' | 'practice';
type ResourceTypeFilter = 'all' | ResourceType;

interface Entitlement {
  id: string;
  user_id: string;
  resource_type: ResourceType;
  resource_id: string;
  included_attempts: number;
  used_attempts: number;
  is_active: boolean;
  expires_at: string | null;
  created_at: string;
  updated_at: string;
  user?: {
    id: string;
    full_name: string;
    email: string;
    avatar_url: string | null;
  };
  resource?: {
    id: string;
    title: string;
    slug: string;
    description?: string;
    is_free?: boolean;
    price?: number;
    status?: string;
  };
}

interface User {
  id: string;
  full_name: string;
  email: string;
  avatar_url: string | null;
  role?: string;
}

interface Resource {
  id: string;
  title: string;
  slug: string;
  type: ResourceType;
  status?: string;
  is_free?: boolean;
  price?: number;
}

interface Stats {
  total_entitlements: number;
  active_entitlements: number;
  expired_entitlements: number;
  total_users: number;
  total_exams: number;
  total_courses: number;
}

// =============================================
// CONSTANTS
// =============================================

const RESOURCE_TYPES = [
  { value: 'all' as const, label: 'All Resources' },
  { value: 'exam' as const, label: 'Assessments' },
  { value: 'course' as const, label: 'Courses' },
  { value: 'practice' as const, label: 'Practice' },
];

const RESOURCE_TYPE_LABELS: Record<ResourceType, string> = {
  exam: 'Assessment',
  course: 'Course',
  practice: 'Practice',
};

const RESOURCE_TYPE_ICONS = {
  exam: Target,
  course: BookOpen,
  practice: Sparkles,
};

const ITEMS_PER_PAGE = 15;

// =============================================
// UTILITY FUNCTIONS
// =============================================

const formatDate = (dateString: string | null): string => {
  if (!dateString) return 'Never';

  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const getInitials = (name: string): string => {
  if (!name) return '?';

  return name
    .split(' ')
    .map((word) => word[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
};

// =============================================
// MAIN COMPONENT
// =============================================

function AdminAccessContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { addError, addSuccess } = useToast();
  const { isAdmin } = useAuth();

  // ============================================
  // STATE
  // ============================================

  const [entitlements, setEntitlements] = useState<Entitlement[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [resources, setResources] = useState<Resource[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const [searchQuery, setSearchQuery] = useState(
    searchParams?.get('q') || '',
  );

  const [resourceTypeFilter, setResourceTypeFilter] =
    useState<ResourceTypeFilter>(
      (searchParams?.get('type') as ResourceTypeFilter) || 'all',
    );

  const [statusFilter, setStatusFilter] = useState(
    searchParams?.get('status') || 'all',
  );

  const [currentPage, setCurrentPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  // ============================================
  // DIALOG STATE
  // ============================================

  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

  const [selectedEntitlement, setSelectedEntitlement] =
    useState<Entitlement | null>(null);

  const [selectedUser, setSelectedUser] = useState('');
  const [selectedResource, setSelectedResource] = useState('');

  const [selectedResourceType, setSelectedResourceType] =
    useState<ResourceType>('exam');

  const [includedAttempts, setIncludedAttempts] = useState<number>(999);
  const [expiresAt, setExpiresAt] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isResettingPage = useRef(false);

  // ============================================
  // ADMIN ACCESS CHECK
  // ============================================

  useEffect(() => {
    if (!isAdmin) {
      router.push('/');
      addError('Access denied. Admin privileges required.');
    }
  }, [isAdmin, router, addError]);

  // ============================================
  // LOAD DATA
  // ============================================

  useEffect(() => {
    if (!isAdmin) return;

    let cancelled = false;

    const loadData = async () => {
      try {
        // 1. Fetch entitlements
        let entitlementQuery = supabase
          .from('academy_entitlements')
          .select(
            `
              *,
              profiles!user_id (
                id,
                full_name,
                email,
                avatar_url
              )
            `,
            { count: 'exact' },
          )
          .order('created_at', { ascending: false });

        // Apply search filter
        if (searchQuery) {
          const queryText = searchQuery.toLowerCase();

          entitlementQuery = entitlementQuery.or(
            `profiles.full_name.ilike.%${queryText}%,` +
              `profiles.email.ilike.%${queryText}%`,
          );
        }

        // Apply resource type filter
        if (resourceTypeFilter !== 'all') {
          entitlementQuery = entitlementQuery.eq(
            'resource_type',
            resourceTypeFilter,
          );
        }

        // Apply status filter
        if (statusFilter === 'active') {
          entitlementQuery = entitlementQuery.eq('is_active', true);
        } else if (statusFilter === 'expired') {
          entitlementQuery = entitlementQuery.eq('is_active', false);
        }

        // Pagination
        const from = (currentPage - 1) * ITEMS_PER_PAGE;
        const to = from + ITEMS_PER_PAGE - 1;

        entitlementQuery = entitlementQuery.range(from, to);

        const {
          data: entitlementData,
          error: entitlementError,
          count,
        } = await entitlementQuery;

        if (cancelled) return;

        if (entitlementError) {
          throw entitlementError;
        }

        // Fetch resource details for each entitlement
        const enrichedEntitlements = await Promise.all(
          (entitlementData || []).map(async (ent: any) => {
            let resource = null;

            const table =
              ent.resource_type === 'exam'
                ? 'academy_exams'
                : ent.resource_type === 'course'
                  ? 'academy_courses'
                  : 'academy_exams';

            const { data: resourceData } = await supabase
              .from(table)
              .select(
                'id, title, slug, description, is_free, price, status',
              )
              .eq('id', ent.resource_id)
              .maybeSingle();

            if (resourceData) {
              resource = {
                ...resourceData,
                type: ent.resource_type,
              };
            }

            return {
              ...ent,
              user: ent.profiles || null,
              resource: resource || null,
            };
          }),
        );

        setEntitlements(enrichedEntitlements);
        setTotalCount(count || 0);

        // 2. Fetch users for dropdown
        const { data: userData, error: userError } = await supabase
          .from('profiles')
          .select('id, full_name, email, avatar_url, role')
          .order('full_name', { ascending: true });

        if (userError) {
          throw userError;
        }

        setUsers(userData || []);

        // 3. Fetch resources for dropdown
        const { data: examData } = await supabase
          .from('academy_exams')
          .select('id, title, slug, status, is_free, price')
          .eq('status', 'published')
          .order('title', { ascending: true });

        const { data: courseData } = await supabase
          .from('academy_courses')
          .select('id, title, slug, status, is_free, price')
          .eq('status', 'published')
          .order('title', { ascending: true });

        const allResources: Resource[] = [
          ...(examData || []).map((resource) => ({
            ...resource,
            type: 'exam' as const,
          })),

          ...(courseData || []).map((resource) => ({
            ...resource,
            type: 'course' as const,
          })),

          // Practice resources use academy exams
          ...(examData || []).map((resource) => ({
            ...resource,
            type: 'practice' as const,
          })),
        ];

        setResources(allResources);

        // 4. Calculate stats
        const { data: allEntitlements } = await supabase
          .from('academy_entitlements')
          .select('is_active, resource_type');

        const total = allEntitlements?.length || 0;
        const active =
          allEntitlements?.filter((entitlement) => entitlement.is_active)
            .length || 0;
        const expired =
          allEntitlements?.filter((entitlement) => !entitlement.is_active)
            .length || 0;

        const { data: allUsers } = await supabase
          .from('profiles')
          .select('id', { count: 'exact' });

        const { data: allExams } = await supabase
          .from('academy_exams')
          .select('id', { count: 'exact' })
          .eq('status', 'published');

        const { data: allCourses } = await supabase
          .from('academy_courses')
          .select('id', { count: 'exact' })
          .eq('status', 'published');

        setStats({
          total_entitlements: total,
          active_entitlements: active,
          expired_entitlements: expired,
          total_users: allUsers?.length || 0,
          total_exams: allExams?.length || 0,
          total_courses: allCourses?.length || 0,
        });
      } catch (error) {
        if (!cancelled) {
          console.error('Error loading data:', error);
          addError('Failed to load access data');
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
          isResettingPage.current = false;
        }
      }
    };

    void loadData();

    return () => {
      cancelled = true;
    };
  }, [
    isAdmin,
    addError,
    searchQuery,
    resourceTypeFilter,
    statusFilter,
    currentPage,
  ]);

  // ============================================
  // RESET PAGE WHEN FILTERS CHANGE
  // ============================================

  useEffect(() => {
    if (isAdmin && !isResettingPage.current) {
      isResettingPage.current = true;
      setCurrentPage(1);
    }
  }, [isAdmin, searchQuery, resourceTypeFilter, statusFilter]);

  // ============================================
  // HANDLERS
  // ============================================

  const handleCreateEntitlement = async () => {
    if (!selectedUser || !selectedResource) {
      addError('Please select a user and a resource');
      return;
    }

    setIsSubmitting(true);

    try {
      const { error } = await supabase
        .from('academy_entitlements')
        .insert({
          user_id: selectedUser,
          resource_type: selectedResourceType,
          resource_id: selectedResource,
          included_attempts: includedAttempts,
          used_attempts: 0,
          is_active: true,
          expires_at: expiresAt || null,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        })
        .select()
        .single();

      if (error) {
        throw error;
      }

      addSuccess('Access granted successfully!');
      setCreateDialogOpen(false);
      resetForm();
      setIsLoading(true);
    } catch (error: any) {
      console.error('Error creating entitlement:', error);
      addError(error.message || 'Failed to grant access');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdateEntitlement = async () => {
    if (!selectedEntitlement) return;

    setIsSubmitting(true);

    try {
      const { error } = await supabase
        .from('academy_entitlements')
        .update({
          included_attempts: includedAttempts,
          is_active: true,
          expires_at: expiresAt || null,
          updated_at: new Date().toISOString(),
        })
        .eq('id', selectedEntitlement.id);

      if (error) {
        throw error;
      }

      addSuccess('Access updated successfully!');
      setEditDialogOpen(false);
      resetForm();
      setIsLoading(true);
    } catch (error: any) {
      console.error('Error updating entitlement:', error);
      addError(error.message || 'Failed to update access');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteEntitlement = async () => {
    if (!selectedEntitlement) return;

    setIsSubmitting(true);

    try {
      const { error } = await supabase
        .from('academy_entitlements')
        .delete()
        .eq('id', selectedEntitlement.id);

      if (error) {
        throw error;
      }

      addSuccess('Access revoked successfully!');
      setDeleteDialogOpen(false);
      resetForm();
      setIsLoading(true);
    } catch (error: any) {
      console.error('Error deleting entitlement:', error);
      addError(error.message || 'Failed to revoke access');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggleStatus = async (entitlement: Entitlement) => {
    try {
      const { error } = await supabase
        .from('academy_entitlements')
        .update({
          is_active: !entitlement.is_active,
          updated_at: new Date().toISOString(),
        })
        .eq('id', entitlement.id);

      if (error) {
        throw error;
      }

      addSuccess(
        `Access ${
          entitlement.is_active ? 'suspended' : 'activated'
        } successfully!`,
      );

      setIsLoading(true);
    } catch (error: any) {
      console.error('Error toggling status:', error);
      addError(error.message || 'Failed to toggle status');
    }
  };

  const resetForm = () => {
    setSelectedUser('');
    setSelectedResource('');
    setSelectedResourceType('exam');
    setIncludedAttempts(999);
    setExpiresAt('');
    setSelectedEntitlement(null);
  };

  const openEditDialog = (entitlement: Entitlement) => {
    setSelectedEntitlement(entitlement);
    setSelectedUser(entitlement.user_id);
    setSelectedResource(entitlement.resource_id);
    setSelectedResourceType(entitlement.resource_type);
    setIncludedAttempts(entitlement.included_attempts);
    setExpiresAt(entitlement.expires_at || '');
    setEditDialogOpen(true);
  };

  const openDeleteDialog = (entitlement: Entitlement) => {
    setSelectedEntitlement(entitlement);
    setDeleteDialogOpen(true);
  };

  const clearFilters = () => {
    setSearchQuery('');
    setResourceTypeFilter('all');
    setStatusFilter('all');
  };

  // ============================================
  // ADMIN ACCESS CHECK
  // ============================================

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="h-20 w-20 rounded-full bg-muted/20 flex items-center justify-center border border-border/30 mx-auto">
            <Lock className="h-10 w-10 text-muted-foreground/40" />
          </div>

          <h2 className="text-2xl font-bold">Access Denied</h2>

          <p className="text-muted-foreground">
            You don't have permission to manage access.
          </p>

          <Button
            onClick={() => router.push('/admin/academy')}
            className="rounded-xl"
          >
            Back to Dashboard
          </Button>
        </div>
      </div>
    );
  }

  // ============================================
  // LOADING STATE
  // ============================================

  if (isLoading) {
    return <AdminAccessSkeleton />;
  }

  // ============================================
  // MAIN RENDER
  // ============================================

  return (
    <div className="min-h-screen bg-background">
      {/* Ambient Background */}
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-150 h-75 bg-primary/5 blur-[120px] rounded-full" />
        <div className="absolute bottom-1/3 right-10 w-100 h-100 bg-sky-500/5 blur-[100px] rounded-full" />
        <div className="absolute top-1/2 left-10 w-75 h-75 bg-purple-500/5 blur-[80px] rounded-full" />
      </div>

      {/* Header */}
      <div className="border-b border-border/40 bg-background/60 backdrop-blur-xl">
        <div className="container mx-auto px-4 py-6 max-w-7xl">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold tracking-tight">
                Access Management
              </h1>

              <p className="text-muted-foreground text-sm mt-1">
                Grant, manage, and monitor user access to courses, assessments,
                and practice
              </p>
            </div>

            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsLoading(true)}
                className="gap-2 rounded-xl"
              >
                <RefreshCw className="h-4 w-4" />
                Refresh
              </Button>

              <Button
                onClick={() => setCreateDialogOpen(true)}
                className="gap-2 rounded-xl shadow-lg shadow-primary/20"
              >
                <Plus className="h-4 w-4" />
                Grant Access
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Stats */}
      {stats && (
        <div className="container mx-auto px-4 py-6 max-w-7xl">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            <StatCard
              label="Total Entitlements"
              value={stats.total_entitlements}
              icon={Shield}
              color="primary"
            />

            <StatCard
              label="Active"
              value={stats.active_entitlements}
              icon={ShieldCheck}
              color="emerald"
            />

            <StatCard
              label="Expired/Suspended"
              value={stats.expired_entitlements}
              icon={ShieldAlert}
              color="rose"
            />

            <StatCard
              label="Users"
              value={stats.total_users}
              icon={Users}
              color="blue"
            />

            <StatCard
              label="Assessments"
              value={stats.total_exams}
              icon={Target}
              color="purple"
            />

            <StatCard
              label="Courses"
              value={stats.total_courses}
              icon={BookOpen}
              color="amber"
            />
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="container mx-auto px-4 pb-8 max-w-7xl">
        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />

            <Input
              placeholder="Search by user name or email..."
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              className="pl-9 h-10 bg-background/50 border-border/40 rounded-xl focus-visible:ring-2 focus-visible:ring-primary/30"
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
            <Select
              value={resourceTypeFilter}
              onValueChange={(value) =>
                setResourceTypeFilter(value as ResourceTypeFilter)
              }
            >
              <SelectTrigger className="h-10 w-40 rounded-xl border-border/60 bg-background/50">
                <SelectValue placeholder="Resource Type" />
              </SelectTrigger>

              <SelectContent>
                {RESOURCE_TYPES.map((type) => (
                  <SelectItem key={type.value} value={type.value}>
                    {type.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="h-10 w-35 rounded-xl border-border/60 bg-background/50">
                <SelectValue placeholder="Status" />
              </SelectTrigger>

              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="expired">Suspended</SelectItem>
              </SelectContent>
            </Select>

            {(searchQuery ||
              resourceTypeFilter !== 'all' ||
              statusFilter !== 'all') && (
              <Button
                variant="ghost"
                size="sm"
                onClick={clearFilters}
                className="text-xs"
              >
                Clear filters
              </Button>
            )}
          </div>
        </div>

        {/* Results Count */}
        <div className="flex items-center justify-between mb-4">
          <p className="text-sm text-muted-foreground">
            Showing{' '}
            <span className="font-medium">{entitlements.length}</span> of{' '}
            <span className="font-medium">{totalCount}</span> entitlements
          </p>
        </div>

        {/* Entitlements Table */}
        <Card className="overflow-hidden bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border/50 bg-muted/20">
                  <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    User
                  </th>

                  <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Resource
                  </th>

                  <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Type
                  </th>

                  <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Attempts
                  </th>

                  <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Status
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
                {entitlements.length > 0 ? (
                  entitlements.map((entitlement) => {
                    const ResourceIcon =
                      RESOURCE_TYPE_ICONS[entitlement.resource_type] ||
                      Shield;

                    const isActive = entitlement.is_active;
                    const expiryDate = entitlement.expires_at;

                    const isExpired = expiryDate
                      ? new Date(expiryDate) < new Date()
                      : false;

                    const effectiveStatus =
                      isActive && !isExpired ? 'active' : 'inactive';

                    return (
                      <tr
                        key={entitlement.id}
                        className="border-b border-border/30 hover:bg-muted/10 transition-colors"
                      >
                        {/* User */}
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <div className="h-8 w-8 rounded-full bg-linear-to-br from-primary/20 to-primary/5 flex items-center justify-center text-xs font-bold text-primary border border-primary/20 overflow-hidden">
                              {entitlement.user?.avatar_url ? (
                                <img
                                  src={entitlement.user.avatar_url}
                                  alt={
                                    entitlement.user.full_name || 'User avatar'
                                  }
                                  className="h-full w-full object-cover"
                                />
                              ) : (
                                getInitials(
                                  entitlement.user?.full_name || 'Unknown',
                                )
                              )}
                            </div>

                            <div>
                              <p className="font-medium text-sm truncate max-w-30">
                                {entitlement.user?.full_name || 'Unknown'}
                              </p>

                              <p className="text-xs text-muted-foreground truncate max-w-30">
                                {entitlement.user?.email || 'No email'}
                              </p>
                            </div>
                          </div>
                        </td>

                        {/* Resource */}
                        <td className="px-4 py-3">
                          <div>
                            <p className="font-medium text-sm truncate max-w-50">
                              {entitlement.resource?.title ||
                                'Unknown Resource'}
                            </p>

                            {entitlement.resource?.is_free !== undefined && (
                              <p className="text-xs text-muted-foreground">
                                {entitlement.resource.is_free
                                  ? 'Free'
                                  : `$${entitlement.resource.price || 0}`}
                              </p>
                            )}
                          </div>
                        </td>

                        {/* Type */}
                        <td className="px-4 py-3">
                          <Badge variant="outline" className="text-xs">
                            <ResourceIcon className="h-3 w-3 mr-1" />
                            {RESOURCE_TYPE_LABELS[
                              entitlement.resource_type
                            ] || 'Unknown'}
                          </Badge>
                        </td>

                        {/* Attempts */}
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <span className="font-medium">
                              {entitlement.used_attempts} /{' '}
                              {entitlement.included_attempts}
                            </span>

                            {entitlement.included_attempts === 999 && (
                              <Badge
                                variant="outline"
                                className="text-[9px]"
                              >
                                Unlimited
                              </Badge>
                            )}
                          </div>

                          <Progress
                            value={
                              entitlement.included_attempts > 0
                                ? (entitlement.used_attempts /
                                    entitlement.included_attempts) *
                                  100
                                : 0
                            }
                            className="h-1 mt-1"
                          />
                        </td>

                        {/* Status */}
                        <td className="px-4 py-3">
                          <Badge
                            className={
                              effectiveStatus === 'active'
                                ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20'
                                : 'bg-rose-500/10 text-rose-500 border-rose-500/20'
                            }
                          >
                            {effectiveStatus === 'active' ? (
                              <CheckCircle2 className="h-3 w-3 mr-1" />
                            ) : (
                              <XCircle className="h-3 w-3 mr-1" />
                            )}

                            {effectiveStatus === 'active'
                              ? 'Active'
                              : 'Suspended'}
                          </Badge>
                        </td>

                        {/* Expiry */}
                        <td className="px-4 py-3">
                          <span className="text-xs text-muted-foreground">
                            {formatDate(expiryDate)}
                          </span>
                        </td>

                        {/* Actions */}
                        <td className="px-4 py-3 text-right">
                          <div className="flex items-center justify-end gap-0.5">
                            <TooltipProvider>
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-8 w-8 text-muted-foreground hover:text-emerald-500"
                                    onClick={() =>
                                      handleToggleStatus(entitlement)
                                    }
                                  >
                                    {isActive ? (
                                      <Lock className="h-4 w-4" />
                                    ) : (
                                      <Unlock className="h-4 w-4" />
                                    )}
                                  </Button>
                                </TooltipTrigger>

                                <TooltipContent>
                                  {isActive
                                    ? 'Suspend access'
                                    : 'Activate access'}
                                </TooltipContent>
                              </Tooltip>
                            </TooltipProvider>

                            <TooltipProvider>
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-8 w-8 text-muted-foreground hover:text-primary"
                                    onClick={() =>
                                      openEditDialog(entitlement)
                                    }
                                  >
                                    <Edit className="h-4 w-4" />
                                  </Button>
                                </TooltipTrigger>

                                <TooltipContent>
                                  Edit access
                                </TooltipContent>
                              </Tooltip>
                            </TooltipProvider>

                            <TooltipProvider>
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-8 w-8 text-muted-foreground hover:text-rose-500"
                                    onClick={() =>
                                      openDeleteDialog(entitlement)
                                    }
                                  >
                                    <Trash2 className="h-4 w-4" />
                                  </Button>
                                </TooltipTrigger>

                                <TooltipContent>
                                  Revoke access
                                </TooltipContent>
                              </Tooltip>
                            </TooltipProvider>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={7} className="px-4 py-12 text-center">
                      <div className="flex flex-col items-center gap-3">
                        <div className="h-12 w-12 rounded-full bg-muted/20 flex items-center justify-center">
                          <Shield className="h-6 w-6 text-muted-foreground/40" />
                        </div>

                        <p className="text-sm font-medium">
                          No entitlements found
                        </p>

                        <p className="text-xs text-muted-foreground max-w-sm">
                          {searchQuery ||
                          resourceTypeFilter !== 'all' ||
                          statusFilter !== 'all'
                            ? 'Try adjusting your search or filters'
                            : 'Grant access to users by clicking "Grant Access" above'}
                        </p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalCount > ITEMS_PER_PAGE && (
            <div className="px-4 py-3 border-t border-border/50 bg-muted/10">
              <div className="flex flex-col sm:flex-row items-center justify-between gap-2">
                <p className="text-sm text-muted-foreground">
                  Showing {(currentPage - 1) * ITEMS_PER_PAGE + 1} to{' '}
                  {Math.min(
                    currentPage * ITEMS_PER_PAGE,
                    totalCount,
                  )}{' '}
                  of {totalCount} entitlements
                </p>

                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      setCurrentPage((page) => Math.max(1, page - 1))
                    }
                    disabled={currentPage === 1}
                    className="gap-1"
                  >
                    <ChevronLeft className="h-4 w-4" />
                    Previous
                  </Button>

                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage((page) => page + 1)}
                    disabled={
                      currentPage * ITEMS_PER_PAGE >= totalCount
                    }
                    className="gap-1"
                  >
                    Next
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
          )}
        </Card>
      </div>

      {/* =============================================
          CREATE DIALOG
      ============================================= */}

      <Dialog
        open={createDialogOpen}
        onOpenChange={setCreateDialogOpen}
      >
        <DialogContent className="max-w-md rounded-3xl bg-card/95 backdrop-blur-2xl border-border/40 shadow-2xl">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold">
              Grant Access
            </DialogTitle>

            <DialogDescription>
              Give a user access to a course, assessment, or practice
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            {/* User */}
            <div className="space-y-2">
              <Label className="text-sm font-medium">
                Select User{' '}
                <span className="text-rose-500">*</span>
              </Label>

              <Select
                value={selectedUser}
                onValueChange={setSelectedUser}
              >
                <SelectTrigger className="bg-background/50 border-border/40 rounded-xl">
                  <SelectValue placeholder="Choose a user..." />
                </SelectTrigger>

                <SelectContent>
                  {users.map((user) => (
                    <SelectItem key={user.id} value={user.id}>
                      <div className="flex items-center gap-2">
                        <span>
                          {user.full_name || user.email}
                        </span>

                        <span className="text-xs text-muted-foreground">
                          ({user.email})
                        </span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Resource Type */}
            <div className="space-y-2">
              <Label className="text-sm font-medium">
                Resource Type{' '}
                <span className="text-rose-500">*</span>
              </Label>

              <Select
                value={selectedResourceType}
                onValueChange={(value) => {
                  setSelectedResourceType(value as ResourceType);
                  setSelectedResource('');
                }}
              >
                <SelectTrigger className="bg-background/50 border-border/40 rounded-xl">
                  <SelectValue placeholder="Select type..." />
                </SelectTrigger>

                <SelectContent>
                  {RESOURCE_TYPES.filter(
                    (type) => type.value !== 'all',
                  ).map((type) => (
                    <SelectItem
                      key={type.value}
                      value={type.value}
                    >
                      {type.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Resource */}
            <div className="space-y-2">
              <Label className="text-sm font-medium">
                Select Resource{' '}
                <span className="text-rose-500">*</span>
              </Label>

              <Select
                value={selectedResource}
                onValueChange={setSelectedResource}
              >
                <SelectTrigger className="bg-background/50 border-border/40 rounded-xl">
                  <SelectValue placeholder="Choose a resource..." />
                </SelectTrigger>

                <SelectContent>
                  {/*
                    selectedResourceType can only be:
                    exam | course | practice

                    It can NEVER be "all", so there is no need
                    for the invalid selectedResourceType === "all"
                    comparison that caused the TypeScript error.
                  */}
                  {resources
                    .filter(
                      (resource) =>
                        resource.type === selectedResourceType,
                    )
                    .map((resource) => (
                      <SelectItem
                        key={resource.id}
                        value={resource.id}
                      >
                        <div className="flex items-center gap-2">
                          <span>{resource.title}</span>

                          <Badge
                            variant="outline"
                            className="text-[9px]"
                          >
                            {resource.is_free
                              ? 'Free'
                              : `$${resource.price || 0}`}
                          </Badge>
                        </div>
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </div>

            {/* Attempts */}
            <div className="space-y-2">
              <Label className="text-sm font-medium">
                Attempts Allowed
              </Label>

              <Input
                type="number"
                min="0"
                value={includedAttempts}
                onChange={(event) =>
                  setIncludedAttempts(
                    parseInt(event.target.value) || 0,
                  )
                }
                className="bg-background/50 border-border/40 rounded-xl"
              />

              <p className="text-xs text-muted-foreground">
                Set to 0 for unlimited, or 999 for unlimited attempts
              </p>
            </div>

            {/* Expiry */}
            <div className="space-y-2">
              <Label className="text-sm font-medium">
                Expiration Date (Optional)
              </Label>

              <Input
                type="datetime-local"
                value={expiresAt}
                onChange={(event) =>
                  setExpiresAt(event.target.value)
                }
                className="bg-background/50 border-border/40 rounded-xl"
              />

              <p className="text-xs text-muted-foreground">
                Leave empty for no expiration
              </p>
            </div>
          </div>

          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              onClick={() => setCreateDialogOpen(false)}
              className="rounded-xl"
            >
              Cancel
            </Button>

            <Button
              onClick={handleCreateEntitlement}
              disabled={
                isSubmitting ||
                !selectedUser ||
                !selectedResource
              }
              className="gap-2 rounded-xl shadow-lg shadow-primary/20"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Granting...
                </>
              ) : (
                <>
                  <ShieldCheck className="h-4 w-4" />
                  Grant Access
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* =============================================
          EDIT DIALOG
      ============================================= */}

      <Dialog
        open={editDialogOpen}
        onOpenChange={setEditDialogOpen}
      >
        <DialogContent className="max-w-md rounded-3xl bg-card/95 backdrop-blur-2xl border-border/40 shadow-2xl">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold">
              Edit Access
            </DialogTitle>

            <DialogDescription>
              Update access settings for{' '}
              {selectedEntitlement?.user?.full_name || 'user'}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="p-3 bg-muted/10 rounded-xl border border-border/30 text-sm">
              <p>
                <strong>Resource:</strong>{' '}
                {selectedEntitlement?.resource?.title ||
                  'Unknown'}
              </p>

              <p>
                <strong>Type:</strong>{' '}
                {selectedEntitlement?.resource_type
                  ? RESOURCE_TYPE_LABELS[
                      selectedEntitlement.resource_type
                    ]
                  : ''}
              </p>

              <p>
                <strong>Used:</strong>{' '}
                {selectedEntitlement?.used_attempts || 0} attempts
              </p>
            </div>

            <div className="space-y-2">
              <Label className="text-sm font-medium">
                Attempts Allowed
              </Label>

              <Input
                type="number"
                min="0"
                value={includedAttempts}
                onChange={(event) =>
                  setIncludedAttempts(
                    parseInt(event.target.value) || 0,
                  )
                }
                className="bg-background/50 border-border/40 rounded-xl"
              />

              <p className="text-xs text-muted-foreground">
                Set to 0 for unlimited, or 999 for unlimited attempts
              </p>
            </div>

            <div className="space-y-2">
              <Label className="text-sm font-medium">
                Expiration Date (Optional)
              </Label>

              <Input
                type="datetime-local"
                value={expiresAt}
                onChange={(event) =>
                  setExpiresAt(event.target.value)
                }
                className="bg-background/50 border-border/40 rounded-xl"
              />

              <p className="text-xs text-muted-foreground">
                Leave empty for no expiration
              </p>
            </div>
          </div>

          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              onClick={() => setEditDialogOpen(false)}
              className="rounded-xl"
            >
              Cancel
            </Button>

            <Button
              onClick={handleUpdateEntitlement}
              disabled={isSubmitting}
              className="gap-2 rounded-xl shadow-lg shadow-primary/20"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" />
                  Save Changes
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* =============================================
          DELETE DIALOG
      ============================================= */}

      <Dialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
      >
        <DialogContent className="max-w-md rounded-3xl bg-card/95 backdrop-blur-2xl border-border/40 shadow-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-3 text-xl font-bold">
              <div className="p-2 rounded-xl bg-rose-500/10 border border-rose-500/20">
                <ShieldAlert className="h-5 w-5 text-rose-500" />
              </div>

              Revoke Access
            </DialogTitle>

            <DialogDescription>
              Are you sure you want to revoke access for{' '}
              {selectedEntitlement?.user?.full_name ||
                'this user'}
              ?
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="p-4 bg-muted/20 rounded-xl border border-border/40">
              <p className="font-medium text-sm">
                {selectedEntitlement?.resource?.title ||
                  'Unknown'}
              </p>

              <div className="flex items-center gap-2 mt-2 text-xs text-muted-foreground">
                <Badge className="text-[10px]">
                  {selectedEntitlement?.resource_type
                    ? RESOURCE_TYPE_LABELS[
                        selectedEntitlement.resource_type
                      ]
                    : ''}
                </Badge>

                <span className="w-1 h-1 rounded-full bg-muted-foreground/30" />

                <span>
                  {selectedEntitlement?.used_attempts || 0}/
                  {selectedEntitlement?.included_attempts || 0}{' '}
                  attempts used
                </span>

                {selectedEntitlement?.expires_at && (
                  <>
                    <span className="w-1 h-1 rounded-full bg-muted-foreground/30" />

                    <span>
                      Expires{' '}
                      {formatDate(
                        selectedEntitlement.expires_at,
                      )}
                    </span>
                  </>
                )}
              </div>
            </div>

            <div className="bg-rose-500/10 p-4 rounded-xl border border-rose-500/20 text-sm text-rose-500 flex items-start gap-2.5">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />

              <span>
                This action will remove all access for this user.
                They will no longer be able to access this
                resource.
              </span>
            </div>
          </div>

          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              onClick={() => setDeleteDialogOpen(false)}
              className="rounded-xl"
            >
              Cancel
            </Button>

            <Button
              variant="destructive"
              onClick={handleDeleteEntitlement}
              disabled={isSubmitting}
              className="rounded-xl gap-2"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Revoking...
                </>
              ) : (
                <>
                  <Trash2 className="h-4 w-4" />
                  Revoke Access
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// =============================================
// STAT CARD
// =============================================

interface StatCardProps {
  label: string;
  value: string | number;
  icon: React.ComponentType<{ className?: string }>;
  color?: 'primary' | 'emerald' | 'amber' | 'blue' | 'purple' | 'rose';
}

function StatCard({
  label,
  value,
  icon: Icon,
  color = 'primary',
}: StatCardProps) {
  const colorClasses: Record<string, string> = {
    primary:
      'bg-primary/5 text-primary border-primary/20',
    emerald:
      'bg-emerald-500/5 text-emerald-500 border-emerald-500/20',
    amber:
      'bg-amber-500/5 text-amber-500 border-amber-500/20',
    blue:
      'bg-blue-500/5 text-blue-500 border-blue-500/20',
    purple:
      'bg-purple-500/5 text-purple-500 border-purple-500/20',
    rose:
      'bg-rose-500/5 text-rose-500 border-rose-500/20',
  };

  return (
    <Card className="p-4 bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl">
      <div className="flex items-center gap-3">
        <div
          className={cn(
            'h-9 w-9 rounded-lg flex items-center justify-center',
            colorClasses[color],
          )}
        >
          <Icon className="h-4 w-4" />
        </div>

        <div>
          <p className="text-2xl font-bold">{value}</p>

          <p className="text-[10px] text-muted-foreground uppercase tracking-wider">
            {label}
          </p>
        </div>
      </div>
    </Card>
  );
}

// =============================================
// SKELETON
// =============================================

function AdminAccessSkeleton() {
  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-6 max-w-7xl">
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <Skeleton className="h-8 w-48" />
            <Skeleton className="h-4 w-64" />
          </div>

          <Skeleton className="h-10 w-32 rounded-xl" />
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mt-6">
          {[...Array(6)].map((_, index) => (
            <Skeleton
              key={index}
              className="h-20 rounded-2xl"
            />
          ))}
        </div>

        <div className="mt-6">
          <div className="flex flex-col md:flex-row gap-4">
            <Skeleton className="h-10 flex-1 rounded-xl" />
            <Skeleton className="h-10 w-40 rounded-xl" />
            <Skeleton className="h-10 w-35 rounded-xl" />
          </div>

          <Skeleton className="h-100 rounded-2xl mt-4" />
        </div>
      </div>
    </div>
  );
}

// =============================================
// EXPORT
// =============================================

export default function AdminAccessPage() {
  return (
    <ErrorBoundary
      variant="hero"
      showReport={true}
      onError={(error) => {
        console.error(
          'Admin access page error:',
          error,
        );
      }}
      onReset={() => {
        window.location.reload();
      }}
    >
      <AdminAccessContent />
    </ErrorBoundary>
  );
}