'use client';

import { useEffect, useState } from 'react';
import { Save, Loader2, Globe, Info } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/providers/toast-provider';
import { OgImageField } from '@/components/admin/seo/og-image-field';
import {
  getSeoSettings,
} from '@/lib/actions/admin/seo/get-seo-settings';
import {
  updateSeoSettings,
  type UpdateSeoSettingsInput,
} from '@/lib/actions/admin/seo/update-seo-settings';
import type { SeoSettings } from '@/types/seo';

export default function SeoSettingsPage() {
  const { addSuccess, addError } = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<UpdateSeoSettingsInput>({
    site_title: '',
    title_template: '%s | AI Seeker',
    site_description: '',
    canonical_domain: '',
    default_og_image: '',
    twitter_handle: '',
    organization_name: 'AI Seeker',
    organization_logo: '',
    default_robots: 'index,follow',
    notes: '',
  });

  useEffect(() => {
    (async () => {
      const data = await getSeoSettings();
      if (data) {
        setForm({
          site_title: data.site_title ?? '',
          title_template: data.title_template ?? '%s | AI Seeker',
          site_description: data.site_description ?? '',
          canonical_domain: data.canonical_domain ?? '',
          default_og_image: data.default_og_image ?? '',
          twitter_handle: data.twitter_handle ?? '',
          organization_name: data.organization_name ?? 'AI Seeker',
          organization_logo: data.organization_logo ?? '',
          default_robots: data.default_robots ?? 'index,follow',
          notes: data.notes ?? '',
        });
      }
      setLoading(false);
    })();
  }, []);

  const update = (key: keyof UpdateSeoSettingsInput, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSave = async () => {
    setSaving(true);
    const res = await updateSeoSettings(form);
    setSaving(false);

    if (res.success) {
      addSuccess('SEO settings saved');
    } else {
      addError(res.error ?? 'Failed to save settings');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-12 max-w-3xl">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
          Global SEO Settings
        </h1>
        <p className="text-muted-foreground text-xs sm:text-sm font-medium mt-1">
          Applied to any page without a specific override
        </p>
      </div>

      <Card className="p-6 bg-card/60 backdrop-blur-2xl border border-border/40 rounded-2xl shadow-xl space-y-5">
        <Field
          label="Site Title"
          description="The default title for pages without an override."
        >
          <Input
            value={form.site_title ?? ''}
            onChange={(e) => update('site_title', e.target.value)}
            placeholder="AI Seeker — AI Jobs, Remote Opportunities & Career Learning"
            className="rounded-xl"
          />
        </Field>

        <Field
          label="Title Template"
          description="Used to append a suffix to page titles. Use %s as the placeholder."
        >
          <Input
            value={form.title_template ?? ''}
            onChange={(e) => update('title_template', e.target.value)}
            placeholder="%s | AI Seeker"
            className="rounded-xl"
          />
        </Field>

        <Field
          label="Default Meta Description"
          description="Fallback description when a page does not define one."
        >
          <Textarea
            value={form.site_description ?? ''}
            onChange={(e) => update('site_description', e.target.value)}
            rows={3}
            className="rounded-xl resize-none"
          />
        </Field>

        <Field
          label="Canonical Domain"
          description="e.g. https://www.aiseeker.online — used to build canonical URLs."
        >
          <Input
            value={form.canonical_domain ?? ''}
            onChange={(e) => update('canonical_domain', e.target.value)}
            placeholder="https://www.aiseeker.online"
            className="rounded-xl"
          />
        </Field>

<Field label="Default OG Image URL">
  <Input
    value={form.default_og_image ?? ''}
    onChange={(e) => update('default_og_image', e.target.value)}
    placeholder="https://www.aiseeker.online/og-image.JPG"
    className="rounded-xl"
  />
</Field>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <Field label="Twitter Handle">
            <Input
              value={form.twitter_handle ?? ''}
              onChange={(e) => update('twitter_handle', e.target.value)}
              placeholder="@aiseeker"
              className="rounded-xl"
            />
          </Field>

          <Field label="Default Robots">
            <Input
              value={form.default_robots ?? ''}
              onChange={(e) => update('default_robots', e.target.value)}
              placeholder="index,follow"
              className="rounded-xl"
            />
          </Field>
        </div>

        <Field label="Organization Name">
          <Input
            value={form.organization_name ?? ''}
            onChange={(e) => update('organization_name', e.target.value)}
            placeholder="AI Seeker"
            className="rounded-xl"
          />
        </Field>

        <Field label="Organization Logo URL">
          <Input
            value={form.organization_logo ?? ''}
            onChange={(e) => update('organization_logo', e.target.value)}
            placeholder="https://www.aiseeker.online/Logoicon.svg"
            className="rounded-xl"
          />
        </Field>

        <Field label="Internal Notes" description="Not shown publicly.">
          <Textarea
            value={form.notes ?? ''}
            onChange={(e) => update('notes', e.target.value)}
            rows={2}
            className="rounded-xl resize-none"
          />
        </Field>

        <div className="flex items-start gap-2 rounded-xl border border-blue-500/20 bg-blue-500/5 p-3 text-xs">
          <Info className="h-4 w-4 text-blue-500 flex-shrink-0 mt-0.5" />
          <p className="text-muted-foreground">
            Saving will invalidate cached pages so the new settings apply
            immediately on the public site.
          </p>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <Button
            onClick={handleSave}
            disabled={saving}
            className="rounded-xl font-bold shadow-lg shadow-primary/25"
          >
            {saving ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="h-4 w-4 mr-2" />
                Save Settings
              </>
            )}
          </Button>
        </div>
      </Card>
    </div>
  );
}

function Field({
  label,
  description,
  children,
}: {
  label: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-2">
      <Label className="text-sm font-semibold">{label}</Label>
      {children}
      {description && (
        <p className="text-xs text-muted-foreground">{description}</p>
      )}
    </div>
  );
}
