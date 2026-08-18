'use client';

import { useState } from 'react';
import { Save } from 'lucide-react';

import { CountrySelector } from './country-selector';

interface CountrySettingsProps {
  className?: string;
}

export function CountrySettings({
  className = '',
}: CountrySettingsProps) {
  const [worldwideDefault, setWorldwideDefault] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async () => {
    try {
      setIsSaving(true);

      // Add your preference-saving logic here if needed.
      await new Promise((resolve) => setTimeout(resolve, 300));
    } catch (error) {
      console.error('Failed to save country settings:', error);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div
      className={`rounded-2xl border border-border/60 bg-card p-6 ${className}`}
    >
      <h3 className="text-lg font-black">
        Country Settings
      </h3>

      <p className="text-sm text-muted-foreground">
        Set your preferred job browsing country.
      </p>

      <div className="mt-4 space-y-5">
        {/* Preferred Country */}
        <div className="space-y-2">
          <label className="text-sm font-bold">
            Preferred Country
          </label>

          <CountrySelector variant="full" />
        </div>

        {/* Worldwide */}
        <div className="flex items-center gap-3">
          <input
            id="worldwide-default"
            type="checkbox"
            checked={worldwideDefault}
            onChange={(event) =>
              setWorldwideDefault(event.target.checked)
            }
            className="h-4 w-4 rounded border-border/60 text-primary focus:ring-primary/20"
          />

          <label
            htmlFor="worldwide-default"
            className="text-sm font-medium"
          >
            Include worldwide jobs by default
          </label>
        </div>

        {/* Save */}
        <button
          type="button"
          onClick={handleSave}
          disabled={isSaving}
          className="inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-2.5 text-sm font-bold text-primary-foreground shadow-sm shadow-primary/20 transition-all hover:shadow-md disabled:cursor-not-allowed disabled:opacity-60"
        >
          <Save className="h-4 w-4" />

          {isSaving ? 'Saving...' : 'Save Preferences'}
        </button>
      </div>
    </div>
  );
}

export default CountrySettings;