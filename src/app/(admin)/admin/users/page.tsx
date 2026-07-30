'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Users,
  Search,
  Edit,
  Trash2,
  Save,
  X,
  Sparkles,
  Loader2,
  AlertCircle,
  CheckCircle,
  RefreshCw,
  Grid,
  List,
  MapPin,
  Shield,
  Crown,
  Briefcase,
  Bookmark,
  ArrowLeft,
  SlidersHorizontal,
  Building2,
  Globe,
  Award,
  UserCheck,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Download,
  Filter,
  Eye
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils/cn';
import { useAuth } from '@/providers/auth-provider';
import { useToast } from '@/providers/toast-provider';
import { createClient } from '@/lib/supabase/client';
import { Pagination } from '@/components/shared/pagination';

// ============================================
// TYPES
// ============================================

interface UserProfile {
  id: string;
  full_name: string | null;
  username: string | null;
  avatar_url: string | null;
  bio: string | null;
  country: string | null;
  city: string | null;
  timezone: string | null;
  experience_level: string | null;
  current_occupation: string | null;
  employer: string | null;
  highest_education: string | null;
  field_of_study: string | null;
  school: string | null;
  linkedin_url: string | null;
  github_url: string | null;
  website_url: string | null;
  resume_url: string | null;
  languages: any;
  skills: string[];
  interests: string[];
  opt_in_talent_pool: boolean;
  is_public: boolean;
  is_verified: boolean;
  email_notifications: boolean;
  job_alerts: boolean;
  last_active_at: string | null;
  created_at: string;
  updated_at: string;
  role: 'user' | 'admin' | 'company';
  email?: string;
  applications_count?: number;
  saved_jobs_count?: number;
}

interface FormData {
  full_name: string;
  username: string;
  country: string;
  experience_level: string;
  current_occupation: string;
  employer: string;
  highest_education: string;
  field_of_study: string;
  school: string;
  bio: string;
  linkedin_url: string;
  github_url: string;
  website_url: string;
  role: string;
  is_verified: boolean;
  opt_in_talent_pool: boolean;
  is_public: boolean;
}

// ============================================
// CONSTANTS
// ============================================

const ROLE_OPTIONS = [
  { value: 'user', label: 'User' },
  { value: 'admin', label: 'Admin' },
  { value: 'company', label: 'Company' },
];

const EXPERIENCE_LEVELS = [
  { value: 'entry', label: 'Entry Level' },
  { value: 'mid', label: 'Mid Level' },
  { value: 'senior', label: 'Senior Level' },
  { value: 'lead', label: 'Lead' },
  { value: 'director', label: 'Director' },
];

const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest First' },
  { value: 'oldest', label: 'Oldest First' },
  { value: 'name', label: 'By Name' },
  { value: 'role', label: 'By Role' },
  { value: 'talent_pool', label: 'Talent Pool' },
];

const ITEMS_PER_PAGE = 12;

// ============================================
// COMPONENT
// ============================================

