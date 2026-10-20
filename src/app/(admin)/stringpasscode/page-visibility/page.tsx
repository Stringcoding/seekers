'use client';

import { useState, useEffect, useCallback } from 'react';
import {
  Eye,
  EyeOff,
  Save,
  Loader2,
  Search,
  RefreshCw,
  Layout,
  Sparkles,
  CheckCircle2,
  XCircle,
  Settings2,
  Plus,
  Pencil,
  Trash2,
  AlertCircle,
  Copy,
  Check,
  Hash,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { Separator } from '@/components/ui/separator';
import { Textarea } from '@/components/ui/textarea';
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

// ============================================================
// TYPES
// ============================================================

interface PageVisibility {
  id: string;
  page_key: string;
  page_name: string;
  page_path: string;
  page_description: string | null;
  is_enabled: boolean;
  coming_soon_title: string | null;
  coming_soon_message: string | null;
  coming_soon_icon: string | null;
  created_at: string;
  updated_at: string;
}

interface PageFormData {
  page_key: string;
  page_name: string;
  page_path: string;
  page_description: string;
  is_enabled: boolean;
  coming_soon_title: string;
  coming_soon_message: string;
  coming_soon_icon: string;
}

// ============================================================
// ICON OPTIONS
// ============================================================

const ICON_OPTIONS = [
  { emoji: '🚧', label: 'Construction' },
  { emoji: '🎓', label: 'Academy' },
  { emoji: '📚', label: 'Courses' },
  { emoji: '📝', label: 'Assessments' },
  { emoji: '🧠', label: 'Practice' },
  { emoji: '💼', label: 'Jobs' },
  { emoji: '🏢', label: 'Companies' },
  { emoji: '📰', label: 'Blog' },
  { emoji: '🎯', label: 'Talent' },
  { emoji: '⚡', label: 'Gigs' },
  { emoji: '🏆', label: 'Roles' },
  { emoji: '🔍', label: 'Search' },
  { emoji: '📧', label: 'Contact' },
  { emoji: '🚀', label: 'Launch' },
  { emoji: '✨', label: 'Sparkles' },
  { emoji: '🌟', label: 'Star' },
  { emoji: '💡', label: 'Idea' },
  { emoji: '🎨', label: 'Design' },
  { emoji: '🔒', label: 'Security' },
  { emoji: '📊', label: 'Analytics' },
];

// ============================================================
// HELPERS
// ============================================================

function generatePageKey(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s_-]/g, '')
    .replace(/[\s-]+/g, '_')
    .replace(/_+/g, '_')
    .replace(/^_|_$/g, '');
}

function isValidPageKey(key: string): boolean {
  return /^[a-z0-9_]+$/.test(key);
}

function isValidPagePath(path: string): boolean {
  return path.startsWith('/');
}

// ============================================================
// MAIN CONTENT
// ============================================================

