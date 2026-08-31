// components/admin/countries/country-form.tsx

'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Alert, AlertDescription } from '@/components/ui/alert';
import {
  Plus,
  AlertCircle,
  Globe2,
  MapPinned,
  Settings2,
  CheckCircle2,
  ChevronDown,
} from 'lucide-react';
import { useToast } from '@/providers/toast-provider';
import { addCountry } from '@/lib/actions/admin/countries/add-country';
import { updateCountry } from '@/lib/actions/admin/countries/update-country';
import type { CountryFormData } from '@/lib/validations/country';
import { cn } from '@/lib/utils/cn';

// ============================================================
// TYPES
// ============================================================

type Region =
  | 'Africa'
  | 'North America'
  | 'South America'
  | 'Europe'
  | 'Asia'
  | 'Oceania'
  | 'Global';

interface Country {
  id: string;
  code: string;
  name: string;
  flag: string;
  region: string;
  is_active: boolean;
  is_popular: boolean;
  is_supported: boolean;
}

interface CountryFormProps {
  mode: 'add' | 'edit';
  country?: Country;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

// ============================================================
// CONSTANTS
// ============================================================

const REGIONS: Region[] = [
  'Africa',
  'North America',
  'South America',
  'Europe',
  'Asia',
  'Oceania',
  'Global',
];

// Helper to validate region from database
const isValidRegion = (value: string): value is Region => {
  return REGIONS.includes(value as Region);
};

// ============================================================
// COMPONENT
// ============================================================

export function CountryForm({
  mode,
  country,
  open,
  onOpenChange,
}: CountryFormProps) {
  const router = useRouter();
  const { addSuccess, addError } = useToast();

  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState<CountryFormData>({
    code: '',
    name: '',
    flag: '🌍',
    region: 'Africa',
    is_active: true,
    is_popular: false,
    is_supported: true,
  });

  const controlledOpen = open !== undefined ? open : isOpen;
  const controlledOnOpenChange = onOpenChange || setIsOpen;

  // ============================================================
  // EFFECTS
  // ============================================================

  // Populate form when editing
  useEffect(() => {
    if (mode === 'edit' && country) {
      const validRegion = isValidRegion(country.region)
        ? country.region
        : 'Africa';

      setFormData({
        code: country.code,
        name: country.name,
        flag: country.flag || '🌍',
        region: validRegion,
        is_active: country.is_active,
        is_popular: country.is_popular || false,
        is_supported: country.is_supported || true,
      });
    }
  }, [mode, country]);

  // Reset form when dialog closes
  useEffect(() => {
    if (!controlledOpen && mode === 'add') {
      setFormData({
        code: '',
        name: '',
        flag: '🌍',
        region: 'Africa',
        is_active: true,
        is_popular: false,
        is_supported: true,
      });

      setError(null);
    }
  }, [controlledOpen, mode]);

  // ============================================================
  // HANDLERS
  // ============================================================

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      let result;

      if (mode === 'add') {
        result = await addCountry(formData);
      } else if (country) {
        result = await updateCountry(country.id, formData);
      } else {
        throw new Error('Invalid form state');
      }

      if (result.success) {
        const message =
          mode === 'add'
            ? `${formData.name} has been added successfully`
            : `${formData.name} has been updated successfully`;

        addSuccess(message);

        router.refresh();
        controlledOnOpenChange(false);
      } else {
        setError(result.error || 'Failed to save country');
        addError(result.error || 'Failed to save country');
      }
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : 'Failed to save country';

      setError(errorMessage);
      addError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  // ============================================================
  // RENDER
  // ============================================================

  return (
    <Dialog open={controlledOpen} onOpenChange={controlledOnOpenChange}>
      {/* ========================================================
          ADD COUNTRY TRIGGER
      ======================================================== */}
      <DialogTrigger asChild>
        {mode === 'add' && (
          <Button className="h-10 rounded-xl px-4 shadow-sm">
            <Plus className="mr-2 h-4 w-4" />
            Add Country
          </Button>
        )}
      </DialogTrigger>

      {/* ========================================================
          FORM DIALOG
      ======================================================== */}
      <DialogContent
        className="
          w-[calc(100%-1.5rem)]
          max-w-[560px]
          overflow-hidden
          rounded-2xl
          p-0
          sm:w-full
        "
      >
        {/* ======================================================
            HEADER
        ====================================================== */}
        <DialogHeader className="border-b border-border/60 bg-muted/20 px-5 py-5 sm:px-6">
          <div className="flex items-start gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10">
              {mode === 'add' ? (
                <Globe2 className="h-5 w-5 text-primary" />
              ) : (
                <Settings2 className="h-5 w-5 text-primary" />
              )}
            </div>

            <div className="min-w-0">
              <DialogTitle className="text-lg font-bold tracking-tight sm:text-xl">
                {mode === 'add'
                  ? 'Add New Country'
                  : `Edit ${country?.name}`}
              </DialogTitle>

              <DialogDescription className="mt-1 text-xs leading-5 sm:text-sm">
                {mode === 'add'
                  ? 'Add a new country to the platform for job targeting.'
                  : 'Update country details and settings.'}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        {/* ======================================================
            FORM
        ====================================================== */}
        <form
          onSubmit={handleSubmit}
          className="max-h-[calc(100vh-9rem)] overflow-y-auto"
        >
          <div className="space-y-6 px-5 py-5 sm:px-6 sm:py-6">
            {/* ==================================================
                ERROR
            ================================================== */}
            {error && (
              <Alert
                variant="destructive"
                className="rounded-xl border-red-200 bg-red-500/5 dark:border-red-900"
              >
                <AlertCircle className="h-4 w-4" />
                <AlertDescription className="text-sm leading-5">
                  {error}
                </AlertDescription>
              </Alert>
            )}

            {/* ==================================================
                COUNTRY IDENTITY
            ================================================== */}
            <section className="space-y-4">
              <div className="flex items-center gap-2">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-muted">
                  <Globe2 className="h-3.5 w-3.5 text-muted-foreground" />
                </div>

                <div>
                  <h3 className="text-sm font-semibold">
                    Country Information
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    Basic identification details
                  </p>
                </div>
              </div>

              {/* Country Code + Flag */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-[1fr_1fr]">
                {/* Country Code */}
                <div className="space-y-2">
                  <Label
                    htmlFor="code"
                    className="text-xs font-semibold sm:text-sm"
                  >
                    Country Code <span className="text-red-500">*</span>
                  </Label>

                  <Input
                    id="code"
                    placeholder="NG"
                    maxLength={2}
                    value={formData.code}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        code: e.target.value.toUpperCase(),
                      })
                    }
                    required
                    disabled={mode === 'edit'}
                    className="h-11 rounded-xl bg-background/60 border-white/10 px-4 text-sm font-medium focus-visible:ring-2 focus-visible:ring-primary/50 transition-all uppercase font-mono tracking-widest"
                  />

