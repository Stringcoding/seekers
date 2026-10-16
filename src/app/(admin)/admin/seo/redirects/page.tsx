'use client';

import { useEffect, useState, useCallback } from 'react';
import {
  Plus,
  Loader2,
  ArrowRight,
  Edit,
  Trash2,
  Power,
  PowerOff,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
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
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { cn } from '@/lib/utils/cn';
import { useToast } from '@/providers/toast-provider';
import { getRedirects } from '@/lib/actions/admin/seo/get-redirects';
import {
  upsertRedirect,
  type UpsertRedirectInput,
} from '@/lib/actions/admin/seo/upsert-redirect';
import { deleteRedirect } from '@/lib/actions/admin/seo/delete-redirect';
import type { SeoRedirect } from '@/types/seo';

export default function RedirectsPage() {
  const { addSuccess, addError } = useToast();
  const [rows, setRows] = useState<SeoRedirect[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<SeoRedirect | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    const data = await getRedirects();
    setRows(data);
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleToggleActive = async (row: SeoRedirect) => {
    const res = await upsertRedirect({
      id: row.id,
      source_path: row.source_path,
      destination_path: row.destination_path,
      status_code: row.status_code,
      is_active: !row.is_active,
      notes: row.notes,
    });
    if (res.success) {
      addSuccess(row.is_active ? 'Redirect disabled' : 'Redirect enabled');
      load();
    } else {
      addError(res.error ?? 'Update failed');
    }
  };

  const handleDelete = async (row: SeoRedirect) => {
    if (
      !confirm(
        `Delete redirect from "${row.source_path}"? This is a soft delete and can be restored from the database.`,
      )
    ) {
      return;
    }
    setDeleting(row.id);
    const res = await deleteRedirect(row.id);
    setDeleting(null);
    if (res.success) {
      addSuccess('Redirect deleted');
      load();
    } else {
      addError(res.error ?? 'Delete failed');
    }
  };

  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Redirects
          </h1>
          <p className="text-muted-foreground text-xs sm:text-sm font-medium mt-1">
            Send old URLs to new destinations. Applied sitewide within 60s.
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
          New Redirect
        </Button>
      </div>

      <Card className="overflow-hidden bg-card/60 backdrop-blur-2xl border border-border/40 rounded-2xl shadow-xl">
        {loading ? (
          <div className="p-20 text-center">
            <Loader2 className="h-6 w-6 animate-spin text-primary mx-auto" />
          </div>
        ) : rows.length === 0 ? (
          <div className="p-16 text-center">
            <ArrowRight className="h-10 w-10 text-muted-foreground/40 mx-auto" />
            <p className="mt-3 font-bold">No redirects yet</p>
            <p className="text-xs text-muted-foreground mt-1">
              Create your first redirect to redirect a URL.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-border/40 bg-muted/30 text-xs font-semibold text-muted-foreground">
                  <th className="px-4 py-3.5 uppercase tracking-wider text-[10px]">
                    Source
                  </th>
                  <th className="px-4 py-3.5 uppercase tracking-wider text-[10px]">
                    Destination
                  </th>
                  <th className="px-4 py-3.5 uppercase tracking-wider text-[10px]">
                    Code
                  </th>
                  <th className="px-4 py-3.5 uppercase tracking-wider text-[10px]">
                    Status
                  </th>
                  <th className="px-4 py-3.5 text-right uppercase tracking-wider text-[10px]">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/30">
                {rows.map((row) => (
                  <tr
                    key={row.id}
                    className={cn(
                      'hover:bg-muted/20 transition-colors',
                      !row.is_active && 'opacity-60',
                    )}
                  >
                    <td className="px-4 py-3 font-mono text-xs">
                      {row.source_path}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-muted-foreground">
                      {row.destination_path}
                    </td>
                    <td className="px-4 py-3">
                      <Badge
                        variant="outline"
                        className="text-[10px] font-mono"
                      >
                        {row.status_code}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      {row.is_active ? (
                        <Badge className="text-[10px] bg-emerald-500/10 text-emerald-600 border-emerald-500/20">
                          Active
                        </Badge>
                      ) : (
                        <Badge
                          variant="outline"
                          className="text-[10px] text-muted-foreground"
                        >
                          Disabled
                        </Badge>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 rounded-lg hover:bg-primary/10 hover:text-primary"
                          onClick={() => handleToggleActive(row)}
                          title={row.is_active ? 'Disable' : 'Enable'}
                        >
                          {row.is_active ? (
                            <PowerOff className="h-4 w-4" />
                          ) : (
                            <Power className="h-4 w-4" />
                          )}
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 rounded-lg hover:bg-primary/10 hover:text-primary"
                          onClick={() => {
                            setEditing(row);
                            setIsCreating(false);
                          }}
                          title="Edit"
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 rounded-lg hover:bg-destructive/10 hover:text-destructive"
                          onClick={() => handleDelete(row)}
                          disabled={deleting === row.id}
                          title="Delete"
                        >
                          {deleting === row.id ? (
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

      <RedirectDialog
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
// Dialog
// ============================================================

function RedirectDialog({
  open,
  onOpenChange,
  initial,
  onSaved,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initial: SeoRedirect | null;
  onSaved: () => void;
}) {
  const { addSuccess, addError } = useToast();
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<UpsertRedirectInput>({
    source_path: '',
    destination_path: '',
    status_code: 308,
    is_active: true,
    notes: '',
  });

  useEffect(() => {
    if (!open) return;
    if (initial) {
      setForm({
        id: initial.id,
        source_path: initial.source_path,
        destination_path: initial.destination_path,
        status_code: initial.status_code,
        is_active: initial.is_active,
        notes: initial.notes ?? '',
      });
    } else {
      setForm({
        source_path: '',
        destination_path: '',
        status_code: 308,
        is_active: true,
        notes: '',
      });
    }
  }, [open, initial]);

  const update = <K extends keyof UpsertRedirectInput>(
    key: K,
    value: UpsertRedirectInput[K],
  ) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSave = async () => {
    setSaving(true);
    const res = await upsertRedirect(form);
    setSaving(false);
    if (res.success) {
      addSuccess(initial ? 'Redirect updated' : 'Redirect created');
      onSaved();
    } else {
      addError(res.error ?? 'Save failed');
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg rounded-3xl bg-card/95 backdrop-blur-2xl border-border/40 p-6">
        <DialogHeader>
          <DialogTitle>
            {initial ? 'Edit Redirect' : 'New Redirect'}
          </DialogTitle>
          <DialogDescription>
            When users visit the source path, they&apos;ll be sent to the
            destination with the chosen HTTP status code.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 pt-4">
          <div className="space-y-2">
            <Label className="text-xs font-semibold">Source Path</Label>
            <Input
              value={form.source_path}
              onChange={(e) => update('source_path', e.target.value)}
              placeholder="/old-page"
              disabled={!!initial}
              className="rounded-xl font-mono text-sm"
            />
            <p className="text-[10px] text-muted-foreground">
              Must start with /. Cannot contain a scheme.
            </p>
          </div>

          <div className="space-y-2">
            <Label className="text-xs font-semibold">Destination</Label>
            <Input
              value={form.destination_path}
              onChange={(e) => update('destination_path', e.target.value)}
              placeholder="/new-page  or  https://example.com/page"
              className="rounded-xl font-mono text-sm"
            />
            <p className="text-[10px] text-muted-foreground">
              Internal path (starts with /) or full URL.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-xs font-semibold">Status Code</Label>
              <Select
                value={String(form.status_code)}
                onValueChange={(v) =>
                  update('status_code', Number(v) as 301 | 302 | 307 | 308)
                }
              >
                <SelectTrigger className="rounded-xl">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="rounded-xl">
                  <SelectItem value="308">
                    308 — Permanent (default)
                  </SelectItem>
                  <SelectItem value="301">301 — Permanent</SelectItem>
                  <SelectItem value="307">307 — Temporary</SelectItem>
                  <SelectItem value="302">302 — Temporary</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label className="text-xs font-semibold">Status</Label>
              <Select
                value={form.is_active ? 'active' : 'inactive'}
                onValueChange={(v) => update('is_active', v === 'active')}
              >
                <SelectTrigger className="rounded-xl">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="rounded-xl">
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="inactive">Disabled</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label className="text-xs font-semibold">Notes (optional)</Label>
            <Textarea
              value={form.notes ?? ''}
              onChange={(e) => update('notes', e.target.value)}
              rows={2}
              placeholder="Why this redirect exists"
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
            disabled={saving || !form.source_path || !form.destination_path}
            className="rounded-xl font-bold shadow-lg shadow-primary/25"
          >
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin mr-2" />
            ) : null}
            {initial ? 'Save Changes' : 'Create Redirect'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
