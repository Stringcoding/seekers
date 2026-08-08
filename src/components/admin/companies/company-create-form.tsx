// components/admin/companies/company-create-form.tsx

'use client';

import { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft,
  Save,
  X,
  Loader2,
  Building2,
  Upload,
  Image as ImageIcon,
  ShieldCheck,
  Star,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { useToast } from '@/providers/toast-provider';
import { useAuth } from '@/providers/auth-provider';
import { createClient } from '@/lib/supabase/client';
import { cn } from '@/lib/utils/cn';

// Constants
const COMPANY_SIZE_OPTIONS = [
  { value: '1-10', label: '1-10 employees' },
  { value: '11-50', label: '11-50 employees' },
  { value: '51-200', label: '51-200 employees' },
  { value: '201-500', label: '201-500 employees' },
  { value: '501-1000', label: '501-1000 employees' },
  { value: '1001-5000', label: '1001-5000 employees' },
  { value: '5001-10000', label: '5001-10000 employees' },
  { value: '10000+', label: '10000+ employees' },
];

const INDUSTRY_OPTIONS = [
  { value: 'ai-ml', label: 'AI & Machine Learning' },
  { value: 'data-science', label: 'Data Science & Analytics' },
  { value: 'software', label: 'Software Development' },
  { value: 'cloud', label: 'Cloud Computing' },
  { value: 'cybersecurity', label: 'Cybersecurity' },
  { value: 'robotics', label: 'Robotics' },
  { value: 'computer-vision', label: 'Computer Vision' },
  { value: 'nlp', label: 'Natural Language Processing' },
  { value: 'automation', label: 'Automation' },
  { value: 'other', label: 'Other' },
];

interface CompanyFormData {
  name: string;
  slug: string;
  description: string;
  logo_url: string;
  website_url: string;
  referral_program: string;
  is_verified: boolean;
  is_featured: boolean;
  founded_year: number | null;
  headquarters: string;
  company_size: string;
  industry: string;
}

export function CompanyCreateForm() {
  const router = useRouter();
  const { user, isAdmin, loading: authLoading } = useAuth();
  const { addError, addSuccess } = useToast();
  const supabase = createClient();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUploadingLogo, setIsUploadingLogo] = useState(false);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [formData, setFormData] = useState<CompanyFormData>({
    name: '',
    slug: '',
    description: '',
    logo_url: '',
    website_url: '',
    referral_program: '',
    is_verified: false,
    is_featured: false,
    founded_year: null,
    headquarters: '',
    company_size: '',
    industry: '',
  });

  const generateSlug = (name: string) => {
    return name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
  };

  const handleFormChange = (field: keyof CompanyFormData, value: any) => {
    setFormData((prev) => {
      const updated = { ...prev, [field]: value };
      if (field === 'name') {
        updated.slug = generateSlug(value);
      }
      return updated;
    });
    if (formErrors[field]) {
      setFormErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      addError('Please upload an image file');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      addError('File size must be less than 5MB');
      return;
    }

    setIsUploadingLogo(true);
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${Math.random().toString(36).substring(2)}_${Date.now()}.${fileExt}`;
      const filePath = `company-logos/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('company-logos')
        .upload(filePath, file, { cacheControl: '3600', upsert: false });

      if (uploadError) {
        const { error: fallbackError } = await supabase.storage
          .from('public')
          .upload(filePath, file);
        if (fallbackError) throw uploadError;
        const { data: { publicUrl } } = supabase.storage
          .from('public')
          .getPublicUrl(filePath);
        handleFormChange('logo_url', publicUrl);
      } else {
        const { data: { publicUrl } } = supabase.storage
          .from('company-logos')
          .getPublicUrl(filePath);
        handleFormChange('logo_url', publicUrl);
      }
      addSuccess('Logo uploaded successfully');
    } catch (error: any) {
      console.error('Error uploading logo:', error);
      addError(error.message || 'Failed to upload logo. You can paste an image URL directly.');
    } finally {
      setIsUploadingLogo(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const validateForm = () => {
    const errors: Record<string, string> = {};
    if (!formData.name?.trim()) {
      errors.name = 'Company name is required';
    }
    if (!formData.slug?.trim()) {
      errors.slug = 'Slug is required';
    } else if (!/^[a-z0-9-]+$/.test(formData.slug)) {
      errors.slug = 'Slug can only contain lowercase letters, numbers, and hyphens';
    }
    if (formData.website_url && !/^https?:\/\/.+/.test(formData.website_url)) {
      errors.website_url = 'Please enter a valid URL (e.g., https://example.com)';
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsSubmitting(true);
    try {
      const payload = {
        name: formData.name.trim(),
        slug: formData.slug.trim().toLowerCase(),
        description: formData.description.trim() || null,
        logo_url: formData.logo_url.trim() || null,
        website_url: formData.website_url.trim() || null,
        referral_program: formData.referral_program.trim() || null,
        is_verified: formData.is_verified,
        is_featured: formData.is_featured,
        founded_year: formData.founded_year ? Number(formData.founded_year) : null,
        headquarters: formData.headquarters.trim() || null,
        company_size: formData.company_size || null,
        industry: formData.industry || null,
      };

      // Check if company already exists
      const { data: existing } = await supabase
        .from('companies')
        .select('id, name, slug')
        .or(`name.ilike.${payload.name},slug.eq.${payload.slug}`)
        .maybeSingle();

      if (existing) {
        if (existing.name.toLowerCase() === payload.name?.toLowerCase()) {
          setFormErrors({ name: 'A company with this name already exists' });
        } else {
          setFormErrors({ slug: 'A company with this slug already exists' });
        }
        setIsSubmitting(false);
        return;
      }

      const { error } = await supabase.from('companies').insert(payload);
      if (error) throw error;

      addSuccess('Company created successfully');
      router.push('/admin/companies');
    } catch (error: any) {
      console.error('Save error:', error);
      addError(error.message || 'Failed to create company');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    router.push('/admin/companies');
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link href="/admin/companies">
          <Button variant="ghost" size="icon" className="rounded-xl">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Create New Company</h1>
          <p className="text-sm text-muted-foreground">Add a new company to the platform</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <Card className="p-6 space-y-6 bg-card/60 backdrop-blur-xl border-border/50 rounded-3xl">
          {/* Logo Upload */}
          <div className="space-y-3">
            <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Company Logo
            </Label>
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 p-4 rounded-2xl bg-muted/30 border border-border/40">
              <div className="w-16 h-16 rounded-2xl bg-background border border-border/60 flex items-center justify-center overflow-hidden shrink-0 shadow-sm">
                {formData.logo_url ? (
                  <img src={formData.logo_url} alt="Logo preview" className="w-full h-full object-cover" />
                ) : (
                  <ImageIcon className="h-6 w-6 text-muted-foreground" />
                )}
              </div>
              <div className="flex-1 space-y-2.5 w-full">
                <div className="flex items-center gap-2">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleLogoUpload}
                    className="hidden"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={isUploadingLogo}
                    onClick={() => fileInputRef.current?.click()}
                    className="rounded-xl h-10 px-4 bg-background border-border/60 shadow-xs font-medium"
                  >
                    {isUploadingLogo ? (
                      <Loader2 className="h-4 w-4 animate-spin mr-2 text-primary" />
                    ) : (
                      <Upload className="h-4 w-4 mr-2 text-muted-foreground" />
                    )}
                    Upload Logo File
                  </Button>
                </div>
                <Input
                  placeholder="Or paste direct image URL (https://...)"
                  value={formData.logo_url}
                  onChange={(e) => handleFormChange('logo_url', e.target.value)}
                  className="rounded-xl h-11 text-xs bg-background border-border/60 shadow-xs"
                />
              </div>
            </div>
          </div>

          {/* Name & Slug */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Company Name *
              </Label>
              <Input
                value={formData.name}
                onChange={(e) => handleFormChange('name', e.target.value)}
                placeholder="e.g. Scale AI"
                className={cn('rounded-xl h-12', formErrors.name && 'border-destructive')}
              />
              {formErrors.name && (
                <p className="text-xs text-destructive font-medium mt-1">{formErrors.name}</p>
              )}
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Slug *
              </Label>
              <Input
                value={formData.slug}
                onChange={(e) => handleFormChange('slug', e.target.value)}
                placeholder="e.g. scale-ai"
                className={cn('rounded-xl h-12', formErrors.slug && 'border-destructive')}
              />
              {formErrors.slug && (
                <p className="text-xs text-destructive font-medium mt-1">{formErrors.slug}</p>
              )}
            </div>
          </div>

          {/* Description */}
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Description
            </Label>
            <Textarea
              value={formData.description}
              onChange={(e) => handleFormChange('description', e.target.value)}
              placeholder="Brief overview of the company mission and focus..."
              className="rounded-2xl bg-background border-border/60 shadow-xs text-sm resize-none"
              rows={3}
            />
          </div>

          {/* Website & Industry */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Website URL
              </Label>
              <Input
                value={formData.website_url}
                onChange={(e) => handleFormChange('website_url', e.target.value)}
                placeholder="https://company.com"
                className={cn('rounded-xl h-12', formErrors.website_url && 'border-destructive')}
              />
              {formErrors.website_url && (
                <p className="text-xs text-destructive font-medium mt-1">{formErrors.website_url}</p>
              )}
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Industry
              </Label>
              <select
                value={formData.industry}
                onChange={(e) => handleFormChange('industry', e.target.value)}
                className="w-full h-12 bg-background border border-border/60 rounded-xl px-4 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all appearance-none cursor-pointer"
              >
                <option value="">Select Industry</option>
                {INDUSTRY_OPTIONS.map((industry) => (
                  <option key={industry.value} value={industry.value}>
                    {industry.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Size, Headquarters, Founded */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Company Size
              </Label>
              <select
                value={formData.company_size}
                onChange={(e) => handleFormChange('company_size', e.target.value)}
                className="w-full h-12 bg-background border border-border/60 rounded-xl px-4 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all appearance-none cursor-pointer"
              >
                <option value="">Select Size</option>
                {COMPANY_SIZE_OPTIONS.map((size) => (
                  <option key={size.value} value={size.value}>
                    {size.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Headquarters
              </Label>
              <Input
                value={formData.headquarters}
                onChange={(e) => handleFormChange('headquarters', e.target.value)}
                placeholder="e.g. San Francisco, CA"
                className="rounded-xl h-12 bg-background border-border/60 shadow-xs text-sm"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Founded Year
              </Label>
              <Input
                type="number"
                value={formData.founded_year || ''}
                onChange={(e) => handleFormChange('founded_year', e.target.value ? Number(e.target.value) : null)}
                placeholder="e.g. 2020"
                className="rounded-xl h-12 bg-background border-border/60 shadow-xs text-sm"
                min={1900}
                max={new Date().getFullYear()}
              />
            </div>
          </div>

          {/* Referral Program */}
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Referral Program
            </Label>
            <Input
              value={formData.referral_program}
              onChange={(e) => handleFormChange('referral_program', e.target.value)}
              placeholder="e.g. $500 referral bonus for successful hires"
              className="rounded-xl h-12 bg-background border-border/60 shadow-xs text-sm"
            />
          </div>

          {/* Toggles */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6 p-4 rounded-2xl bg-muted/30 border border-border/40">
            <label className="flex items-center gap-3 cursor-pointer select-none">
              <Switch
                checked={formData.is_verified}
                onCheckedChange={(checked) => handleFormChange('is_verified', checked)}
              />
              <div>
                <span className="text-sm font-semibold block">Verified Company</span>
                <span className="text-xs text-muted-foreground">Display verified checkmark badge</span>
              </div>
            </label>
            <label className="flex items-center gap-3 cursor-pointer select-none">
              <Switch
                checked={formData.is_featured}
                onCheckedChange={(checked) => handleFormChange('is_featured', checked)}
              />
              <div>
                <span className="text-sm font-semibold block">Featured Company</span>
                <span className="text-xs text-muted-foreground">Highlight in directory and featured lists</span>
              </div>
            </label>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-3 pt-4 border-t border-border/40">
            <Button
              type="button"
              variant="ghost"
              onClick={handleCancel}
              className="rounded-xl h-11 px-5 font-semibold"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="rounded-xl h-11 px-6 shadow-lg shadow-primary/25 font-semibold ml-auto"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  Creating...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4 mr-2" />
                  Create Company
                </>
              )}
            </Button>
          </div>
        </Card>
      </form>
    </div>
  );
}