                  <p className="text-[11px] leading-4 text-muted-foreground">
                    2-letter ISO country code
                  </p>
                </div>

                {/* Flag */}
                <div className="space-y-2">
                  <Label
                    htmlFor="flag"
                    className="text-xs font-semibold sm:text-sm"
                  >
                    Flag Emoji
                  </Label>

                  <div className="relative">
                    <Input
                      id="flag"
                      placeholder="🇳🇬"
                      value={formData.flag}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          flag: e.target.value,
                        })
                      }
                      className="h-11 rounded-xl bg-background/60 border-white/10 px-4 text-sm font-medium focus-visible:ring-2 focus-visible:ring-primary/50 transition-all pr-12 text-xl"
                    />

                    <div className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xl">
                      {formData.flag || '🌍'}
                    </div>
                  </div>

                  <p className="text-[11px] leading-4 text-muted-foreground">
                    Use the country's flag emoji
                  </p>
                </div>
              </div>

              {/* Country Name */}
              <div className="space-y-2">
                <Label
                  htmlFor="name"
                  className="text-xs font-semibold sm:text-sm"
                >
                  Country Name <span className="text-red-500">*</span>
                </Label>

                <Input
                  id="name"
                  placeholder="Nigeria"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      name: e.target.value,
                    })
                  }
                  required
                  className="h-11 rounded-xl bg-background/60 border-white/10 px-4 text-sm font-medium focus-visible:ring-2 focus-visible:ring-primary/50 transition-all"
                />
              </div>
            </section>

            {/* ==================================================
                REGION
            ================================================== */}
            <section className="space-y-4">
              <div className="flex items-center gap-2">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-muted">
                  <MapPinned className="h-3.5 w-3.5 text-muted-foreground" />
                </div>

                <div>
                  <h3 className="text-sm font-semibold">
                    Geographic Region
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    Select where this country belongs
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                <Label
                  htmlFor="region"
                  className="text-xs font-semibold sm:text-sm"
                >
                  Region <span className="text-red-500">*</span>
                </Label>

                {/* Native HTML Select */}
                <div className="relative">
                  <select
                    id="region"
                    value={formData.region}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        region: e.target.value as Region,
                      })
                    }
                    className={cn(
                      'h-11 w-full rounded-xl border border-white/10 bg-background/60 px-4 pr-10 text-sm font-medium focus-visible:ring-2 focus-visible:ring-primary/50 transition-all appearance-none focus:outline-none',
                      'disabled:cursor-not-allowed disabled:opacity-50'
                    )}
                    required
                  >
                    <option value="" disabled>
                      Select a region
                    </option>
                    {REGIONS.map((region) => (
                      <option key={region} value={region}>
                        {region}
                      </option>
                    ))}
                  </select>

                  {/* Custom arrow */}
                  <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3">
                    <ChevronDown className="h-4 w-4 text-muted-foreground" />
                  </div>
                </div>

                <p className="text-[11px] leading-4 text-muted-foreground">
                  Choose the geographic region for this country
                </p>
              </div>
            </section>

            {/* ==================================================
                SETTINGS
            ================================================== */}
            <section className="space-y-4">
              <div className="flex items-center gap-2">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-muted">
                  <Settings2 className="h-3.5 w-3.5 text-muted-foreground" />
                </div>

                <div>
                  <h3 className="text-sm font-semibold">
                    Country Settings
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    Control how this country appears on the platform
                  </p>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                {/* Active */}
                <div className="flex min-h-[72px] items-center justify-between gap-3 rounded-xl border border-border/50 bg-muted/20 px-3.5 py-3">
                  <div className="min-w-0">
                    <Label
                      htmlFor="is_active"
                      className="cursor-pointer text-sm font-semibold"
                    >
                      Active
                    </Label>

                    <p className="mt-0.5 text-[10px] leading-4 text-muted-foreground">
                      Available on platform
                    </p>
                  </div>

                  <Switch
                    id="is_active"
                    checked={formData.is_active}
                    onCheckedChange={(checked) =>
                      setFormData({
                        ...formData,
                        is_active: checked,
                      })
                    }
                  />
                </div>

                {/* Popular */}
                <div className="flex min-h-[72px] items-center justify-between gap-3 rounded-xl border border-border/50 bg-muted/20 px-3.5 py-3">
                  <div className="min-w-0">
                    <Label
                      htmlFor="is_popular"
                      className="cursor-pointer text-sm font-semibold"
                    >
                      Popular
                    </Label>

                    <p className="mt-0.5 text-[10px] leading-4 text-muted-foreground">
                      Highlight country
                    </p>
                  </div>

                  <Switch
                    id="is_popular"
                    checked={formData.is_popular}
                    onCheckedChange={(checked) =>
                      setFormData({
                        ...formData,
                        is_popular: checked,
                      })
                    }
                  />
                </div>

                {/* Supported */}
                <div className="flex min-h-[72px] items-center justify-between gap-3 rounded-xl border border-border/50 bg-muted/20 px-3.5 py-3">
                  <div className="min-w-0">
                    <Label
                      htmlFor="is_supported"
                      className="cursor-pointer text-sm font-semibold"
                    >
                      Supported
                    </Label>

                    <p className="mt-0.5 text-[10px] leading-4 text-muted-foreground">
                      Enable job targeting
                    </p>
                  </div>

                  <Switch
                    id="is_supported"
                    checked={formData.is_supported}
                    onCheckedChange={(checked) =>
                      setFormData({
                        ...formData,
                        is_supported: checked,
                      })
                    }
                  />
                </div>
              </div>
            </section>

            {/* ==================================================
                MOBILE SAVE HINT
            ================================================== */}
            <div className="flex items-start gap-2 rounded-xl border border-border/50 bg-muted/20 p-3">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />

              <p className="text-[11px] leading-4 text-muted-foreground">
                Review the country details and settings before saving your
                changes.
              </p>
            </div>
          </div>

          {/* ====================================================
              FOOTER
          ==================================================== */}
          <DialogFooter className="border-t border-border/60 bg-muted/20 px-5 py-4 sm:px-6">
            <div className="flex w-full flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <Button
                type="button"
                variant="outline"
                onClick={() => controlledOnOpenChange(false)}
                disabled={isLoading}
                className="h-11 w-full rounded-xl sm:w-auto sm:min-w-[100px]"
              >
                Cancel
              </Button>

              <Button
                type="submit"
                disabled={isLoading}
                className="h-11 w-full rounded-xl shadow-sm sm:w-auto sm:min-w-[140px]"
              >
                {isLoading
                  ? 'Saving...'
                  : mode === 'add'
                    ? 'Add Country'
                    : 'Save Changes'}
              </Button>
            </div>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}