function PageVisibilityContent() {
  const { addError, addSuccess } = useToast();
  const { user, loading: authLoading, isAdmin } = useAuth();
  const supabase = createClient();

  const [pages, setPages] = useState<PageVisibility[]>([]);
  const [filteredPages, setFilteredPages] = useState<PageVisibility[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [savingKey, setSavingKey] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const [showCustomizeDialog, setShowCustomizeDialog] = useState(false);
  const [selectedPage, setSelectedPage] = useState<PageVisibility | null>(null);
  const [customizeData, setCustomizeData] = useState({
    title: '',
    message: '',
    icon: '🚧',
  });
  const [isSavingCustomize, setIsSavingCustomize] = useState(false);

  const [showPageDialog, setShowPageDialog] = useState(false);
  const [pageDialogMode, setPageDialogMode] = useState<'create' | 'edit'>(
    'create',
  );
  const [editingPage, setEditingPage] = useState<PageVisibility | null>(null);
  const [pageForm, setPageForm] = useState<PageFormData>({
    page_key: '',
    page_name: '',
    page_path: '',
    page_description: '',
    is_enabled: true,
    coming_soon_title: '',
    coming_soon_message: '',
    coming_soon_icon: '🚧',
  });
  const [pageFormErrors, setPageFormErrors] = useState<
    Record<string, string>
  >({});
  const [isSavingPage, setIsSavingPage] = useState(false);

  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [deletingPage, setDeletingPage] = useState<PageVisibility | null>(null);
  const [isDeletingPage, setIsDeletingPage] = useState(false);

  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // ============================================================
  // FETCH PAGES
  // ============================================================

  const fetchPages = useCallback(async () => {
    setIsLoading(true);

    try {
      const { data, error } = await supabase
        .from('page_visibility')
        .select('*')
        .order('page_name', { ascending: true });

      if (error) throw error;

      setPages(data || []);
      setFilteredPages(data || []);
    } catch (error) {
      console.error('Error fetching pages:', error);
      addError('Failed to load pages');
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [supabase, addError]);

  useEffect(() => {
    fetchPages();
  }, [fetchPages]);

  // ============================================================
  // FILTER
  // ============================================================

  useEffect(() => {
    if (!searchQuery.trim()) {
      setFilteredPages(pages);
      return;
    }

    const query = searchQuery.toLowerCase();

    setFilteredPages(
      pages.filter(
        (page) =>
          page.page_name.toLowerCase().includes(query) ||
          page.page_path.toLowerCase().includes(query) ||
          page.page_key.toLowerCase().includes(query) ||
          page.page_description?.toLowerCase().includes(query),
      ),
    );
  }, [searchQuery, pages]);

  // ============================================================
  // TOGGLE PAGE
  // ============================================================

  const handleToggle = async (page: PageVisibility) => {
    const newValue = !page.is_enabled;
    setSavingKey(page.page_key);

    setPages((prev) =>
      prev.map((p) =>
        p.id === page.id ? { ...p, is_enabled: newValue } : p,
      ),
    );

    try {
      const { error } = await supabase
        .from('page_visibility')
        .update({
          is_enabled: newValue,
          updated_at: new Date().toISOString(),
        })
        .eq('id', page.id);

      if (error) throw error;

      addSuccess(
        `${page.page_name} ${newValue ? 'enabled' : 'disabled'} successfully`,
      );
    } catch (error) {
      console.error('Error toggling page:', error);

      setPages((prev) =>
        prev.map((p) =>
          p.id === page.id ? { ...p, is_enabled: !newValue } : p,
        ),
      );

      addError('Failed to toggle page');
    } finally {
      setSavingKey(null);
    }
  };

  // ============================================================
  // OPEN CUSTOMIZE
  // ============================================================

  const handleOpenCustomize = (page: PageVisibility) => {
    setSelectedPage(page);
    setCustomizeData({
      title: page.coming_soon_title || `${page.page_name} is Coming Soon`,
      message:
        page.coming_soon_message ||
        `We're working hard to bring you an amazing ${page.page_name} experience. Stay tuned!`,
      icon: page.coming_soon_icon || '🚧',
    });

    setTimeout(() => {
      setShowCustomizeDialog(true);
    }, 0);
  };

  // ============================================================
  // SAVE CUSTOMIZE
  // ============================================================

  const handleSaveCustomize = async () => {
    if (!selectedPage) {
      addError('No page selected');
      return;
    }

    setIsSavingCustomize(true);

    try {
      const { error } = await supabase
        .from('page_visibility')
        .update({
          coming_soon_title: customizeData.title,
          coming_soon_message: customizeData.message,
          coming_soon_icon: customizeData.icon,
          updated_at: new Date().toISOString(),
        })
        .eq('id', selectedPage.id);

      if (error) throw error;

      setPages((prev) =>
        prev.map((p) =>
          p.id === selectedPage.id
            ? {
                ...p,
                coming_soon_title: customizeData.title,
                coming_soon_message: customizeData.message,
                coming_soon_icon: customizeData.icon,
              }
            : p,
        ),
      );

      addSuccess('Page customization saved');
      setShowCustomizeDialog(false);
      setSelectedPage(null);
    } catch (error) {
      console.error('Error saving customization:', error);
      addError('Failed to save customization');
    } finally {
      setIsSavingCustomize(false);
    }
  };

  // ============================================================
  // OPEN CREATE PAGE
  // ============================================================

  const handleOpenCreatePage = () => {
    setPageDialogMode('create');
    setEditingPage(null);
    setPageForm({
      page_key: '',
      page_name: '',
      page_path: '',
      page_description: '',
      is_enabled: true,
      coming_soon_title: '',
      coming_soon_message: '',
      coming_soon_icon: '🚧',
    });
    setPageFormErrors({});
    setShowPageDialog(true);
  };

  // ============================================================
  // OPEN EDIT PAGE
  // ============================================================

  const handleOpenEditPage = (page: PageVisibility) => {
    setPageDialogMode('edit');
    setEditingPage(page);
    setPageForm({
      page_key: page.page_key,
      page_name: page.page_name,
      page_path: page.page_path,
      page_description: page.page_description || '',
      is_enabled: page.is_enabled,
      coming_soon_title: page.coming_soon_title || '',
      coming_soon_message: page.coming_soon_message || '',
      coming_soon_icon: page.coming_soon_icon || '🚧',
    });
    setPageFormErrors({});
    setShowPageDialog(true);
  };

  // ============================================================
  // VALIDATE PAGE FORM
  // ============================================================

  const validatePageForm = (): boolean => {
    const errors: Record<string, string> = {};

    if (!pageForm.page_key.trim()) {
      errors.page_key = 'Page key is required';
    } else if (!isValidPageKey(pageForm.page_key)) {
      errors.page_key =
        'Only lowercase letters, numbers, and underscores allowed (e.g., my_page)';
    } else {
      const isDuplicate = pages.some(
        (p) =>
          p.page_key === pageForm.page_key &&
          (!editingPage || p.id !== editingPage.id),
      );

      if (isDuplicate) {
        errors.page_key = 'A page with this key already exists';
      }
    }

    if (!pageForm.page_name.trim()) {
      errors.page_name = 'Page name is required';
    }

    if (!pageForm.page_path.trim()) {
      errors.page_path = 'Page path is required';
    } else if (!isValidPagePath(pageForm.page_path)) {
      errors.page_path = 'Path must start with / (e.g., /my-page)';
    }

    setPageFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // ============================================================
  // SAVE PAGE
  // ============================================================

  const handleSavePage = async () => {
    if (!validatePageForm()) return;

    setIsSavingPage(true);

    try {
      const payload = {
        page_key: pageForm.page_key.trim(),
        page_name: pageForm.page_name.trim(),
        page_path: pageForm.page_path.trim(),
        page_description: pageForm.page_description.trim() || null,
        is_enabled: pageForm.is_enabled,
        coming_soon_title: pageForm.coming_soon_title.trim() || null,
        coming_soon_message: pageForm.coming_soon_message.trim() || null,
        coming_soon_icon: pageForm.coming_soon_icon || '🚧',
        updated_at: new Date().toISOString(),
      };

      if (pageDialogMode === 'create') {
        const { error } = await supabase
          .from('page_visibility')
          .insert([payload]);

        if (error) throw error;

        addSuccess(`Page "${pageForm.page_name}" created successfully`);
      } else if (editingPage) {
        const { error } = await supabase
          .from('page_visibility')
          .update(payload)
          .eq('id', editingPage.id);

        if (error) throw error;

        addSuccess(`Page "${pageForm.page_name}" updated successfully`);
      }

      setShowPageDialog(false);
      setEditingPage(null);
      await fetchPages();
    } catch (error: any) {
      console.error('Error saving page:', error);
      addError(error.message || 'Failed to save page');
    } finally {
      setIsSavingPage(false);
    }
  };

  // ============================================================
  // ✅ FIXED: OPEN DELETE DIALOG
  // ============================================================

  const handleOpenDelete = (page: PageVisibility) => {
    console.log('🗑️ Opening delete dialog for:', page.page_key);
    setDeletingPage(page);
    setShowDeleteDialog(true);
  };

  // ============================================================
  // ✅ FIXED: CONFIRM DELETE (with verification)
  // ============================================================

  const handleConfirmDelete = async () => {
    if (!deletingPage) {
      console.warn('❌ No page selected for deletion');
      addError('No page selected');
      return;
    }

    console.log('🗑️ Attempting to delete page:', {
      id: deletingPage.id,
      key: deletingPage.page_key,
      name: deletingPage.page_name,
    });

    setIsDeletingPage(true);

    try {
      // ✅ Use .select() to verify the delete actually happened
      const { data: deletedRows, error: deleteError } = await supabase
        .from('page_visibility')
        .delete()
        .eq('id', deletingPage.id)
        .select();

      if (deleteError) {
        console.error('❌ Delete error:', deleteError);
        throw new Error(
          deleteError.message || 'Failed to delete from database',
        );
      }

      // ✅ Verify a row was actually deleted (RLS can silently block)
      if (!deletedRows || deletedRows.length === 0) {
        console.error('❌ Delete returned empty — RLS likely blocked it');
        throw new Error(
          'Delete was blocked. Check RLS policies allow admin DELETE on page_visibility.',
        );
      }

      console.log('✅ Successfully deleted:', deletedRows);

      addSuccess(`Page "${deletingPage.page_name}" deleted successfully`);

      // Reset state
      setShowDeleteDialog(false);
      setDeletingPage(null);

      // Refresh list
      await fetchPages();
    } catch (error: any) {
      console.error('❌ Delete failed:', error);
      addError(error.message || 'Failed to delete page');
    } finally {
      setIsDeletingPage(false);
    }
  };

  // ============================================================
  // COPY PAGE KEY
  // ============================================================

  const handleCopyKey = async (key: string) => {
    try {
      await navigator.clipboard.writeText(key);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 2000);
      addSuccess('Page key copied to clipboard');
    } catch {
      addError('Failed to copy');
    }
  };

  // ============================================================
  // BULK ACTIONS
  // ============================================================

  const handleEnableAll = async () => {
    setIsRefreshing(true);

    try {
      const { error } = await supabase
        .from('page_visibility')
        .update({
          is_enabled: true,
          updated_at: new Date().toISOString(),
        })
        .neq('id', '00000000-0000-0000-0000-000000000000');

      if (error) throw error;

      addSuccess('All pages enabled');
      await fetchPages();
    } catch (error) {
      console.error('Error enabling all:', error);
      addError('Failed to enable all pages');
      setIsRefreshing(false);
    }
  };

  const handleDisableAll = async () => {
    setIsRefreshing(true);

    try {
      const { error } = await supabase
        .from('page_visibility')
        .update({
          is_enabled: false,
          updated_at: new Date().toISOString(),
        })
        .neq('id', '00000000-0000-0000-0000-000000000000');

      if (error) throw error;

      addSuccess('All pages disabled');
      await fetchPages();
    } catch (error) {
      console.error('Error disabling all:', error);
      addError('Failed to disable all pages');
      setIsRefreshing(false);
    }
  };

  // ============================================================
  // COMPUTED
  // ============================================================

  const enabledCount = pages.filter((p) => p.is_enabled).length;
  const disabledCount = pages.filter((p) => !p.is_enabled).length;

  // ============================================================
  // RENDER
  // ============================================================

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto w-full max-w-7xl px-3 py-4 sm:px-5 sm:py-6 lg:px-8 lg:py-8">
        {/* ====================================================== */}
        {/* HEADER */}
        {/* ====================================================== */}

        <div className="mb-6 rounded-2xl border border-border/40 bg-card/40 p-4 shadow-sm backdrop-blur-sm sm:mb-7 sm:p-5 lg:mb-8 lg:p-6">
          <div className="flex flex-col gap-5">
            {/* Title */}
            <div className="flex min-w-0 items-start gap-3 sm:items-center sm:gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-primary/10 sm:h-12 sm:w-12">
                <Layout className="h-5 w-5 text-primary sm:h-6 sm:w-6" />
              </div>

              <div className="min-w-0">
                <h1 className="text-xl font-black tracking-tight sm:text-2xl lg:text-3xl">
                  Page Visibility
                </h1>

                <p className="mt-1 max-w-2xl text-xs leading-5 text-muted-foreground sm:text-sm">
                  Control which pages are live or show &quot;Coming Soon&quot;
                </p>
              </div>
            </div>

            {/* Header Actions */}
            <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center">
              <Button
                onClick={handleOpenCreatePage}
                className="h-10 gap-2 rounded-xl px-3 sm:h-9"
              >
                <Plus className="h-4 w-4" />
                <span>Add Page</span>
              </Button>

              <Button
                variant="outline"
                size="sm"
                onClick={handleEnableAll}
                disabled={isRefreshing}
                className="h-10 gap-2 rounded-xl px-3 sm:h-9"
              >
                <Eye className="h-4 w-4" />
                <span>Enable All</span>
              </Button>

              <Button
                variant="outline"
                size="sm"
                onClick={handleDisableAll}
                disabled={isRefreshing}
                className="h-10 gap-2 rounded-xl px-3 sm:h-9"
              >
                <EyeOff className="h-4 w-4" />
                <span>Disable All</span>
              </Button>

              <Button
                variant="outline"
                size="icon"
                onClick={() => {
                  setIsRefreshing(true);
                  fetchPages();
                }}
                disabled={isRefreshing}
                className="h-10 w-full rounded-xl sm:h-9 sm:w-9"
                aria-label="Refresh pages"
              >
                <RefreshCw
                  className={cn(
                    'h-4 w-4',
                    isRefreshing && 'animate-spin',
                  )}
                />
              </Button>
            </div>
          </div>
        </div>

        {/* ====================================================== */}
        {/* STATS */}
        {/* ====================================================== */}

        <div className="mb-5 grid grid-cols-2 gap-3 sm:mb-6 sm:grid-cols-3 sm:gap-4">
          <Card className="rounded-2xl border-border/40 bg-card/60 p-3.5 sm:p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 sm:h-10 sm:w-10">
                <Layout className="h-4 w-4 text-primary sm:h-5 sm:w-5" />
              </div>

              <div className="min-w-0">
                <p className="text-xl font-black sm:text-2xl">
                  {pages.length}
                </p>
                <p className="truncate text-[11px] text-muted-foreground sm:text-xs">
                  Total Pages
                </p>
              </div>
            </div>
          </Card>

          <Card className="rounded-2xl border-emerald-500/20 bg-emerald-500/[0.04] p-3.5 sm:p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 sm:h-10 sm:w-10">
                <CheckCircle2 className="h-4 w-4 text-emerald-500 sm:h-5 sm:w-5" />
              </div>

              <div className="min-w-0">
                <p className="text-xl font-black text-emerald-500 sm:text-2xl">
                  {enabledCount}
                </p>
                <p className="truncate text-[11px] text-muted-foreground sm:text-xs">
                  Live
                </p>
              </div>
            </div>
          </Card>

          <Card className="col-span-2 rounded-2xl border-amber-500/20 bg-amber-500/[0.04] p-3.5 sm:col-span-1 sm:p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-500/10 sm:h-10 sm:w-10">
                <XCircle className="h-4 w-4 text-amber-500 sm:h-5 sm:w-5" />
              </div>

              <div className="min-w-0">
                <p className="text-xl font-black text-amber-500 sm:text-2xl">
                  {disabledCount}
                </p>
                <p className="truncate text-[11px] text-muted-foreground sm:text-xs">
                  Coming Soon
                </p>
              </div>
            </div>
          </Card>
        </div>

        {/* ====================================================== */}
        {/* SEARCH */}
        {/* ====================================================== */}

        <div className="mb-5 sm:mb-6">
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

            <Input
              placeholder="Search pages by name, key, or path..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="h-11 rounded-xl border-border/60 bg-background/50 pl-10 pr-3 text-sm sm:h-12"
            />
          </div>
        </div>

        {/* ====================================================== */}
        {/* PAGE LIST */}
        {/* ====================================================== */}

        {isLoading ? (
          <div className="space-y-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton
                key={i}
                className="h-44 rounded-2xl sm:h-32"
              />
            ))}
          </div>
        ) : filteredPages.length === 0 ? (
          <Card className="rounded-2xl border-border/40 bg-card/60 p-8 text-center sm:p-12">
            <Search className="mx-auto h-10 w-10 text-muted-foreground/40" />

            <h3 className="mt-3 font-semibold">No pages found</h3>

            <p className="mx-auto mt-1 max-w-md text-sm text-muted-foreground">
              {searchQuery
                ? 'Try a different search term.'
                : 'Add your first page to get started.'}
            </p>

            {!searchQuery && (
              <Button
                onClick={handleOpenCreatePage}
                className="mt-4 gap-2 rounded-xl"
              >
                <Plus className="h-4 w-4" />
                Add Page
              </Button>
            )}
          </Card>
        ) : (
          <div className="space-y-3">
            {filteredPages.map((page) => (
              <Card
                key={page.id}
                className={cn(
                  'overflow-hidden rounded-2xl border transition-all',
                  page.is_enabled
                    ? 'border-border/40 bg-card/60'
                    : 'border-amber-500/20 bg-amber-500/[0.03]',
                )}
              >
                <div className="flex flex-col gap-4 p-4 sm:p-5 lg:flex-row lg:items-center lg:justify-between">
                  {/* ================================================= */}
                  {/* PAGE INFORMATION */}
                  {/* ================================================= */}

                  <div className="flex min-w-0 items-start gap-3 sm:gap-4">
                    {/* Icon */}
                    <div
                      className={cn(
                        'flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-xl sm:h-12 sm:w-12 sm:text-2xl',
                        page.is_enabled
                          ? 'bg-primary/10'
                          : 'bg-amber-500/10',
                      )}
                    >
                      {page.coming_soon_icon || '🚧'}
                    </div>

                    <div className="min-w-0 flex-1">
                      {/* Name + Badge */}
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="min-w-0 break-words text-sm font-bold sm:text-base">
                          {page.page_name}
                        </h3>

                        <Badge
                          className={cn(
                            'shrink-0 rounded-full border text-[9px] font-bold sm:text-[10px]',
                            page.is_enabled
                              ? 'border-emerald-500/20 bg-emerald-500/10 text-emerald-500'
                              : 'border-amber-500/20 bg-amber-500/10 text-amber-500',
                          )}
                        >
                          {page.is_enabled ? (
                            <>
                              <CheckCircle2 className="mr-1 h-3 w-3" />
                              Live
                            </>
                          ) : (
                            <>
                              <XCircle className="mr-1 h-3 w-3" />
                              Coming Soon
                            </>
                          )}
                        </Badge>
                      </div>

                      {/* Description */}
                      <p className="mt-1 line-clamp-2 text-xs leading-5 text-muted-foreground sm:line-clamp-1">
                        {page.page_description || 'No description'}
                      </p>

                      {/* Key + Path */}
                      <div className="mt-2 flex min-w-0 flex-wrap items-center gap-1.5 sm:gap-2">
                        <span className="flex max-w-full min-w-0 items-center gap-1 rounded-md border border-border/40 bg-muted/40 px-2 py-0.5 font-mono text-[9px] text-muted-foreground sm:text-[10px]">
                          <Hash className="h-2.5 w-2.5 shrink-0" />
                          <span className="truncate">{page.page_key}</span>
                        </span>

                        <button
                          type="button"
                          onClick={() => handleCopyKey(page.page_key)}
                          className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-primary"
                          aria-label="Copy page key"
                          title="Copy page key"
                        >
                          {copiedKey === page.page_key ? (
                            <Check className="h-3 w-3 text-emerald-500" />
                          ) : (
                            <Copy className="h-3 w-3" />
                          )}
                        </button>

                        <span className="max-w-full truncate font-mono text-[9px] text-muted-foreground sm:text-[10px]">
                          {page.page_path}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* ================================================= */}
                  {/* ACTIONS */}
                  {/* ================================================= */}

                  <div className="grid grid-cols-[1fr_1fr_auto] items-center gap-2 border-t border-border/30 pt-3 sm:flex sm:flex-wrap sm:border-0 sm:pt-0 lg:shrink-0">
                    {/* Edit */}
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => handleOpenEditPage(page)}
                      className="h-9 min-w-0 gap-1.5 rounded-xl px-2.5 text-xs sm:px-3"
                      title="Edit page"
                    >
                      <Pencil className="h-3.5 w-3.5 shrink-0" />
                      <span>Edit</span>
                    </Button>

                    {/* Customize */}
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => handleOpenCustomize(page)}
                      className="h-9 min-w-0 gap-1.5 rounded-xl px-2.5 text-xs sm:px-3"
                      title="Customize Coming Soon"
                    >
                      <Settings2 className="h-3.5 w-3.5 shrink-0" />
                      <span className="hidden xs:inline sm:inline">
                        Customize
                      </span>
                      <span className="xs:hidden">Custom</span>
                    </Button>

                    {/* Delete */}
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      onClick={() => handleOpenDelete(page)}
                      className="h-9 w-9 shrink-0 rounded-xl text-destructive hover:text-destructive"
                      title="Delete page"
                      aria-label={`Delete ${page.page_name}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>

                    {/* Toggle */}
                    <button
                      type="button"
                      onClick={() => handleToggle(page)}
                      disabled={savingKey === page.page_key}
                      role="switch"
                      aria-checked={page.is_enabled}
                      aria-label={`Toggle ${page.page_name}`}
                      className={cn(
                        'relative col-span-3 h-8 w-full shrink-0 rounded-full border transition-all duration-300 sm:col-span-1 sm:w-14',
                        'focus:outline-none focus:ring-2 focus:ring-primary/30 focus:ring-offset-2',
                        page.is_enabled
                          ? 'border-emerald-500/30 bg-emerald-500'
                          : 'border-border/50 bg-muted',
                      )}
                    >
                      <span
                        className={cn(
                          'absolute top-1 h-6 w-6 rounded-full bg-white shadow-md transition-all duration-300',
                          page.is_enabled
                            ? 'left-[calc(100%-1.75rem)] sm:left-7'
                            : 'left-1',
                          savingKey === page.page_key && 'animate-pulse',
                        )}
                      />

                      {savingKey === page.page_key && (
                        <Loader2 className="absolute inset-0 m-auto h-4 w-4 animate-spin text-white" />
                      )}
                    </button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}

        {/* ====================================================== */}
        {/* INFO CARD */}
        {/* ====================================================== */}

        <Card className="mt-5 rounded-2xl border-primary/20 bg-primary/[0.04] p-4 sm:mt-6 sm:p-5">
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 sm:h-10 sm:w-10">
              <Sparkles className="h-4 w-4 text-primary sm:h-5 sm:w-5" />
            </div>

            <div className="min-w-0">
              <p className="text-sm font-bold">How it works</p>

              <p className="mt-1 text-xs leading-5 text-muted-foreground">
                Add pages, customize their keys, and control whether
                they&apos;re live or show a beautiful &quot;Coming Soon&quot;
                screen. Use the page key in your public components:
              </p>

              <code className="mt-2 block max-w-full overflow-x-auto rounded-lg bg-muted px-2.5 py-2 font-mono text-[10px] leading-5 text-muted-foreground">
                &lt;ComingSoonWrapper pageKey=&quot;your_key&quot;&gt;
              </code>
            </div>
          </div>
        </Card>
      </div>

      {/* ============================================================ */}
      {/* CUSTOMIZE DIALOG */}
      {/* ============================================================ */}

      <Dialog
        open={showCustomizeDialog}
        onOpenChange={(open) => {
          setShowCustomizeDialog(open);
          if (!open) setTimeout(() => setSelectedPage(null), 200);
        }}
      >
        <DialogContent className="max-h-[92vh] w-[calc(100%-1.5rem)] max-w-lg overflow-y-auto rounded-2xl p-4 sm:w-full sm:p-6">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-base sm:text-lg">
              <Settings2 className="h-5 w-5 shrink-0 text-primary" />
              <span>Customize Coming Soon Page</span>
            </DialogTitle>

            <DialogDescription className="text-xs leading-5 sm:text-sm">
              {selectedPage
                ? `Customize what users see for "${selectedPage.page_name}"`
                : 'Customize the Coming Soon page'}
            </DialogDescription>
          </DialogHeader>

          {selectedPage && (
            <div className="space-y-5 py-3 sm:py-4">
              {/* Icon */}
              <div className="space-y-2">
                <label className="text-sm font-semibold">Icon</label>

                <div className="grid grid-cols-7 gap-1.5 sm:flex sm:flex-wrap sm:gap-2">
                  {ICON_OPTIONS.map((option) => (
                    <button
                      key={option.emoji}
                      type="button"
                      onClick={() =>
                        setCustomizeData((prev) => ({
                          ...prev,
                          icon: option.emoji,
                        }))
                      }
                      className={cn(
                        'flex h-10 w-full items-center justify-center rounded-xl border-2 text-lg transition-all sm:h-11 sm:w-11 sm:text-xl',
                        customizeData.icon === option.emoji
                          ? 'scale-105 border-primary bg-primary/10'
                          : 'border-border/40 hover:border-primary/40 hover:bg-muted/50',
                      )}
                      title={option.label}
                    >
                      {option.emoji}
                    </button>
                  ))}
                </div>
              </div>

              <Separator />

              {/* Title */}
              <div className="space-y-2">
                <label className="text-sm font-semibold">Title</label>

                <Input
                  value={customizeData.title}
                  onChange={(e) =>
                    setCustomizeData((prev) => ({
                      ...prev,
                      title: e.target.value,
                    }))
                  }
                  placeholder="Coming Soon"
                  className="h-10 rounded-xl sm:h-11"
                />
              </div>

              {/* Message */}
              <div className="space-y-2">
                <label className="text-sm font-semibold">Message</label>

                <Textarea
                  value={customizeData.message}
                  onChange={(e) =>
                    setCustomizeData((prev) => ({
                      ...prev,
                      message: e.target.value,
                    }))
                  }
                  placeholder="We're working hard to bring you..."
                  rows={4}
                  className="resize-none rounded-xl"
                />
              </div>

              {/* Preview */}
              <div className="space-y-2">
                <label className="text-sm font-semibold">Preview</label>

                <div className="rounded-xl border border-border/40 bg-gradient-to-b from-muted/30 to-muted/10 p-5 text-center sm:p-6">
                  <div className="text-4xl sm:text-5xl">
                    {customizeData.icon}
                  </div>

                  <h4 className="mt-3 break-words text-base font-bold sm:text-lg">
                    {customizeData.title || 'Coming Soon'}
                  </h4>

                  <p className="mx-auto mt-1 max-w-md break-words text-xs leading-5 text-muted-foreground">
                    {customizeData.message ||
                      'This page is under construction.'}
                  </p>
                </div>
              </div>
            </div>
          )}

          <DialogFooter className="grid grid-cols-2 gap-2 sm:flex">
            <Button
              variant="outline"
              onClick={() => setShowCustomizeDialog(false)}
              className="rounded-xl"
              disabled={isSavingCustomize}
            >
              Cancel
            </Button>

            <Button
              onClick={handleSaveCustomize}
              disabled={isSavingCustomize || !selectedPage}
              className="gap-2 rounded-xl"
            >
              {isSavingCustomize ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" />
                  <span>Save Changes</span>
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ============================================================ */}
      {/* ADD / EDIT PAGE DIALOG */}
      {/* ============================================================ */}

      <Dialog
        open={showPageDialog}
        onOpenChange={(open) => {
          setShowPageDialog(open);
          if (!open) setTimeout(() => setEditingPage(null), 200);
        }}
      >
        <DialogContent className="max-h-[92vh] w-[calc(100%-1.5rem)] max-w-2xl overflow-y-auto rounded-2xl p-4 sm:w-full sm:p-6">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-base sm:text-lg">
              {pageDialogMode === 'create' ? (
                <>
                  <Plus className="h-5 w-5 shrink-0 text-primary" />
                  <span>Add New Page</span>
                </>
              ) : (
                <>
                  <Pencil className="h-5 w-5 shrink-0 text-primary" />
                  <span>Edit Page</span>
                </>
              )}
            </DialogTitle>

            <DialogDescription className="text-xs leading-5 sm:text-sm">
              {pageDialogMode === 'create'
                ? 'Create a new page in the visibility system.'
                : `Edit "${editingPage?.page_name}" details.`}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-5 py-3 sm:py-4">
            {/* Page Key */}
            <div className="space-y-2">
              <label className="flex items-center gap-2 text-sm font-semibold">
                <Hash className="h-4 w-4 text-primary" />
                Page Key <span className="text-destructive">*</span>
              </label>

              <Input
                value={pageForm.page_key}
                onChange={(e) =>
                  setPageForm((prev) => ({
                    ...prev,
                    page_key: e.target.value.toLowerCase().trim(),
                  }))
                }
                placeholder="my_page_key"
                className={cn(
                  'h-10 rounded-xl font-mono text-sm sm:h-11',
                  pageFormErrors.page_key && 'border-destructive',
                )}
              />

              <p className="break-words text-[11px] leading-5 text-muted-foreground">
                Lowercase letters, numbers, and underscores only. Used in:{' '}
                <code className="rounded bg-muted px-1 py-0.5 text-[10px]">
                  &lt;ComingSoonWrapper pageKey=&quot;your_key&quot;&gt;
                </code>
              </p>

              {pageFormErrors.page_key && (
                <p className="flex items-start gap-1 text-[11px] text-destructive">
                  <AlertCircle className="mt-0.5 h-3 w-3 shrink-0" />
                  <span>{pageFormErrors.page_key}</span>
                </p>
              )}
            </div>

            {/* Page Name */}
            <div className="space-y-2">
              <label className="text-sm font-semibold">
 this                Page Name <span className="text-destructive">*</span>
 in              </label>

              <Input
                value={pageForm.page_name}
                onChange={(e) => {
                  const name = e.target.value;

                  setPageForm((prev) => ({
                    ...prev,
                    page_name: name,
                    page_key:
                      pageDialogMode === 'create' && !prev.page_key
                        ? generatePageKey(name)
                        : prev.page_key,
                  }));
                }}
                placeholder="My Awesome Page"
                className={cn(
                  'h-10 rounded-xl sm:h-11',
                  pageFormErrors.page_name && 'border-destructive',
                )}
              />

              {pageFormErrors.page_name && (
                <p className="flex items-start gap-1 text-[11px] text-destructive">
                  <AlertCircle className="mt-0.5 h-3 w-3 shrink-0" />
                  <span>{pageFormErrors.page_name}</span>
                </p>
              )}
            </div>

            {/* Page Path */}
            <div className="space-y-2">
              <label className="text-sm font-semibold">
                Page Path <span className="text-destructive">*</span>
              </label>

              <Input
                value={pageForm.page_path}
                onChange={(e) =>
                  setPageForm((prev) => ({
                    ...prev,
                    page_path: e.target.value,
                  }))
                }
                placeholder="/my-page"
                className={cn(
                  'h-10 rounded-xl font-mono text-sm sm:h-11',
                  pageFormErrors.page_path && 'border-destructive',
                )}
              />

              <p className="text-[11px] leading-5 text-muted-foreground">
                The URL path where this page is accessible (must start with /)
              </p>

              {pageFormErrors.page_path && (
                <p className="flex items-start gap-1 text-[11px] text-destructive">
                  <AlertCircle className="mt-0.5 h-3 w-3 shrink-0" />
                  <span>{pageFormErrors.page_path}</span>
                </p>
              )}
            </div>

            {/* Description */}
            <div className="space-y-2">
              <label className="text-sm font-semibold">
                Description{' '}
                <span className="font-normal text-muted-foreground">
                  (optional)
                </span>
              </label>

              <Textarea
                value={pageForm.page_description}
                onChange={(e) =>
                  setPageForm((prev) => ({
                    ...prev,
                    page_description: e.target.value,
                  }))
                }
                placeholder="Brief description of this page..."
                rows={3}
                className="resize-none rounded-xl"
              />
            </div>

            <Separator />

            {/* Coming Soon Customization */}
            <div className="space-y-2">
              <label className="text-sm font-semibold">
                Coming Soon Icon
              </label>

              <div className="grid grid-cols-6 gap-1.5 sm:flex sm:flex-wrap sm:gap-2">
                {ICON_OPTIONS.slice(0, 12).map((option) => (
                  <button
                    key={option.emoji}
                    type="button"
                    onClick={() =>
                      setPageForm((prev) => ({
                        ...prev,
                        coming_soon_icon: option.emoji,
                      }))
                    }
                    className={cn(
                      'flex h-10 w-full items-center justify-center rounded-xl border-2 text-lg transition-all sm:h-10 sm:w-10',
                      pageForm.coming_soon_icon === option.emoji
                        ? 'scale-105 border-primary bg-primary/10'
                        : 'border-border/40 hover:border-primary/40 hover:bg-muted/50',
                    )}
                    title={option.label}
                  >
                    {option.emoji}
                  </button>
                ))}
              </div>
            </div>

            {/* Coming Soon Title */}
            <div className="space-y-2">
              <label className="text-sm font-semibold">
                Coming Soon Title{' '}
                <span className="font-normal text-muted-foreground">
                  (optional)
                </span>
              </label>

              <Input
                value={pageForm.coming_soon_title}
                onChange={(e) =>
                  setPageForm((prev) => ({
                    ...prev,
                    coming_soon_title: e.target.value,
                  }))
                }
                placeholder={`${pageForm.page_name || 'Page'} is Coming Soon`}
                className="h-10 rounded-xl sm:h-11"
              />
            </div>

            {/* Coming Soon Message */}
            <div className="space-y-2">
              <label className="text-sm font-semibold">
                Coming Soon Message{' '}
                <span className="font-normal text-muted-foreground">
                  (optional)
                </span>
              </label>

              <Textarea
                value={pageForm.coming_soon_message}
                onChange={(e) =>
                  setPageForm((prev) => ({
                    ...prev,
                    coming_soon_message: e.target.value,
                  }))
                }
                placeholder="We're working hard to bring you an amazing experience..."
                rows={4}
                className="resize-none rounded-xl"
              />
            </div>

            {/* Enabled Toggle */}
            <div className="flex items-center justify-between gap-4 rounded-xl border border-border/40 bg-muted/20 p-3 sm:p-4">
              <div className="min-w-0">
                <p className="text-sm font-semibold">Enable this page</p>

                <p className="mt-0.5 text-[11px] leading-5 text-muted-foreground">
                  If off, users will see the Coming Soon screen
                </p>
              </div>

              <button
                type="button"
                onClick={() =>
                  setPageForm((prev) => ({
                    ...prev,
                    is_enabled: !prev.is_enabled,
                  }))
                }
                role="switch"
                aria-checked={pageForm.is_enabled}
                className={cn(
                  'relative h-7 w-12 shrink-0 rounded-full border transition-all',
                  pageForm.is_enabled
                    ? 'border-emerald-500/30 bg-emerald-500'
                    : 'border-border/50 bg-muted',
                )}
              >
                <span
                  className={cn(
                    'absolute top-0.5 h-5 w-5 rounded-full bg-white shadow-md transition-all',
                    pageForm.is_enabled ? 'left-6' : 'left-0.5',
                  )}
                />
              </button>
            </div>
          </div>

          <DialogFooter className="grid grid-cols-2 gap-2 sm:flex">
            <Button
              variant="outline"
              onClick={() => setShowPageDialog(false)}
              className="rounded-xl"
              disabled={isSavingPage}
            >
              Cancel
            </Button>

            <Button
              onClick={handleSavePage}
              disabled={isSavingPage}
              className="gap-2 rounded-xl"
            >
              {isSavingPage ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" />
                  <span>
                    {pageDialogMode === 'create'
                      ? 'Create Page'
                      : 'Update Page'}
                  </span>
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ============================================================ */}
      {/* DELETE CONFIRMATION DIALOG */}
      {/* ============================================================ */}

      <Dialog
        open={showDeleteDialog}
        onOpenChange={(open) => {
          setShowDeleteDialog(open);
          if (!open) setTimeout(() => setDeletingPage(null), 200);
        }}
      >
        <DialogContent className="w-[calc(100%-1.5rem)] max-w-md rounded-2xl p-4 sm:w-full sm:p-6">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-base text-destructive sm:text-lg">
              <Trash2 className="h-5 w-5 shrink-0" />
              Delete Page
            </DialogTitle>

            <DialogDescription className="text-xs leading-5 sm:text-sm">
              Are you sure you want to delete{' '}
              <strong className="break-words">
                {deletingPage?.page_name}
              </strong>
              ? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>

          {deletingPage && (
            <div className="space-y-3 py-3 sm:py-4">
              <div className="rounded-xl border border-destructive/20 bg-destructive/5 p-3 sm:p-4">
                <div className="flex items-start gap-3">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-destructive" />

                  <div className="min-w-0 text-xs leading-5">
                    <p className="font-semibold text-destructive">
                      Important
                    </p>

                    <p className="mt-1 text-muted-foreground">
                      Page key{' '}
                      <code className="break-all rounded bg-muted px-1 py-0.5 font-mono text-[10px]">
                        {deletingPage.page_key}
                      </code>{' '}
                      will no longer be tracked. Any{' '}
                      <code className="break-all rounded bg-muted px-1 py-0.5 font-mono text-[10px]">
                        &lt;ComingSoonWrapper pageKey=&quot;
                        {deletingPage.page_key}
                        &quot;&gt;
                      </code>{' '}
                      will default to showing the page.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          <DialogFooter className="grid grid-cols-2 gap-2 sm:flex">
            <Button
              variant="outline"
              onClick={() => setShowDeleteDialog(false)}
              className="rounded-xl"
              disabled={isDeletingPage}
            >
              Cancel
            </Button>

            <Button
              variant="destructive"
              onClick={handleConfirmDelete}
              disabled={isDeletingPage}
              className="gap-2 rounded-xl"
            >
              {isDeletingPage ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Deleting...
                </>
              ) : (
                <>
                  <Trash2 className="h-4 w-4" />
                  <span>Delete Page</span>
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// ============================================================
// EXPORT
// ============================================================

export default function AdminPageVisibility() {
  return (
    <ErrorBoundary>
      <PageVisibilityContent />
    </ErrorBoundary>
  );
}
