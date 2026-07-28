'use client';

import { useState, useEffect } from 'react';
import {
  Bell,
  Search,
  X,
  Check,
  Loader2,
  Sparkles,
  Shield,
  Users,
  Award,
  Rocket,
  ArrowRight,
  Zap,
  Heart,
  Star,
  TrendingUp,
  Clock,
  Calendar,
  Briefcase,
  Building2,
  Globe,
  MapPin,
  DollarSign,
  User,
  Phone,
  MessageSquare,
  ThumbsUp,
  Info,
  AlertCircle,
  CheckCircle,
  Mail,
  Send,
  Plus,
  Minus,
  Trash2,
  Edit,
  Save,
  Filter,
  SlidersHorizontal,
  ChevronDown,
  ChevronUp,
  Grid,
  List,
  LayoutGrid,
  Hash,
  Tag,
  Layers
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils/cn';
import { useToast } from '@/providers/toast-provider';
import { useAuth } from '@/providers/auth-provider';
import { createClient } from '@/lib/supabase/client';

// =============================================
// TYPES
// =============================================

export interface JobAlert {
  id?: string;
  user_id?: string;
  keywords: string[];
  categories: string[];
  countries: string[];
  employment_types: string[];
  experience_levels: string[];
  salary_min: number | null;
  salary_max: number | null;
  salary_currency: string;
  frequency: 'instant' | 'daily' | 'weekly';
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface JobAlertFormProps {
  className?: string;
  alert?: JobAlert;
  onSave?: (alert: JobAlert) => void;
  onDelete?: (alertId: string) => void;
  onCancel?: () => void;
  loading?: boolean;
  variant?: 'default' | 'compact' | 'minimal';
  readOnly?: boolean;
}

// =============================================
// CONSTANTS
// =============================================

const CATEGORIES = [
  'AI Training',
  'Data Annotation',
  'Prompt Engineering',
  'Machine Learning',
  'Software Engineering',
  'Data Science',
  'NLP',
  'Computer Vision',
  'AI Safety',
  'Quality Assurance',
  'Project Management',
  'Business Development',
  'Sales',
  'Marketing',
  'Product Management',
  'UX/UI Design',
  'Content Writing',
  'Translation',
  'Linguistics',
];

const COUNTRIES = [
  'Nigeria', 'United States', 'United Kingdom', 'Canada', 'India',
  'Germany', 'Philippines', 'Brazil', 'Australia', 'Kenya',
  'South Africa', 'Mexico', 'Spain', 'France', 'Italy',
  'Netherlands', 'Sweden', 'Norway', 'Denmark', 'Finland',
  'Poland', 'Ukraine', 'Romania', 'Bulgaria', 'Greece',
  'Turkey', 'Israel', 'United Arab Emirates', 'Saudi Arabia',
  'Singapore', 'Malaysia', 'Indonesia', 'Vietnam', 'Thailand',
  'Pakistan', 'Bangladesh', 'Egypt', 'Morocco', 'Tunisia',
  'Algeria', 'Ghana', 'Cameroon', 'Uganda', 'Tanzania',
  'Zimbabwe', 'Worldwide'
];

const EMPLOYMENT_TYPES = [
  { value: 'contract', label: 'Contract' },
  { value: 'full-time', label: 'Full-Time' },
  { value: 'one-time-gig', label: 'One-Time Gig' },
  { value: 'part-time', label: 'Part-Time' },
  { value: 'freelance', label: 'Freelance' },
];

const EXPERIENCE_LEVELS = [
  { value: 'entry', label: 'Entry Level' },
  { value: 'mid', label: 'Mid Level' },
  { value: 'senior', label: 'Senior Level' },
  { value: 'lead', label: 'Lead' },
  { value: 'director', label: 'Director' },
];

const CURRENCY_OPTIONS = [
  'USD', 'EUR', 'GBP', 'NGN', 'CAD', 'AUD', 'JPY', 'CNY', 'INR', 'BRL', 'ZAR'
];

const FREQUENCY_OPTIONS = [
  { value: 'instant', label: 'Instant' },
  { value: 'daily', label: 'Daily' },
  { value: 'weekly', label: 'Weekly' },
];

// =============================================
// COMPONENT
// =============================================

export const JobAlertForm = ({
  className,
  alert,
  onSave,
  onDelete,
  onCancel,
  loading: initialLoading = false,
  variant = 'default',
  readOnly = false,
}: JobAlertFormProps) => {
  const { user, loading: authLoading } = useAuth();
  const { addError, addSuccess } = useToast();
  const supabase = createClient();

  const [isLoading, setIsLoading] = useState(initialLoading);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  // Form state
  const [formData, setFormData] = useState<JobAlert>({
    keywords: [],
    categories: [],
    countries: [],
    employment_types: [],
    experience_levels: [],
    salary_min: null,
    salary_max: null,
    salary_currency: 'USD',
    frequency: 'daily',
    is_active: true,
  });

  // Input states
  const [newKeyword, setNewKeyword] = useState('');
  const [newCategory, setNewCategory] = useState('');
  const [newCountry, setNewCountry] = useState('');
  const [newEmploymentType, setNewEmploymentType] = useState('');
  const [newExperienceLevel, setNewExperienceLevel] = useState('');

  // Load alert data
  useEffect(() => {
    if (alert) {
      setFormData({
        keywords: alert.keywords || [],
        categories: alert.categories || [],
        countries: alert.countries || [],
        employment_types: alert.employment_types || [],
        experience_levels: alert.experience_levels || [],
        salary_min: alert.salary_min || null,
        salary_max: alert.salary_max || null,
        salary_currency: alert.salary_currency || 'USD',
        frequency: alert.frequency || 'daily',
        is_active: alert.is_active !== undefined ? alert.is_active : true,
      });
    }
  }, [alert]);

  // Add/remove tags
  const addTag = (type: keyof Pick<JobAlert, 'keywords' | 'categories' | 'countries' | 'employment_types' | 'experience_levels'>, value: string) => {
    const trimmed = value.trim();
    if (!trimmed) return;
    if (formData[type].includes(trimmed)) return;

    setFormData(prev => ({
      ...prev,
      [type]: [...prev[type], trimmed]
    }));

    if (type === 'keywords') setNewKeyword('');
    if (type === 'categories') setNewCategory('');
    if (type === 'countries') setNewCountry('');
    if (type === 'employment_types') setNewEmploymentType('');
    if (type === 'experience_levels') setNewExperienceLevel('');
  };

  const removeTag = (type: keyof Pick<JobAlert, 'keywords' | 'categories' | 'countries' | 'employment_types' | 'experience_levels'>, value: string) => {
    setFormData(prev => ({
      ...prev,
      [type]: prev[type].filter(item => item !== value)
    }));
  };

  // Handle submit
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (formData.keywords.length === 0 && formData.categories.length === 0) {
      addError('Please add at least one keyword or category');
      return;
    }

    setIsSaving(true);

    try {
      // Save to Supabase
      const payload = {
        user_id: user?.id,
        keywords: formData.keywords,
        categories: formData.categories,
        countries: formData.countries,
        employment_types: formData.employment_types,
        experience_levels: formData.experience_levels,
        salary_min: formData.salary_min,
        salary_max: formData.salary_max,
        salary_currency: formData.salary_currency,
        frequency: formData.frequency,
        is_active: formData.is_active,
        updated_at: new Date().toISOString(),
      };

      let result;
      if (alert?.id) {
        // Update existing alert
        const { data, error } = await supabase
          .from('job_alerts')
          .update(payload)
          .eq('id', alert.id)
          .select()
          .single();

        if (error) throw error;
        result = data;
      } else {
        // Create new alert
        const { data, error } = await supabase
          .from('job_alerts')
          .insert({
            ...payload,
            created_at: new Date().toISOString(),
          })
          .select()
          .single();

        if (error) throw error;
        result = data;
      }

      addSuccess(alert?.id ? 'Job alert updated successfully! 🎉' : 'Job alert created successfully! 🎉');
      onSave?.(result);

    } catch (error: any) {
      console.error('Error saving job alert:', error);
      addError('Failed to save job alert');
    } finally {
      setIsSaving(false);
    }
  };

  // Handle delete
  const handleDelete = async () => {
    if (!alert?.id) return;
    if (!confirm('Are you sure you want to delete this job alert?')) return;

    setIsDeleting(true);

    try {
      const { error } = await supabase
        .from('job_alerts')
        .delete()
        .eq('id', alert.id);

      if (error) throw error;

      addSuccess('Job alert deleted successfully');
      onDelete?.(alert.id);

    } catch (error: any) {
      console.error('Error deleting job alert:', error);
      addError('Failed to delete job alert');
    } finally {
      setIsDeleting(false);
    }
  };

  // Loading state
  if (isLoading || authLoading) {
    return (
      <Card className={cn('p-6 bg-background/80 dark:bg-slate-900/80 backdrop-blur-2xl border border-white/20 dark:border-white/10 shadow-2xl rounded-3xl', className)}>
        <div className="space-y-4">
          <Skeleton className="h-8 w-32 rounded-xl" />
          <Skeleton className="h-11 w-full rounded-2xl" />
          <Skeleton className="h-11 w-full rounded-2xl" />
          <Skeleton className="h-11 w-full rounded-2xl" />
          <Skeleton className="h-12 w-32 rounded-2xl" />
        </div>
      </Card>
    );
  }

  // Minimal variant
  if (variant === 'minimal') {
    return (
      <form onSubmit={handleSubmit} className={cn('space-y-4', className)}>
        <div className="space-y-2">
          <label className="text-sm font-semibold text-foreground/90">Keywords</label>
          <div className="flex gap-2">
            <Input
              value={newKeyword}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setNewKeyword(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  addTag('keywords', newKeyword);
                }
              }}
              placeholder="Add a keyword..."
              className="flex-1 h-11 bg-background/60 dark:bg-slate-950/60 backdrop-blur-md border-border/80 rounded-2xl transition-all duration-300 focus:ring-2 focus:ring-primary/40"
              disabled={readOnly}
            />
            <Button
              type="button"
              size="default"
              onClick={() => addTag('keywords', newKeyword)}
              disabled={readOnly}
              className="rounded-2xl px-4 shadow-md transition-all duration-300 hover:scale-[1.02]"
            >
              <Plus className="h-4 w-4" />
            </Button>
          </div>
          <div className="flex flex-wrap gap-2 pt-1">
            {formData.keywords.map((keyword) => (
              <Badge key={keyword} variant="secondary" className="gap-1.5 py-1 px-3 bg-secondary/80 backdrop-blur-md rounded-xl border border-white/10">
                {keyword}
                {!readOnly && (
                  <button
                    type="button"
                    onClick={() => removeTag('keywords', keyword)}
                    className="hover:text-destructive transition-colors ml-0.5"
                  >
                    <X className="h-3 w-3" />
                  </button>
                )}
              </Badge>
            ))}
          </div>
        </div>
        {!readOnly && (
          <Button type="submit" disabled={isSaving} className="w-full gap-2 h-11 rounded-2xl bg-gradient-to-r from-primary to-purple-600 text-white shadow-lg shadow-primary/25 hover:shadow-primary/40 transition-all duration-300">
            {isSaving ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Saving...</span>
              </>
            ) : (
              <>
                <Save className="h-4 w-4" />
                <span>Save Alert</span>
              </>
            )}
          </Button>
        )}
      </form>
    );
  }

  // Compact variant
  if (variant === 'compact') {
    return (
      <Card className={cn('p-5 bg-background/80 dark:bg-slate-900/80 backdrop-blur-2xl border border-white/20 dark:border-white/10 shadow-2xl rounded-3xl', className)}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-semibold text-foreground/90">Keywords</label>
            <div className="flex gap-2">
              <Input
                value={newKeyword}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setNewKeyword(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addTag('keywords', newKeyword);
                  }
                }}
                placeholder="Add a keyword..."
                className="flex-1 h-11 bg-background/60 dark:bg-slate-950/60 backdrop-blur-md border-border/80 rounded-2xl transition-all duration-300"
                disabled={readOnly}
              />
              <Button
                type="button"
                onClick={() => addTag('keywords', newKeyword)}
                disabled={readOnly}
                className="rounded-2xl px-4 shadow-md transition-all duration-300 hover:scale-[1.02]"
              >
                <Plus className="h-4 w-4" />
              </Button>
            </div>
            <div className="flex flex-wrap gap-2 pt-1">
              {formData.keywords.map((keyword) => (
                <Badge key={keyword} variant="secondary" className="gap-1.5 py-1 px-3 bg-secondary/80 backdrop-blur-md rounded-xl border border-white/10">
                  {keyword}
                  {!readOnly && (
                    <button
                      type="button"
                      onClick={() => removeTag('keywords', keyword)}
                      className="hover:text-destructive transition-colors ml-0.5"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  )}
                </Badge>
              ))}
            </div>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-semibold text-foreground/90">Categories</label>
            <div className="flex gap-2">
              <Input
                value={newCategory}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setNewCategory(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addTag('categories', newCategory);
                  }
                }}
                placeholder="Add a category..."
                className="flex-1 h-11 bg-background/60 dark:bg-slate-950/60 backdrop-blur-md border-border/80 rounded-2xl transition-all duration-300"
                disabled={readOnly}
              />
              <Button
                type="button"
                onClick={() => addTag('categories', newCategory)}
                disabled={readOnly}
                className="rounded-2xl px-4 shadow-md transition-all duration-300 hover:scale-[1.02]"
              >
                <Plus className="h-4 w-4" />
              </Button>
            </div>
            <div className="flex flex-wrap gap-2 pt-1">
              {formData.categories.map((category) => (
                <Badge key={category} variant="outline" className="gap-1.5 py-1 px-3 bg-background/50 backdrop-blur-md rounded-xl border-border/80">
                  {category}
                  {!readOnly && (
                    <button
                      type="button"
                      onClick={() => removeTag('categories', category)}
                      className="hover:text-destructive transition-colors ml-0.5"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  )}
                </Badge>
              ))}
            </div>
          </div>
          {!readOnly && (
            <div className="flex gap-2.5 pt-2">
              <Button type="submit" disabled={isSaving} className="flex-1 gap-2 h-11 rounded-2xl bg-gradient-to-r from-primary to-purple-600 text-white shadow-lg shadow-primary/25 hover:shadow-primary/40 transition-all duration-300">
                {isSaving ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Saving...</span>
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4" />
                    <span>Save Alert</span>
                  </>
                )}
              </Button>
              {onCancel && (
                <Button type="button" variant="outline" onClick={onCancel} className="h-11 rounded-2xl px-4 backdrop-blur-md border-border/80">
                  <X className="h-4 w-4" />
                </Button>
              )}
            </div>
          )}
        </form>
      </Card>
    );
  }

  // Default variant
  return (
    <Card className={cn('p-6 sm:p-8 bg-background/80 dark:bg-slate-900/80 backdrop-blur-2xl border border-white/20 dark:border-white/10 shadow-2xl rounded-3xl relative overflow-hidden', className)}>
      {/* Decorative ambient glow */}
      <div className="absolute -top-24 -right-24 w-64 h-64 bg-primary/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />

      <form onSubmit={handleSubmit} className="space-y-6 relative z-10">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border/50 pb-5">
          <div className="flex items-center gap-3.5">
            <div className="p-3 rounded-2xl bg-primary/10 border border-primary/20 text-primary shadow-inner">
              <Bell className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-bold text-lg font-heading text-foreground">
                {alert?.id ? 'Edit Job Alert' : 'Create Job Alert'}
              </h3>
              <p className="text-xs text-muted-foreground">
                Configure customized notifications for matching opportunities
              </p>
            </div>
          </div>
          {alert?.id && onDelete && (
            <Button
              type="button"
              variant="destructive"
              size="sm"
              onClick={handleDelete}
              disabled={isDeleting}
              className="gap-1.5 rounded-xl shadow-md transition-all duration-300 hover:scale-[1.02]"
            >
              {isDeleting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <>
                  <Trash2 className="h-4 w-4" />
                  <span>Delete</span>
                </>
              )}
            </Button>
          )}
        </div>

        {/* Keywords */}
        <div className="space-y-2">
          <label className="text-sm font-semibold text-foreground/90 flex items-center gap-1.5">
            <Hash className="h-4 w-4 text-primary" />
            Keywords
          </label>
          <div className="flex gap-2">
            <Input
              value={newKeyword}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setNewKeyword(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  addTag('keywords', newKeyword);
                }
              }}
              placeholder="Add keyword (e.g., Python, AI, Remote)..."
              className="flex-1 h-11 bg-background/60 dark:bg-slate-950/60 backdrop-blur-md border-border/80 rounded-2xl transition-all duration-300 focus:ring-2 focus:ring-primary/40"
              disabled={readOnly}
            />
            <Button
              type="button"
              onClick={() => addTag('keywords', newKeyword)}
              disabled={readOnly}
              className="gap-1.5 h-11 px-5 rounded-2xl shadow-md transition-all duration-300 hover:scale-[1.02]"
            >
              <Plus className="h-4 w-4" />
              <span>Add</span>
            </Button>
          </div>
          <div className="flex flex-wrap gap-2 pt-1">
            {formData.keywords.map((keyword) => (
              <Badge key={keyword} variant="secondary" className="gap-1.5 py-1 px-3 bg-secondary/80 backdrop-blur-md rounded-xl border border-white/10 text-xs font-medium">
                {keyword}
                {!readOnly && (
                  <button
                    type="button"
                    onClick={() => removeTag('keywords', keyword)}
                    className="hover:text-destructive transition-colors ml-0.5"
                  >
                    <X className="h-3 w-3" />
                  </button>
                )}
              </Badge>
            ))}
          </div>
          <p className="text-[11px] text-muted-foreground">Keywords help precision match relevant job listings to your profile.</p>
        </div>

        {/* Categories */}
        <div className="space-y-2">
          <label className="text-sm font-semibold text-foreground/90 flex items-center gap-1.5">
            <Layers className="h-4 w-4 text-primary" />
            Categories
          </label>
          <div className="flex gap-2">
            <Input
              value={newCategory}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setNewCategory(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  addTag('categories', newCategory);
                }
              }}
              placeholder="Add category (e.g., Prompt Engineering)..."
              className="flex-1 h-11 bg-background/60 dark:bg-slate-950/60 backdrop-blur-md border-border/80 rounded-2xl transition-all duration-300 focus:ring-2 focus:ring-primary/40"
              disabled={readOnly}
            />
            <Button
              type="button"
              onClick={() => addTag('categories', newCategory)}
              disabled={readOnly}
              className="gap-1.5 h-11 px-5 rounded-2xl shadow-md transition-all duration-300 hover:scale-[1.02]"
            >
              <Plus className="h-4 w-4" />
              <span>Add</span>
            </Button>
          </div>
          <div className="flex flex-wrap gap-2 pt-1">
            {formData.categories.map((category) => (
              <Badge key={category} variant="outline" className="gap-1.5 py-1 px-3 bg-background/50 backdrop-blur-md rounded-xl border-border/80 text-xs font-medium">
                {category}
                {!readOnly && (
                  <button
                    type="button"
                    onClick={() => removeTag('categories', category)}
                    className="hover:text-destructive transition-colors ml-0.5"
                  >
                    <X className="h-3 w-3" />
                  </button>
                )}
              </Badge>
            ))}
          </div>
        </div>

        {/* Countries */}
        <div className="space-y-2">
          <label className="text-sm font-semibold text-foreground/90 flex items-center gap-1.5">
            <Globe className="h-4 w-4 text-primary" />
            Countries / Regions
          </label>
          <div className="flex gap-2">
            <Input
              value={newCountry}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setNewCountry(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  addTag('countries', newCountry);
                }
              }}
              placeholder="Add country (e.g., Worldwide, United States)..."
              className="flex-1 h-11 bg-background/60 dark:bg-slate-950/60 backdrop-blur-md border-border/80 rounded-2xl transition-all duration-300 focus:ring-2 focus:ring-primary/40"
              disabled={readOnly}
            />
            <Button
              type="button"
              onClick={() => addTag('countries', newCountry)}
              disabled={readOnly}
              className="gap-1.5 h-11 px-5 rounded-2xl shadow-md transition-all duration-300 hover:scale-[1.02]"
            >
              <Plus className="h-4 w-4" />
              <span>Add</span>
            </Button>
          </div>
          <div className="flex flex-wrap gap-2 pt-1">
            {formData.countries.map((country) => (
              <Badge key={country} variant="outline" className="gap-1.5 py-1 px-3 bg-background/50 backdrop-blur-md rounded-xl border-border/80 text-xs font-medium">
                {country}
                {!readOnly && (
                  <button
                    type="button"
                    onClick={() => removeTag('countries', country)}
                    className="hover:text-destructive transition-colors ml-0.5"
                  >
                    <X className="h-3 w-3" />
                  </button>
                )}
              </Badge>
            ))}
          </div>
        </div>

        {/* Employment Types */}
        <div className="space-y-2">
          <label className="text-sm font-semibold text-foreground/90 flex items-center gap-1.5">
            <Briefcase className="h-4 w-4 text-primary" />
            Employment Types
          </label>
          <div className="flex gap-2">
            <Input
              value={newEmploymentType}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setNewEmploymentType(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  addTag('employment_types', newEmploymentType);
                }
              }}
              placeholder="Add type (e.g., contract, freelance)..."
              className="flex-1 h-11 bg-background/60 dark:bg-slate-950/60 backdrop-blur-md border-border/80 rounded-2xl transition-all duration-300 focus:ring-2 focus:ring-primary/40"
              disabled={readOnly}
            />
            <Button
              type="button"
              onClick={() => addTag('employment_types', newEmploymentType)}
              disabled={readOnly}
              className="gap-1.5 h-11 px-5 rounded-2xl shadow-md transition-all duration-300 hover:scale-[1.02]"
            >
              <Plus className="h-4 w-4" />
              <span>Add</span>
            </Button>
          </div>
          <div className="flex flex-wrap gap-2 pt-1">
            {formData.employment_types.map((type) => {
              const label = EMPLOYMENT_TYPES.find(t => t.value === type)?.label || type;
              return (
                <Badge key={type} variant="outline" className="gap-1.5 py-1 px-3 bg-background/50 backdrop-blur-md rounded-xl border-border/80 text-xs font-medium">
                  {label}
                  {!readOnly && (
                    <button
                      type="button"
                      onClick={() => removeTag('employment_types', type)}
                      className="hover:text-destructive transition-colors ml-0.5"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  )}
                </Badge>
              );
            })}
          </div>
        </div>

        {/* Experience Levels */}
        <div className="space-y-2">
          <label className="text-sm font-semibold text-foreground/90 flex items-center gap-1.5">
            <Award className="h-4 w-4 text-primary" />
            Experience Levels
          </label>
          <div className="flex gap-2">
            <Input
              value={newExperienceLevel}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setNewExperienceLevel(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  addTag('experience_levels', newExperienceLevel);
                }
              }}
              placeholder="Add level (e.g., senior, mid)..."
              className="flex-1 h-11 bg-background/60 dark:bg-slate-950/60 backdrop-blur-md border-border/80 rounded-2xl transition-all duration-300 focus:ring-2 focus:ring-primary/40"
              disabled={readOnly}
            />
            <Button
              type="button"
              onClick={() => addTag('experience_levels', newExperienceLevel)}
              disabled={readOnly}
              className="gap-1.5 h-11 px-5 rounded-2xl shadow-md transition-all duration-300 hover:scale-[1.02]"
            >
              <Plus className="h-4 w-4" />
              <span>Add</span>
            </Button>
          </div>
          <div className="flex flex-wrap gap-2 pt-1">
            {formData.experience_levels.map((level) => {
              const label = EXPERIENCE_LEVELS.find(l => l.value === level)?.label || level;
              return (
                <Badge key={level} variant="outline" className="gap-1.5 py-1 px-3 bg-background/50 backdrop-blur-md rounded-xl border-border/80 text-xs font-medium">
                  {label}
                  {!readOnly && (
                    <button
                      type="button"
                      onClick={() => removeTag('experience_levels', level)}
                      className="hover:text-destructive transition-colors ml-0.5"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  )}
                </Badge>
              );
            })}
          </div>
        </div>

        {/* Salary Range */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
          <div className="space-y-2">
            <label className="text-sm font-semibold text-foreground/90 flex items-center gap-1.5">
              <DollarSign className="h-4 w-4 text-primary" />
              Min Salary
            </label>
            <Input
              type="number"
              value={formData.salary_min || ''}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData(prev => ({ ...prev, salary_min: e.target.value ? Number(e.target.value) : null }))}
              className="h-11 bg-background/60 dark:bg-slate-950/60 backdrop-blur-md border-border/80 rounded-2xl transition-all duration-300"
              placeholder="e.g. 50000"
              disabled={readOnly}
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-semibold text-foreground/90 flex items-center gap-1.5">
              <DollarSign className="h-4 w-4 text-primary" />
              Max Salary
            </label>
            <Input
              type="number"
              value={formData.salary_max || ''}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData(prev => ({ ...prev, salary_max: e.target.value ? Number(e.target.value) : null }))}
              className="h-11 bg-background/60 dark:bg-slate-950/60 backdrop-blur-md border-border/80 rounded-2xl transition-all duration-300"
              placeholder="e.g. 120000"
              disabled={readOnly}
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-semibold text-foreground/90 flex items-center gap-1.5">
              <Globe className="h-4 w-4 text-primary" />
              Currency
            </label>
            <select
              value={formData.salary_currency}
              onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setFormData(prev => ({ ...prev, salary_currency: e.target.value }))}
              className="w-full h-11 rounded-2xl border border-border/80 bg-background/60 dark:bg-slate-950/60 backdrop-blur-md px-3 py-2 text-sm text-foreground focus:ring-2 focus:ring-primary/40 transition-all duration-300"
              disabled={readOnly}
            >
              {CURRENCY_OPTIONS.map((currency) => (
                <option key={currency} value={currency}>{currency}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Frequency */}
        <div className="space-y-2 pt-1">
          <label className="text-sm font-semibold text-foreground/90 flex items-center gap-1.5">
            <Clock className="h-4 w-4 text-primary" />
            Alert Frequency
          </label>
          <div className="flex flex-wrap gap-2.5">
            {FREQUENCY_OPTIONS.map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => setFormData(prev => ({ ...prev, frequency: option.value as JobAlert['frequency'] }))}
                className={cn(
                  'px-5 py-2.5 rounded-2xl text-sm font-medium transition-all duration-300 border backdrop-blur-md',
                  formData.frequency === option.value
                    ? 'bg-gradient-to-r from-primary to-purple-600 text-white border-primary shadow-lg shadow-primary/20 scale-[1.02]'
                    : 'bg-background/50 dark:bg-slate-950/50 hover:bg-muted/80 border-border/80 text-foreground/80'
                )}
                disabled={readOnly}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>

        {/* Active Toggle */}
        {alert?.id && (
          <div className="flex items-center justify-between pt-3 border-t border-border/50">
            <div>
              <span className="font-semibold text-sm text-foreground">Active Status</span>
              <p className="text-xs text-muted-foreground">Receive real-time automated alerts based on this criteria</p>
            </div>
            <button
              type="button"
              onClick={() => setFormData(prev => ({ ...prev, is_active: !prev.is_active }))}
              className={cn(
                'w-12 h-7 rounded-full transition-colors relative shadow-inner p-1',
                formData.is_active ? 'bg-primary' : 'bg-muted'
              )}
              disabled={readOnly}
            >
              <span className={cn(
                'block w-5 h-5 rounded-full bg-white shadow-md transition-transform duration-300',
                formData.is_active ? 'translate-x-5' : 'translate-x-0'
              )} />
            </button>
          </div>
        )}

        {/* Actions */}
        {!readOnly && (
          <div className="flex flex-col sm:flex-row gap-3.5 pt-5 border-t border-border/50">
            <Button type="submit" disabled={isSaving} className="flex-1 gap-2 h-12 rounded-2xl bg-gradient-to-r from-primary to-purple-600 text-white shadow-lg shadow-primary/25 hover:shadow-primary/40 hover:scale-[1.01] active:scale-[0.99] transition-all duration-300 text-base font-medium" size="lg">
              {isSaving ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" />
                  <span>Saving...</span>
                </>
              ) : (
                <>
                  <Bell className="h-5 w-5" />
                  <span>{alert?.id ? 'Update Job Alert' : 'Create Job Alert'}</span>
                  <ArrowRight className="h-4 w-4 ml-1" />
                </>
              )}
            </Button>
            {onCancel && (
              <Button type="button" variant="outline" onClick={onCancel} className="gap-2 h-12 rounded-2xl px-6 backdrop-blur-md border-border/80 hover:bg-muted/50 transition-all duration-300" size="lg">
                <X className="h-4 w-4" />
                <span>Cancel</span>
              </Button>
            )}
          </div>
        )}
      </form>
    </Card>
  );
};

export default JobAlertForm;