export default function AdminUsersPage() {
  const router = useRouter();
  const { user, loading: authLoading, isAdmin } = useAuth();
  const { addError, addSuccess } = useToast();
  const supabase = createClient();

  // State
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [filterRole, setFilterRole] = useState<string>('all');
  const [filterTalentPool, setFilterTalentPool] = useState<string>('all');
  const [filterVerified, setFilterVerified] = useState<string>('all');
  const [sortBy, setSortBy] = useState('newest');
  const [editingId, setEditingId] = useState<string | null>(null);

  // ✅ Pagination state
  const [currentPage, setCurrentPage] = useState(1);

  // ✅ Selection state for bulk actions
  const [selectedUsers, setSelectedUsers] = useState<string[]>([]);
  const [isBulkDeleting, setIsBulkDeleting] = useState(false);

  // Form state for editing
  const [formData, setFormData] = useState<FormData>({
    full_name: '',
    username: '',
    country: '',
    experience_level: '',
    current_occupation: '',
    employer: '',
    highest_education: '',
    field_of_study: '',
    school: '',
    bio: '',
    linkedin_url: '',
    github_url: '',
    website_url: '',
    role: 'user',
    is_verified: false,
    opt_in_talent_pool: false,
    is_public: true,
  });

  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Access restriction
  useEffect(() => {
    if (!authLoading && !isAdmin) {
      router.push('/');
      addError('Access denied. Admin privileges required.');
    }
  }, [user, authLoading, isAdmin, router, addError]);

  // Fetch users
  useEffect(() => {
    if (!isAdmin) return;
    fetchUsers();
  }, [isAdmin]);

  // ✅ Real-time subscription for profile changes
  useEffect(() => {
    if (!isAdmin) return;

    const subscription = supabase
      .channel('profiles-changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'profiles' },
        () => { fetchUsers(); }
      )
      .subscribe();

    return () => { subscription.unsubscribe(); };
  }, [isAdmin]);

  // ✅ Real-time subscription for applications and saved jobs
  useEffect(() => {
    if (!isAdmin) return;

    const subscription = supabase
      .channel('user-activity-changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'applications' },
        () => { fetchUsers(); }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'saved_jobs' },
        () => { fetchUsers(); }
      )
      .subscribe();

    return () => { subscription.unsubscribe(); };
  }, [isAdmin]);

  const fetchUsers = async () => {
    setIsLoading(true);

    try {
      // Fetch profiles
      const { data: profilesData, error: profilesError } = await supabase
        .from('profiles')
        .select('*')
        .order('created_at', { ascending: false });

      if (profilesError) throw profilesError;

      // Fetch emails from auth.users (if available)
      let authUsers: any = null;
      try {
        const { data, error } = await supabase.auth.admin.listUsers();
        if (!error) {
          authUsers = data;
        }
      } catch (e) {
        console.warn('Admin listUsers unavailable:', e);
      }

      // Build user objects
      const usersWithEmail = (profilesData || []).map((profile: any) => {
        const authUser = authUsers?.users?.find((u: any) => u.id === profile.id);
        return {
          ...profile,
          email: authUser?.email || profile.email || 'Email not available',
          email_confirmed_at: authUser?.email_confirmed_at || null,
        };
      });

      // Fetch counts for each user
      const usersWithCounts = await Promise.all(
        usersWithEmail.map(async (u: any) => {
          // Get saved jobs count
          const { count: savedCount } = await supabase
            .from('saved_jobs')
            .select('*', { count: 'exact', head: true })
            .eq('user_id', u.id);

          // Get applications count
          const { count: appCount } = await supabase
            .from('applications')
            .select('*', { count: 'exact', head: true })
            .eq('user_id', u.id);

          return {
            ...u,
            saved_jobs_count: savedCount || 0,
            applications_count: appCount || 0,
          };
        })
      );

      setUsers(usersWithCounts || []);
      // ✅ Reset page when data changes
      setCurrentPage(1);
    } catch (error: any) {
      console.error('Error fetching users:', error);
      addError('Failed to load users');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await fetchUsers();
    setIsRefreshing(false);
    addSuccess('Users refreshed');
  };

  // ✅ Handle CSV Export
  const handleExportCSV = () => {
    const headers = ['Name', 'Username', 'Email', 'Role', 'Verified', 'Talent Pool', 'Location', 'Joined'];
    const rows = filteredUsers.map(u => [
      u.full_name || '',
      u.username || '',
      u.email || '',
      u.role || 'user',
      u.is_verified ? 'Yes' : 'No',
      u.opt_in_talent_pool ? 'Yes' : 'No',
      u.country || '',
      new Date(u.created_at).toLocaleDateString()
    ]);

    const csv = [headers.join(','), ...rows.map(row => row.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `users-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    addSuccess('CSV exported successfully');
  };

  const handleFormChange = (field: keyof FormData, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (formErrors[field]) {
      setFormErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const validateForm = () => {
    const errors: Record<string, string> = {};
    if (!formData.full_name?.trim()) errors.full_name = 'Full name is required';
    if (!formData.username?.trim()) errors.username = 'Username is required';
    if (!formData.role) errors.role = 'Role is required';

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleUpdate = async (id: string) => {
    if (!validateForm()) return;
    setIsSubmitting(true);

    try {
      const { data, error } = await supabase
        .from('profiles')
        .update({
          full_name: formData.full_name,
          username: formData.username,
          country: formData.country || null,
          experience_level: formData.experience_level || null,
          current_occupation: formData.current_occupation || null,
          employer: formData.employer || null,
          highest_education: formData.highest_education || null,
          field_of_study: formData.field_of_study || null,
          school: formData.school || null,
          bio: formData.bio || null,
          linkedin_url: formData.linkedin_url || null,
          github_url: formData.github_url || null,
          website_url: formData.website_url || null,
          role: formData.role,
          is_verified: formData.is_verified,
          opt_in_talent_pool: formData.opt_in_talent_pool,
          is_public: formData.is_public,
          updated_at: new Date().toISOString(),
        })
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;

      setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, ...data } : u)));
      setEditingId(null);
      resetForm();
      addSuccess('User profile updated');
    } catch (error: any) {
      console.error('Error updating user:', error);
      addError(error.message || 'Failed to update user');
    } finally {
      setIsSubmitting(false);
    }
  };

  // ✅ Bulk delete handler
  const handleBulkDelete = async () => {
    if (selectedUsers.length === 0) return;
    if (!confirm(`Are you sure you want to delete ${selectedUsers.length} users?`)) return;

    setIsBulkDeleting(true);

    try {
      // Delete profiles
      const { error: profileError } = await supabase
        .from('profiles')
        .delete()
        .in('id', selectedUsers);

      if (profileError) throw profileError;

      // Try to delete from auth (may fail without service role)
      try {
        for (const userId of selectedUsers) {
          await supabase.auth.admin.deleteUser(userId);
        }
      } catch (e) {
        console.warn('Auth user deletion skipped for some users:', e);
      }

      setUsers(prev => prev.filter(u => !selectedUsers.includes(u.id)));
      setSelectedUsers([]);
      addSuccess(`${selectedUsers.length} users deleted successfully`);

    } catch (error: any) {
      console.error('Error bulk deleting users:', error);
      addError('Failed to delete users');
    } finally {
      setIsBulkDeleting(false);
    }
  };

  // ✅ Select all toggle
  const toggleSelectAll = () => {
    if (selectedUsers.length === paginatedUsers.length) {
      setSelectedUsers([]);
    } else {
      setSelectedUsers(paginatedUsers.map(u => u.id));
    }
  };

  // ✅ Toggle single selection
  const toggleSelection = (id: string) => {
    setSelectedUsers(prev =>
      prev.includes(id)
        ? prev.filter(selectedId => selectedId !== id)
        : [...prev, id]
    );
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this user? This action cannot be undone.')) return;

    try {
      // Delete from profiles
      const { error: profileError } = await supabase
        .from('profiles')
        .delete()
        .eq('id', id);

      if (profileError) throw profileError;

      // Try to delete from auth (may fail without service role)
      try {
        await supabase.auth.admin.deleteUser(id);
      } catch (e) {
        console.warn('Auth user deletion skipped:', e);
      }

      setUsers((prev) => prev.filter((u) => u.id !== id));
      setSelectedUsers(prev => prev.filter(selectedId => selectedId !== id));
      addSuccess('User profile deleted');
    } catch (error: any) {
      console.error('Error deleting user:', error);
      addError('Failed to delete user');
    }
  };

  const handleToggleRole = async (id: string, currentRole: string) => {
    const newRole = currentRole === 'user' ? 'admin' : 'user';
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ role: newRole, updated_at: new Date().toISOString() })
        .eq('id', id);

      if (error) throw error;

      setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, role: newRole as any } : u)));
      addSuccess(`User role set to ${newRole}`);
    } catch (error: any) {
      console.error('Error toggling role:', error);
      addError('Failed to update role');
    }
  };

  const handleToggleVerified = async (id: string, currentStatus: boolean) => {
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ is_verified: !currentStatus, updated_at: new Date().toISOString() })
        .eq('id', id);

      if (error) throw error;

      setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, is_verified: !currentStatus } : u)));
      addSuccess(`Verification status set to ${!currentStatus}`);
    } catch (error: any) {
      console.error('Error toggling verification:', error);
      addError('Failed to update verification');
    }
  };

  const resetForm = () => {
    setFormData({
      full_name: '',
      username: '',
      country: '',
      experience_level: '',
      current_occupation: '',
      employer: '',
      highest_education: '',
      field_of_study: '',
      school: '',
      bio: '',
      linkedin_url: '',
      github_url: '',
      website_url: '',
      role: 'user',
      is_verified: false,
      opt_in_talent_pool: false,
      is_public: true,
    });
    setFormErrors({});
  };

  const startEditing = (u: UserProfile) => {
    setEditingId(u.id);
    setFormData({
      full_name: u.full_name || '',
      username: u.username || '',
      country: u.country || '',
      experience_level: u.experience_level || '',
      current_occupation: u.current_occupation || '',
      employer: u.employer || '',
      highest_education: u.highest_education || '',
      field_of_study: u.field_of_study || '',
      school: u.school || '',
      bio: u.bio || '',
      linkedin_url: u.linkedin_url || '',
      github_url: u.github_url || '',
      website_url: u.website_url || '',
      role: u.role || 'user',
      is_verified: u.is_verified || false,
      opt_in_talent_pool: u.opt_in_talent_pool || false,
      is_public: u.is_public !== undefined ? u.is_public : true,
    });
    setFormErrors({});
  };

  const cancelEditing = () => {
    setEditingId(null);
    resetForm();
  };

  const getRoleBadgeClass = (role: string) => {
    switch (role) {
      case 'admin':
        return 'bg-amber-500/10 text-amber-500 border-amber-500/20';
      case 'company':
        return 'bg-purple-500/10 text-purple-500 border-purple-500/20';
      default:
        return 'bg-blue-500/10 text-blue-500 border-blue-500/20';
    }
  };

  // Filter & Search Logic
  const filteredUsers = users.filter((u) => {
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      const matches =
        u.full_name?.toLowerCase().includes(q) ||
        u.username?.toLowerCase().includes(q) ||
        u.email?.toLowerCase().includes(q) ||
        u.country?.toLowerCase().includes(q) ||
        u.current_occupation?.toLowerCase().includes(q);
      if (!matches) return false;
    }

    if (filterRole !== 'all' && u.role !== filterRole) return false;
    if (filterTalentPool === 'opted_in' && !u.opt_in_talent_pool) return false;
    if (filterTalentPool === 'opted_out' && u.opt_in_talent_pool) return false;
    if (filterVerified === 'verified' && !u.is_verified) return false;
    if (filterVerified === 'unverified' && u.is_verified) return false;

    return true;
  });

  // Sorting
  const sortedUsers = [...filteredUsers].sort((a, b) => {
    switch (sortBy) {
      case 'newest':
        return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      case 'oldest':
        return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
      case 'name':
        return (a.full_name || '').localeCompare(b.full_name || '');
      case 'role':
        return (a.role || '').localeCompare(b.role || '');
      case 'talent_pool':
        return (a.opt_in_talent_pool ? 1 : 0) - (b.opt_in_talent_pool ? 1 : 0);
      default:
        return 0;
    }
  });

  // ✅ Pagination
  const paginatedUsers = sortedUsers.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  // Reset page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, filterRole, filterTalentPool, filterVerified, sortBy]);

  // Skeleton Loader
  if (isLoading || authLoading) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-7xl space-y-8">
        <div className="flex items-center justify-between">
          <Skeleton className="h-10 w-48 rounded-2xl bg-card/60 backdrop-blur-md" />
          <Skeleton className="h-10 w-32 rounded-2xl bg-card/60 backdrop-blur-md" />
        </div>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          {[...Array(5)].map((_, i) => (
            <Skeleton key={i} className="h-24 rounded-3xl bg-card/40 backdrop-blur-md" />
          ))}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <Skeleton key={i} className="h-64 rounded-3xl bg-card/40 backdrop-blur-md" />
          ))}
        </div>
      </div>
    );
  }

  // Access Denied
  if (!isAdmin) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <div className="max-w-md mx-auto bg-card/40 backdrop-blur-xl border border-border/50 p-8 rounded-3xl shadow-2xl space-y-4">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-destructive/10 border border-destructive/20 flex items-center justify-center">
            <Shield className="h-8 w-8 text-destructive" />
          </div>
          <h1 className="text-2xl font-bold font-heading">Access Restricted</h1>
          <p className="text-muted-foreground text-sm">
            Administrator credentials are required to manage platform users.
          </p>
          <Link href="/admin" className="inline-block pt-2">
            <Button className="rounded-xl shadow-lg shadow-primary/20">Return to Dashboard</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-7xl space-y-8">
      {/* Background Glows */}
      <div className="fixed inset-0 pointer-events-none -z-10 overflow-hidden">
        <div className="absolute top-1/4 left-1/3 w-[600px] h-[300px] bg-primary/10 blur-[120px] rounded-full" />
        <div className="absolute top-1/2 right-10 w-[400px] h-[400px] bg-purple-500/10 blur-[120px] rounded-full" />
      </div>

      {/* Header Frosted Hero */}
      <div className="relative overflow-hidden rounded-3xl bg-card/40 backdrop-blur-xl border border-white/10 dark:border-white/5 p-6 md:p-8 shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
          <div className="space-y-1">
            <div className="flex items-center gap-2 mb-2">
              <Link href="/admin" className="p-2 rounded-xl bg-background/50 hover:bg-background/80 border border-white/10 text-muted-foreground hover:text-primary transition-all">
                <ArrowLeft className="h-4 w-4" />
              </Link>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-xs font-medium text-primary">
                <Sparkles className="h-3.5 w-3.5" />
                <span>Admin Console</span>
              </div>
            </div>
            <h1 className="text-3xl md:text-4xl font-extrabold font-heading tracking-tight flex items-center gap-3">
              <Users className="h-8 w-8 text-primary" />
              User Directory
            </h1>
            <p className="text-muted-foreground text-sm max-w-xl">
              Monitor, verify, and manage platform roles across the ecosystem.
            </p>
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            <Button
              onClick={handleExportCSV}
              variant="outline"
              className="rounded-xl backdrop-blur-md bg-background/50 border-white/10 hover:bg-background/80 transition-all gap-2"
            >
              <Download className="h-4 w-4" />
              <span>Export CSV</span>
            </Button>
            <Button
              onClick={handleRefresh}
              disabled={isRefreshing}
              variant="outline"
              className="rounded-xl backdrop-blur-md bg-background/50 border-white/10 hover:bg-background/80 transition-all gap-2"
            >
              <RefreshCw className={cn('h-4 w-4', isRefreshing && 'animate-spin')} />
              <span>{isRefreshing ? 'Refreshing...' : 'Refresh'}</span>
            </Button>
          </div>
        </div>
      </div>

      {/* Overview Analytics Bar */}
      {users.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <Card className="p-4 rounded-3xl bg-card/40 backdrop-blur-xl border border-white/10 dark:border-white/5 shadow-xl flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary shrink-0">
              <Users className="h-5 w-5" />
            </div>
            <div>
              <div className="text-2xl font-extrabold font-heading">{users.length}</div>
              <div className="text-[11px] text-muted-foreground uppercase font-semibold">Total Users</div>
            </div>
          </Card>

          <Card className="p-4 rounded-3xl bg-card/40 backdrop-blur-xl border border-white/10 dark:border-white/5 shadow-xl flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-500 shrink-0">
              <Crown className="h-5 w-5" />
            </div>
            <div>
              <div className="text-2xl font-extrabold font-heading text-amber-500">
                {users.filter((u) => u.role === 'admin').length}
              </div>
              <div className="text-[11px] text-muted-foreground uppercase font-semibold">Admins</div>
            </div>
          </Card>

          <Card className="p-4 rounded-3xl bg-card/40 backdrop-blur-xl border border-white/10 dark:border-white/5 shadow-xl flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-500 shrink-0">
              <UserCheck className="h-5 w-5" />
            </div>
            <div>
              <div className="text-2xl font-extrabold font-heading text-emerald-500">
                {users.filter((u) => u.is_verified).length}
              </div>
              <div className="text-[11px] text-muted-foreground uppercase font-semibold">Verified</div>
            </div>
          </Card>

          <Card className="p-4 rounded-3xl bg-card/40 backdrop-blur-xl border border-white/10 dark:border-white/5 shadow-xl flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-500 shrink-0">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <div className="text-2xl font-extrabold font-heading text-purple-500">
                {users.filter((u) => u.opt_in_talent_pool).length}
              </div>
              <div className="text-[11px] text-muted-foreground uppercase font-semibold">Talent Pool</div>
            </div>
          </Card>

          <Card className="p-4 rounded-3xl bg-card/40 backdrop-blur-xl border border-white/10 dark:border-white/5 shadow-xl flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-sky-500/10 border border-sky-500/20 flex items-center justify-center text-sky-500 shrink-0">
              <Award className="h-5 w-5" />
            </div>
            <div>
              <div className="text-2xl font-extrabold font-heading text-sky-500">
                {users.filter((u) => u.experience_level).length}
              </div>
              <div className="text-[11px] text-muted-foreground uppercase font-semibold">Experienced</div>
            </div>
          </Card>
        </div>
      )}

      {/* ✅ Bulk Actions Bar */}
      {selectedUsers.length > 0 && (
        <div className="flex items-center justify-between p-4 rounded-2xl bg-primary/10 border border-primary/20 backdrop-blur-md">
          <span className="text-sm font-medium">
            {selectedUsers.length} user{selectedUsers.length > 1 ? 's' : ''} selected
          </span>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setSelectedUsers([])}
              className="h-8 text-xs rounded-xl"
            >
              <X className="h-3.5 w-3.5 mr-1" />
              Deselect All
            </Button>
            <Button
              variant="destructive"
              size="sm"
              onClick={handleBulkDelete}
              disabled={isBulkDeleting}
              className="h-8 text-xs rounded-xl"
            >
              {isBulkDeleting ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin mr-1" />
              ) : (
                <Trash2 className="h-3.5 w-3.5 mr-1" />
              )}
              Delete Selected
            </Button>
          </div>
        </div>
      )}

      {/* Control Bar: Search & Filters */}
      <Card className="p-4 md:p-6 rounded-3xl bg-card/40 backdrop-blur-xl border border-white/10 dark:border-white/5 shadow-xl space-y-4">
        <div className="flex flex-col lg:flex-row items-center gap-4">

          {/* Search Input */}
          <div className="relative flex-1 w-full">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Search by name, username, email, location..."
              value={searchQuery}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchQuery(e.target.value)}
              className="pl-10 rounded-2xl bg-background/50 border-white/10 backdrop-blur-md focus:ring-2 focus:ring-primary/40 transition-all text-sm"
            />
          </div>

          {/* Filters & View Switchers */}
          <div className="flex items-center gap-2.5 flex-wrap w-full lg:w-auto justify-end">
            <select
              value={filterRole}
              onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setFilterRole(e.target.value)}
              className="rounded-xl border border-white/10 bg-background/50 backdrop-blur-md px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-primary/40 transition-all cursor-pointer"
            >
              <option value="all">All Roles</option>
              {ROLE_OPTIONS.map((r) => (
                <option key={r.value} value={r.value}>{r.label}</option>
              ))}
            </select>

            <select
              value={filterTalentPool}
              onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setFilterTalentPool(e.target.value)}
              className="rounded-xl border border-white/10 bg-background/50 backdrop-blur-md px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-primary/40 transition-all cursor-pointer"
            >
              <option value="all">All Talent Pool</option>
              <option value="opted_in">Opted In</option>
              <option value="opted_out">Opted Out</option>
            </select>

            <select
              value={filterVerified}
              onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setFilterVerified(e.target.value)}
              className="rounded-xl border border-white/10 bg-background/50 backdrop-blur-md px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-primary/40 transition-all cursor-pointer"
            >
              <option value="all">All Verification</option>
              <option value="verified">Verified</option>
              <option value="unverified">Unverified</option>
            </select>

            <select
              value={sortBy}
              onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setSortBy(e.target.value)}
              className="rounded-xl border border-white/10 bg-background/50 backdrop-blur-md px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-primary/40 transition-all cursor-pointer"
            >
              {SORT_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>

            {/* Grid / List Mode */}
            <div className="flex items-center gap-1 p-1 bg-background/40 border border-white/10 backdrop-blur-md rounded-xl">
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                className={cn(
                  'p-1.5 rounded-lg transition-all',
                  viewMode === 'grid' ? 'bg-primary text-primary-foreground shadow-md' : 'text-muted-foreground hover:text-foreground'
                )}
                aria-label="Grid View"
              >
                <Grid className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('list')}
                className={cn(
                  'p-1.5 rounded-lg transition-all',
                  viewMode === 'list' ? 'bg-primary text-primary-foreground shadow-md' : 'text-muted-foreground hover:text-foreground'
                )}
                aria-label="List View"
              >
                <List className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </Card>

      {/* Main Content Area */}
      {sortedUsers.length > 0 ? (
        <>
          {viewMode === 'grid' ? (
            /* Grid View */
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {paginatedUsers.map((u) => (
                <Card
                  key={u.id}
                  className={cn(
                    "p-6 rounded-3xl bg-card/40 backdrop-blur-xl border transition-all flex flex-col justify-between space-y-4",
                    selectedUsers.includes(u.id)
                      ? "border-primary ring-2 ring-primary/30 bg-primary/5"
                      : "border-white/10 dark:border-white/5 hover:border-primary/40 hover:shadow-2xl hover:shadow-primary/5"
                  )}
                >
                  {/* Selection Checkbox */}
                  <div className="absolute top-3 left-3 z-10">
                    <input
                      type="checkbox"
                      checked={selectedUsers.includes(u.id)}
                      onChange={() => toggleSelection(u.id)}
                      className="w-4 h-4 rounded border-border text-primary focus:ring-primary/40"
                      onClick={(e) => e.stopPropagation()}
                    />
                  </div>

                  {editingId === u.id ? (
                    /* Edit Mode Form */
                    <div className="space-y-4">
                      <div className="text-xs font-bold text-primary flex items-center gap-1 pb-2 border-b border-white/10">
                        <Edit className="h-3.5 w-3.5" /> Editing User
                      </div>
                      <div>
                        <label className="text-[10px] font-semibold uppercase text-muted-foreground mb-1 block">Full Name</label>
                        <Input
                          value={formData.full_name || ''}
                          onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleFormChange('full_name', e.target.value)}
                          className="rounded-xl bg-background/50 border-white/10 text-xs"
                        />
                        {formErrors.full_name && <p className="text-[11px] text-destructive mt-1">{formErrors.full_name}</p>}
                      </div>

                      <div>
                        <label className="text-[10px] font-semibold uppercase text-muted-foreground mb-1 block">Username</label>
                        <Input
                          value={formData.username || ''}
                          onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleFormChange('username', e.target.value)}
                          className="rounded-xl bg-background/50 border-white/10 text-xs"
                        />
                        {formErrors.username && <p className="text-[11px] text-destructive mt-1">{formErrors.username}</p>}
                      </div>

                      <div>
                        <label className="text-[10px] font-semibold uppercase text-muted-foreground mb-1 block">Role</label>
                        <select
                          value={formData.role || 'user'}
                          onChange={(e: React.ChangeEvent<HTMLSelectElement>) => handleFormChange('role', e.target.value)}
                          className="w-full rounded-xl border border-white/10 bg-background/50 backdrop-blur-md px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-primary/40 cursor-pointer"
                        >
                          {ROLE_OPTIONS.map((r) => (
                            <option key={r.value} value={r.value}>{r.label}</option>
                          ))}
                        </select>
                      </div>

                      <div className="flex gap-2 pt-2">
                        <Button
                          size="sm"
                          onClick={() => handleUpdate(u.id)}
                          disabled={isSubmitting}
                          className="rounded-xl flex-1 gap-1 shadow-lg shadow-primary/20"
                        >
                          {isSubmitting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
                          Save
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={cancelEditing}
                          className="rounded-xl border-white/10 gap-1"
                        >
                          <X className="h-3.5 w-3.5" />
                          Cancel
                        </Button>
                      </div>
                    </div>
                  ) : (
                    /* Standard Card Display */
                    <>
                      <div className="space-y-3">
                        {/* Top Header */}
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-center gap-3">
                            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-primary/30 to-purple-500/20 border border-white/10 flex items-center justify-center font-extrabold text-lg text-primary shadow-inner">
                              {u.full_name?.charAt(0) || 'U'}
                            </div>
                            <div className="space-y-0.5">
                              <h3 className="font-bold text-base leading-tight line-clamp-1">{u.full_name || 'User'}</h3>
                              <p className="text-xs text-muted-foreground">@{u.username || 'username'}</p>
                            </div>
                          </div>

                          <Badge variant="outline" className={cn('text-[10px] px-2.5 py-0.5 rounded-full capitalize border', getRoleBadgeClass(u.role || 'user'))}>
                            {u.role?.replace('_', ' ') || 'user'}
                          </Badge>
                        </div>

                        {/* Contact & Meta */}
                        <div className="space-y-1.5 text-xs text-muted-foreground pt-1">
                          <p className="truncate font-mono text-[11px] bg-background/30 px-2.5 py-1 rounded-lg border border-white/5">
                            {u.email || 'No email specified'}
                          </p>

                          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs pt-1">
                            {u.country && (
                              <span className="flex items-center gap-1">
                                <MapPin className="h-3 w-3 text-primary" />
                                {u.country}
                              </span>
                            )}
                            {u.current_occupation && (
                              <span className="flex items-center gap-1 line-clamp-1">
                                <Briefcase className="h-3 w-3 text-sky-500" />
                                {u.current_occupation}
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Feature Pills */}
                        <div className="flex flex-wrap items-center gap-1.5 pt-1">
                          {u.is_verified && (
                            <Badge className="bg-emerald-500/10 text-emerald-500 border-emerald-500/20 text-[10px] rounded-lg gap-1 px-2 py-0.5">
                              <CheckCircle2 className="h-3 w-3" />
                              Verified
                            </Badge>
                          )}
                          {u.opt_in_talent_pool && (
                            <Badge className="bg-purple-500/10 text-purple-500 border-purple-500/20 text-[10px] rounded-lg gap-1 px-2 py-0.5">
                              <Sparkles className="h-3 w-3" />
                              Talent Pool
                            </Badge>
                          )}
                          {u.experience_level && (
                            <Badge variant="outline" className="text-[10px] rounded-lg border-white/10 px-2 py-0.5">
                              {EXPERIENCE_LEVELS.find((l) => l.value === u.experience_level)?.label || u.experience_level}
                            </Badge>
                          )}
                        </div>
                      </div>

                      {/* Footer Actions & Stats */}
                      <div className="flex items-center justify-between pt-3 border-t border-white/10 dark:border-white/5 text-xs">
                        <div className="flex items-center gap-3 text-muted-foreground font-medium">
                          <span className="flex items-center gap-1" title="Saved Jobs">
                            <Bookmark className="h-3.5 w-3.5 text-amber-500" />
                            {u.saved_jobs_count || 0}
                          </span>
                          <span className="flex items-center gap-1" title="Applications Submitted">
                            <Briefcase className="h-3.5 w-3.5 text-primary" />
                            {u.applications_count || 0}
                          </span>
                        </div>

                        {/* Quick Icon Actions */}
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => startEditing(u)}
                            className="p-1.5 rounded-xl hover:bg-background/80 text-muted-foreground hover:text-foreground transition-all"
                            title="Edit User"
                          >
                            <Edit className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleToggleVerified(u.id, u.is_verified || false)}
                            className={cn(
                              'p-1.5 rounded-xl transition-all',
                              u.is_verified ? 'text-emerald-500 hover:bg-emerald-500/10' : 'text-muted-foreground hover:bg-background/80'
                            )}
                            title={u.is_verified ? 'Unverify User' : 'Verify User'}
                          >
                            <Shield className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleToggleRole(u.id, u.role || 'user')}
                            className={cn(
                              'p-1.5 rounded-xl transition-all',
                              u.role === 'admin' ? 'text-amber-500 hover:bg-amber-500/10' : 'text-muted-foreground hover:bg-background/80'
                            )}
                            title="Toggle Admin Privilege"
                          >
                            <Crown className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(u.id)}
                            className="p-1.5 rounded-xl text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-all"
                            title="Delete User"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </>
                  )}
                </Card>
              ))}
            </div>
          ) : (
            /* List Table View */
            <Card className="rounded-3xl bg-card/40 backdrop-blur-xl border border-white/10 dark:border-white/5 shadow-xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-white/10 bg-background/20 text-muted-foreground font-semibold uppercase tracking-wider">
                      <th className="px-6 py-4 w-10">
                        <input
                          type="checkbox"
                          checked={selectedUsers.length === paginatedUsers.length && paginatedUsers.length > 0}
                          onChange={toggleSelectAll}
                          className="rounded border-border text-primary focus:ring-primary/40"
                        />
                      </th>
                      <th className="px-6 py-4">User</th>
                      <th className="px-6 py-4">Email</th>
                      <th className="px-6 py-4">Role</th>
                      <th className="px-6 py-4">Status</th>
                      <th className="px-6 py-4">Location</th>
                      <th className="px-6 py-4">Joined</th>
                      <th className="px-6 py-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {paginatedUsers.map((u) => (
                      <tr key={u.id} className={cn(
                        "hover:bg-background/30 transition-colors",
                        selectedUsers.includes(u.id) && "bg-primary/5"
                      )}>
                        <td className="px-6 py-4">
                          <input
                            type="checkbox"
                            checked={selectedUsers.includes(u.id)}
                            onChange={() => toggleSelection(u.id)}
                            className="rounded border-border text-primary focus:ring-primary/40"
                          />
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-xl bg-primary/20 border border-primary/30 flex items-center justify-center font-bold text-primary shrink-0">
                              {u.full_name?.charAt(0) || 'U'}
                            </div>
                            <div>
                              <div className="font-bold text-sm text-foreground">{u.full_name || 'User'}</div>
                              <div className="text-[11px] text-muted-foreground">@{u.username || 'username'}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 font-mono text-[11px] text-muted-foreground">
                          {u.email || '—'}
                        </td>
                        <td className="px-6 py-4">
                          <Badge variant="outline" className={cn('text-[10px] px-2 py-0.5 rounded-full capitalize', getRoleBadgeClass(u.role || 'user'))}>
                            {u.role?.replace('_', ' ') || 'user'}
                          </Badge>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-1.5">
                            {u.is_verified && (
                              <Badge className="bg-emerald-500/10 text-emerald-500 border-emerald-500/20 text-[10px] rounded-lg px-2 py-0.5">
                                Verified
                              </Badge>
                            )}
                            {u.opt_in_talent_pool && (
                              <Badge className="bg-purple-500/10 text-purple-500 border-purple-500/20 text-[10px] rounded-lg px-2 py-0.5">
                                Talent Pool
                              </Badge>
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4 text-muted-foreground">
                          {u.country || '—'}
                        </td>
                        <td className="px-6 py-4 text-muted-foreground">
                          {u.created_at ? new Date(u.created_at).toLocaleDateString() : '—'}
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex items-center justify-end gap-1">
                            <button
                              type="button"
                              onClick={() => startEditing(u)}
                              className="p-1.5 rounded-lg hover:bg-background/80 text-muted-foreground hover:text-foreground transition-all"
                              title="Edit"
                            >
                              <Edit className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleToggleVerified(u.id, u.is_verified || false)}
                              className={cn('p-1.5 rounded-lg transition-all', u.is_verified ? 'text-emerald-500' : 'text-muted-foreground')}
                              title={u.is_verified ? 'Unverify' : 'Verify'}
                            >
                              <Shield className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleToggleRole(u.id, u.role || 'user')}
                              className={cn('p-1.5 rounded-lg transition-all', u.role === 'admin' ? 'text-amber-500' : 'text-muted-foreground')}
                              title="Toggle Admin"
                            >
                              <Crown className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDelete(u.id)}
                              className="p-1.5 rounded-lg text-muted-foreground hover:text-destructive transition-all"
                              title="Delete"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          )}

          {/* ✅ Pagination */}
          {sortedUsers.length > ITEMS_PER_PAGE && (
            <div className="flex items-center justify-between pt-4">
              <p className="text-sm text-muted-foreground">
                Showing {((currentPage - 1) * ITEMS_PER_PAGE) + 1} to {Math.min(currentPage * ITEMS_PER_PAGE, sortedUsers.length)} of {sortedUsers.length} users
              </p>
              <Pagination
                currentPage={currentPage}
                totalPages={Math.ceil(sortedUsers.length / ITEMS_PER_PAGE)}
                onPageChange={setCurrentPage}
              />
            </div>
          )}
        </>
      ) : (
        /* Empty Search State */
        <Card className="p-16 text-center rounded-3xl bg-card/40 backdrop-blur-xl border border-white/10 dark:border-white/5 shadow-xl space-y-4">
          <div className="w-16 h-16 mx-auto rounded-3xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary">
            <Users className="h-8 w-8" />
          </div>
          <h3 className="text-xl font-bold font-heading">No matching users</h3>
          <p className="text-sm text-muted-foreground max-w-sm mx-auto">
            {searchQuery ? 'No accounts match your query or filter criteria.' : 'No registered users found.'}
          </p>
          {searchQuery && (
            <Button
              onClick={() => {
                setSearchQuery('');
                setFilterRole('all');
                setFilterTalentPool('all');
                setFilterVerified('all');
              }}
              variant="outline"
              className="rounded-xl border-white/10"
            >
              Reset Filters
            </Button>
          )}
        </Card>
      )}
    </div>
  );
}