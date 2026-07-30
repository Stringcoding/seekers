'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Tags,
  Plus,
  Search,
  Edit,
  Trash2,
  Save,
  X,
  RefreshCw,
  Grid,
  List,
  Eye,
  EyeOff,
  Folder,
  Hash,
  Briefcase,
  Sparkles,
  Loader2,
  Shield,
  Tag as TagIcon,
  Check,
  ChevronLeft,
  ChevronRight,
  Download,
  Filter,
  ArrowUpDown,
  ChevronDown,
  ChevronUp,
  HelpCircle,
  AlertCircle,
  Clock,
  TrendingUp,
  BarChart3,
  Layers,
  Bookmark,
  Settings,
  MoreVertical,
  Copy,
  ExternalLink,
  Link as LinkIcon,
  Calendar,
  Users,
  Star,
  Zap,
  Flame,
  Crown,
  Rocket,
  Wand2,
  Globe,
  Award,
  Target,
  BriefcaseBusiness,
  Coins,
  CalendarDays,
  Hourglass,
  BadgeCheck,
  Sparkle,
  ZapIcon
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs';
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
// TYPES - MATCHING YOUR SCHEMA
// ============================================

interface Category {
  id: string;
  slug: string;
  name: string;
  icon: string | null;
  description: string | null;
  color: string | null;
  parent_id: string | null;
  is_active: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
  children?: Category[];
  job_count?: number;
  total_applications?: number;
  total_views?: number;
}

interface CategoryWithChildren extends Category {
  children: CategoryWithChildren[];
}

interface Stats {
  total: number;
  active: number;
  inactive: number;
  parent_categories: number;
  subcategories: number;
  total_jobs: number;
  total_applications: number;
  total_views: number;
  most_popular: string | null;
}

// ============================================
// CONSTANTS
// ============================================

const COLOR_OPTIONS = [
  { value: 'blue', label: 'Blue', bgClass: 'bg-blue-500', textClass: 'text-blue-500', ringClass: 'ring-blue-500' },
  { value: 'purple', label: 'Purple', bgClass: 'bg-purple-500', textClass: 'text-purple-500', ringClass: 'ring-purple-500' },
  { value: 'green', label: 'Green', bgClass: 'bg-green-500', textClass: 'text-green-500', ringClass: 'ring-green-500' },
  { value: 'red', label: 'Red', bgClass: 'bg-red-500', textClass: 'text-red-500', ringClass: 'ring-red-500' },
  { value: 'orange', label: 'Orange', bgClass: 'bg-orange-500', textClass: 'text-orange-500', ringClass: 'ring-orange-500' },
  { value: 'pink', label: 'Pink', bgClass: 'bg-pink-500', textClass: 'text-pink-500', ringClass: 'ring-pink-500' },
  { value: 'teal', label: 'Teal', bgClass: 'bg-teal-500', textClass: 'text-teal-500', ringClass: 'ring-teal-500' },
  { value: 'indigo', label: 'Indigo', bgClass: 'bg-indigo-500', textClass: 'text-indigo-500', ringClass: 'ring-indigo-500' },
  { value: 'rose', label: 'Rose', bgClass: 'bg-rose-500', textClass: 'text-rose-500', ringClass: 'ring-rose-500' },
  { value: 'emerald', label: 'Emerald', bgClass: 'bg-emerald-500', textClass: 'text-emerald-500', ringClass: 'ring-emerald-500' },
  { value: 'amber', label: 'Amber', bgClass: 'bg-amber-500', textClass: 'text-amber-500', ringClass: 'ring-amber-500' },
  { value: 'cyan', label: 'Cyan', bgClass: 'bg-cyan-500', textClass: 'text-cyan-500', ringClass: 'ring-cyan-500' },
];

const ICON_OPTIONS = [
  { value: '💼', label: 'Briefcase' },
  { value: '📊', label: 'Chart' },
  { value: '💻', label: 'Computer' },
  { value: '📝', label: 'Document' },
  { value: '🔬', label: 'Science' },
  { value: '📚', label: 'Books' },
  { value: '🌐', label: 'Globe' },
  { value: '🎯', label: 'Target' },
  { value: '⚡', label: 'Zap' },
  { value: '🔥', label: 'Fire' },
  { value: '🌟', label: 'Star' },
  { value: '💡', label: 'Lightbulb' },
  { value: '🧠', label: 'Brain' },
  { value: '🤖', label: 'Robot' },
  { value: '🎨', label: 'Art' },
  { value: '🔒', label: 'Security' },
  { value: '🚀', label: 'Rocket' },
  { value: '📈', label: 'Growth' },
  { value: '🎓', label: 'Education' },
  { value: '💊', label: 'Healthcare' },
];

const SORT_OPTIONS = [
  { value: 'name', label: 'By Name' },
  { value: 'created_at', label: 'Newest First' },
  { value: 'oldest', label: 'Oldest First' },
  { value: 'job_count', label: 'Most Jobs' },
  { value: 'applications', label: 'Most Applications' },
  { value: 'views', label: 'Most Views' },
  { value: 'popularity', label: 'Most Popular' },
];

const ITEMS_PER_PAGE = 12;

// ============================================
// COMPONENT
// ============================================

