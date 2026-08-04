'use client';

import { useState, useEffect, useCallback } from 'react';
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
  Eye,
  Mail,
  Phone,
  Calendar,
  Clock,
  Star,
  UserPlus,
  Settings,
  BarChart3,
  TrendingUp,
  UsersRound,
  UserCog,
  BadgeCheck,
  MessageSquare,
  ExternalLink,
  MoreVertical,
  Copy,
  Flag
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
import { useAuth } from '@/providers/auth-provider';
import { useToast } from '@/providers/toast-provider';
import { createClient } from '@/lib/supabase/client';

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
  referral_clicks_count?: number;
  email_confirmed_at?: string | null;
}

interface Stats {
  total: number;
  active: number;
  admins: number;
  companies: number;
  verified: number;
  talent_pool: number;
  with_experience: number;
  total_applications: number;
  total_saved_jobs: number;
  new_this_week: number;
  new_this_month: number;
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
  email_notifications: boolean;
  job_alerts: boolean;
}

interface FilterState {
  role: string;
  talentPool: string;
  verified: string;
  experience: string;
  country: string;
  dateRange: string;
  hasApplications: string;
  hasSavedJobs: string;
}

// ============================================
// CONSTANTS
// ============================================

const ROLE_OPTIONS = [
  { value: 'all', label: 'All Roles' },
  { value: 'user', label: 'User' },
  { value: 'admin', label: 'Admin' },
  { value: 'company', label: 'Company' },
];

const EXPERIENCE_LEVELS = [
  { value: 'all', label: 'All Experience' },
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
  { value: 'applications', label: 'Most Applications' },
  { value: 'saved_jobs', label: 'Most Saved Jobs' },
  { value: 'last_active', label: 'Last Active' },
];

const DATE_RANGE_OPTIONS = [
  { value: 'all', label: 'All Time' },
  { value: 'today', label: 'Today' },
  { value: 'week', label: 'This Week' },
  { value: 'month', label: 'This Month' },
  { value: 'quarter', label: 'This Quarter' },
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
  const [stats, setStats] = useState<Stats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [filters, setFilters] = useState<FilterState>({
    role: 'all',
    talentPool: 'all',
    verified: 'all',
    experience: 'all',
    country: 'all',
    dateRange: 'all',
    hasApplications: 'all',
    hasSavedJobs: 'all',
  });
  const [sortBy, setSortBy] = useState('newest');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedUsers, setSelectedUsers] = useState<string[]>([]);
  const [isBulkAction, setIsBulkAction] = useState(false);
  const [viewingUser, setViewingUser] = useState<UserProfile | null>(null);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);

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
    email_notifications: true,
    job_alerts: true,
  });

  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [availableCountries, setAvailableCountries] = useState<string[]>([]);

  // Check admin access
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
    fetchStats();
    fetchCountries();
  }, [isAdmin]);

  // Fetch available countries from profiles
  const fetchCountries = async () => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('country')
        .not('country', 'is', null);

      if (error) throw error;

      const countries = [...new Set(data.map((p: any) => p.country).filter(Boolean))];
      setAvailableCountries(countries.sort());
    } catch (error) {
      console.error('Error fetching countries:', error);
    }
  };

  // Fetch stats
  const fetchStats = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*');

      if (error) throw error;

      const now = new Date();
      const weekAgo = new Date(now);
      weekAgo.setDate(weekAgo.getDate() - 7);
      const monthAgo = new Date(now);
      monthAgo.setMonth(monthAgo.getMonth() - 1);

      const statsData: Stats = {
        total: data.length,
        active: data.filter((p: any) => p.is_public).length,
        admins: data.filter((p: any) => p.role === 'admin').length,
        companies: data.filter((p: any) => p.role === 'company').length,
        verified: data.filter((p: any) => p.is_verified).length,
        talent_pool: data.filter((p: any) => p.opt_in_talent_pool).length,
        with_experience: data.filter((p: any) => p.experience_level).length,
        total_applications: data.reduce((sum: number, p: any) => sum + (p.applications_count || 0), 0),
        total_saved_jobs: data.reduce((sum: number, p: any) => sum + (p.saved_jobs_count || 0), 0),
        new_this_week: data.filter((p: any) => new Date(p.created_at) >= weekAgo).length,
        new_this_month: data.filter((p: any) => new Date(p.created_at) >= monthAgo).length,
      };

      setStats(statsData);
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  }, [supabase]);

  // ============================================
// ✅ FIXED: FETCH USERS - With Explicit Joins
// ============================================

