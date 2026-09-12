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
  GraduationCap,
  Briefcase,
  Newspaper,
  Users,
  Building2,
  Search as SearchIcon,
  Zap,
  Target,
  Trophy,
  Sparkles,
  CheckCircle2,
  XCircle,
  Rocket,
  Settings2,
  Mail,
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

// ============================================================
// ICON MAP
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
];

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
  const [selectedPage, setSelectedPage] = useState<PageVisibility | null>(null);
  const [showCustomizeDialog, setShowCustomizeDialog] = useState(false);
  const [customizeData, setCustomizeData] = useState({
    title: '',
    message: '',
    icon: '🚧',
  });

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
          page.page_description?.toLowerCase().includes(query)
      )
    );
  }, [searchQuery, pages]);

  // ============================================================
  // TOGGLE PAGE
  // ============================================================

  const handleToggle = async (page: PageVisibility) => {
    const newValue = !page.is_enabled;
    setSavingKey(page.page_key);

    // Optimistic update
    setPages((prev) =>
      prev.map((p) =>
        p.id === page.id ? { ...p, is_enabled: newValue } : p
      )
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
        `${page.page_name} ${newValue ? 'enabled' : 'disabled'} successfully`
      );
    } catch (error) {
      console.error('Error toggling page:', error);

      // Revert on error
      setPages((prev) =>
        prev.map((p) =>
          p.id === page.id ? { ...p, is_enabled: !newValue } : p
        )
      );

      addError('Failed to toggle page');
    } finally {
      setSavingKey(null);
    }
  };

  // ============================================================
  // CUSTOMIZE PAGE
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
    setShowCustomizeDialog(true);
  };

  const handleSaveCustomize = async () => {
    if (!selectedPage) return;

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
            : p
        )
      );

      addSuccess('Page customization saved');
      setShowCustomizeDialog(false);
      setSelectedPage(null);
    } catch (error) {
      console.error('Error saving customization:', error);
      addError('Failed to save customization');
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
      {/* Ambient Background */}
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute left-1/2 top-0 h-[500px] w-[800px] -translate-x-1/2 rounded-full bg-primary/[0.05] blur-[140px]" />
        <div className="absolute right-[-150px] top-[40%] h-[400px] w-[400px] rounded-full bg-violet-500/[0.03] blur-[120px]" />
      </div>

      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10">
              <Layout className="h-6 w-6 text-primary" />
            </div>

            <div>
              <h1 className="text-2xl font-black tracking-tight sm:text-3xl">
                Page Visibility
              </h1>
              <p className="mt-0.5 text-sm text-muted-foreground">
                Control which pages are live or show "Coming Soon"
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleEnableAll}
              disabled={isRefreshing}
              className="gap-2 rounded-xl"
            >
              <Eye className="h-4 w-4" />
              Enable All
            </Button>

            <Button
              variant="outline"
              size="sm"
              onClick={handleDisableAll}
              disabled={isRefreshing}
              className="gap-2 rounded-xl"
            >
              <EyeOff className="h-4 w-4" />
              Disable All
            </Button>

            <Button
              variant="outline"
              size="icon"
              onClick={() => {
                setIsRefreshing(true);
                fetchPages();
              }}
              disabled={isRefreshing}
              className="h-9 w-9 rounded-xl"
            >
              <RefreshCw
                className={cn(
                  'h-4 w-4',
                  isRefreshing && 'animate-spin'
                )}
              />
            </Button>
          </div>
        </div>

        {/* Stats */}
        <div className="mb-6 grid grid-cols-2 gap-4 sm:grid-cols-3">
          <Card className="rounded-2xl border-border/40 bg-card/60 p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
                <Layout className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-black">{pages.length}</p>
                <p className="text-xs text-muted-foreground">Total Pages</p>
              </div>
            </div>
          </Card>

          <Card className="rounded-2xl border-emerald-500/20 bg-emerald-500/[0.04] p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10">
                <CheckCircle2 className="h-5 w-5 text-emerald-500" />
              </div>
              <div>
                <p className="text-2xl font-black text-emerald-500">
                  {enabledCount}
                </p>
                <p className="text-xs text-muted-foreground">Live</p>
              </div>
            </div>
          </Card>

          <Card className="rounded-2xl border-amber-500/20 bg-amber-500/[0.04] p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/10">
                <XCircle className="h-5 w-5 text-amber-500" />
              </div>
              <div>
                <p className="text-2xl font-black text-amber-500">
                  {disabledCount}
                </p>
                <p className="text-xs text-muted-foreground">Coming Soon</p>
              </div>
            </div>
          </Card>
        </div>

        {/* Search */}
        <div className="mb-6">
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search pages..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="h-11 rounded-xl border-border/60 bg-background/50 pl-10"
            />
          </div>
        </div>

        {/* Page List */}
        {isLoading ? (
          <div className="space-y-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-24 rounded-2xl" />
            ))}
          </div>
        ) : filteredPages.length === 0 ? (
          <Card className="rounded-2xl border-border/40 bg-card/60 p-12 text-center">
            <SearchIcon className="mx-auto h-10 w-10 text-muted-foreground/40" />
            <h3 className="mt-3 font-semibold">No pages found</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Try a different search term.
            </p>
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
                    : 'border-amber-500/20 bg-amber-500/[0.03]'
                )}
              >
                <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex min-w-0 items-center gap-4">
                    {/* Icon */}
                    <div
                      className={cn(
                        'flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-2xl',
                        page.is_enabled
                          ? 'bg-primary/10'
                          : 'bg-amber-500/10'
                      )}
                    >
                      {page.coming_soon_icon || '🚧'}
                    </div>

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-base font-bold">
                          {page.page_name}
                        </h3>

                        <Badge
                          className={cn(
                            'rounded-full border text-[10px] font-bold',
                            page.is_enabled
                              ? 'border-emerald-500/20 bg-emerald-500/10 text-emerald-500'
                              : 'border-amber-500/20 bg-amber-500/10 text-amber-500'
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

                      <p className="mt-1 truncate text-xs text-muted-foreground">
                        {page.page_description || 'No description'}
                      </p>

                      <p className="mt-1 truncate font-mono text-[11px] text-muted-foreground">
                        {page.page_path}
                      </p>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 sm:shrink-0">
                    {/* Customize Button */}
                    {!page.is_enabled && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleOpenCustomize(page)}
                        className="h-9 gap-2 rounded-xl text-xs"
                      >
                        <Settings2 className="h-3.5 w-3.5" />
                        Customize
                      </Button>
                    )}

                    {/* Toggle Switch */}
                    <button
                      type="button"
                      onClick={() => handleToggle(page)}
                      disabled={savingKey === page.page_key}
                      role="switch"
                      aria-checked={page.is_enabled}
                      aria-label={`Toggle ${page.page_name}`}
                      className={cn(
                        'relative h-8 w-14 shrink-0 rounded-full border transition-all duration-300',
                        'focus:outline-none focus:ring-2 focus:ring-primary/30 focus:ring-offset-2',
                        page.is_enabled
                          ? 'border-emerald-500/30 bg-emerald-500'
                          : 'border-border/50 bg-muted'
                      )}
                    >
                      <span
                        className={cn(
                          'absolute top-1 h-6 w-6 rounded-full bg-white shadow-md transition-all duration-300',
                          page.is_enabled ? 'left-7' : 'left-1',
                          savingKey === page.page_key && 'animate-pulse'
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

        {/* Info Card */}
        <Card className="mt-6 rounded-2xl border-primary/20 bg-primary/[0.04] p-5">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10">
              <Sparkles className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-sm font-bold">How it works</p>
              <p className="mt-1 text-xs leading-5 text-muted-foreground">
                When you disable a page, users will see a beautiful "Coming Soon"
                screen instead of the actual content. You can customize the message
                and icon for each page. Perfect for launching features gradually
                or hiding unfinished pages.
              </p>
            </div>
          </div>
        </Card>
      </div>

      {/* ============================================================ */}
      {/* CUSTOMIZE DIALOG */}
      {/* ============================================================ */}

      <Dialog open={showCustomizeDialog} onOpenChange={setShowCustomizeDialog}>
        <DialogContent className="max-w-lg rounded-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Settings2 className="h-5 w-5 text-primary" />
              Customize Coming Soon Page
            </DialogTitle>
            <DialogDescription>
              Customize what users see for "{selectedPage?.page_name}"
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-5 py-4">
            {/* Icon Selector */}
            <div className="space-y-2">
              <label className="text-sm font-semibold">Icon</label>
              <div className="flex flex-wrap gap-2">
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
                      'flex h-11 w-11 items-center justify-center rounded-xl border-2 text-xl transition-all',
                      customizeData.icon === option.emoji
                        ? 'border-primary bg-primary/10 scale-105'
                        : 'border-border/40 hover:border-primary/40 hover:bg-muted/50'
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
              <label
                htmlFor="customize-title"
                className="text-sm font-semibold"
              >
                Title
              </label>
              <Input
                id="customize-title"
                value={customizeData.title}
                onChange={(e) =>
                  setCustomizeData((prev) => ({
                    ...prev,
                    title: e.target.value,
                  }))
                }
                placeholder="Coming Soon"
                className="rounded-xl"
              />
            </div>

            {/* Message */}
            <div className="space-y-2">
              <label
                htmlFor="customize-message"
                className="text-sm font-semibold"
              >
                Message
              </label>
              <Textarea
                id="customize-message"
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
              <div className="rounded-xl border border-border/40 bg-gradient-to-b from-muted/30 to-muted/10 p-6 text-center">
                <div className="text-5xl">{customizeData.icon}</div>
                <h4 className="mt-3 text-lg font-bold">
                  {customizeData.title || 'Coming Soon'}
                </h4>
                <p className="mt-1 text-xs text-muted-foreground">
                  {customizeData.message || 'This page is under construction.'}
                </p>
                <div className="mt-3 inline-flex items-center gap-1 rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-[10px] font-bold text-primary">
                  <Sparkles className="h-3 w-3" />
                  Coming Soon
                </div>
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowCustomizeDialog(false)}
              className="rounded-xl"
            >
              Cancel
            </Button>
            <Button
              onClick={handleSaveCustomize}
              className="gap-2 rounded-xl"
            >
              <Save className="h-4 w-4" />
              Save Changes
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