export default function AdminCategoriesPage() {
  const router = useRouter();
  const { user, loading: authLoading, isAdmin } = useAuth();
  const { addError, addSuccess } = useToast();
  const supabase = createClient();

  // State
  const [categories, setCategories] = useState<CategoryWithChildren[]>([]);
  const [flatCategories, setFlatCategories] = useState<Category[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [filters, setFilters] = useState({
    status: 'all' as 'all' | 'active' | 'inactive',
    hasJobs: 'all' as 'all' | 'has-jobs' | 'no-jobs',
    isSubcategory: 'all' as 'all' | 'parent' | 'subcategory',
  });
  const [sortBy, setSortBy] = useState('name');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [isBulkAction, setIsBulkAction] = useState(false);
  const [viewingCategory, setViewingCategory] = useState<Category | null>(null);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [categoryToDelete, setCategoryToDelete] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState('basic');
  const [formProgress, setFormProgress] = useState(0);
  const [showHelp, setShowHelp] = useState<Record<string, boolean>>({});
  const [isPreviewMode, setIsPreviewMode] = useState(false);

  // Form State
  const [formData, setFormData] = useState<Partial<Category>>({
    name: '',
    slug: '',
    icon: null,
    description: '',
    color: 'blue',
    parent_id: null,
    is_active: true,
    sort_order: 0,
  });

  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Check admin access
  useEffect(() => {
    if (!authLoading && !isAdmin) {
      router.push('/');
      addError('Access denied. Admin privileges required.');
    }
  }, [user, authLoading, isAdmin, router, addError]);

  // Fetch categories
  useEffect(() => {
    if (!isAdmin) return;
    fetchCategories();
    fetchStats();
  }, [isAdmin]);

  // Calculate form progress
  useEffect(() => {
    const requiredFields = [
      formData.name,
      formData.slug,
    ];
    const filledCount = requiredFields.filter(f => f && f.trim && f.trim().length > 0).length;
    const progress = Math.round((filledCount / requiredFields.length) * 100);
    setFormProgress(progress);
  }, [formData]);

  // Reset page on filter change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, filters, sortBy, sortOrder]);

  const fetchStats = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from('categories')
        .select('*');

      if (error) throw error;

      // Get job counts for each category
      let totalJobs = 0;
      let totalApps = 0;
      let totalViews = 0;
      let popularCategory = null;
      let maxJobs = 0;

      for (const category of data || []) {
        const { data: jobData } = await supabase
          .from('job_categories')
          .select('job_id')
          .eq('category_id', category.id);

        const jobCount = jobData?.length || 0;
        totalJobs += jobCount;

        if (jobCount > maxJobs) {
          maxJobs = jobCount;
          popularCategory = category.name;
        }

        // Get application and view counts from jobs
        if (jobData && jobData.length > 0) {
          const jobIds = jobData.map(j => j.job_id);
          const { data: jobs } = await supabase
            .from('jobs')
            .select('applications_count, views_count')
            .in('id', jobIds);

          if (jobs) {
            totalApps += jobs.reduce((sum, j) => sum + (j.applications_count || 0), 0);
            totalViews += jobs.reduce((sum, j) => sum + (j.views_count || 0), 0);
          }
        }
      }

      const statsData: Stats = {
        total: data.length,
        active: data.filter((c: any) => c.is_active).length,
        inactive: data.filter((c: any) => !c.is_active).length,
        parent_categories: data.filter((c: any) => !c.parent_id).length,
        subcategories: data.filter((c: any) => c.parent_id).length,
        total_jobs: totalJobs,
        total_applications: totalApps,
        total_views: totalViews,
        most_popular: popularCategory,
      };

      setStats(statsData);
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  }, [supabase]);

  const fetchCategories = useCallback(async () => {
    setIsLoading(true);

    try {
      // Fetch all categories
      let query = supabase
        .from('categories')
        .select('*');

      // Apply search
      if (searchQuery) {
        query = query.or(
          `name.ilike.%${searchQuery}%,slug.ilike.%${searchQuery}%,description.ilike.%${searchQuery}%`
        );
      }

      // Apply status filter
      if (filters.status === 'active') {
        query = query.eq('is_active', true);
      } else if (filters.status === 'inactive') {
        query = query.eq('is_active', false);
      }

      // Apply subcategory filter
      if (filters.isSubcategory === 'parent') {
        query = query.is('parent_id', null);
      } else if (filters.isSubcategory === 'subcategory') {
        query = query.not('parent_id', 'is', null);
      }

      // Apply sorting
      switch (sortBy) {
        case 'name':
          query = query.order('name', { ascending: sortOrder === 'asc' });
          break;
        case 'created_at':
          query = query.order('created_at', { ascending: sortOrder === 'asc' });
          break;
        case 'oldest':
          query = query.order('created_at', { ascending: true });
          break;
        default:
          query = query.order('sort_order', { ascending: true });
      }

      const { data, error } = await query;

      if (error) throw error;

      // Get job counts and other metrics
      const categoriesWithData = await Promise.all(
        (data || []).map(async (category: Category) => {
          // Get job count
          const { data: jobData, error: jobError } = await supabase
            .from('job_categories')
            .select('job_id')
            .eq('category_id', category.id);

          if (jobError) throw jobError;

          const jobIds = jobData?.map(j => j.job_id) || [];
          const jobCount = jobIds.length;

          // Get applications and views
          let applications = 0;
          let views = 0;
          if (jobIds.length > 0) {
            const { data: jobs } = await supabase
              .from('jobs')
              .select('applications_count, views_count')
              .in('id', jobIds);

            if (jobs) {
              applications = jobs.reduce((sum, j) => sum + (j.applications_count || 0), 0);
              views = jobs.reduce((sum, j) => sum + (j.views_count || 0), 0);
            }
          }

          return {
            ...category,
            job_count: jobCount,
            total_applications: applications,
            total_views: views,
          };
        })
      );

      // Post-process sorting for metrics
      let sortedData = categoriesWithData;
      if (sortBy === 'job_count') {
        sortedData.sort((a, b) => {
          const aVal = a.job_count || 0;
          const bVal = b.job_count || 0;
          return sortOrder === 'asc' ? aVal - bVal : bVal - aVal;
        });
      } else if (sortBy === 'applications') {
        sortedData.sort((a, b) => {
          const aVal = a.total_applications || 0;
          const bVal = b.total_applications || 0;
          return sortOrder === 'asc' ? aVal - bVal : bVal - aVal;
        });
      } else if (sortBy === 'views') {
        sortedData.sort((a, b) => {
          const aVal = a.total_views || 0;
          const bVal = b.total_views || 0;
          return sortOrder === 'asc' ? aVal - bVal : bVal - aVal;
        });
      } else if (sortBy === 'popularity') {
        sortedData.sort((a, b) => {
          const aScore = (a.job_count || 0) * 2 + (a.total_applications || 0) + (a.total_views || 0);
          const bScore = (b.job_count || 0) * 2 + (b.total_applications || 0) + (b.total_views || 0);
          return sortOrder === 'asc' ? aScore - bScore : bScore - aScore;
        });
      }

      // Apply hasJobs filter
      if (filters.hasJobs === 'has-jobs') {
        sortedData = sortedData.filter(c => (c.job_count || 0) > 0);
      } else if (filters.hasJobs === 'no-jobs') {
        sortedData = sortedData.filter(c => (c.job_count || 0) === 0);
      }

      // Store flat list
      setFlatCategories(sortedData);

      // Build hierarchical tree
      const categoryMap = new Map<string, CategoryWithChildren>();
      sortedData.forEach((cat: Category) => {
        categoryMap.set(cat.id, { ...cat, children: [] });
      });

      const rootCategories: CategoryWithChildren[] = [];
      categoryMap.forEach((cat) => {
        if (cat.parent_id) {
          const parent = categoryMap.get(cat.parent_id);
          if (parent) {
            parent.children = parent.children || [];
            parent.children.push(cat);
          }
        } else {
          rootCategories.push(cat);
        }
      });

      // Sort children by sort_order
      rootCategories.forEach((cat) => {
        if (cat.children) {
          cat.children.sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0));
        }
      });

      setCategories(rootCategories);
    } catch (error: any) {
      console.error('Error fetching categories:', error);
      addError('Failed to load categories');
    } finally {
      setIsLoading(false);
    }
  }, [searchQuery, filters, sortBy, sortOrder, addError, supabase]);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await fetchCategories();
    await fetchStats();
    setIsRefreshing(false);
    addSuccess('Categories refreshed');
  };

  // Handle Export CSV
  const handleExportCSV = async () => {
    setIsExporting(true);
    try {
      const { data, error } = await supabase
        .from('categories')
        .select('*');

      if (error) throw error;

      const headers = ['Name', 'Slug', 'Description', 'Status', 'Jobs', 'Applications', 'Views', 'Created Date'];
      const rows = (data || []).map((c: any) => [
        c.name,
        c.slug,
        c.description || '',
        c.is_active ? 'Active' : 'Inactive',
        c.job_count || 0,
        c.total_applications || 0,
        c.total_views || 0,
        new Date(c.created_at).toLocaleDateString(),
      ]);

      const csv = [headers.join(','), ...rows.map(row => row.join(','))].join('\n');
      const blob = new Blob([csv], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `categories-${new Date().toISOString().split('T')[0]}.csv`;
      a.click();
      window.URL.revokeObjectURL(url);
      addSuccess('CSV exported successfully');
    } catch (error: any) {
      console.error('Error exporting categories:', error);
      addError('Failed to export categories');
    } finally {
      setIsExporting(false);
    }
  };

  const generateSlug = (name: string) => {
    return name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
  };

  const handleFormChange = (field: string, value: any) => {
    setFormData(prev => {
      const updated = { ...prev, [field]: value };
      if (field === 'name') {
        updated.slug = generateSlug(value);
      }
      return updated;
    });

    if (formErrors[field]) {
      setFormErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const toggleHelp = (field: string) => {
    setShowHelp(prev => ({ ...prev, [field]: !prev[field] }));
  };

  const validateForm = () => {
    const errors: Record<string, string> = {};

    if (!formData.name?.trim()) {
      errors.name = 'Category name is required';
    } else if (formData.name.length < 2) {
      errors.name = 'Name must be at least 2 characters';
    }

    if (!formData.slug?.trim()) {
      errors.slug = 'Slug is required';
    } else if (!/^[a-z0-9-]+$/.test(formData.slug)) {
      errors.slug = 'Slug can only contain lowercase letters, numbers, and hyphens';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleCreate = async () => {
    if (!validateForm()) return;

    setIsSubmitting(true);

    try {
      // Check if slug exists
      const { data: existing, error: checkError } = await supabase
        .from('categories')
        .select('slug')
        .eq('slug', formData.slug)
        .maybeSingle();

      if (checkError) throw checkError;

      if (existing) {
        setFormErrors({ slug: 'A category with this slug already exists' });
        setIsSubmitting(false);
        return;
      }

      const { data, error } = await supabase
        .from('categories')
        .insert({
          name: formData.name,
          slug: formData.slug,
          icon: formData.icon || null,
          description: formData.description || null,
          color: formData.color || 'blue',
          parent_id: formData.parent_id || null,
          is_active: formData.is_active !== undefined ? formData.is_active : true,
          sort_order: flatCategories.length,
        })
        .select()
        .single();

      if (error) throw error;

      const newCategory: CategoryWithChildren = {
        ...data,
        children: [],
        job_count: 0,
        total_applications: 0,
        total_views: 0,
      };

      setCategories(prev => [...prev, newCategory]);
      setFlatCategories(prev => [...prev, data]);
      setIsCreating(false);
      resetForm();
      fetchStats();
      addSuccess('Category created successfully');
    } catch (error: any) {
      console.error('Error creating category:', error);
      addError('Failed to create category');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdate = async (id: string) => {
    if (!validateForm()) return;

    setIsSubmitting(true);

    try {
      // Check if slug exists for other categories
      const { data: existing, error: checkError } = await supabase
        .from('categories')
        .select('slug')
        .eq('slug', formData.slug)
        .neq('id', id)
        .maybeSingle();

      if (checkError) throw checkError;

      if (existing) {
        setFormErrors({ slug: 'A category with this slug already exists' });
        setIsSubmitting(false);
        return;
      }

      const { data, error } = await supabase
        .from('categories')
        .update({
          name: formData.name,
          slug: formData.slug,
          icon: formData.icon || null,
          description: formData.description || null,
          color: formData.color || 'blue',
          parent_id: formData.parent_id || null,
          is_active: formData.is_active !== undefined ? formData.is_active : true,
          updated_at: new Date().toISOString(),
        })
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;

      const updateCategoryInTree = (cats: CategoryWithChildren[]): CategoryWithChildren[] => {
        return cats.map((cat) => {
          if (cat.id === id) {
            return { ...cat, ...data };
          }
          if (cat.children && cat.children.length > 0) {
            return { ...cat, children: updateCategoryInTree(cat.children) };
          }
          return cat;
        });
      };

      setCategories(updateCategoryInTree(categories));
      setFlatCategories(prev => prev.map(c => c.id === id ? { ...c, ...data } : c));
      setEditingId(null);
      resetForm();
      fetchStats();
      addSuccess('Category updated successfully');
    } catch (error: any) {
      console.error('Error updating category:', error);
      addError('Failed to update category');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this category? This action cannot be undone.')) return;

    try {
      // Check if category has jobs
      const { data: jobData, error: countError } = await supabase
        .from('job_categories')
        .select('job_id')
        .eq('category_id', id);

      if (countError) throw countError;

      if (jobData && jobData.length > 0) {
        addError(`Cannot delete category with ${jobData.length} associated jobs. Remove or reassign those jobs first.`);
        return;
      }

      const { error } = await supabase
        .from('categories')
        .delete()
        .eq('id', id);

      if (error) throw error;

      const removeCategoryFromTree = (cats: CategoryWithChildren[]): CategoryWithChildren[] => {
        return cats.filter((cat) => {
          if (cat.id === id) return false;
          if (cat.children && cat.children.length > 0) {
            cat.children = removeCategoryFromTree(cat.children);
          }
          return true;
        });
      };

      setCategories(removeCategoryFromTree(categories));
      setFlatCategories(prev => prev.filter(c => c.id !== id));
      setSelectedCategories(prev => prev.filter(selectedId => selectedId !== id));
      fetchStats();
      addSuccess('Category deleted successfully');
    } catch (error: any) {
      console.error('Error deleting category:', error);
      addError('Failed to delete category');
    }
  };

  // Bulk actions
  const handleBulkAction = async (action: 'delete' | 'activate' | 'deactivate') => {
    if (selectedCategories.length === 0) return;

    const actionLabels = {
      delete: 'delete',
      activate: 'activate',
      deactivate: 'deactivate',
    };

    if (!confirm(`Are you sure you want to ${actionLabels[action]} ${selectedCategories.length} categories?`)) return;

    setIsBulkAction(true);
    try {
      let updateData: any = {};
      let operation;

      switch (action) {
        case 'delete':
          // Check if any categories have jobs
          const { data: jobsData } = await supabase
            .from('job_categories')
            .select('category_id')
            .in('category_id', selectedCategories);

          if (jobsData && jobsData.length > 0) {
            addError(`Cannot delete categories with associated jobs. Remove the jobs first.`);
            setIsBulkAction(false);
            return;
          }
          operation = supabase.from('categories').delete().in('id', selectedCategories);
          break;
        case 'activate':
          updateData = { is_active: true };
          operation = supabase.from('categories').update(updateData).in('id', selectedCategories);
          break;
        case 'deactivate':
          updateData = { is_active: false };
          operation = supabase.from('categories').update(updateData).in('id', selectedCategories);
          break;
      }

      const { error } = await operation;

      if (error) throw error;

      setSelectedCategories([]);
      fetchCategories();
      fetchStats();
      addSuccess(`${selectedCategories.length} categories ${actionLabels[action]}d successfully`);
    } catch (error: any) {
      console.error('Error performing bulk action:', error);
      addError(`Failed to ${actionLabels[action]} categories`);
    } finally {
      setIsBulkAction(false);
    }
  };

  const handleToggleActive = async (id: string, currentStatus: boolean) => {
    try {
      const { error } = await supabase
        .from('categories')
        .update({
          is_active: !currentStatus,
          updated_at: new Date().toISOString(),
        })
        .eq('id', id);

      if (error) throw error;

      const updateCategoryInTree = (cats: CategoryWithChildren[]): CategoryWithChildren[] => {
        return cats.map((cat) => {
          if (cat.id === id) {
            return { ...cat, is_active: !currentStatus };
          }
          if (cat.children && cat.children.length > 0) {
            return { ...cat, children: updateCategoryInTree(cat.children) };
          }
          return cat;
        });
      };

      setCategories(updateCategoryInTree(categories));
      setFlatCategories(prev => prev.map(c => c.id === id ? { ...c, is_active: !currentStatus } : c));
      fetchStats();
      addSuccess(`Category ${!currentStatus ? 'activated' : 'deactivated'}`);
    } catch (error: any) {
      console.error('Error toggling category status:', error);
      addError('Failed to update category status');
    }
  };

  const startEditing = (category: Category) => {
    setEditingId(category.id);
    setFormData({
      name: category.name,
      slug: category.slug,
      icon: category.icon,
      description: category.description || '',
      color: category.color || 'blue',
      parent_id: category.parent_id,
      is_active: category.is_active,
      sort_order: category.sort_order,
    });
    setFormErrors({});
  };

  const cancelEditing = () => {
    setEditingId(null);
    resetForm();
  };

  const resetForm = () => {
    setFormData({
      name: '',
      slug: '',
      icon: null,
      description: '',
      color: 'blue',
      parent_id: null,
      is_active: true,
      sort_order: 0,
    });
    setFormErrors({});
  };

  // Toggle selection
  const toggleSelection = (id: string) => {
    setSelectedCategories(prev =>
      prev.includes(id)
        ? prev.filter(selectedId => selectedId !== id)
        : [...prev, id]
    );
  };

  const toggleSelectAll = () => {
    if (selectedCategories.length === paginatedCategories.length) {
      setSelectedCategories([]);
    } else {
      setSelectedCategories(paginatedCategories.map(c => c.id));
    }
  };

  const getColorClass = (color: string | null) => {
    const found = COLOR_OPTIONS.find(c => c.value === color);
    return found?.bgClass || 'bg-blue-500';
  };

  const getColorTextClass = (color: string | null) => {
    const found = COLOR_OPTIONS.find(c => c.value === color);
    return found?.textClass || 'text-blue-500';
  };

  const getStatusBadge = (category: Category) => {
    if (category.is_active) {
      return <Badge className="bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30">Active</Badge>;
    }
    return <Badge variant="outline" className="text-muted-foreground">Inactive</Badge>;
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

  const getParentOptions = (excludeId?: string): Category[] => {
    return flatCategories.filter(c => c.id !== excludeId);
  };

  // Filter & Pagination
  const filteredCategories = flatCategories;
  const paginatedCategories = filteredCategories.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  // Loading Skeleton
  if (isLoading || authLoading) {
    return (
      <div className="min-h-screen relative p-6 md:p-10 space-y-8 max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <Skeleton className="h-10 w-64 rounded-xl bg-card/60 backdrop-blur-md" />
          <div className="flex gap-2">
            <Skeleton className="h-10 w-28 rounded-xl" />
            <Skeleton className="h-10 w-36 rounded-xl" />
          </div>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {[...Array(6)].map((_, i) => (
            <Skeleton key={i} className="h-24 rounded-2xl bg-card/40 backdrop-blur-md" />
          ))}
        </div>
        <Skeleton className="h-16 w-full rounded-2xl bg-card/40 backdrop-blur-md" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <Skeleton key={i} className="h-64 rounded-2xl bg-card/40 backdrop-blur-md" />
          ))}
        </div>
      </div>
    );
  }

  // Access Denied
  if (!isAdmin) {
    return (
      <div className="container mx-auto px-4 py-16 text-center max-w-md">
        <div className="p-8 backdrop-blur-xl bg-card/40 border border-destructive/20 rounded-3xl shadow-2xl">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-destructive/10 border border-destructive/20 flex items-center justify-center mb-5 text-destructive">
            <Shield className="h-8 w-8" />
          </div>
          <h1 className="text-2xl font-bold font-heading mb-2">Access Restricted</h1>
          <p className="text-sm text-muted-foreground mb-6">
            Administrator rights are required to manage platform taxonomy and categories.
          </p>
          <Link href="/admin">
            <Button className="w-full rounded-xl bg-primary hover:bg-primary/90 shadow-lg shadow-primary/25">
              Return to Control Panel
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <TooltipProvider>
      <div className="relative min-h-screen text-foreground p-4 sm:p-6 md:p-10 transition-colors duration-300">
        {/* Background Ambient Glows */}
        <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
          <div className="absolute -top-20 -left-20 w-96 h-96 bg-primary/10 rounded-full blur-3xl" />
          <div className="absolute top-1/2 -right-20 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl" />
          <div className="absolute bottom-20 left-1/2 w-96 h-96 bg-indigo-500/5 rounded-full blur-3xl" />
        </div>

        <div className="relative max-w-7xl mx-auto space-y-8">

          {/* Header Bar */}
          <header className="flex flex-col md:flex-row md:items-center justify-between gap-6 p-6 rounded-3xl bg-card/40 backdrop-blur-xl border border-white/10 dark:border-white/5 shadow-2xl">
            <div className="flex items-center gap-4">
              <div className="p-3.5 rounded-2xl bg-gradient-to-br from-primary/20 via-primary/10 to-transparent border border-primary/20 text-primary shadow-inner">
                <Tags className="h-8 w-8" />
              </div>
              <div>
                <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight bg-gradient-to-r from-foreground via-foreground/90 to-foreground/70 bg-clip-text text-transparent">
                  Taxonomy & Categories
                </h1>
                <p className="text-sm text-muted-foreground/80 mt-0.5 flex items-center gap-2">
                  <span>Organize platform opportunities, subcategories, and tagging structures</span>
                  <Badge variant="outline" className="text-[10px]">
                    {stats?.total || 0} categories
                  </Badge>
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 flex-wrap">
              <Button
                onClick={handleExportCSV}
                variant="outline"
                disabled={isExporting}
                className="gap-2 rounded-xl bg-background/50 backdrop-blur-md border border-border/50 hover:bg-card/60 transition-all duration-200"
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
                onClick={handleRefresh}
                disabled={isRefreshing}
                className="gap-2 rounded-xl bg-background/50 backdrop-blur-md border border-border/50 hover:bg-card/60 transition-all duration-200"
              >
                <RefreshCw className={cn('h-4 w-4', isRefreshing && 'animate-spin')} />
                <span>Refresh</span>
              </Button>
              <Button
                onClick={() => setIsCreating(true)}
                className="gap-2 rounded-xl bg-gradient-to-r from-primary to-primary/90 hover:from-primary/90 hover:to-primary shadow-lg shadow-primary/25 transition-all duration-200 active:scale-95"
              >
                <Plus className="h-4 w-4" />
                New Category
              </Button>
            </div>
          </header>

          {/* Stats Cards */}
          {stats && (
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-4">
              <Card className="p-4 bg-card/30 backdrop-blur-md border border-white/10 shadow-md">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-muted-foreground font-medium">Total</p>
                    <p className="text-2xl font-bold mt-1">{stats.total}</p>
                  </div>
                  <Layers className="h-8 w-8 text-muted-foreground/60" />
                </div>
              </Card>

              <Card className="p-4 bg-emerald-500/5 border-emerald-500/20">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-muted-foreground font-medium">Active</p>
                    <p className="text-2xl font-bold text-emerald-500">{stats.active}</p>
                  </div>
                  <Check className="h-8 w-8 text-emerald-500/60" />
                </div>
              </Card>

              <Card className="p-4 bg-amber-500/5 border-amber-500/20">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-muted-foreground font-medium">Inactive</p>
                    <p className="text-2xl font-bold text-amber-500">{stats.inactive}</p>
                  </div>
                  <EyeOff className="h-8 w-8 text-amber-500/60" />
                </div>
              </Card>

              <Card className="p-4 bg-blue-500/5 border-blue-500/20">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-muted-foreground font-medium">Parent</p>
                    <p className="text-2xl font-bold text-blue-500">{stats.parent_categories}</p>
                  </div>
                  <Folder className="h-8 w-8 text-blue-500/60" />
                </div>
              </Card>

              <Card className="p-4 bg-purple-500/5 border-purple-500/20">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-muted-foreground font-medium">Subcategories</p>
                    <p className="text-2xl font-bold text-purple-500">{stats.subcategories}</p>
                  </div>
                  <Hash className="h-8 w-8 text-purple-500/60" />
                </div>
              </Card>

              <Card className="p-4 bg-indigo-500/5 border-indigo-500/20">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-muted-foreground font-medium">Total Jobs</p>
                    <p className="text-2xl font-bold text-indigo-500">{stats.total_jobs}</p>
                  </div>
                  <Briefcase className="h-8 w-8 text-indigo-500/60" />
                </div>
              </Card>

              <Card className="p-4 bg-sky-500/5 border-sky-500/20">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-muted-foreground font-medium">Applications</p>
                    <p className="text-2xl font-bold text-sky-500">{stats.total_applications}</p>
                  </div>
                  <Users className="h-8 w-8 text-sky-500/60" />
                </div>
              </Card>

              <Card className="p-4 bg-rose-500/5 border-rose-500/20">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-muted-foreground font-medium">Most Popular</p>
                    <p className="text-xl font-bold text-rose-500 truncate max-w-[80px]">{stats.most_popular || 'N/A'}</p>
                  </div>
                  <TrendingUp className="h-8 w-8 text-rose-500/60" />
                </div>
              </Card>
            </div>
          )}

          {/* Bulk Actions Bar */}
          {selectedCategories.length > 0 && (
            <div className="flex items-center justify-between p-4 rounded-2xl bg-primary/10 border border-primary/20 backdrop-blur-md">
              <span className="text-sm font-medium">
                {selectedCategories.length} categor{selectedCategories.length > 1 ? 'ies' : 'y'} selected
              </span>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setSelectedCategories([])}
                  className="h-8 text-xs rounded-xl"
                >
                  <X className="h-3.5 w-3.5 mr-1" />
                  Deselect All
                </Button>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" size="sm" className="h-8 text-xs gap-1 rounded-xl">
                      <MoreVertical className="h-3.5 w-3.5" />
                      Actions
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => handleBulkAction('activate')}>
                      <Check className="h-3.5 w-3.5 mr-2" />
                      Activate
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => handleBulkAction('deactivate')}>
                      <EyeOff className="h-3.5 w-3.5 mr-2" />
                      Deactivate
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

          {/* Filter and View Bar */}
          <Card className="p-4 bg-card/40 backdrop-blur-xl border border-white/10 dark:border-white/5 shadow-lg">
            <div className="flex flex-col md:flex-row items-center gap-4">
              <div className="relative w-full md:w-96">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  type="text"
                  placeholder="Search category titles, slugs, or descriptions..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 rounded-xl bg-background/50 border-border/40 focus:border-primary/50 transition-all duration-200"
                />
              </div>

              <div className="flex items-center gap-2 w-full md:w-auto flex-wrap justify-end">
                <select
                  value={filters.status}
                  onChange={(e) => setFilters(prev => ({ ...prev, status: e.target.value as any }))}
                  className="bg-background/50 border border-border/40 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 cursor-pointer transition-all"
                >
                  <option value="all">All Status</option>
                  <option value="active">Active Only</option>
                  <option value="inactive">Inactive Only</option>
                </select>

                <select
                  value={filters.hasJobs}
                  onChange={(e) => setFilters(prev => ({ ...prev, hasJobs: e.target.value as any }))}
                  className="bg-background/50 border border-border/40 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 cursor-pointer transition-all"
                >
                  <option value="all">All Categories</option>
                  <option value="has-jobs">With Jobs</option>
                  <option value="no-jobs">No Jobs</option>
                </select>

                <select
                  value={filters.isSubcategory}
                  onChange={(e) => setFilters(prev => ({ ...prev, isSubcategory: e.target.value as any }))}
                  className="bg-background/50 border border-border/40 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 cursor-pointer transition-all"
                >
                  <option value="all">All Types</option>
                  <option value="parent">Parent Categories</option>
                  <option value="subcategory">Subcategories</option>
                </select>

                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="bg-background/50 border border-border/40 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 cursor-pointer transition-all"
                >
                  {SORT_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>{option.label}</option>
                  ))}
                </select>

                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc')}
                  className="h-10 w-10 rounded-xl border-border/40"
                >
                  {sortOrder === 'asc' ? <ChevronLeft className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                </Button>

                <div className="flex items-center gap-1 p-1 bg-background/40 backdrop-blur-md rounded-xl border border-border/40">
                  <button
                    onClick={() => setViewMode('grid')}
                    className={cn(
                      'p-2 rounded-lg transition-all duration-200',
                      viewMode === 'grid'
                        ? 'bg-primary text-primary-foreground shadow-md'
                        : 'text-muted-foreground hover:text-foreground hover:bg-card/50'
                    )}
                    aria-label="Grid View"
                  >
                    <Grid className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => setViewMode('list')}
                    className={cn(
                      'p-2 rounded-lg transition-all duration-200',
                      viewMode === 'list'
                        ? 'bg-primary text-primary-foreground shadow-md'
                        : 'text-muted-foreground hover:text-foreground hover:bg-card/50'
                    )}
                    aria-label="List View"
                  >
                    <List className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          </Card>

          {/* Create Category Form */}
          {isCreating && (
            <Card className="p-6 rounded-3xl bg-card/60 backdrop-blur-2xl border border-primary/30 shadow-2xl space-y-6">
              <div className="flex items-center justify-between pb-4 border-b border-border/40">
                <div className="flex items-center gap-2">
                  <Sparkles className="h-5 w-5 text-primary" />
                  <h3 className="font-bold text-lg">Create New Category</h3>
                  <Badge variant="outline" className="text-[10px]">
                    {formProgress}% complete
                  </Badge>
                </div>
                <Button size="icon" variant="ghost" onClick={() => { setIsCreating(false); resetForm(); }}>
                  <X className="h-4 w-4" />
                </Button>
              </div>

              <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                <TabsList className="grid grid-cols-2 gap-2 p-1 bg-muted/30 rounded-xl mb-4">
                  <TabsTrigger value="basic" className="rounded-lg gap-2 text-xs">
                    <Tags className="h-3.5 w-3.5" />
                    Basic Info
                  </TabsTrigger>
                  <TabsTrigger value="details" className="rounded-lg gap-2 text-xs">
                    <Settings className="h-3.5 w-3.5" />
                    Details
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="basic" className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1">
                        Category Name <span className="text-destructive">*</span>
                        <button type="button" onClick={() => toggleHelp('name')} className="text-muted-foreground hover:text-foreground">
                          <HelpCircle className="h-3.5 w-3.5" />
                        </button>
                      </label>
                      {showHelp.name && (
                        <p className="text-[10px] text-muted-foreground mt-0.5">Clear, descriptive category name for job classification</p>
                      )}
                      <Input
                        value={formData.name || ''}
                        onChange={(e) => handleFormChange('name', e.target.value)}
                        className={cn('mt-1.5 rounded-xl bg-background/50', formErrors.name && 'border-destructive')}
                        placeholder="e.g. AI Prompt Engineering"
                      />
                      {formErrors.name && <p className="text-xs text-destructive mt-1 flex items-center gap-1">
                        <AlertCircle className="h-3 w-3" />
                        {formErrors.name}
                      </p>}
                    </div>

                    <div>
                      <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1">
                        URL Slug <span className="text-destructive">*</span>
                        <button type="button" onClick={() => toggleHelp('slug')} className="text-muted-foreground hover:text-foreground">
                          <HelpCircle className="h-3.5 w-3.5" />
                        </button>
                      </label>
                      {showHelp.slug && (
                        <p className="text-[10px] text-muted-foreground mt-0.5">URL friendly identifier. Auto-generated from name.</p>
                      )}
                      <Input
                        value={formData.slug || ''}
                        onChange={(e) => handleFormChange('slug', e.target.value)}
                        className={cn('mt-1.5 rounded-xl bg-background/50', formErrors.slug && 'border-destructive')}
                        placeholder="e.g. ai-prompt-engineering"
                      />
                      {formErrors.slug && <p className="text-xs text-destructive mt-1 flex items-center gap-1">
                        <AlertCircle className="h-3 w-3" />
                        {formErrors.slug}
                      </p>}
                    </div>

                    <div className="md:col-span-2">
                      <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                        Description
                      </label>
                      <Textarea
                        value={formData.description || ''}
                        onChange={(e) => handleFormChange('description', e.target.value)}
                        className="mt-1.5 rounded-xl bg-background/50"
                        placeholder="Brief summary of what this category represents..."
                        rows={2}
                      />
                    </div>

                    <div>
                      <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Emoji Icon</label>
                      <Select
                        value={formData.icon || ''}
                        onValueChange={(value) => handleFormChange('icon', value)}
                      >
                        <SelectTrigger className="mt-1.5 rounded-xl bg-background/50">
                          <SelectValue placeholder="Select icon..." />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="">None</SelectItem>
                          {ICON_OPTIONS.map((icon) => (
                            <SelectItem key={icon.value} value={icon.value}>
                              {icon.value} - {icon.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Color Theme</label>
                      <div className="flex flex-wrap gap-2 mt-1.5">
                        {COLOR_OPTIONS.map((color) => (
                          <button
                            key={color.value}
                            type="button"
                            onClick={() => handleFormChange('color', color.value)}
                            className={cn(
                              'w-8 h-8 rounded-full transition-all flex items-center justify-center',
                              color.bgClass,
                              formData.color === color.value 
                                ? 'ring-2 ring-primary ring-offset-2 ring-offset-background scale-110 shadow-lg' 
                                : 'opacity-60 hover:opacity-100'
                            )}
                          >
                            {formData.color === color.value && <Check className="h-3.5 w-3.5 text-white" />}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="details" className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Parent Category</label>
                      <Select
                        value={formData.parent_id || ''}
                        onValueChange={(value) => handleFormChange('parent_id', value || null)}
                      >
                        <SelectTrigger className="mt-1.5 rounded-xl bg-background/50">
                          <SelectValue placeholder="None (Top Level)" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="">None (Top Level Category)</SelectItem>
                          {getParentOptions().map((cat) => (
                            <SelectItem key={cat.id} value={cat.id}>
                              {cat.icon} {cat.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Status</label>
                      <div className="flex items-center gap-3 mt-1.5">
                        <button
                          type="button"
                          onClick={() => handleFormChange('is_active', true)}
                          className={cn(
                            'px-4 py-2 rounded-xl text-xs font-semibold border transition-all',
                            formData.is_active !== false
                              ? 'bg-emerald-500/20 text-emerald-500 border-emerald-500/30 shadow-md'
                              : 'bg-card/30 border-white/10 text-muted-foreground'
                          )}
                        >
                          <Check className="h-3 w-3 inline mr-1" />
                          Active
                        </button>
                        <button
                          type="button"
                          onClick={() => handleFormChange('is_active', false)}
                          className={cn(
                            'px-4 py-2 rounded-xl text-xs font-semibold border transition-all',
                            formData.is_active === false
                              ? 'bg-muted text-muted-foreground border-white/10'
                              : 'bg-card/30 border-white/10 text-muted-foreground'
                          )}
                        >
                          <EyeOff className="h-3 w-3 inline mr-1" />
                          Inactive
                        </button>
                      </div>
                    </div>

                    <div className="md:col-span-2">
                      <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Sort Order</label>
                      <Input
                        type="number"
                        value={formData.sort_order || 0}
                        onChange={(e) => handleFormChange('sort_order', parseInt(e.target.value) || 0)}
                        className="mt-1.5 rounded-xl bg-background/50"
                        placeholder="0"
                        min="0"
                      />
                      <p className="text-[10px] text-muted-foreground mt-1">Higher numbers appear later in lists</p>
                    </div>
                  </div>
                </TabsContent>
              </Tabs>

              <div className="flex gap-3 pt-4 border-t border-border/40 justify-end">
                <Button variant="ghost" onClick={() => { setIsCreating(false); resetForm(); }}>
                  Cancel
                </Button>
                <Button onClick={handleCreate} disabled={isSubmitting} className="gap-2">
                  {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                  Create Category
                </Button>
              </div>
            </Card>
          )}

          {/* Display Content */}
          {filteredCategories.length > 0 ? (
            <>
              <div className={viewMode === 'grid' 
                ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'
                : 'rounded-3xl bg-card/30 backdrop-blur-xl border border-white/10 dark:border-white/5 shadow-xl overflow-hidden'
              }>
                {viewMode === 'grid' ? (
                  /* Grid View */
                  paginatedCategories.map((category) => (
                    <div
                      key={category.id}
                      className={cn(
                        "group relative rounded-3xl bg-card/30 backdrop-blur-xl border transition-all duration-300 p-6 flex flex-col justify-between shadow-lg hover:shadow-2xl",
                        selectedCategories.includes(category.id)
                          ? "border-primary ring-2 ring-primary/30 bg-primary/5"
                          : "border-white/10 dark:border-white/5 hover:border-primary/40 hover:bg-card/50 hover:shadow-primary/5",
                        !category.is_active && "opacity-60"
                      )}
                    >
                      {/* Selection Checkbox */}
                      <div className="absolute top-3 left-3 z-10">
                        <input
                          type="checkbox"
                          checked={selectedCategories.includes(category.id)}
                          onChange={() => toggleSelection(category.id)}
                          className="w-4 h-4 rounded border-border text-primary focus:ring-primary/40"
                          onClick={(e) => e.stopPropagation()}
                        />
                      </div>

                      {editingId === category.id ? (
                        /* Inline Edit Form */
                        <div className="space-y-4">
                          <div>
                            <Input
                              value={formData.name || ''}
                              onChange={(e) => handleFormChange('name', e.target.value)}
                              placeholder="Name"
                              className="rounded-xl"
                            />
                          </div>
                          <div>
                            <Input
                              value={formData.slug || ''}
                              onChange={(e) => handleFormChange('slug', e.target.value)}
                              placeholder="Slug"
                              className="rounded-xl"
                            />
                          </div>
                          <div>
                            <Textarea
                              value={formData.description || ''}
                              onChange={(e) => handleFormChange('description', e.target.value)}
                              placeholder="Description"
                              className="rounded-xl"
                              rows={2}
                            />
                          </div>
                          <div className="flex gap-2">
                            <Button size="sm" onClick={() => handleUpdate(category.id)} disabled={isSubmitting} className="flex-1">
                              {isSubmitting ? <Loader2 className="h-3 w-3 animate-spin" /> : 'Save'}
                            </Button>
                            <Button size="sm" variant="outline" onClick={cancelEditing}>
                              Cancel
                            </Button>
                          </div>
                        </div>
                      ) : (
                        /* Normal View */
                        <>
                          <div className="space-y-4">
                            <div className="flex items-start justify-between gap-3">
                              <div className="flex items-center gap-3">
                                <div className={cn(
                                  "w-12 h-12 rounded-2xl flex items-center justify-center text-2xl border shadow-inner",
                                  getColorClass(category.color)
                                )}>
                                  {category.icon || <Hash className="h-5 w-5 text-white" />}
                                </div>
                                <div>
                                  <h3 className="font-bold text-foreground text-base tracking-tight group-hover:text-primary transition-colors line-clamp-1">
                                    {category.name}
                                  </h3>
                                  <div className="flex items-center gap-1.5">
                                    <p className="text-xs text-muted-foreground font-mono">/{category.slug}</p>
                                    {getStatusBadge(category)}
                                  </div>
                                </div>
                              </div>

                              <div className="flex items-center gap-1">
                                {category.parent_id && (
                                  <Tooltip>
                                    <TooltipTrigger asChild>
                                      <span className="p-1 rounded-full bg-purple-500/10 text-purple-500" title="Subcategory">
                                        <Folder className="h-4 w-4" />
                                      </span>
                                    </TooltipTrigger>
                                    <TooltipContent>Subcategory</TooltipContent>
                                  </Tooltip>
                                )}
                                <button
                                  onClick={() => {
                                    setViewingCategory(category);
                                    setIsViewModalOpen(true);
                                  }}
                                  className="p-1 rounded-full text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors"
                                  title="View Details"
                                >
                                  <Eye className="h-4 w-4" />
                                </button>
                              </div>
                            </div>

                            <p className="text-xs text-muted-foreground/90 line-clamp-2 leading-relaxed">
                              {category.description || 'No description available for this category.'}
                            </p>

                            <div className="flex flex-wrap items-center gap-2 pt-2 text-xs text-muted-foreground">
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-primary/10 text-primary border border-primary/20 font-medium">
                                <Briefcase className="h-3 w-3" />
                                {category.job_count || 0} jobs
                              </span>
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-background/40 border border-border/40">
                                <Users className="h-3 w-3 text-sky-500" />
                                {category.total_applications || 0} apps
                              </span>
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-background/40 border border-border/40">
                                <Eye className="h-3 w-3 text-purple-500" />
                                {category.total_views || 0} views
                              </span>
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-background/40 border border-border/40">
                                <Clock className="h-3 w-3 text-amber-500" />
                                {getTimeAgo(category.created_at)}
                              </span>
                            </div>

                            {/* Subcategory Pills */}
                            {category.children && category.children.length > 0 && (
                              <div className="flex flex-wrap gap-1.5 pt-1">
                                {category.children.slice(0, 4).map((child) => (
                                  <Badge
                                    key={child.id}
                                    variant="outline"
                                    className="text-[10px] bg-white/5 border-white/10 text-muted-foreground"
                                  >
                                    {child.icon} {child.name}
                                  </Badge>
                                ))}
                                {category.children.length > 4 && (
                                  <Badge variant="outline" className="text-[10px] bg-primary/10 text-primary border-primary/20">
                                    +{category.children.length - 4} more
                                  </Badge>
                                )}
                              </div>
                            )}
                          </div>

                          <div className="flex items-center justify-between pt-4 mt-4 border-t border-border/30">
                            <div className="flex items-center gap-1">
                              <span className={cn(
                                "w-2 h-2 rounded-full",
                                category.is_active ? "bg-emerald-500" : "bg-gray-500"
                              )} />
                              <span className="text-[10px] text-muted-foreground">
                                {category.is_active ? 'Active' : 'Inactive'}
                              </span>
                            </div>

                            <div className="flex items-center gap-0.5">
                              <button
                                onClick={() => handleToggleActive(category.id, category.is_active)}
                                className={cn(
                                  'p-2 rounded-xl transition-all duration-200',
                                  category.is_active
                                    ? 'text-emerald-500 bg-emerald-500/10 hover:bg-emerald-500/20'
                                    : 'text-muted-foreground hover:bg-card/60'
                                )}
                                title={category.is_active ? 'Deactivate' : 'Activate'}
                              >
                                {category.is_active ? (
                                  <Check className="h-4 w-4" />
                                ) : (
                                  <EyeOff className="h-4 w-4" />
                                )}
                              </button>
                              <button
                                onClick={() => startEditing(category)}
                                className="p-2 rounded-xl text-muted-foreground hover:text-foreground hover:bg-card/60 transition-colors"
                                title="Edit"
                              >
                                <Edit className="h-4 w-4" />
                              </button>
                              <button
                                onClick={() => handleDelete(category.id)}
                                className="p-2 rounded-xl text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
                                title="Delete"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </div>
                        </>
                      )}
                    </div>
                  ))
                ) : (
                  /* List View */
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead className="bg-background/40 border-b border-border/40 text-xs uppercase tracking-wider text-muted-foreground">
                        <tr>
                          <th className="px-6 py-4 w-10">
                            <input
                              type="checkbox"
                              checked={selectedCategories.length === paginatedCategories.length && paginatedCategories.length > 0}
                              onChange={toggleSelectAll}
                              className="rounded border-border text-primary focus:ring-primary/40"
                            />
                          </th>
                          <th className="px-6 py-4">Category</th>
                          <th className="px-6 py-4">Slug</th>
                          <th className="px-6 py-4">Status</th>
                          <th className="px-6 py-4">Jobs</th>
                          <th className="px-6 py-4">Apps</th>
                          <th className="px-6 py-4">Views</th>
                          <th className="px-6 py-4">Created</th>
                          <th className="px-6 py-4 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border/30">
                        {paginatedCategories.map((category) => (
                          <tr key={category.id} className={cn(
                            "hover:bg-card/40 transition-colors",
                            selectedCategories.includes(category.id) && "bg-primary/5",
                            !category.is_active && "opacity-60"
                          )}>
                            <td className="px-6 py-4">
                              <input
                                type="checkbox"
                                checked={selectedCategories.includes(category.id)}
                                onChange={() => toggleSelection(category.id)}
                                className="rounded border-border text-primary focus:ring-primary/40"
                              />
                            </td>
                            <td className="px-6 py-4 font-medium">
                              <div className="flex items-center gap-3">
                                <div className={cn(
                                  "w-8 h-8 rounded-xl flex items-center justify-center text-sm",
                                  getColorClass(category.color)
                                )}>
                                  {category.icon || <Hash className="h-4 w-4 text-white" />}
                                </div>
                                <div>
                                  <span className="text-foreground">{category.name}</span>
                                  {category.parent_id && (
                                    <Badge variant="outline" className="ml-2 text-[10px] bg-purple-500/10 text-purple-500 border-purple-500/20">
                                      <Folder className="h-2.5 w-2.5 mr-0.5" />
                                      Sub
                                    </Badge>
                                  )}
                                </div>
                              </div>
                            </td>
                            <td className="px-6 py-4 text-muted-foreground font-mono text-xs">
                              /{category.slug}
                            </td>
                            <td className="px-6 py-4">
                              {getStatusBadge(category)}
                            </td>
                            <td className="px-6 py-4 text-muted-foreground">
                              {category.job_count || 0}
                            </td>
                            <td className="px-6 py-4 text-muted-foreground">
                              {category.total_applications || 0}
                            </td>
                            <td className="px-6 py-4 text-muted-foreground">
                              {category.total_views || 0}
                            </td>
                            <td className="px-6 py-4 text-muted-foreground text-xs">
                              {getTimeAgo(category.created_at)}
                            </td>
                            <td className="px-6 py-4 text-right">
                              <div className="flex items-center justify-end gap-1">
                                <button
                                  onClick={() => {
                                    setViewingCategory(category);
                                    setIsViewModalOpen(true);
                                  }}
                                  className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-card/60 transition-colors"
                                  title="View Details"
                                >
                                  <Eye className="h-4 w-4" />
                                </button>
                                <button
                                  onClick={() => startEditing(category)}
                                  className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-card/60 transition-colors"
                                  title="Edit"
                                >
                                  <Edit className="h-4 w-4" />
                                </button>
                                <button
                                  onClick={() => handleToggleActive(category.id, category.is_active)}
                                  className="p-1.5 rounded-lg text-muted-foreground hover:text-emerald-500 hover:bg-emerald-500/10 transition-colors"
                                  title={category.is_active ? 'Deactivate' : 'Activate'}
                                >
                                  {category.is_active ? (
                                    <Check className="h-4 w-4" />
                                  ) : (
                                    <EyeOff className="h-4 w-4" />
                                  )}
                                </button>
                                <button
                                  onClick={() => handleDelete(category.id)}
                                  className="p-1.5 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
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
                )}
              </div>

              {/* Pagination */}
              {filteredCategories.length > ITEMS_PER_PAGE && (
                <div className="flex items-center justify-between pt-4">
                  <p className="text-sm text-muted-foreground">
                    Showing {((currentPage - 1) * ITEMS_PER_PAGE) + 1} to {Math.min(currentPage * ITEMS_PER_PAGE, filteredCategories.length)} of {filteredCategories.length} categories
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
                      disabled={currentPage * ITEMS_PER_PAGE >= filteredCategories.length}
                    >
                      Next
                    </Button>
                  </div>
                </div>
              )}
            </>
          ) : (
            /* Empty State */
            <div className="text-center py-20 rounded-3xl bg-card/20 backdrop-blur-xl border border-white/10 dark:border-white/5 space-y-4">
              <div className="w-16 h-16 mx-auto rounded-2xl bg-muted/30 border border-border/40 flex items-center justify-center text-muted-foreground">
                <Tags className="h-8 w-8" />
              </div>
              <h3 className="text-lg font-bold">No categories found</h3>
              <p className="text-sm text-muted-foreground max-w-sm mx-auto">
                {searchQuery ? 'No categories matched your filter criteria.' : 'Start by creating your first platform category.'}
              </p>
              {!searchQuery && (
                <Button onClick={() => setIsCreating(true)} className="gap-2 rounded-xl">
                  <Plus className="h-4 w-4" />
                  Create Category
                </Button>
              )}
            </div>
          )}

        </div>
      </div>

      {/* Category Details Modal */}
      <Dialog open={isViewModalOpen} onOpenChange={setIsViewModalOpen}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          {viewingCategory && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-3">
                  <div className={cn(
                    "w-10 h-10 rounded-xl flex items-center justify-center text-2xl",
                    getColorClass(viewingCategory.color)
                  )}>
                    {viewingCategory.icon || <Hash className="h-5 w-5 text-white" />}
                  </div>
                  <div>
                    {viewingCategory.name}
                    <DialogDescription className="text-sm flex items-center gap-2">
                      <span>/{viewingCategory.slug}</span>
                      {getStatusBadge(viewingCategory)}
                      {viewingCategory.parent_id && (
                        <Badge variant="outline" className="text-[10px] bg-purple-500/10 text-purple-500 border-purple-500/20">
                          <Folder className="h-3 w-3 mr-0.5" />
                          Subcategory
                        </Badge>
                      )}
                    </DialogDescription>
                  </div>
                </DialogTitle>
              </DialogHeader>

              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-muted-foreground text-xs">Description</p>
                    <p className="mt-1 bg-muted/30 p-3 rounded-xl border border-border/30">
                      {viewingCategory.description || 'No description available'}
                    </p>
                  </div>
                  <div className="col-span-2">
                    <p className="text-muted-foreground text-xs">Statistics</p>
                    <div className="grid grid-cols-3 gap-2 mt-1">
                      <div className="p-3 rounded-xl bg-primary/10 border border-primary/20 text-center">
                        <p className="text-2xl font-bold text-primary">{viewingCategory.job_count || 0}</p>
                        <p className="text-[10px] text-muted-foreground">Jobs</p>
                      </div>
                      <div className="p-3 rounded-xl bg-sky-500/10 border border-sky-500/20 text-center">
                        <p className="text-2xl font-bold text-sky-500">{viewingCategory.total_applications || 0}</p>
                        <p className="text-[10px] text-muted-foreground">Applications</p>
                      </div>
                      <div className="p-3 rounded-xl bg-purple-500/10 border border-purple-500/20 text-center">
                        <p className="text-2xl font-bold text-purple-500">{viewingCategory.total_views || 0}</p>
                        <p className="text-[10px] text-muted-foreground">Views</p>
                      </div>
                    </div>
                  </div>
                  {viewingCategory.children && viewingCategory.children.length > 0 && (
                    <div className="col-span-2">
                      <p className="text-muted-foreground text-xs">Subcategories</p>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {viewingCategory.children.map((child) => (
                          <Badge key={child.id} variant="secondary" className="text-xs">
                            {child.icon} {child.name}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}
                  <div>
                    <p className="text-muted-foreground text-xs">Created</p>
                    <p>{new Date(viewingCategory.created_at).toLocaleDateString()}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground text-xs">Sort Order</p>
                    <p>{viewingCategory.sort_order || 0}</p>
                  </div>
                </div>
              </div>

              <DialogFooter>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      startEditing(viewingCategory);
                      setIsViewModalOpen(false);
                    }}
                  >
                    <Edit className="h-4 w-4 mr-2" />
                    Edit Category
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
    </TooltipProvider>
  );
}