const fetchUsers = useCallback(async () => {
  setIsLoading(true);

  try {
    // ✅ Fetch profiles with explicit joins using foreign key constraint names
    let query = supabase
      .from('profiles')
      .select(`
        *,
        applications:applications(count),
        saved_jobs:saved_jobs(count),
        referral_clicks_as_user:referral_clicks!referral_clicks_user_id_fkey(count),
        referral_clicks_as_referrer:referral_clicks!referral_clicks_referrer_id_fkey(count)
      `);

    // Apply filters
    if (filters.role !== 'all') {
      query = query.eq('role', filters.role);
    }

    if (filters.talentPool !== 'all') {
      query = query.eq('opt_in_talent_pool', filters.talentPool === 'opted_in');
    }

    if (filters.verified !== 'all') {
      query = query.eq('is_verified', filters.verified === 'verified');
    }

    if (filters.experience !== 'all') {
      query = query.eq('experience_level', filters.experience);
    }

    if (filters.country !== 'all') {
      query = query.eq('country', filters.country);
    }

    if (filters.dateRange !== 'all') {
      const now = new Date();
      let date = new Date();
      switch (filters.dateRange) {
        case 'today':
          date.setHours(0, 0, 0, 0);
          query = query.gte('created_at', date.toISOString());
          break;
        case 'week':
          date.setDate(date.getDate() - 7);
          query = query.gte('created_at', date.toISOString());
          break;
        case 'month':
          date.setMonth(date.getMonth() - 1);
          query = query.gte('created_at', date.toISOString());
          break;
        case 'quarter':
          date.setMonth(date.getMonth() - 3);
          query = query.gte('created_at', date.toISOString());
          break;
      }
    }

    // Apply search
    if (searchQuery) {
      query = query.or(
        `full_name.ilike.%${searchQuery}%,username.ilike.%${searchQuery}%,email.ilike.%${searchQuery}%,country.ilike.%${searchQuery}%,current_occupation.ilike.%${searchQuery}%`
      );
    }

    // Apply sorting
    switch (sortBy) {
      case 'newest':
        query = query.order('created_at', { ascending: sortOrder === 'asc' });
        break;
      case 'oldest':
        query = query.order('created_at', { ascending: sortOrder === 'asc' });
        break;
      case 'name':
        query = query.order('full_name', { ascending: sortOrder === 'asc' });
        break;
      case 'role':
        query = query.order('role', { ascending: sortOrder === 'asc' });
        break;
      case 'talent_pool':
        query = query.order('opt_in_talent_pool', { ascending: sortOrder === 'asc' });
        break;
      case 'last_active':
        query = query.order('last_active_at', { ascending: sortOrder === 'asc' });
        break;
      default:
        query = query.order('created_at', { ascending: false });
    }

    // Apply pagination
    const from = (currentPage - 1) * ITEMS_PER_PAGE;
    const to = from + ITEMS_PER_PAGE - 1;
    query = query.range(from, to);

    const { data, error } = await query;

    if (error) throw error;

    // Fetch emails from auth.users (if available)
    let authUsers: any = null;
    try {
      const { data: usersData, error: usersError } = await supabase.auth.admin.listUsers();
      if (!usersError) {
        authUsers = usersData;
      }
    } catch (e) {
      console.warn('Admin listUsers unavailable:', e);
    }

    const usersWithData = (data || []).map((profile: any) => {
      const authUser = authUsers?.users?.find((u: any) => u.id === profile.id);
      return {
        ...profile,
        email: authUser?.email || profile.email || 'Email not available',
        email_confirmed_at: authUser?.email_confirmed_at || null,
        applications_count: profile.applications?.[0]?.count || 0,
        saved_jobs_count: profile.saved_jobs?.[0]?.count || 0,
        // ✅ FIXED: Use the explicitly joined referral counts
        referral_clicks_count: (profile.referral_clicks_as_user?.[0]?.count || 0) + 
                                (profile.referral_clicks_as_referrer?.[0]?.count || 0),
        referral_clicks_as_user_count: profile.referral_clicks_as_user?.[0]?.count || 0,
        referral_clicks_as_referrer_count: profile.referral_clicks_as_referrer?.[0]?.count || 0,
      };
    });

    // Post-process sorting for last_active (handles nulls)
    if (sortBy === 'last_active') {
      usersWithData.sort((a: any, b: any) => {
        const aVal = a.last_active_at ? new Date(a.last_active_at).getTime() : -Infinity;
        const bVal = b.last_active_at ? new Date(b.last_active_at).getTime() : -Infinity;
        return sortOrder === 'asc' ? aVal - bVal : bVal - aVal;
      });
    }

    setUsers(usersWithData || []);
  } catch (error: any) {
    console.error('Error fetching users:', error);
    addError('Failed to load users');
  } finally {
    setIsLoading(false);
  }
}, [isAdmin, searchQuery, filters, sortBy, sortOrder, currentPage, addError, supabase]);

      // ============================================
      // SORTING - FIXED: removed nullsLast
      // ============================================
      switch (sortBy) {
        case 'newest':
          query = query.order('created_at', { ascending: sortOrder === 'asc' });
          break;
        case 'oldest':
          query = query.order('created_at', { ascending: sortOrder === 'asc' });
          break;
        case 'name':
          query = query.order('full_name', { ascending: sortOrder === 'asc' });
          break;
        case 'role':
          query = query.order('role', { ascending: sortOrder === 'asc' });
          break;
        case 'talent_pool':
          query = query.order('opt_in_talent_pool', { ascending: sortOrder === 'asc' });
          break;
        case 'last_active':
          query = query.order('last_active_at', { ascending: sortOrder === 'asc' });
          break;
        default:
          query = query.order('created_at', { ascending: false });
      }

      // Apply pagination
      const from = (currentPage - 1) * ITEMS_PER_PAGE;
      const to = from + ITEMS_PER_PAGE - 1;
      query = query.range(from, to);

      const { data, error } = await query;

      if (error) throw error;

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

      const usersWithData = (data || []).map((profile: any) => {
        const authUser = authUsers?.users?.find((u: any) => u.id === profile.id);
        return {
          ...profile,
          email: authUser?.email || profile.email || 'Email not available',
          email_confirmed_at: authUser?.email_confirmed_at || null,
          applications_count: profile.applications?.[0]?.count || 0,
          saved_jobs_count: profile.saved_jobs?.[0]?.count || 0,
          referral_clicks_count: profile.referral_clicks?.[0]?.count || 0,
        };
      });

      // ============================================
      // POST-PROCESS SORTING FOR last_active (handles nulls)
      // ============================================
      if (sortBy === 'last_active') {
        usersWithData.sort((a: any, b: any) => {
          const aVal = a.last_active_at ? new Date(a.last_active_at).getTime() : -Infinity;
          const bVal = b.last_active_at ? new Date(b.last_active_at).getTime() : -Infinity;
          return sortOrder === 'asc' ? aVal - bVal : bVal - aVal;
        });
      }

      setUsers(usersWithData || []);
    } catch (error: any) {
      console.error('Error fetching users:', error);
      addError('Failed to load users');
    } finally {
      setIsLoading(false);
    }
  }, [isAdmin, searchQuery, filters, sortBy, sortOrder, currentPage, addError, supabase]);

  // Reset page on filter change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, filters, sortBy, sortOrder]);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await fetchUsers();
    await fetchStats();
    setIsRefreshing(false);
    addSuccess('Users refreshed');
  };

  // Handle CSV Export
  const handleExportCSV = async () => {
    setIsExporting(true);
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select(`
          full_name,
          username,
          email,
          role,
          is_verified,
          opt_in_talent_pool,
          country,
          city,
          experience_level,
          current_occupation,
          created_at,
          applications:applications(count),
          saved_jobs:saved_jobs(count)
        `);

      if (error) throw error;

      const headers = ['Name', 'Username', 'Email', 'Role', 'Verified', 'Talent Pool', 'Country', 'City', 'Experience', 'Occupation', 'Joined', 'Applications', 'Saved Jobs'];
      const rows = (data || []).map((u: any) => [
        u.full_name || '',
        u.username || '',
        u.email || '',
        u.role || 'user',
        u.is_verified ? 'Yes' : 'No',
        u.opt_in_talent_pool ? 'Yes' : 'No',
        u.country || '',
        u.city || '',
        u.experience_level || '',
        u.current_occupation || '',
        new Date(u.created_at).toLocaleDateString(),
        u.applications?.[0]?.count || 0,
        u.saved_jobs?.[0]?.count || 0,
      ]);

      const csv = [headers.join(','), ...rows.map(row => row.join(','))].join('\n');
      const blob = new Blob([csv], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `users-${new Date().toISOString().split('T')[0]}.csv`;
      a.click();
      window.URL.revokeObjectURL(url);
      addSuccess('CSV exported successfully');
    } catch (error: any) {
      console.error('Error exporting users:', error);
      addError('Failed to export users');
    } finally {
      setIsExporting(false);
    }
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
      const updateData = {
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
        email_notifications: formData.email_notifications,
        job_alerts: formData.job_alerts,
        updated_at: new Date().toISOString(),
      };

      const { data, error } = await supabase
        .from('profiles')
        .update(updateData)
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

  // Bulk actions
  const handleBulkAction = async (action: 'delete' | 'verify' | 'unverify' | 'talent_pool_opt_in' | 'talent_pool_opt_out' | 'make_admin' | 'remove_admin') => {
    if (selectedUsers.length === 0) return;

    const actionLabels = {
      delete: 'delete',
      verify: 'verify',
      unverify: 'unverify',
      talent_pool_opt_in: 'opt into',
      talent_pool_opt_out: 'opt out of',
      make_admin: 'make admin',
      remove_admin: 'remove admin privileges from',
    };

    if (!confirm(`Are you sure you want to ${actionLabels[action]} ${selectedUsers.length} users?`)) return;

    setIsBulkAction(true);
    try {
      let updateData: any = {};
      let operation;

      switch (action) {
        case 'delete':
          operation = supabase.from('profiles').delete().in('id', selectedUsers);
          break;
        case 'verify':
          updateData = { is_verified: true };
          operation = supabase.from('profiles').update(updateData).in('id', selectedUsers);
          break;
        case 'unverify':
          updateData = { is_verified: false };
          operation = supabase.from('profiles').update(updateData).in('id', selectedUsers);
          break;
        case 'talent_pool_opt_in':
          updateData = { opt_in_talent_pool: true };
          operation = supabase.from('profiles').update(updateData).in('id', selectedUsers);
          break;
        case 'talent_pool_opt_out':
          updateData = { opt_in_talent_pool: false };
          operation = supabase.from('profiles').update(updateData).in('id', selectedUsers);
          break;
        case 'make_admin':
          updateData = { role: 'admin' };
          operation = supabase.from('profiles').update(updateData).in('id', selectedUsers);
          break;
        case 'remove_admin':
          updateData = { role: 'user' };
          operation = supabase.from('profiles').update(updateData).in('id', selectedUsers);
          break;
      }

      const { error } = await operation;

      if (error) throw error;

      setSelectedUsers([]);
      fetchUsers();
      fetchStats();
      addSuccess(`${selectedUsers.length} users ${actionLabels[action]}d successfully`);
    } catch (error: any) {
      console.error('Error performing bulk action:', error);
      addError(`Failed to ${actionLabels[action]} users`);
    } finally {
      setIsBulkAction(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this user? This action cannot be undone.')) return;

    try {
      const { error } = await supabase
        .from('profiles')
        .delete()
        .eq('id', id);

      if (error) throw error;

      setUsers((prev) => prev.filter((u) => u.id !== id));
      setSelectedUsers(prev => prev.filter(selectedId => selectedId !== id));
      fetchStats();
      addSuccess('User deleted');
    } catch (error: any) {
      console.error('Error deleting user:', error);
      addError('Failed to delete user');
    }
  };

  const handleToggleRole = async (id: string, currentRole: string) => {
    const newRole = currentRole === 'user' ? 'admin' : 
                   currentRole === 'admin' ? 'user' : 'user';
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ role: newRole, updated_at: new Date().toISOString() })
        .eq('id', id);

      if (error) throw error;

      setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, role: newRole as any } : u)));
      fetchStats();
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
      fetchStats();
      addSuccess(`Verification status set to ${!currentStatus}`);
    } catch (error: any) {
      console.error('Error toggling verification:', error);
      addError('Failed to update verification');
    }
  };

  const handleToggleTalentPool = async (id: string, currentStatus: boolean) => {
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ opt_in_talent_pool: !currentStatus, updated_at: new Date().toISOString() })
        .eq('id', id);

      if (error) throw error;

      setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, opt_in_talent_pool: !currentStatus } : u)));
      fetchStats();
      addSuccess(`Talent pool status updated`);
    } catch (error: any) {
      console.error('Error toggling talent pool:', error);
      addError('Failed to update talent pool status');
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
      email_notifications: true,
      job_alerts: true,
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
      email_notifications: u.email_notifications !== undefined ? u.email_notifications : true,
      job_alerts: u.job_alerts !== undefined ? u.job_alerts : true,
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

  const getExperienceLabel = (level: string | null) => {
    if (!level) return 'Not specified';
    const found = EXPERIENCE_LEVELS.find(l => l.value === level);
    return found?.label || level;
  };

  const getTimeAgo = (dateString: string | null) => {
    if (!dateString) return 'Never';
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

  // Toggle selection
  const toggleSelection = (id: string) => {
    setSelectedUsers(prev =>
      prev.includes(id)
        ? prev.filter(selectedId => selectedId !== id)
        : [...prev, id]
    );
  };

  const toggleSelectAll = () => {
    if (selectedUsers.length === users.length) {
      setSelectedUsers([]);
    } else {
      setSelectedUsers(users.map(u => u.id));
    }
  };

  // Loading state
  if (isLoading || authLoading) {
    return (
      <div className="space-y-6 p-6">
        <div className="flex items-center justify-between">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-10 w-32" />
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {[...Array(6)].map((_, i) => (
            <Skeleton key={i} className="h-24 w-full" />
          ))}
        </div>
        <div className="flex gap-4">
          <Skeleton className="h-10 flex-1" />
          <Skeleton className="h-10 w-32" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <Skeleton key={i} className="h-64 w-full" />
          ))}
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return null;
  }

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">User Management</h1>
          <p className="text-muted-foreground text-sm">
            Manage all users on the platform • {stats?.total || 0} total users
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleExportCSV}
            disabled={isExporting}
            className="gap-2"
          >
            {isExporting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Download className="h-4 w-4" />
            )}
            Export CSV
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="gap-2"
          >
            <RefreshCw className={cn('h-4 w-4', isRefreshing && 'animate-spin')} />
            Refresh
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-4">
          <Card className="p-4 bg-background/60 backdrop-blur-xl border border-border/50">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Total</p>
                <p className="text-2xl font-bold">{stats.total}</p>
              </div>
              <Users className="h-8 w-8 text-muted-foreground/60" />
            </div>
          </Card>
          <Card className="p-4 bg-emerald-500/5 border-emerald-500/20">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Verified</p>
                <p className="text-2xl font-bold text-emerald-500">{stats.verified}</p>
              </div>
              <BadgeCheck className="h-8 w-8 text-emerald-500/60" />
            </div>
          </Card>
          <Card className="p-4 bg-purple-500/5 border-purple-500/20">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Talent Pool</p>
                <p className="text-2xl font-bold text-purple-500">{stats.talent_pool}</p>
              </div>
              <Sparkles className="h-8 w-8 text-purple-500/60" />
            </div>
          </Card>
          <Card className="p-4 bg-amber-500/5 border-amber-500/20">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Admins</p>
                <p className="text-2xl font-bold text-amber-500">{stats.admins}</p>
              </div>
              <Crown className="h-8 w-8 text-amber-500/60" />
            </div>
          </Card>
          <Card className="p-4 bg-blue-500/5 border-blue-500/20">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Active</p>
                <p className="text-2xl font-bold text-blue-500">{stats.active}</p>
              </div>
              <UserCheck className="h-8 w-8 text-blue-500/60" />
            </div>
          </Card>
          <Card className="p-4 bg-sky-500/5 border-sky-500/20">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">New This Week</p>
                <p className="text-2xl font-bold text-sky-500">{stats.new_this_week}</p>
              </div>
              <UserPlus className="h-8 w-8 text-sky-500/60" />
            </div>
          </Card>
          <Card className="p-4 bg-indigo-500/5 border-indigo-500/20">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Applications</p>
                <p className="text-2xl font-bold text-indigo-500">{stats.total_applications}</p>
              </div>
              <Briefcase className="h-8 w-8 text-indigo-500/60" />
            </div>
          </Card>
          <Card className="p-4 bg-rose-500/5 border-rose-500/20">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Saved Jobs</p>
                <p className="text-2xl font-bold text-rose-500">{stats.total_saved_jobs}</p>
              </div>
              <Bookmark className="h-8 w-8 text-rose-500/60" />
            </div>
          </Card>
        </div>
      )}

      {/* Bulk Actions Bar */}
      {selectedUsers.length > 0 && (
        <div className="flex items-center justify-between p-3 rounded-xl bg-primary/10 border border-primary/20">
          <span className="text-sm font-medium">
            {selectedUsers.length} user{selectedUsers.length > 1 ? 's' : ''} selected
          </span>
          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setSelectedUsers([])}
              className="h-8 text-xs"
            >
              <X className="h-3.5 w-3.5 mr-1" />
              Deselect All
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" className="h-8 text-xs gap-1">
                  <MoreVertical className="h-3.5 w-3.5" />
                  Actions
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => handleBulkAction('verify')}>
                  <BadgeCheck className="h-3.5 w-3.5 mr-2" />
                  Verify
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleBulkAction('unverify')}>
                  <Shield className="h-3.5 w-3.5 mr-2" />
                  Unverify
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleBulkAction('talent_pool_opt_in')}>
                  <Sparkles className="h-3.5 w-3.5 mr-2" />
                  Opt into Talent Pool
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleBulkAction('talent_pool_opt_out')}>
                  <X className="h-3.5 w-3.5 mr-2" />
                  Opt out of Talent Pool
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleBulkAction('make_admin')}>
                  <Crown className="h-3.5 w-3.5 mr-2" />
                  Make Admin
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleBulkAction('remove_admin')}>
                  <UserCog className="h-3.5 w-3.5 mr-2" />
                  Remove Admin
                </DropdownMenuItem>
                <DropdownMenuItem 
                  onClick={() => handleBulkAction('delete')}
                  className="text-destructive focus:text-destructive"
                >
                  <Trash2 className="h-3.5 w-3.5 mr-2" />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      )}

      {/* Filters & Search */}
      <Card className="p-4 bg-background/60 backdrop-blur-xl border border-border/50">
        <div className="flex flex-col gap-4">
          <div className="flex flex-col md:flex-row gap-4">
            {/* Search */}
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by name, username, email, location..."
                value={searchQuery}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchQuery(e.target.value)}
                className="pl-9 h-10 bg-background/50 border-border/60 rounded-xl"
              />
            </div>

            {/* Role Filter */}
            <select
              value={filters.role}
              onChange={(e) => setFilters(prev => ({ ...prev, role: e.target.value }))}
              className="h-10 px-4 rounded-xl border border-border/60 bg-background/50 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
            >
              <option value="all">All Roles</option>
              <option value="user">User</option>
              <option value="admin">Admin</option>
              <option value="company">Company</option>
            </select>

            {/* Sort */}
            <select
              value={sortBy}
              onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setSortBy(e.target.value)}
              className="h-10 px-4 rounded-xl border border-border/60 bg-background/50 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
            >
              {SORT_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>

            <Button
              variant="outline"
              size="icon"
              onClick={() => setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc')}
              className="h-10 w-10 rounded-xl border-border/60"
            >
              {sortOrder === 'asc' ? <ChevronLeft className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
            </Button>

            {/* View Toggle */}
            <div className="flex border border-border/60 rounded-xl overflow-hidden">
              <Button
                variant={viewMode === 'grid' ? 'default' : 'ghost'}
                size="icon"
                className="h-10 w-10 rounded-none"
                onClick={() => setViewMode('grid')}
              >
                <Grid className="h-4 w-4" />
              </Button>
              <Button
                variant={viewMode === 'list' ? 'default' : 'ghost'}
                size="icon"
                className="h-10 w-10 rounded-none"
                onClick={() => setViewMode('list')}
              >
                <List className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Advanced Filters */}
          <div className="flex flex-wrap gap-3 pt-2 border-t border-border/30">
            <select
              value={filters.talentPool}
              onChange={(e) => setFilters(prev => ({ ...prev, talentPool: e.target.value }))}
              className="h-9 px-3 rounded-lg border border-border/60 bg-background/50 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
            >
              <option value="all">All Talent Pool</option>
              <option value="opted_in">Opted In</option>
              <option value="opted_out">Opted Out</option>
            </select>

            <select
              value={filters.verified}
              onChange={(e) => setFilters(prev => ({ ...prev, verified: e.target.value }))}
              className="h-9 px-3 rounded-lg border border-border/60 bg-background/50 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
            >
              <option value="all">All Verification</option>
              <option value="verified">Verified</option>
              <option value="unverified">Unverified</option>
            </select>

            <select
              value={filters.experience}
              onChange={(e) => setFilters(prev => ({ ...prev, experience: e.target.value }))}
              className="h-9 px-3 rounded-lg border border-border/60 bg-background/50 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
            >
              {EXPERIENCE_LEVELS.map((l) => (
                <option key={l.value} value={l.value}>{l.label}</option>
              ))}
            </select>

            {availableCountries.length > 0 && (
              <select
                value={filters.country}
                onChange={(e) => setFilters(prev => ({ ...prev, country: e.target.value }))}
                className="h-9 px-3 rounded-lg border border-border/60 bg-background/50 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
              >
                <option value="all">All Countries</option>
                {availableCountries.map((country) => (
                  <option key={country} value={country}>{country}</option>
                ))}
              </select>
            )}

            <select
              value={filters.dateRange}
              onChange={(e) => setFilters(prev => ({ ...prev, dateRange: e.target.value }))}
              className="h-9 px-3 rounded-lg border border-border/60 bg-background/50 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
            >
              {DATE_RANGE_OPTIONS.map((d) => (
                <option key={d.value} value={d.value}>{d.label}</option>
              ))}
            </select>

            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setFilters({
                  role: 'all',
                  talentPool: 'all',
                  verified: 'all',
                  experience: 'all',
                  country: 'all',
                  dateRange: 'all',
                  hasApplications: 'all',
                  hasSavedJobs: 'all',
                });
                setSearchQuery('');
              }}
              className="h-9 px-3 text-xs"
            >
              Clear All Filters
            </Button>
          </div>
        </div>
      </Card>

      {/* Users Display */}
      {viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {users.map((u) => (
            <Card
              key={u.id}
              className={cn(
                "p-6 rounded-3xl bg-card/40 backdrop-blur-xl border transition-all flex flex-col justify-between space-y-4 relative",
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
                      {ROLE_OPTIONS.filter(r => r.value !== 'all').map((r) => (
                        <option key={r.value} value={r.value}>{r.label}</option>
                      ))}
                    </select>
                  </div>

                  <div className="flex items-center gap-4">
                    <label className="flex items-center gap-2 text-xs">
                      <input
                        type="checkbox"
                        checked={formData.is_verified}
                        onChange={(e) => handleFormChange('is_verified', e.target.checked)}
                        className="rounded border-border text-primary focus:ring-primary/40"
                      />
                      Verified
                    </label>
                    <label className="flex items-center gap-2 text-xs">
                      <input
                        type="checkbox"
                        checked={formData.opt_in_talent_pool}
                        onChange={(e) => handleFormChange('opt_in_talent_pool', e.target.checked)}
                        className="rounded border-border text-primary focus:ring-primary/40"
                      />
                      Talent Pool
                    </label>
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
                <>
                  {/* Standard Card Display */}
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
                      <p className="truncate font-mono text-[11px] bg-background/30 px-2.5 py-1 rounded-lg border border-white/5 flex items-center gap-1">
                        <Mail className="h-3 w-3" />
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
                        {u.experience_level && (
                          <span className="flex items-center gap-1">
                            <Award className="h-3 w-3 text-amber-500" />
                            {getExperienceLabel(u.experience_level)}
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
                      {u.last_active_at && (
                        <Badge variant="outline" className="text-[10px] rounded-lg border-white/10 px-2 py-0.5 flex items-center gap-0.5">
                          <Clock className="h-3 w-3" />
                          {getTimeAgo(u.last_active_at)}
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
                      <span className="flex items-center gap-1" title="Referral Clicks">
                        <ExternalLink className="h-3.5 w-3.5 text-blue-500" />
                        {u.referral_clicks_count || 0}
                      </span>
                    </div>

                    {/* Quick Icon Actions */}
                    <div className="flex items-center gap-0.5">
                      <button
                        type="button"
                        onClick={() => {
                          setViewingUser(u);
                          setIsViewModalOpen(true);
                        }}
                        className="p-1.5 rounded-xl hover:bg-background/80 text-muted-foreground hover:text-foreground transition-all"
                        title="View Details"
                      >
                        <Eye className="h-3.5 w-3.5" />
                      </button>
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
                        onClick={() => handleToggleTalentPool(u.id, u.opt_in_talent_pool || false)}
                        className={cn(
                          'p-1.5 rounded-xl transition-all',
                          u.opt_in_talent_pool ? 'text-purple-500 hover:bg-purple-500/10' : 'text-muted-foreground hover:bg-background/80'
                        )}
                        title={u.opt_in_talent_pool ? 'Remove from Talent Pool' : 'Add to Talent Pool'}
                      >
                        <Sparkles className="h-3.5 w-3.5" />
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
        /* List View */
        <Card className="overflow-hidden bg-background/60 backdrop-blur-xl border border-border/50">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border/50 bg-muted/20">
                  <th className="w-10 px-4 py-3">
                    <input
                      type="checkbox"
                      checked={selectedUsers.length === users.length && users.length > 0}
                      onChange={toggleSelectAll}
                      className="rounded border-border text-primary focus:ring-primary/40"
                    />
                  </th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    User
                  </th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Email
                  </th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Role
                  </th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Status
                  </th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Location
                  </th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Joined
                  </th>
                  <th className="text-center px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Apps
                  </th>
                  <th className="text-center px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Saved
                  </th>
                  <th className="text-right px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {users.length > 0 ? (
                  users.map((u) => (
                    <tr
                      key={u.id}
                      className={cn(
                        "border-b border-border/30 hover:bg-muted/20 transition-colors",
                        selectedUsers.includes(u.id) && "bg-primary/5"
                      )}
                    >
                      <td className="px-4 py-3">
                        <input
                          type="checkbox"
                          checked={selectedUsers.includes(u.id)}
                          onChange={() => toggleSelection(u.id)}
                          className="rounded border-border text-primary focus:ring-primary/40"
                        />
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg bg-primary/20 border border-primary/30 flex items-center justify-center font-bold text-primary shrink-0">
                            {u.full_name?.charAt(0) || 'U'}
                          </div>
                          <div>
                            <div className="font-medium">{u.full_name || 'User'}</div>
                            <div className="text-xs text-muted-foreground">@{u.username || 'username'}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-muted-foreground">
                        {u.email || '—'}
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant="outline" className={cn('text-[10px] px-2 py-0.5 rounded-full capitalize', getRoleBadgeClass(u.role || 'user'))}>
                          {u.role?.replace('_', ' ') || 'user'}
                        </Badge>
                      </td>
                      <td className="px-4 py-3">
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
                      <td className="px-4 py-3 text-muted-foreground">
                        {u.country || '—'}
                      </td>
                      <td className="px-4 py-3 text-muted-foreground text-xs">
                        {new Date(u.created_at).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span className="font-medium">{u.applications_count || 0}</span>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span className="font-medium">{u.saved_jobs_count || 0}</span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex items-center justify-end gap-0.5">
                          <button
                            type="button"
                            onClick={() => {
                              setViewingUser(u);
                              setIsViewModalOpen(true);
                            }}
                            className="p-1.5 rounded-lg hover:bg-background/80 text-muted-foreground hover:text-foreground transition-all"
                            title="View Details"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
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
                            className="p-1.5 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-all"
                            title="Delete"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={10} className="px-4 py-12 text-center">
                      <div className="flex flex-col items-center gap-2">
                        <Users className="h-8 w-8 text-muted-foreground/60" />
                        <p className="text-sm font-medium">No users found</p>
                        <p className="text-xs text-muted-foreground">
                          Try adjusting your filters or search terms
                        </p>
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
                Showing <span className="font-semibold text-foreground">{users.length}</span> users
              </span>
              <span>
                Last updated: {new Date().toLocaleTimeString()}
              </span>
            </div>
          </div>
        </Card>
      )}

      {/* Pagination */}
      {users.length > 0 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            Showing {(currentPage - 1) * ITEMS_PER_PAGE + 1} to {Math.min(currentPage * ITEMS_PER_PAGE, users.length)} of {users.length} users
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
              disabled={currentPage * ITEMS_PER_PAGE >= users.length}
            >
              Next
            </Button>
          </div>
        </div>
      )}

      {/* User Details Modal */}
      <Dialog open={isViewModalOpen} onOpenChange={setIsViewModalOpen}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          {viewingUser && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-primary/20 border border-primary/30 flex items-center justify-center font-bold text-primary">
                    {viewingUser.full_name?.charAt(0) || 'U'}
                  </div>
                  <div>
                    {viewingUser.full_name || 'User'}
                    <DialogDescription className="text-sm">
                      @{viewingUser.username || 'username'} • {viewingUser.email || 'No email'}
                    </DialogDescription>
                  </div>
                </DialogTitle>
              </DialogHeader>

              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-muted-foreground text-xs">Role</p>
                    <Badge variant="outline" className={cn('mt-1', getRoleBadgeClass(viewingUser.role || 'user'))}>
                      {viewingUser.role || 'user'}
                    </Badge>
                  </div>
                  <div>
                    <p className="text-muted-foreground text-xs">Status</p>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {viewingUser.is_verified && (
                        <Badge className="bg-emerald-500/10 text-emerald-500">Verified</Badge>
                      )}
                      {viewingUser.opt_in_talent_pool && (
                        <Badge className="bg-purple-500/10 text-purple-500">Talent Pool</Badge>
                      )}
                      {viewingUser.is_public && (
                        <Badge className="bg-blue-500/10 text-blue-500">Public</Badge>
                      )}
                    </div>
                  </div>
                  <div>
                    <p className="text-muted-foreground text-xs">Location</p>
                    <p>{viewingUser.country || 'Not specified'}{viewingUser.city ? `, ${viewingUser.city}` : ''}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground text-xs">Timezone</p>
                    <p>{viewingUser.timezone || 'Not specified'}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground text-xs">Experience Level</p>
                    <p>{getExperienceLabel(viewingUser.experience_level)}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground text-xs">Occupation</p>
                    <p>{viewingUser.current_occupation || 'Not specified'}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground text-xs">Employer</p>
                    <p>{viewingUser.employer || 'Not specified'}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground text-xs">Joined</p>
                    <p>{new Date(viewingUser.created_at).toLocaleDateString()}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground text-xs">Last Active</p>
                    <p>{viewingUser.last_active_at ? getTimeAgo(viewingUser.last_active_at) : 'Never'}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground text-xs">Applications</p>
                    <p className="font-medium">{viewingUser.applications_count || 0}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground text-xs">Saved Jobs</p>
                    <p className="font-medium">{viewingUser.saved_jobs_count || 0}</p>
                  </div>
                </div>

                {/* Skills */}
                {viewingUser.skills && viewingUser.skills.length > 0 && (
                  <div>
                    <p className="text-muted-foreground text-xs mb-1">Skills</p>
                    <div className="flex flex-wrap gap-1">
                      {viewingUser.skills.map((skill, i) => (
                        <Badge key={i} variant="secondary" className="text-xs">{skill}</Badge>
                      ))}
                    </div>
                  </div>
                )}

                {/* Languages */}
                {viewingUser.languages && typeof viewingUser.languages === 'object' && Object.keys(viewingUser.languages).length > 0 && (
                  <div>
                    <p className="text-muted-foreground text-xs mb-1">Languages</p>
                    <div className="flex flex-wrap gap-1">
                      {Object.entries(viewingUser.languages).map(([lang, level]) => (
                        <Badge key={lang} variant="outline" className="text-xs">
                          {lang}: {level as string}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}

                {/* Bio */}
                {viewingUser.bio && (
                  <div>
                    <p className="text-muted-foreground text-xs mb-1">Bio</p>
                    <p className="text-sm bg-muted/30 p-3 rounded-xl border border-border/30">
                      {viewingUser.bio}
                    </p>
                  </div>
                )}

                {/* Social Links */}
                <div className="grid grid-cols-2 gap-2 text-sm">
                  {viewingUser.linkedin_url && (
                    <a href={viewingUser.linkedin_url} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                      LinkedIn Profile
                    </a>
                  )}
                  {viewingUser.github_url && (
                    <a href={viewingUser.github_url} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                      GitHub Profile
                    </a>
                  )}
                  {viewingUser.website_url && (
                    <a href={viewingUser.website_url} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                      Personal Website
                    </a>
                  )}
                  {viewingUser.resume_url && (
                    <a href={viewingUser.resume_url} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                      View Resume
                    </a>
                  )}
                </div>
              </div>

              <DialogFooter>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      startEditing(viewingUser);
                      setIsViewModalOpen(false);
                    }}
                  >
                    <Edit className="h-4 w-4 mr-2" />
                    Edit User
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => setIsViewModalOpen(false)}>
                    Close
                  </Button>
                </div>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}