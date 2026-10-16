'use client';

import { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import {
  Plus,
  Search,
  Edit,
  Trash2,
  Loader2,
  FileText,
  Filter,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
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
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/providers/toast-provider';
import {
  getPageOverrides,
} from '@/lib/actions/admin/seo/get-page-overrides';
import {
  upsertPageOverride,
  type UpsertPageOverrideInput,
} from '@/lib/actions/admin/seo/upsert-page-override';
import {
  deletePageOverride,
} from '@/lib/actions/admin/seo/delete-page-override';
import type { SeoPageOverride, SeoPageType } from '@/types/seo';

const PAGE_TYPE_LABELS: Record<SeoPageType, string> = {
  static: 'Static',
  jobs: 'Jobs',
  academy: 'Academy',
  blog: 'Blog',
  company: 'Company',
  other: 'Other',
};

export default function SeoPagesPage() {
  const { addSuccess, addError } = useToast();
  const [overrides, setOverrides] = useState<SeoPageOverride[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<SeoPageType | 'all'>('all');
  const [editing, setEditing] = useState<SeoPageOverride | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    const data = await getPageOverrides({
      page_type: typeFilter === 'all' ? undefined : typeFilter,
      search: search || undefined,
    });
    setOverrides(data);
    setLoading(false);
  }, [search, typeFilter]);

  useEffect(() => {
    load();
  }, [load]);

  const handleDelete = async (override: SeoPageOverride) => {
    if (!confirm(`Delete override for "${override.path}"?`)) return;
    setDeleting(override.id);
    const res = await deletePageOverride(override.id);
    setDeleting(null);
    if (res.success) {
      addSuccess('Override deleted');
      load();
    } else {
      addError(res.error ?? 'Delete failed');
    }
  };

  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Page SEO Overrides
          </h1>
          <p className="text-muted-foreground text-xs sm:text-sm font-medium mt-1">
            Customize metadata for specific routes
          </p>
        </div>
        <Button
          onClick={() => {
            setEditing(null);
            setIsCreating(true);
          }}
          className="gap-2 rounded-xl shadow-lg shadow-primary/25 font-semibold"
        >
          <Plus className="h-4 w-4" />
          New Override
        </Button>
      </div>

      <Card className="p-4 bg-card/60 backdrop-blur-2xl border border-border/40 rounded-2xl shadow-xl">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by path or title..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10 h-11 bg-background/50 border-border/60 rounded-xl"
            />
          </div>

          <Select
            value={typeFilter}
            onValueChange={(v) => setTypeFilter(v as SeoPageType | 'all')}
          >
            <SelectTrigger className="h-11 w-full sm:w-48 rounded-xl border-border/60 bg-background/50 text-xs font-semibold">
              <Filter className="h-4 w-4 mr-2" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="rounded-xl border-border/40 bg-card/90 backdrop-blur-2xl">
              <SelectItem value="all">All Types</SelectItem>
              <SelectItem value="static">Static</SelectItem>
              <SelectItem value="jobs">Jobs</SelectItem>
              <SelectItem value="academy">Academy</SelectItem>
              <SelectItem value="blog">Blog</SelectItem>
              <SelectItem value="company">Company</SelectItem>
              <SelectItem value="other">Other</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </Card>

      <Card className="overflow-hidden bg-card/60 backdrop-blur-2xl border border-border/40 rounded-2xl shadow-xl">
        {loading ? (
          <div className="p-20 text-center">
            <Loader2 className="h-6 w-6 animate-spin text-primary mx-auto" />
          </div>
        ) : overrides.length === 0 ? (
          <div className="p-16 text-center">
            <FileText className="h-10 w-10 text-muted-foreground/40 mx-auto" />
            <p className="mt-3 font-bold">No overrides yet</p>
            <p className="text-xs text-muted-foreground mt-1">
              Create your first override to customize a specific page.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-border/40 bg-muted/30 text-xs font-semibold text-muted-foreground">
                  <th className="px-4 py-3.5 uppercase tracking-wider text-[10px]">Path</th>
                  <th className="px-4 py-3.5 uppercase tracking-wider text-[10px]">Type</th>
                  <th className="px-4 py-3.5 uppercase tracking-wider text-[10px]">Title</th>
                  <th className="px-4 py-3.5 uppercase tracking-wider text-[10px]">Robots</th>
                  <th className="px-4 py-3.5 uppercase tracking-wider text-[10px]">Updated</th>
                  <th className="px-4 py-3.5 text-right uppercase tracking-wider text-[10px]">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/30">
                {overrides.map((o) => (
                  <tr key={o.id} className="hover:bg-muted/20 transition-colors">
                    <td className="px-4 py-3 font-mono text-xs">
                      <Link
                        href={o.path}
                        target="_blank"
                        className="hover:text-primary hover:underline"
                      >
                        {o.path}
                      </Link>
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant="outline" className="text-[10px]">
                        {PAGE_TYPE_LABELS[o.page_type]}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-xs max-w-xs truncate">
                      {o.title || <span className="text-muted-foreground italic">— inherits —</span>}
                    </td>
                    <td className="px-4 py-3 text-xs">
                      <span className={o.robots_index ? 'text-emerald-500' : 'text-destructive'}>
                        {o.robots_index ? 'index' : 'noindex'}
                      </span>
                      ,{o.robots_follow ? 'follow' : 'nofollow'}
                    </td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">
                      {new Date(o.updated_at).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 rounded-lg hover:bg-primary/10 hover:text-primary"
                          onClick={() => {
                            setEditing(o);
                            setIsCreating(false);
                          }}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 rounded-lg hover:bg-destructive/10 hover:text-destructive"
                          onClick={() => handleDelete(o)}
                          disabled={deleting === o.id}
                        >
                          {deleting === o.id ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <Trash2 className="h-4 w-4" />
                          )}
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <OverrideDialog
        open={isCreating || !!editing}
        onOpenChange={(open) => {
          if (!open) {
            setIsCreating(false);
            setEditing(null);
          }
        }}
        initial={editing}
        onSaved={() => {
          setIsCreating(false);
          setEditing(null);
          load();
        }}
      />
    </div>
  );
}

// ============================================================
// DIALOG
// ============================================================

function OverrideDialog({
  open,
  onOpenChange,
  initial,
  onSaved,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initial: SeoPageOverride | null;
  onSaved: () => void;
}) {
  const { addSuccess, addError } = useToast();
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<UpsertPageOverrideInput>({
    path: '',
    page_type: 'static',
    title: '',
    description: '',
    canonical: '',
    robots_index: true,
    robots_follow: true,
    og_title: '',
    og_description: '',
    og_image: '',
    primary_keyword: '',
    notes: '',
  });

  useEffect(() => {
    if (initial) {
      setForm({
        id: initial.id,
        path: initial.path,
        page_type: initial.page_type,
        title: initial.title ?? '',
        description: initial.description ?? '',
        canonical: initial.canonical ?? '',
        robots_index: initial.robots_index,
        robots_follow: initial.robots_follow,
        og_title: initial.og_title ?? '',
        og_description: initial.og_description ?? '',
        og_image: initial.og_image ?? '',
        primary_keyword: initial.primary_keyword ?? '',
        notes: initial.notes ?? '',
      });
    } else {
      setForm({
        path: '',
        page_type: 'static',
        title: '',
        description: '',
        canonical: '',
        robots_index: true,
        robots_follow: true,
        og_title: '',
        og_description: '',
        og_image: '',
        primary_keyword: '',
        notes: '',
      });
    }
  }, [initial, open]);

  const update = <K extends keyof UpsertPageOverrideInput>(
    key: K,
    value: UpsertPageOverrideInput[K],
  ) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSave = async () => {
    setSaving(true);
    const res = await upsertPageOverride(form);
    setSaving(false);
    if (res.success) {
      addSuccess(initial ? 'Override updated' : 'Override created');
      onSaved();
    } else {
      addError(res.error ?? 'Save failed');
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto rounded-3xl bg-card/95 backdrop-blur-2xl border-border/40 p-6">
        <DialogHeader>
          <DialogTitle>
            {initial ? 'Edit Override' : 'New Page Override'}
          </DialogTitle>
          <DialogDescription>
            Overrides apply to a specific path and take priority over
            global settings.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 pt-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-xs font-semibold">Path</Label>
              <Input
                value={form.path}
                onChange={(e) => update('path', e.target.value)}
                placeholder="/jobs"
                disabled={!!initial}
                className="rounded-xl font-mono text-sm"
              />
            </div>

            <div className="space-y-2">
              <Label className="text-xs font-semibold">Page Type</Label>
              <Select
                value={form.page_type}
                onValueChange={(v) => update('page_type', v as SeoPageType)}
              >
                <SelectTrigger className="rounded-xl">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="rounded-xl">
                  <SelectItem value="static">Static</SelectItem>
                  <SelectItem value="jobs">Jobs</SelectItem>
                  <SelectItem value="academy">Academy</SelectItem>
                  <SelectItem value="blog">Blog</SelectItem>
                  <SelectItem value="company">Company</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label className="text-xs font-semibold">SEO Title</Label>
            <Input
              value={form.title ?? ''}
              onChange={(e) => update('title', e.target.value)}
              placeholder="Leave empty to inherit"
              className="rounded-xl"
            />
          </div>

          <div className="space-y-2">
            <Label className="text-xs font-semibold">Meta Description</Label>
            <Textarea
              value={form.description ?? ''}
              onChange={(e) => update('description', e.target.value)}
              rows={3}
              placeholder="Leave empty to inherit"
              className="rounded-xl resize-none"
            />
          </div>

          <div className="space-y-2">
            <Label className="text-xs font-semibold">Canonical URL Override</Label>
            <Input
              value={form.canonical ?? ''}
              onChange={(e) => update('canonical', e.target.value)}
              placeholder="Leave empty to use the page's own URL"
              className="rounded-xl font-mono text-sm"
            />
          </div>

          <div className="flex items-center gap-6 rounded-xl border border-border/40 bg-muted/20 p-4">
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={form.robots_index ?? true}
                onChange={(e) => update('robots_index', e.target.checked)}
                className="rounded border-border text-primary h-4 w-4"
              />
              <span className="font-semibold">index</span>
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={form.robots_follow ?? true}
                onChange={(e) => update('robots_follow', e.target.checked)}
                className="rounded border-border text-primary h-4 w-4"
              />
              <span className="font-semibold">follow</span>
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-xs font-semibold">OG Title</Label>
              <Input
                value={form.og_title ?? ''}
                onChange={(e) => update('og_title', e.target.value)}
                placeholder="Leave empty to inherit"
                className="rounded-xl"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-semibold">OG Image URL</Label>
              <Input
                value={form.og_image ?? ''}
                onChange={(e) => update('og_image', e.target.value)}
                placeholder="Leave empty to inherit"
                className="rounded-xl font-mono text-sm"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label className="text-xs font-semibold">Primary Keyword</Label>
            <Input
              value={form.primary_keyword ?? ''}
              onChange={(e) => update('primary_keyword', e.target.value)}
              placeholder="e.g. remote AI jobs"
              className="rounded-xl"
            />
          </div>

          <div className="space-y-2">
            <Label className="text-xs font-semibold">Internal Notes</Label>
            <Textarea
              value={form.notes ?? ''}
              onChange={(e) => update('notes', e.target.value)}
              rows={2}
              className="rounded-xl resize-none"
            />
          </div>
        </div>

        <DialogFooter className="pt-4">
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            className="rounded-xl"
          >
            Cancel
          </Button>
          <Button
            onClick={handleSave}
            disabled={saving || !form.path}
            className="rounded-xl font-bold shadow-lg shadow-primary/25"
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
            {initial ? 'Save Changes' : 'Create Override'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
