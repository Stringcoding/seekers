'use client';

import { useState, useEffect } from 'react';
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
  ChevronUp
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
}

interface CategoryWithChildren extends Category {
  children: CategoryWithChildren[];
}

// ============================================
// CONSTANTS
// ============================================

const COLOR_OPTIONS = [
  { value: 'blue', label: 'Blue', bgClass: 'bg-blue-500', textClass: 'text-blue-500' },
  { value: 'purple', label: 'Purple', bgClass: 'bg-purple-500', textClass: 'text-purple-500' },
  { value: 'green', label: 'Green', bgClass: 'bg-green-500', textClass: 'text-green-500' },
  { value: 'red', label: 'Red', bgClass: 'bg-red-500', textClass: 'text-red-500' },
  { value: 'orange', label: 'Orange', bgClass: 'bg-orange-500', textClass: 'text-orange-500' },
  { value: 'pink', label: 'Pink', bgClass: 'bg-pink-500', textClass: 'text-pink-500' },
  { value: 'teal', label: 'Teal', bgClass: 'bg-teal-500', textClass: 'text-teal-500' },
  { value: 'indigo', label: 'Indigo', bgClass: 'bg-indigo-500', textClass: 'text-indigo-500' },
  { value: 'rose', label: 'Rose', bgClass: 'bg-rose-500', textClass: 'text-rose-500' },
  { value: 'emerald', label: 'Emerald', bgClass: 'bg-emerald-500', textClass: 'text-emerald-500' },
  { value: 'amber', label: 'Amber', bgClass: 'bg-amber-500', textClass: 'text-amber-500' },
  { value: 'cyan', label: 'Cyan', bgClass: 'bg-cyan-500', textClass: 'text-cyan-500' },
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
];

const ITEMS_PER_PAGE = 12;

// ============================================
// COMPONENT
// ============================================

