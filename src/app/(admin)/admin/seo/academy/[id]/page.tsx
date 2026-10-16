'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Loader2,
  ArrowLeft,
  ExternalLink,
  AlertCircle,
  CheckCircle2,
  Save,
  Trash2,
  Info,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils/cn';
import { useToast } from '@/providers/toast-provider';
import {
  getCourseSeoDetail,
  type CourseSeoDetail,
} from '@/lib/actions/admin/seo/get-course-seo-detail';
import {
  upsertPageOverride,
  type UpsertPageOverrideInput,
} from '@/lib/actions/admin/seo/upsert-page-override';
import { deletePageOverride } from '@/lib/actions/admin/seo/delete-page-override';

export default function CourseSeoEditPage() {
  const params = useParams();
  const router = useRouter();
  const { addSuccess, addError } = useToast();

  const courseId = (params?.id as string) ?? '';

  const [detail, setDetail] = useState<CourseSeoDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [form, setForm] = useState<UpsertPageOverrideInput>({
    path: '',
    page_type: 'academy',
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
    if (!courseId) return;
    let cancelled = false;

    (async () => {
      const data = await getCourseSeoDetail(courseId);
      if (cancelled) return;

      setDetail(data);
      if (data) {
        setForm({
          id: data.override?.id ?? undefined,
          path: data.path,
          page_type: 'academy',
          title: data.override?.title ?? '',
          description: data.override?.description ?? '',
          canonical: data.override?.canonical ?? '',
          robots_index: data.override?.robots_index ?? true,
          robots_follow: data.override?.robots_follow ?? true,
          og_title: data.override?.og_title ?? '',
          og_description: data.override?.og_description ?? '',
          og_image: data.override?.og_image ?? '',
          primary_keyword: data.override?.primary_keyword ?? '',
          notes: data.override?.notes ?? '',
        });
      }
      setLoading(false);
    })();

    return () => {
      cancelled = true;
    };
  }, [courseId]);

  const previewTitle =
    form.title ||
    (detail?.course.title ? `${detail.course.title}` : '');

  const previewDescription =
    form.description ||
    (detail?.course.short_description
      ? detail.course.short_description.replace(/\s+/g, ' ').trim().slice(0, 160)
      : detail?.course.description
        ? detail.course.description.replace(/\s+/g, ' ').trim().slice(0, 160)
        : '');

  const previewCanonical =
    form.canonical || `https://www.aiseeker.online${form.path}`;

  const handleSave = async () => {
    if (!form.path) return;
    setSaving(true);
    const res = await upsertPageOverride(form);
    setSaving(false);

    if (res.success) {
      addSuccess('Course SEO override saved');
      const updated = await getCourseSeoDetail(courseId);
      setDetail(updated);
      if (updated?.override) {
        setForm((prev) => ({ ...prev, id: updated.override!.id }));
      }
    } else {
      addError(res.error ?? 'Save failed');
    }
  };

  const handleDelete = async () => {
    if (!form.id) return;
    if (
      !confirm(
        "Delete this course's SEO override? The page will revert to content-derived metadata.",
      )
    )
      return;

    setDeleting(true);
    const res = await deletePageOverride(form.id);
    setDeleting(false);

    if (res.success) {
      addSuccess('Override removed');
      setDetail((prev) => (prev ? { ...prev, override: null } : prev));
      setForm((prev) => ({
        ...prev,
        id: undefined,
        title: '',
        description: '',
        canonical: '',
        og_title: '',
        og_description: '',
        og_image: '',
        primary_keyword: '',
        notes: '',
        robots_index: true,
        robots_follow: true,
      }));
    } else {
      addError(res.error ?? 'Delete failed');
    }
  };

  const update = <K extends keyof UpsertPageOverrideInput>(
    key: K,
    value: UpsertPageOverrideInput[K],
  ) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
    );
  }

  if (!detail) {
    return (
      <div className="space-y-4 pb-12">
        <Link href="/admin/seo/academy">
          <Button variant="ghost" className="rounded-xl gap-2">
            <ArrowLeft className="h-4 w-4" />
            Back to Academy SEO
          </Button>
        </Link>
        <Card className="p-12 text-center bg-card/60 border border-border/40 rounded-2xl">
          <AlertCircle className="h-10 w-10 text-muted-foreground/40 mx-auto" />
          <p className="mt-3 font-bold">Course not found</p>
        </Card>
      </div>
    );
  }

  const hasExistingOverride = !!detail.override;

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="min-w-0">
          <Link href="/admin/seo/academy">
            <Button
              variant="ghost"
              size="sm"
              className="-ml-3 rounded-xl gap-2 text-muted-foreground"
            >
              <ArrowLeft className="h-4 w-4" />
              Academy SEO
            </Button>
          </Link>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight mt-2 truncate">
            {detail.course.title}
          </h1>
          <p className="text-muted-foreground text-xs sm:text-sm font-medium mt-1">
            {detail.course.category || 'Course'} ·{' '}
            <code className="font-mono">{detail.path}</code>
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href={`/academy/courses/${detail.course.slug}`}
            target="_blank"
          >
            <Button variant="outline" className="rounded-xl gap-2">
              <ExternalLink className="h-4 w-4" />
              View Live
            </Button>
          </Link>
        </div>
      </div>

      {/* Status badges */}
      <div className="flex flex-wrap gap-2">
        <Badge
          className={cn(
            'text-[10px]',
            detail.course.status === 'published'
              ? 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20'
              : 'bg-muted/20 text-muted-foreground border-border/40',
          )}
        >
          {detail.course.status ?? 'unknown'}
        </Badge>
        {detail.course.is_free && (
          <Badge className="text-[10px] bg-blue-500/10 text-blue-600 border-blue-500/20">
            Free
          </Badge>
        )}
        {detail.course.is_featured && (
          <Badge className="text-[10px] bg-amber-500/10 text-amber-600 border-amber-500/20">
            Featured
          </Badge>
        )}
        {hasExistingOverride ? (
          <Badge className="text-[10px] bg-emerald-500/10 text-emerald-600 border-emerald-500/20">
            <CheckCircle2 className="h-3 w-3 mr-1" />
            Has Override
          </Badge>
        ) : (
          <Badge
            variant="outline"
            className="text-[10px] text-muted-foreground"
          >
            Inherits from content
          </Badge>
        )}
        {detail.shouldIndex ? (
          <Badge className="text-[10px] bg-blue-500/10 text-blue-600 border-blue-500/20">
            Indexable
          </Badge>
        ) : (
          <Badge className="text-[10px] bg-amber-500/10 text-amber-600 border-amber-500/20">
            <AlertCircle className="h-3 w-3 mr-1" />
            {detail.noindexReason}
          </Badge>
        )}
      </div>

      {/* Info */}
      <Card className="p-4 bg-card/60 backdrop-blur-2xl border border-border/40 rounded-2xl shadow-xl">
        <div className="flex items-start gap-3">
          <Info className="h-4 w-4 text-blue-500 flex-shrink-0 mt-0.5" />
          <div className="text-xs text-muted-foreground leading-relaxed">
            <p className="font-semibold text-foreground">
              How course SEO works
            </p>
            <p className="mt-1">
              Metadata for this course page resolves in order: your override
              below (if any) → the course record itself → global SEO defaults.
              Only fill fields you want to override.
            </p>
          </div>
        </div>
      </Card>

      {/* Two-column: form + preview */}
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_380px] gap-6">
        <div className="space-y-5">
          <Card className="p-6 bg-card/60 backdrop-blur-2xl border border-border/40 rounded-2xl shadow-xl space-y-5">
            <Field label="SEO Title" hint="Overrides the title tag on this course page.">
              <Input
                value={form.title ?? ''}
                onChange={(e) => update('title', e.target.value)}
                placeholder={detail.course.title}
                className="rounded-xl"
              />
            </Field>

            <Field label="Meta Description" hint="Overrides the meta description.">
              <Textarea
                value={form.description ?? ''}
                onChange={(e) => update('description', e.target.value)}
                rows={3}
                placeholder={
                  detail.course.short_description?.slice(0, 160) ??
                  detail.course.description?.slice(0, 160) ??
                  'Course description will be used'
                }
                className="rounded-xl resize-none"
              />
            </Field>

            <Field
              label="Canonical URL Override"
              hint="Leave empty to use the page's own URL."
            >
              <Input
                value={form.canonical ?? ''}
                onChange={(e) => update('canonical', e.target.value)}
                placeholder={`https://www.aiseeker.online${detail.path}`}
                className="rounded-xl font-mono text-sm"
              />
            </Field>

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

            <Field label="OG Title">
              <Input
                value={form.og_title ?? ''}
                onChange={(e) => update('og_title', e.target.value)}
                placeholder="Leave empty to inherit from SEO title"
                className="rounded-xl"
              />
            </Field>

            <Field label="OG Image URL">
              <Input
                value={form.og_image ?? ''}
                onChange={(e) => update('og_image', e.target.value)}
                placeholder="Leave empty to inherit"
                className="rounded-xl font-mono text-sm"
              />
            </Field>

            <Field label="Primary Keyword" hint="For your records. Not rendered publicly.">
              <Input
                value={form.primary_keyword ?? ''}
                onChange={(e) => update('primary_keyword', e.target.value)}
                placeholder="e.g. data annotation course"
                className="rounded-xl"
              />
            </Field>

            <Field label="Internal Notes">
              <Textarea
                value={form.notes ?? ''}
                onChange={(e) => update('notes', e.target.value)}
                rows={2}
                className="rounded-xl resize-none"
              />
            </Field>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-border/40">
              {hasExistingOverride ? (
                <Button
                  variant="outline"
                  onClick={handleDelete}
                  disabled={deleting}
                  className="rounded-xl gap-2 text-destructive border-destructive/20 hover:bg-destructive/10 hover:text-destructive"
                >
                  {deleting ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Trash2 className="h-4 w-4" />
                  )}
                  Remove Override
                </Button>
              ) : (
                <div />
              )}

              <Button
                onClick={handleSave}
                disabled={saving}
                className="rounded-xl font-bold shadow-lg shadow-primary/25 gap-2"
              >
                {saving ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Save className="h-4 w-4" />
                )}
                {hasExistingOverride ? 'Save Changes' : 'Create Override'}
              </Button>
            </div>
          </Card>
        </div>

        <div className="lg:sticky lg:top-24 space-y-5 h-fit">
          <Card className="p-5 bg-card/60 backdrop-blur-2xl border border-border/40 rounded-2xl shadow-xl">
            <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-4">
              Live preview
            </p>

            <div className="rounded-xl border border-border/40 bg-background/50 p-4 space-y-1.5">
              <div className="text-[11px] text-muted-foreground font-mono truncate">
                {previewCanonical}
              </div>
              <div className="text-base font-medium text-blue-600 line-clamp-2 leading-snug">
                {previewTitle || '(no title set)'}
              </div>
              <div className="text-[13px] text-muted-foreground leading-relaxed line-clamp-3">
                {previewDescription || '(no description set)'}
              </div>
            </div>

            <p className="text-[10px] text-muted-foreground mt-3 text-center">
              Approximate Google search result preview
            </p>
          </Card>

          {hasExistingOverride && (
            <Card className="p-4 bg-muted/20 border border-border/40 rounded-2xl">
              <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                Override
              </p>
              <p className="text-xs text-muted-foreground mt-2">
                Last updated{' '}
                {detail.override?.updated_at
                  ? new Date(detail.override.updated_at).toLocaleString()
                  : '—'}
              </p>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}

// ============================================================
// Field
// ============================================================

function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-2">
      <Label className="text-sm font-semibold">{label}</Label>
      {children}
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}
