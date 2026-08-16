'use client';

import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Plus,
  Search,
  Edit,
  Trash2,
  X,
  Loader2,
  RefreshCw,
  Tag,
  BookOpen,
  AlertCircle,
  Check,
  MoreVertical,
  ChevronDown,
  ChevronUp,
  Hash,
  FolderTree,
  Sparkles,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils/cn';
import { Textarea } from '@/components/ui/textarea';
import { createClient } from '@/lib/supabase/client';
import { useToast } from '@/providers/toast-provider';
import { useAuth } from '@/providers/auth-provider';
import ErrorBoundary from '@/components/shared/error-boundary';

// =============================================
// SUPABASE CLIENT (Stable - outside component)
// =============================================

const supabase = createClient();

// =============================================
// TYPES
// =============================================

interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  post_count: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

interface FormData {
  name: string;
  slug: string;
  description: string;
  is_active: boolean;
}

// =============================================
// CONSTANTS
// =============================================

const ITEMS_PER_PAGE = 10;

// =============================================
// COMPONENT
// =============================================

function AdminBlogCategoriesContent() {
  const router = useRouter();
  const { user, isAdmin, loading: authLoading } = useAuth();
  const { addError, addSuccess } = useToast();

  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [deletingCategory, setDeletingCategory] = useState<Category | null>(null);
  const [formData, setFormData] = useState<FormData>({
    name: '',
    slug: '',
    description: '',
    is_active: true,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  // ============================================
  // DERIVED VALUES
  // ============================================

  const searchKey = useMemo(() => searchQuery, [searchQuery]);

  // ============================================
  // FETCH CATEGORIES (Defined BEFORE useEffect)
  // ============================================

  const fetchCategories = useCallback(async () => {
    if (!isAdmin) return;

    setIsLoading(true);

    try {
      let query = supabase
        .from('blog_categories')
        .select('*', { count: 'exact' });

      if (searchQuery) {
        query = query.or(
          `name.ilike.%${searchQuery}%,` +
          `description.ilike.%${searchQuery}%,` +
          `slug.ilike.%${searchQuery}%`
        );
      }

      const from = (currentPage - 1) * ITEMS_PER_PAGE;
      const to = from + ITEMS_PER_PAGE - 1;
      query = query.range(from, to);

      const { data: categoriesData, error: categoriesError, count } = await query;

      if (categoriesError) throw categoriesError;

      const { data: postsData, error: postsError } = await supabase
        .from('blog_posts')
        .select('category')
        .eq('is_published', true);

      if (postsError) throw postsError;

      const counts: Record<string, number> = {};
      postsData?.forEach(post => {
        if (post.category) {
          counts[post.category] = (counts[post.category] || 0) + 1;
        }
      });

      const categoriesWithCount = (categoriesData || []).map((item: any) => ({
        ...item,
        post_count: counts[item.name] || 0,
      }));

      setCategories(categoriesWithCount);
      setTotalCount(count || 0);

    } catch (error: any) {
      console.error('Error fetching categories:', error);
      addError('Failed to load categories');
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [isAdmin, addError, searchQuery, currentPage]);

  // ============================================
  // EFFECTS
  // ============================================

  // Check admin access
  useEffect(() => {
    if (!authLoading && !isAdmin) {
      router.push('/');
      addError('Access denied. Admin privileges required.');
    }
  }, [user, authLoading, isAdmin, router, addError]);

  // ✅ FIXED: Use refs to track initial load and search changes
  const hasLoadedRef = useRef(false);
  const prevSearchRef = useRef('');

  useEffect(() => {
    if (!isAdmin) return;

    // Reset page if search changed (and not first run)
    if (prevSearchRef.current !== searchKey && prevSearchRef.current !== '') {
      setCurrentPage(1);
    }
    prevSearchRef.current = searchKey;

    // Fetch data only on initial load or after refresh
    if (!hasLoadedRef.current) {
      hasLoadedRef.current = true;
      fetchCategories();
    }
  }, [isAdmin, searchKey, fetchCategories]);

  // ============================================
  // GENERATE SLUG
  // ============================================

  const generateSlug = (name: string): string => {
    return name
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .trim();
  };

  // ============================================
  // HANDLE FORM CHANGES
  // ============================================

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData(prev => {
      const newData = { ...prev, [name]: value };

      if (name === 'name') {
        newData.slug = generateSlug(value);
      }

      return newData;
    });

    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  // ============================================
  // VALIDATE FORM
  // ============================================

  const validateForm = async (): Promise<boolean> => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Category name is required';
    }
    if (!formData.slug.trim()) {
      newErrors.slug = 'Slug is required';
    } else if (!/^[a-z0-9-]+$/.test(formData.slug)) {
      newErrors.slug = 'Slug can only contain lowercase letters, numbers, and hyphens';
    }

    if (formData.name.trim()) {
      let nameQuery = supabase
        .from('blog_categories')
        .select('id')
        .eq('name', formData.name.trim());

      if (editingCategory) {
        nameQuery = nameQuery.neq('id', editingCategory.id);
      }

      const { data: existingByName, error: nameError } = await nameQuery;

      if (nameError) throw nameError;

      if (existingByName && existingByName.length > 0) {
        newErrors.name = 'A category with this name already exists';
      }
    }

    if (formData.slug.trim()) {
      let slugQuery = supabase
        .from('blog_categories')
        .select('id')
        .eq('slug', formData.slug);

      if (editingCategory) {
        slugQuery = slugQuery.neq('id', editingCategory.id);
      }

      const { data: existingBySlug, error: slugError } = await slugQuery;

      if (slugError) throw slugError;

      if (existingBySlug && existingBySlug.length > 0) {
        newErrors.slug = 'A category with this slug already exists';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // ============================================
  // HANDLE CREATE/UPDATE CATEGORY
  // ============================================

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const isValid = await validateForm();
    if (!isValid) return;

    setIsSubmitting(true);

    try {
      const categoryData = {
        name: formData.name.trim(),
        slug: formData.slug,
        description: formData.description.trim() || null,
        is_active: formData.is_active,
      };

      if (editingCategory) {
        if (editingCategory.name !== formData.name.trim() && editingCategory.post_count > 0) {
          addError('Warning: Changing this category name will not update existing posts. Please update posts manually.');
        }

        const { error } = await supabase
          .from('blog_categories')
          .update({
            ...categoryData,
            updated_at: new Date().toISOString(),
          })
          .eq('id', editingCategory.id);

        if (error) throw error;

        addSuccess(`Category "${formData.name}" updated successfully`);
      } else {
        const { error } = await supabase
          .from('blog_categories')
          .insert(categoryData);

        if (error) throw error;

        addSuccess(`Category "${formData.name}" created successfully`);
      }

      setFormData({ name: '', slug: '', description: '', is_active: true });
      setIsDialogOpen(false);
      setEditingCategory(null);
      fetchCategories();

    } catch (error: any) {
      console.error('Error saving category:', error);
      addError(error.message || 'Failed to save category');
    } finally {
      setIsSubmitting(false);
    }
  };

  // ============================================
  // HANDLE EDIT CATEGORY
  // ============================================

  const handleEdit = (category: Category) => {
    setEditingCategory(category);
    setFormData({
      name: category.name,
      slug: category.slug,
      description: category.description || '',
      is_active: category.is_active !== undefined ? category.is_active : true,
    });
    setErrors({});
    setIsDialogOpen(true);
  };

  // ============================================
  // HANDLE DELETE CATEGORY
  // ============================================

  const handleDelete = async () => {
    if (!deletingCategory) return;

    setIsDeleting(true);

    try {
      const { data: posts, error: postsError } = await supabase
        .from('blog_posts')
        .select('id', { count: 'exact' })
        .eq('category', deletingCategory.name);

      if (postsError) throw postsError;

      if (posts && posts.length > 0) {
        addError(`Cannot delete "${deletingCategory.name}" because it has ${posts.length} post(s) assigned`);
        setIsDeleteDialogOpen(false);
        setDeletingCategory(null);
        setIsDeleting(false);
        return;
      }

      const { error } = await supabase
        .from('blog_categories')
        .delete()
        .eq('id', deletingCategory.id);

      if (error) throw error;

      addSuccess(`Category "${deletingCategory.name}" deleted successfully`);
      setIsDeleteDialogOpen(false);
      setDeletingCategory(null);
      fetchCategories();

    } catch (error: any) {
      console.error('Error deleting category:', error);
      addError('Failed to delete category');
    } finally {
      setIsDeleting(false);
    }
  };

  // ============================================
  // TOGGLE CATEGORY STATUS
  // ============================================

  const toggleCategoryStatus = async (category: Category) => {
    try {
      const newStatus = !category.is_active;
      const { error } = await supabase
        .from('blog_categories')
        .update({
          is_active: newStatus,
          updated_at: new Date().toISOString(),
        })
        .eq('id', category.id);

      if (error) throw error;

      addSuccess(`Category "${category.name}" ${newStatus ? 'activated' : 'deactivated'}`);
      fetchCategories();
    } catch (error: any) {
      console.error('Error toggling category status:', error);
      addError('Failed to update category status');
    }
  };

  // ============================================
  // CLEAR SEARCH
  // ============================================

  const clearSearch = () => {
    setSearchQuery('');
    setCurrentPage(1);
  };

  // ============================================
  // UI HELPERS (useCallback for purity)
  // ============================================

  const getTimeAgo = useCallback((dateString: string) => {
    const now = new Date();
    const diff = Math.floor((now.getTime() - new Date(dateString).getTime()) / (1000 * 60));
    if (diff < 60) return `${diff}m ago`;
    if (diff < 1440) return `${Math.floor(diff / 60)}h ago`;
    if (diff < 10080) return `${Math.floor(diff / 1440)}d ago`;
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  }, []);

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
          <Link
            href="/admin/blog"
            className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors mb-2 group"
          >
            <ChevronUp className="h-4 w-4 group-hover:-translate-x-1 transition-transform rotate-270" />
            Back to Blog Management
          </Link>
          <h1 className="text-2xl font-bold tracking-tight">Blog Categories</h1>
          <p className="text-muted-foreground text-sm">
            Manage blog categories to organize your content
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setIsRefreshing(true);
              hasLoadedRef.current = true;
              fetchCategories();
              addSuccess('Categories refreshed');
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
          <Button onClick={() => {
            setEditingCategory(null);
            setFormData({ name: '', slug: '', description: '', is_active: true });
            setErrors({});
            setIsDialogOpen(true);
          }} className="gap-2">
            <Plus className="h-4 w-4" />
            New Category
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="p-4 bg-background/60 backdrop-blur-xl border border-border/50">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground">Total Categories</p>
              <p className="text-2xl font-bold">{totalCount}</p>
            </div>
            <FolderTree className="h-8 w-8 text-muted-foreground/60" />
          </div>
        </Card>
        <Card className="p-4 bg-emerald-500/5 border-emerald-500/20">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground">Active</p>
              <p className="text-2xl font-bold text-emerald-500">
                {categories.filter(c => c.is_active).length}
              </p>
            </div>
            <Check className="h-8 w-8 text-emerald-500/60" />
          </div>
        </Card>
        <Card className="p-4 bg-amber-500/5 border-amber-500/20">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground">Inactive</p>
              <p className="text-2xl font-bold text-amber-500">
                {categories.filter(c => !c.is_active).length}
              </p>
            </div>
            <X className="h-8 w-8 text-amber-500/60" />
          </div>
        </Card>
        <Card className="p-4 bg-primary/5 border-primary/20">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground">With Posts</p>
              <p className="text-2xl font-bold text-primary">
                {categories.filter(c => c.post_count > 0).length}
              </p>
            </div>
            <BookOpen className="h-8 w-8 text-primary/60" />
          </div>
        </Card>
      </div>

      {/* Search */}
      <Card className="p-4 bg-background/60 backdrop-blur-xl border border-border/50">
        <div className="flex gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search categories by name, slug, or description..."
              value={searchQuery}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              className="pl-9 h-10 bg-background/50 border-border/60 rounded-xl"
            />
            {searchQuery && (
              <button
                onClick={clearSearch}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </Card>

      {/* Categories Table */}
      <Card className="overflow-hidden bg-background/60 backdrop-blur-xl border border-border/50">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border/50 bg-muted/20">
                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Category Name
                </th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Slug
                </th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Status
                </th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Posts
                </th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Created
                </th>
                <th className="text-right px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {categories.length > 0 ? (
                categories.map((category) => (
                  <tr
                    key={category.id}
                    className="border-b border-border/30 hover:bg-muted/20 transition-colors"
                  >
                    <td className="px-4 py-3">
                      <div>
                        <div className="font-medium">{category.name}</div>
                        {category.description && (
                          <div className="text-xs text-muted-foreground line-clamp-1">
                            {category.description}
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant="outline" className="text-xs font-mono">
                        /{category.slug}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      <Badge
                        variant={category.is_active ? 'default' : 'secondary'}
                        className={cn(
                          'text-xs',
                          category.is_active
                            ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20'
                            : 'bg-muted/50 text-muted-foreground'
                        )}
                      >
                        {category.is_active ? 'Active' : 'Inactive'}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant="secondary" className="text-xs">
                        {category.post_count} post{category.post_count !== 1 ? 's' : ''}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-xs text-muted-foreground">
                        {getTimeAgo(category.created_at)}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-muted-foreground hover:text-primary"
                          onClick={() => toggleCategoryStatus(category)}
                          title={category.is_active ? 'Deactivate' : 'Activate'}
                        >
                          {category.is_active ? (
                            <X className="h-4 w-4" />
                          ) : (
                            <Check className="h-4 w-4" />
                          )}
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-muted-foreground hover:text-primary"
                          onClick={() => handleEdit(category)}
                          title="Edit category"
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-muted-foreground hover:text-destructive"
                          onClick={() => {
                            setDeletingCategory(category);
                            setIsDeleteDialogOpen(true);
                          }}
                          title="Delete category"
                          disabled={category.post_count > 0}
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
                      <Tag className="h-8 w-8 text-muted-foreground/60" />
                      <p className="text-sm font-medium">No categories found</p>
                      <p className="text-xs text-muted-foreground">
                        {searchQuery ? 'Try adjusting your search' : 'Create your first category'}
                      </p>
                      {!searchQuery && (
                        <Button
                          size="sm"
                          onClick={() => {
                            setEditingCategory(null);
                            setFormData({ name: '', slug: '', description: '', is_active: true });
                            setErrors({});
                            setIsDialogOpen(true);
                          }}
                          className="mt-2 gap-2"
                        >
                          <Plus className="h-4 w-4" />
                          Create Category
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
              Showing <span className="font-semibold text-foreground">{categories.length}</span> of{' '}
              <span className="font-semibold text-foreground">{totalCount}</span> categories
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
            {Math.min(currentPage * ITEMS_PER_PAGE, totalCount)} of {totalCount} categories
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

      {/* Create/Edit Category Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>
              {editingCategory ? 'Edit Category' : 'Create New Category'}
            </DialogTitle>
            <DialogDescription>
              {editingCategory
                ? 'Update the category details below.'
                : 'Add a new category to organize your blog posts.'}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit}>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <label className="text-sm font-semibold">
                  Category Name <span className="text-destructive">*</span>
                </label>
                <Input
                  name="name"
                  placeholder="e.g., AI Training"
                  value={formData.name}
                  onChange={handleChange}
                  className={cn(errors.name && 'border-destructive')}
                  autoFocus
                />
                {errors.name && (
                  <p className="text-xs text-destructive flex items-center gap-1">
                    <AlertCircle className="h-3 w-3" />
                    {errors.name}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold">
                  Slug <span className="text-destructive">*</span>
                </label>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-muted-foreground">/blog/category/</span>
                  <Input
                    name="slug"
                    placeholder="ai-training"
                    value={formData.slug}
                    onChange={handleChange}
                    className={cn('flex-1', errors.slug && 'border-destructive')}
                  />
                </div>
                {errors.slug && (
                  <p className="text-xs text-destructive flex items-center gap-1">
                    <AlertCircle className="h-3 w-3" />
                    {errors.slug}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold">
                  Description <span className="text-muted-foreground font-normal">(optional)</span>
                </label>
                <Textarea
                  name="description"
                  placeholder="Brief description of this category..."
                  value={formData.description}
                  onChange={handleChange}
                  rows={3}
                  className="resize-none"
                />
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="is_active"
                  checked={formData.is_active}
                  onChange={(e) => setFormData(prev => ({ ...prev, is_active: e.target.checked }))}
                  className="rounded border-border text-primary focus:ring-primary/40"
                />
                <label htmlFor="is_active" className="text-sm font-medium">
                  Active (visible on site)
                </label>
              </div>
            </div>
            <DialogFooter>
              <Button
                variant="outline"
                type="button"
                onClick={() => {
                  setIsDialogOpen(false);
                  setEditingCategory(null);
                  setFormData({ name: '', slug: '', description: '', is_active: true });
                  setErrors({});
                }}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    {editingCategory ? 'Updating...' : 'Creating...'}
                  </>
                ) : (
                  <>
                    {editingCategory ? (
                      <>
                        <Edit className="h-4 w-4 mr-2" />
                        Update Category
                      </>
                    ) : (
                      <>
                        <Plus className="h-4 w-4 mr-2" />
                        Create Category
                      </>
                    )}
                  </>
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Category</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete &quot;{deletingCategory?.name}&quot;?
              {deletingCategory?.post_count === 0 ? (
                ' This category is empty and can be safely deleted.'
              ) : (
                <span className="text-destructive block mt-2">
                  ⚠️ This category has {deletingCategory?.post_count} post(s) assigned. You must reassign or delete these posts first.
                </span>
              )}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => {
              setIsDeleteDialogOpen(false);
              setDeletingCategory(null);
            }}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleDelete}
              disabled={isDeleting || (deletingCategory?.post_count || 0) > 0}
            >
              {isDeleting ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Deleting...
                </>
              ) : (
                <>
                  <Trash2 className="h-4 w-4 mr-2" />
                  Delete Category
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
// EXPORT WITH ERROR BOUNDARY
// =============================================

export default function AdminBlogCategories() {
  return (
    <ErrorBoundary variant="default" showReport>
      <AdminBlogCategoriesContent />
    </ErrorBoundary>
  );
}