export default function AdminCategoriesPage() {
  const router = useRouter();
  const { user, loading: authLoading, isAdmin } = useAuth();
  const { addError, addSuccess, addInfo } = useToast();
  const supabase = createClient();

  // State Management
  const [categories, setCategories] = useState<CategoryWithChildren[]>([]);
  const [flatCategories, setFlatCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [showInactive, setShowInactive] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  
  // ✅ Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  
  // ✅ Selection state for bulk actions
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [isBulkDeleting, setIsBulkDeleting] = useState(false);
  
  // ✅ Sort state
  const [sortBy, setSortBy] = useState<'name' | 'created_at' | 'job_count'>('name');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');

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
  }, [isAdmin]);

  // ✅ Real-time subscription for categories
  useEffect(() => {
    if (!isAdmin) return;

    const subscription = supabase
      .channel('categories-changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'categories' },
        () => { fetchCategories(); }
      )
      .subscribe();

    return () => { subscription.unsubscribe(); };
  }, [isAdmin]);

  // ✅ Real-time subscription for job_categories (to update job counts)
  useEffect(() => {
    if (!isAdmin) return;

    const subscription = supabase
      .channel('job-categories-changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'job_categories' },
        () => { fetchCategories(); }
      )
      .subscribe();

    return () => { subscription.unsubscribe(); };
  }, [isAdmin]);

  const fetchCategories = async () => {
    setIsLoading(true);

    try {
      // Fetch all categories
      const { data, error } = await supabase
        .from('categories')
        .select('*')
        .order('sort_order', { ascending: true });

      if (error) throw error;

      // Fetch job counts per category - manual aggregation
      const categoriesWithCounts = await Promise.all(
        (data || []).map(async (category: Category) => {
          // Count jobs linked to this category
          const { data: jobData, error: countError } = await supabase
            .from('job_categories')
            .select('job_id')
            .eq('category_id', category.id);

          if (countError) throw countError;

          return {
            ...category,
            job_count: jobData?.length || 0,
          };
        })
      );

      // Store flat list for filtering/sorting
      setFlatCategories(categoriesWithCounts);

      // Build hierarchical tree structure
      const categoryMap = new Map<string, CategoryWithChildren>();
      categoriesWithCounts.forEach((cat: Category) => {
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
      // ✅ Reset page when data changes
      setCurrentPage(1);
    } catch (error: any) {
      console.error('Error fetching categories:', error);
      addError('Failed to load categories');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await fetchCategories();
    setIsRefreshing(false);
    addSuccess('Categories refreshed');
  };

  // ✅ Export CSV
  const handleExportCSV = () => {
    const headers = ['Name', 'Slug', 'Description', 'Status', 'Jobs Count', 'Created Date'];
    const rows = filteredCategories.map(c => [
      c.name,
      c.slug,
      c.description || '',
      c.is_active ? 'Active' : 'Inactive',
      c.job_count || 0,
      new Date(c.created_at).toLocaleDateString()
    ]);

    const csv = [headers.join(','), ...rows.map(row => row.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `categories-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    addSuccess('CSV exported successfully');
  };

  // ✅ Bulk delete handler
  const handleBulkDelete = async () => {
    if (selectedCategories.length === 0) return;
    if (!confirm(`Are you sure you want to delete ${selectedCategories.length} categories?`)) return;

    setIsBulkDeleting(true);

    try {
      // Check if any categories have jobs
      const { data: jobsData } = await supabase
        .from('job_categories')
        .select('category_id')
        .in('category_id', selectedCategories);

      if (jobsData && jobsData.length > 0) {
        addError(`Cannot delete categories with associated jobs. Remove the jobs first.`);
        setIsBulkDeleting(false);
        return;
      }

      const { error } = await supabase
        .from('categories')
        .delete()
        .in('id', selectedCategories);

      if (error) throw error;

      setCategories(prev => prev.filter(c => !selectedCategories.includes(c.id)));
      setFlatCategories(prev => prev.filter(c => !selectedCategories.includes(c.id)));
      setSelectedCategories([]);
      addSuccess(`${selectedCategories.length} categories deleted successfully`);

    } catch (error: any) {
      console.error('Error bulk deleting categories:', error);
      addError('Failed to delete categories');
    } finally {
      setIsBulkDeleting(false);
    }
  };

  // ✅ Select all toggle
  const toggleSelectAll = () => {
    if (selectedCategories.length === paginatedCategories.length) {
      setSelectedCategories([]);
    } else {
      setSelectedCategories(paginatedCategories.map(c => c.id));
    }
  };

  // ✅ Toggle single selection
  const toggleSelection = (id: string) => {
    setSelectedCategories(prev =>
      prev.includes(id)
        ? prev.filter(selectedId => selectedId !== id)
        : [...prev, id]
    );
  };

  const generateSlug = (name: string) => {
    return name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
  };

  const handleFormChange = (field: string, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (field === 'name') {
      setFormData((prev) => ({ ...prev, slug: generateSlug(value) }));
    }
    if (formErrors[field]) {
      setFormErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const validateForm = () => {
    const errors: Record<string, string> = {};

    if (!formData.name?.trim()) {
      errors.name = 'Category name is required';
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
          icon: formData.icon,
          description: formData.description,
          color: formData.color,
          parent_id: formData.parent_id || null,
          is_active: formData.is_active,
          sort_order: flatCategories.length,
        })
        .select()
        .single();

      if (error) throw error;

      const newCategory: CategoryWithChildren = {
        ...data,
        children: [],
        job_count: 0,
      };

      setCategories((prev) => [...prev, newCategory]);
      setFlatCategories((prev) => [...prev, data]);
      setIsCreating(false);
      resetForm();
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
          icon: formData.icon,
          description: formData.description,
          color: formData.color,
          parent_id: formData.parent_id || null,
          is_active: formData.is_active,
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

      const { error } = await supabase.from('categories').delete().eq('id', id);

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
      addSuccess('Category deleted successfully');
    } catch (error: any) {
      console.error('Error deleting category:', error);
      addError('Failed to delete category');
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

  // Filter Logic
  const filteredCategories = flatCategories.filter((cat) => {
    if (!showInactive && !cat.is_active) return false;
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      return (
        cat.name.toLowerCase().includes(query) ||
        cat.slug.toLowerCase().includes(query) ||
        (cat.description?.toLowerCase().includes(query) ?? false)
      );
    }
    return true;
  });

  // Sort Logic
  const sortedCategories = [...filteredCategories].sort((a, b) => {
    let comparison = 0;
    switch (sortBy) {
      case 'name':
        comparison = a.name.localeCompare(b.name);
        break;
      case 'created_at':
        comparison = new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
        break;
      case 'job_count':
        comparison = (a.job_count || 0) - (b.job_count || 0);
        break;
      default:
        comparison = 0;
    }
    return sortOrder === 'asc' ? comparison : -comparison;
  });

  // ✅ Pagination
  const paginatedCategories = sortedCategories.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  // Reset page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, showInactive, sortBy, sortOrder]);

  const getParentOptions = (excludeId?: string): Category[] => {
    return flatCategories.filter(c => c.id !== excludeId);
  };

  // ✅ Toggle sort
  const toggleSort = (field: 'name' | 'created_at' | 'job_count') => {
    if (sortBy === field) {
      setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('asc');
    }
  };

  // Loading Skeleton State
  if (isLoading || authLoading) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-7xl space-y-6">
        <div className="flex items-center justify-between">
          <Skeleton className="h-10 w-48 rounded-xl bg-muted/40" />
          <Skeleton className="h-10 w-32 rounded-xl bg-muted/40" />
        </div>
        <div className="flex items-center gap-4">
          <Skeleton className="h-10 flex-1 rounded-xl bg-muted/30" />
          <Skeleton className="h-10 w-32 rounded-xl bg-muted/30" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[...Array(6)].map((_, i) => (
            <Skeleton key={i} className="h-44 rounded-2xl bg-muted/30 border border-white/5" />
          ))}
        </div>
      </div>
    );
  }

  // Access Denied State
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
    <div className="relative min-h-screen bg-background/50">
      {/* Background Ambient Glass Glow Accents */}
      <div className="pointer-events-none absolute -top-20 -left-20 w-96 h-96 bg-primary/10 rounded-full blur-3xl" />
      <div className="pointer-events-none absolute top-1/2 -right-20 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl" />

      <div className="relative container mx-auto px-4 py-8 max-w-7xl space-y-8">

        {/* Header Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 backdrop-blur-md bg-card/30 border border-white/10 dark:border-white/5 p-6 rounded-3xl shadow-sm">
          <div>
            <div className="flex items-center gap-2">
              <span className="p-2 rounded-xl bg-primary/10 border border-primary/20 text-primary">
                <Tags className="h-6 w-6" />
              </span>
              <h1 className="text-2xl md:text-3xl font-bold font-heading tracking-tight">
                Taxonomy & Categories
              </h1>
            </div>
            <p className="text-sm text-muted-foreground mt-1 ml-11">
              Organize platform opportunities, subcategories, and tagging structures
            </p>
          </div>

          <div className="flex items-center gap-3 self-end md:self-auto flex-wrap">
            <Button
              onClick={handleExportCSV}
              variant="outline"
              className="rounded-xl border-white/10 backdrop-blur-md bg-card/40 hover:bg-card/70 gap-2 text-xs"
            >
              <Download className="h-4 w-4" />
              Export CSV
            </Button>
            <Button
              onClick={() => setIsCreating(true)}
              className="rounded-xl bg-primary hover:bg-primary/90 gap-2 shadow-lg shadow-primary/20 text-xs font-semibold"
            >
              <Plus className="h-4 w-4" />
              New Category
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleRefresh}
              disabled={isRefreshing}
              className="rounded-xl border-white/10 backdrop-blur-md bg-card/40 hover:bg-card/70 gap-2 text-xs"
            >
              {isRefreshing ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin text-primary" />
                  <span>Refreshing...</span>
                </>
              ) : (
                <>
                  <RefreshCw className="h-4 w-4" />
                  <span>Refresh</span>
                </>
              )}
            </Button>
          </div>
        </div>

        {/* Bulk Actions Bar */}
        {selectedCategories.length > 0 && (
          <div className="flex items-center justify-between p-4 rounded-2xl bg-primary/10 border border-primary/20 backdrop-blur-md">
            <span className="text-sm font-medium">
              {selectedCategories.length} category{selectedCategories.length > 1 ? 'ies' : ''} selected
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

        {/* Search & Filters Controls */}
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Search category titles, slugs, or descriptions..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 rounded-xl bg-card/40 border-white/10 dark:border-white/5 backdrop-blur-md focus:border-primary/50 text-sm"
            />
          </div>

          <div className="flex items-center gap-2 self-end sm:self-auto flex-wrap">
            <button
              onClick={() => setShowInactive(!showInactive)}
              className={cn(
                'px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all backdrop-blur-md',
                showInactive
                  ? 'bg-primary text-primary-foreground border-primary shadow-md shadow-primary/20'
                  : 'bg-card/40 border-white/10 text-muted-foreground hover:text-foreground'
              )}
            >
              {showInactive ? 'Showing Inactive' : 'Hide Inactive'}
            </button>

            {/* Sort Dropdown */}
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="rounded-xl border border-white/10 bg-card/40 backdrop-blur-md px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-primary/40 cursor-pointer"
            >
              <option value="name">Sort by Name</option>
              <option value="created_at">Sort by Date</option>
              <option value="job_count">Sort by Jobs</option>
            </select>

            <button
              onClick={() => setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc')}
              className="p-2 rounded-xl border border-white/10 bg-card/40 backdrop-blur-md hover:bg-card/60 transition-all"
            >
              {sortOrder === 'asc' ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
            </button>

            {/* View Mode Toggle Pill */}
            <div className="flex items-center gap-1 p-1 bg-card/40 backdrop-blur-md border border-white/10 rounded-xl">
              <button
                onClick={() => setViewMode('grid')}
                className={cn(
                  'p-1.5 rounded-lg transition-all',
                  viewMode === 'grid'
                    ? 'bg-primary text-primary-foreground shadow-sm'
                    : 'text-muted-foreground hover:text-foreground'
                )}
                aria-label="Grid view"
              >
                <Grid className="h-4 w-4" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={cn(
                  'p-1.5 rounded-lg transition-all',
                  viewMode === 'list'
                    ? 'bg-primary text-primary-foreground shadow-sm'
                    : 'text-muted-foreground hover:text-foreground'
                )}
                aria-label="List view"
              >
                <List className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Subheader Results Summary */}
        <div className="flex items-center justify-between text-xs text-muted-foreground px-1">
          <span>{sortedCategories.length} categories found</span>
          <Badge variant="outline" className="gap-1.5 backdrop-blur-md bg-primary/10 border-primary/20 text-primary">
            <Sparkles className="h-3 w-3" />
            {flatCategories.reduce((acc, cat) => acc + (cat.job_count || 0), 0)} linked jobs
          </Badge>
        </div>

        {/* Create Category Glass Form */}
        {isCreating && (
          <Card className="p-6 backdrop-blur-xl bg-card/50 border-primary/30 shadow-2xl rounded-3xl space-y-5 animate-in fade-in slide-in-from-top-4 duration-300">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <h3 className="font-semibold text-base font-heading flex items-center gap-2">
                <Plus className="h-5 w-5 text-primary" />
                Create New Category
              </h3>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsCreating(false)}
                className="rounded-xl h-8 w-8 p-0"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Name *</label>
                <Input
                  value={formData.name || ''}
                  onChange={(e) => handleFormChange('name', e.target.value)}
                  className={cn(
                    'mt-1.5 rounded-xl bg-card/60 border-white/10 text-sm',
                    formErrors.name && 'border-destructive'
                  )}
                  placeholder="e.g. AI Prompt Engineering"
                />
                {formErrors.name && (
                  <p className="text-xs text-destructive mt-1">{formErrors.name}</p>
                )}
              </div>

              <div>
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Slug *</label>
                <Input
                  value={formData.slug || ''}
                  onChange={(e) => handleFormChange('slug', e.target.value)}
                  className={cn(
                    'mt-1.5 rounded-xl bg-card/60 border-white/10 text-sm',
                    formErrors.slug && 'border-destructive'
                  )}
                  placeholder="e.g. ai-prompt-engineering"
                />
                {formErrors.slug && (
                  <p className="text-xs text-destructive mt-1">{formErrors.slug}</p>
                )}
              </div>

              <div>
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Emoji Icon</label>
                <select
                  value={formData.icon || ''}
                  onChange={(e) => handleFormChange('icon', e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-card/60 backdrop-blur-md px-3 py-2 text-sm mt-1.5 focus:outline-none focus:ring-2 focus:ring-primary/50"
                >
                  <option value="" className="bg-background">None</option>
                  {ICON_OPTIONS.map((icon) => (
                    <option key={icon.value} value={icon.value} className="bg-background">
                      {icon.value} - {icon.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Color Theme</label>
                <div className="flex flex-wrap gap-2 mt-2">
                  {COLOR_OPTIONS.map((color) => (
                    <button
                      key={color.value}
                      type="button"
                      onClick={() => handleFormChange('color', color.value)}
                      className={cn(
                        'w-7 h-7 rounded-full transition-all flex items-center justify-center',
                        color.bgClass,
                        formData.color === color.value ? 'ring-2 ring-primary ring-offset-2 ring-offset-background scale-110' : 'opacity-70 hover:opacity-100'
                      )}
                    >
                      {formData.color === color.value && <Check className="h-3 w-3 text-white" />}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Parent Category</label>
                <select
                  value={formData.parent_id || ''}
                  onChange={(e) => handleFormChange('parent_id', e.target.value || null)}
                  className="w-full rounded-xl border border-white/10 bg-card/60 backdrop-blur-md px-3 py-2 text-sm mt-1.5 focus:outline-none focus:ring-2 focus:ring-primary/50"
                >
                  <option value="" className="bg-background">None (Top Level Category)</option>
                  {getParentOptions().map((cat) => (
                    <option key={cat.id} value={cat.id} className="bg-background">
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Status</label>
                <div className="flex items-center gap-3 mt-1.5">
                  <button
                    type="button"
                    onClick={() => handleFormChange('is_active', true)}
                    className={cn(
                      'px-4 py-2 rounded-xl text-xs font-semibold border transition-all',
                      formData.is_active
                        ? 'bg-emerald-500/20 text-emerald-500 border-emerald-500/30'
                        : 'bg-card/30 border-white/10 text-muted-foreground'
                    )}
                  >
                    Active
                  </button>
                  <button
                    type="button"
                    onClick={() => handleFormChange('is_active', false)}
                    className={cn(
                      'px-4 py-2 rounded-xl text-xs font-semibold border transition-all',
                      !formData.is_active
                        ? 'bg-muted text-muted-foreground border-white/10'
                        : 'bg-card/30 border-white/10 text-muted-foreground'
                    )}
                  >
                    Inactive
                  </button>
                </div>
              </div>

              <div className="md:col-span-2">
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Description</label>
                <Input
                  value={formData.description || ''}
                  onChange={(e) => handleFormChange('description', e.target.value)}
                  className="mt-1.5 rounded-xl bg-card/60 border-white/10 text-sm"
                  placeholder="Brief summary of category purpose..."
                />
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <Button
                onClick={handleCreate}
                disabled={isSubmitting}
                className="rounded-xl bg-primary hover:bg-primary/90 gap-2 shadow-lg shadow-primary/20 text-xs"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Creating...
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4" />
                    Save Category
                  </>
                )}
              </Button>
              <Button
                variant="outline"
                onClick={() => setIsCreating(false)}
                className="rounded-xl border-white/10 text-xs"
              >
                Cancel
              </Button>
            </div>
          </Card>
        )}

        {/* Categories Grid or List View */}
        {sortedCategories.length > 0 ? (
          <>
            {viewMode === 'grid' ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {paginatedCategories.map((category) => (
                  <Card
                    key={category.id}
                    className={cn(
                      'p-5 backdrop-blur-xl bg-card/40 border-white/10 dark:border-white/5 shadow-lg hover:shadow-xl hover:border-primary/30 transition-all rounded-2xl flex flex-col justify-between group relative',
                      !category.is_active && 'opacity-60',
                      selectedCategories.includes(category.id) && 'border-primary ring-2 ring-primary/30 bg-primary/5'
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
                      /* Inline Editing Mode */
                      <div className="space-y-3">
                        <div>
                          <Input
                            value={formData.name || ''}
                            onChange={(e) => handleFormChange('name', e.target.value)}
                            className={cn('text-xs rounded-xl bg-card/60', formErrors.name && 'border-destructive')}
                            placeholder="Category name"
                          />
                          {formErrors.name && (
                            <p className="text-[10px] text-destructive mt-0.5">{formErrors.name}</p>
                          )}
                        </div>
                        <div>
                          <Input
                            value={formData.slug || ''}
                            onChange={(e) => handleFormChange('slug', e.target.value)}
                            className={cn('text-xs rounded-xl bg-card/60', formErrors.slug && 'border-destructive')}
                            placeholder="Slug"
                          />
                          {formErrors.slug && (
                            <p className="text-[10px] text-destructive mt-0.5">{formErrors.slug}</p>
                          )}
                        </div>
                        <div className="flex gap-2">
                          <select
                            value={formData.icon || ''}
                            onChange={(e) => handleFormChange('icon', e.target.value)}
                            className="flex-1 rounded-xl border border-white/10 bg-card/60 px-2 py-1 text-xs"
                          >
                            <option value="">No icon</option>
                            {ICON_OPTIONS.slice(0, 10).map((icon) => (
                              <option key={icon.value} value={icon.value}>
                                {icon.value}
                              </option>
                            ))}
                          </select>
                          <select
                            value={formData.color || 'blue'}
                            onChange={(e) => handleFormChange('color', e.target.value)}
                            className="flex-1 rounded-xl border border-white/10 bg-card/60 px-2 py-1 text-xs"
                          >
                            {COLOR_OPTIONS.map((color) => (
                              <option key={color.value} value={color.value}>
                                {color.label}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div className="flex gap-2 pt-1">
                          <Button
                            size="sm"
                            onClick={() => handleUpdate(category.id)}
                            disabled={isSubmitting}
                            className="rounded-lg text-xs gap-1 flex-1"
                          >
                            {isSubmitting ? (
                              <Loader2 className="h-3 w-3 animate-spin" />
                            ) : (
                              <Save className="h-3 w-3" />
                            )}
                            Save
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={cancelEditing}
                            className="rounded-lg text-xs border-white/10"
                          >
                            <X className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                    ) : (
                      /* View Mode Card */
                      <>
                        <div>
                          <div className="flex items-start justify-between">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center text-lg">
                                {category.icon || <Hash className="h-5 w-5 text-primary" />}
                              </div>
                              <div>
                                <h3 className="font-semibold text-sm group-hover:text-primary transition-colors">
                                  {category.name}
                                </h3>
                                <p className="text-[11px] font-mono text-muted-foreground">/{category.slug}</p>
                              </div>
                            </div>

                            <div className="flex items-center gap-1">
                              <Badge
                                variant="outline"
                                className={cn(
                                  'text-[10px] px-2 py-0.5 rounded-full border',
                                  category.is_active
                                    ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20'
                                    : 'bg-muted/50 text-muted-foreground border-white/10'
                                )}
                              >
                                {category.is_active ? 'Active' : 'Inactive'}
                              </Badge>
                              <button
                                onClick={() => startEditing(category)}
                                className="p-1.5 rounded-lg hover:bg-white/10 transition-colors text-muted-foreground hover:text-foreground"
                                title="Edit Category"
                              >
                                <Edit className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>

                          <p className="text-xs text-muted-foreground mt-3 line-clamp-2">
                            {category.description || 'No detailed description set for this category.'}
                          </p>
                        </div>

                        <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between">
                          <div className="flex items-center gap-3 text-[11px] text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <Briefcase className="h-3 w-3 text-primary" />
                              {category.job_count || 0} jobs
                            </span>
                            {category.parent_id && (
                              <span className="flex items-center gap-1">
                                <Folder className="h-3 w-3 text-amber-500" />
                                Subcategory
                              </span>
                            )}
                          </div>

                          <div className="flex items-center gap-1">
                            <button
                              onClick={() => handleToggleActive(category.id, category.is_active)}
                              className="p-1.5 rounded-lg hover:bg-white/10 transition-colors text-muted-foreground hover:text-foreground"
                              title={category.is_active ? 'Deactivate' : 'Activate'}
                            >
                              {category.is_active ? (
                                <EyeOff className="h-3.5 w-3.5" />
                              ) : (
                                <Eye className="h-3.5 w-3.5" />
                              )}
                            </button>
                            <button
                              onClick={() => handleDelete(category.id)}
                              className="p-1.5 rounded-lg hover:bg-destructive/10 transition-colors text-muted-foreground hover:text-destructive"
                              title="Delete Category"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>

                        {/* Subcategory Pills */}
                        {category.children && category.children.length > 0 && (
                          <div className="mt-3 pt-2 flex flex-wrap gap-1.5">
                            {category.children.map((child) => (
                              <Badge
                                key={child.id}
                                variant="outline"
                                className="text-[10px] bg-white/5 border-white/10 text-muted-foreground"
                              >
                                {child.icon} {child.name}
                              </Badge>
                            ))}
                          </div>
                        )}
                      </>
                    )}
                  </Card>
                ))}
              </div>
            ) : (
              /* List View Table */
              <div className="backdrop-blur-xl bg-card/40 border border-white/10 dark:border-white/5 rounded-2xl overflow-hidden shadow-xl">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-white/5 border-b border-white/10 text-muted-foreground uppercase tracking-wider font-semibold">
                      <tr>
                        <th className="px-5 py-3.5 w-10">
                          <input
                            type="checkbox"
                            checked={selectedCategories.length === paginatedCategories.length && paginatedCategories.length > 0}
                            onChange={toggleSelectAll}
                            className="rounded border-border text-primary focus:ring-primary/40"
                          />
                        </th>
                        <th className="px-5 py-3.5">Category</th>
                        <th className="px-5 py-3.5">Slug</th>
                        <th className="px-5 py-3.5">Status</th>
                        <th className="px-5 py-3.5">Linked Opportunities</th>
                        <th className="px-5 py-3.5">Created Date</th>
                        <th className="px-5 py-3.5 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/10">
                      {paginatedCategories.map((category) => (
                        <tr
                          key={category.id}
                          className={cn(
                            'hover:bg-white/5 transition-colors',
                            !category.is_active && 'opacity-60',
                            selectedCategories.includes(category.id) && 'bg-primary/5'
                          )}
                        >
                          <td className="px-5 py-3.5">
                            <input
                              type="checkbox"
                              checked={selectedCategories.includes(category.id)}
                              onChange={() => toggleSelection(category.id)}
                              className="rounded border-border text-primary focus:ring-primary/40"
                            />
                          </td>
                          <td className="px-5 py-3.5 font-medium">
                            <div className="flex items-center gap-3">
                              <span className="w-7 h-7 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center text-xs">
                                {category.icon || <TagIcon className="h-3.5 w-3.5 text-primary" />}
                              </span>
                              <span>{category.name}</span>
                            </div>
                          </td>
                          <td className="px-5 py-3.5 text-muted-foreground font-mono">
                            /{category.slug}
                          </td>
                          <td className="px-5 py-3.5">
                            <Badge
                              variant="outline"
                              className={cn(
                                'text-[10px] px-2 py-0.5 rounded-full border',
                                category.is_active
                                  ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20'
                                  : 'bg-muted/50 text-muted-foreground border-white/10'
                              )}
                            >
                              {category.is_active ? 'Active' : 'Inactive'}
                            </Badge>
                          </td>
                          <td className="px-5 py-3.5 font-semibold text-foreground">
                            {category.job_count || 0}
                          </td>
                          <td className="px-5 py-3.5 text-muted-foreground">
                            {new Date(category.created_at).toLocaleDateString()}
                          </td>
                          <td className="px-5 py-3.5 text-right">
                            <div className="flex items-center justify-end gap-1">
                              <button
                                onClick={() => startEditing(category)}
                                className="p-1.5 rounded-lg hover:bg-white/10 text-muted-foreground hover:text-foreground transition-colors"
                                title="Edit"
                              >
                                <Edit className="h-3.5 w-3.5" />
                              </button>
                              <button
                                onClick={() => handleToggleActive(category.id, category.is_active)}
                                className="p-1.5 rounded-lg hover:bg-white/10 text-muted-foreground hover:text-foreground transition-colors"
                                title={category.is_active ? 'Deactivate' : 'Activate'}
                              >
                                {category.is_active ? (
                                  <EyeOff className="h-3.5 w-3.5" />
                                ) : (
                                  <Eye className="h-3.5 w-3.5" />
                                )}
                              </button>
                              <button
                                onClick={() => handleDelete(category.id)}
                                className="p-1.5 rounded-lg hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors"
                                title="Delete"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* ✅ Pagination */}
            {sortedCategories.length > ITEMS_PER_PAGE && (
              <div className="flex items-center justify-between pt-4">
                <p className="text-sm text-muted-foreground">
                  Showing {((currentPage - 1) * ITEMS_PER_PAGE) + 1} to {Math.min(currentPage * ITEMS_PER_PAGE, sortedCategories.length)} of {sortedCategories.length} categories
                </p>
                <Pagination
                  currentPage={currentPage}
                  totalPages={Math.ceil(sortedCategories.length / ITEMS_PER_PAGE)}
                  onPageChange={setCurrentPage}
                />
              </div>
            )}
          </>
        ) : (
          /* Empty State */
          <div className="text-center py-16 backdrop-blur-xl bg-card/30 border border-white/10 rounded-3xl p-8">
            <div className="w-16 h-16 mx-auto rounded-2xl bg-muted/30 border border-white/5 flex items-center justify-center mb-4 text-muted-foreground">
              <Tags className="h-8 w-8" />
            </div>
            <h3 className="text-lg font-semibold font-heading mb-1">No categories found</h3>
            <p className="text-xs text-muted-foreground max-w-sm mx-auto">
              {searchQuery
                ? 'Try refining your search terms or filters'
                : 'Get started by creating your first platform category.'}
            </p>
            {!searchQuery && (
              <Button
                onClick={() => setIsCreating(true)}
                className="mt-5 rounded-xl bg-primary hover:bg-primary/90 gap-2 text-xs shadow-lg shadow-primary/20"
              >
                <Plus className="h-4 w-4" />
                Create Category
              </Button>
            )}
          </div>
        )}

        {/* Quick Stats Summary Bar */}
        {flatCategories.length > 0 && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-5 backdrop-blur-xl bg-card/40 border border-white/10 dark:border-white/5 rounded-2xl shadow-lg">
            <div className="text-center">
              <div className="text-xl font-bold font-heading text-primary">{flatCategories.length}</div>
              <div className="text-[11px] text-muted-foreground mt-0.5">Total Categories</div>
            </div>
            <div className="text-center">
              <div className="text-xl font-bold font-heading text-emerald-500">
                {flatCategories.filter((c) => c.is_active).length}
              </div>
              <div className="text-[11px] text-muted-foreground mt-0.5">Active</div>
            </div>
            <div className="text-center">
              <div className="text-xl font-bold font-heading text-amber-500">
                {flatCategories.filter((c) => !c.is_active).length}
              </div>
              <div className="text-[11px] text-muted-foreground mt-0.5">Inactive</div>
            </div>
            <div className="text-center">
              <div className="text-xl font-bold font-heading text-sky-500">
                {flatCategories.filter((c) => c.parent_id).length}
              </div>
              <div className="text-[11px] text-muted-foreground mt-0.5">Subcategories</div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}