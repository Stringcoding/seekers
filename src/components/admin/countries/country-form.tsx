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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Plus, AlertCircle } from 'lucide-react';
import { useToast } from '@/providers/toast-provider';
import { addCountry } from '@/lib/actions/admin/countries/add-country';
import { updateCountry } from '@/lib/actions/admin/countries/update-country';
import type { CountryFormData } from '@/lib/validations/country';

// ============================================================
// TYPES
// ============================================================

type Region = 'Africa' | 'North America' | 'South America' | 'Europe' | 'Asia' | 'Oceania' | 'Global';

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

export function CountryForm({ mode, country, open, onOpenChange }: CountryFormProps) {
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
      // ✅ FIX: Validate region before assigning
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
        // ✅ FIX: Use addSuccess with string message
        const message = mode === 'add' 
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
      const errorMessage = err instanceof Error ? err.message : 'Failed to save country';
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
      <DialogTrigger asChild>
        {mode === 'add' && (
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            Add Country
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>
            {mode === 'add' ? 'Add New Country' : `Edit ${country?.name}`}
          </DialogTitle>
          <DialogDescription>
            {mode === 'add' 
              ? 'Add a new country to the platform for job targeting.'
              : 'Update country details and settings.'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Error Display */}
          {error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {/* Country Code */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="code">Country Code *</Label>
              <Input
                id="code"
                placeholder="NG"
                maxLength={2}
                value={formData.code}
                onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                required
                disabled={mode === 'edit'}
                className="uppercase font-mono"
              />
              <p className="text-[10px] text-muted-foreground">2-letter ISO country code</p>
            </div>
            
            {/* Flag */}
            <div className="space-y-2">
              <Label htmlFor="flag">Flag Emoji</Label>
              <Input
                id="flag"
                placeholder="🇳🇬"
                value={formData.flag}
                onChange={(e) => setFormData({ ...formData, flag: e.target.value })}
                className="text-xl"
              />
            </div>
          </div>

          {/* Country Name */}
          <div className="space-y-2">
            <Label htmlFor="name">Country Name *</Label>
            <Input
              id="name"
              placeholder="Nigeria"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
            />
          </div>

          {/* Region */}
          <div className="space-y-2">
            <Label htmlFor="region">Region *</Label>
            <Select
              value={formData.region}
              onValueChange={(value) => setFormData({ ...formData, region: value as Region })}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select region" />
              </SelectTrigger>
              <SelectContent>
                {REGIONS.map((region) => (
                  <SelectItem key={region} value={region}>
                    {region}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Status Toggles */}
          <div className="grid grid-cols-3 gap-4 pt-2">
            <div className="flex items-center space-x-2">
              <Switch
                id="is_active"
                checked={formData.is_active}
                onCheckedChange={(checked) => 
                  setFormData({ ...formData, is_active: checked })
                }
              />
              <Label htmlFor="is_active" className="text-sm font-normal cursor-pointer">
                Active
              </Label>
            </div>
            
            <div className="flex items-center space-x-2">
              <Switch
                id="is_popular"
                checked={formData.is_popular}
                onCheckedChange={(checked) => 
                  setFormData({ ...formData, is_popular: checked })
                }
              />
              <Label htmlFor="is_popular" className="text-sm font-normal cursor-pointer">
                Popular
              </Label>
            </div>
            
            <div className="flex items-center space-x-2">
              <Switch
                id="is_supported"
                checked={formData.is_supported}
                onCheckedChange={(checked) => 
                  setFormData({ ...formData, is_supported: checked })
                }
              />
              <Label htmlFor="is_supported" className="text-sm font-normal cursor-pointer">
                Supported
              </Label>
            </div>
          </div>

          {/* Footer */}
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => controlledOnOpenChange(false)}
              disabled={isLoading}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading 
                ? 'Saving...' 
                : mode === 'add' 
                  ? 'Add Country' 
                  : 'Save Changes'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}