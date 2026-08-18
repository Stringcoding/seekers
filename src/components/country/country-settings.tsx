'use client';

import { useState } from 'react';
import { Save } from 'lucide-react';
import { CountrySelector } from './country-selector';

interface CountrySettingsProps {
  className?: string;
}

export const CountrySettings = ({
  className = '',
}: CountrySettingsProps) => {
  const [preferredCountry, setPreferredCountry] = useState('NG');
  const [worldwideDefault, setWorldwideDefault] = useState(false);
  const [isSaved, setIsSaved] = useState(false);

  const handleSave = () => {
    // Add your persistence logic here later.
    // For example, save to Supabase or your user profile.
    setIsSaved(true);

    setTimeout(() => {
      setIsSaved(false);
    }, 2000);
  };

  return (
    <div
      className={`rounded-2xl border border-border/60 bg-card p-6 ${className}`}
    >
      <div className="space-y-1">
        <h3 className="text-lg font-black">
          Country Settings
        </h3>

        <p className="text-sm text-muted-foreground">
          Set your preferred job browsing country.
        </p>
      </div>

      <div className="mt-4 space-y-5">
        {/* Preferred Country */}
        <div className="space-y-2">
          <label
            htmlFor="preferred-country"
            className="text-sm font-bold"
          >
            Preferred Country
          </label>

          <CountrySelector
            selectedCountry={preferredCountry}
            onCountryChange={setPreferredCountry}
          />
        </div>

        {/* Worldwide Jobs */}
        <div className="flex items-start gap-3">
          <input
            id="worldwide-default"
            type="checkbox"
            checked={worldwideDefault}
            onChange={(event) =>
              setWorldwideDefault(event.target.checked)
            }
            className="mt-0.5 h-4 w-4 rounded border-border/60 text-primary focus:ring-primary/20"
          />

          <div className="space-y-1">
            <label
              htmlFor="worldwide-default"
              className="text-sm font-medium cursor-pointer"
            >
              Include worldwide jobs by default
            </label>

            <p className="text-xs text-muted-foreground">
              Show jobs from other countries alongside your preferred
              country.
            </p>
          </div>
        </div>

        {/* Save */}
        <button
          type="button"
          onClick={handleSave}
          className="inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-2.5 text-sm font-bold text-primary-foreground shadow-sm shadow-primary/20 transition-all hover:shadow-md disabled:cursor-not-allowed disabled:opacity-70"
        >
          <Save className="h-4 w-4" />

          {isSaved ? 'Preferences Saved' : 'Save Preferences'}
        </button>
      </div>
    </div>
  );
};

export default CountrySettings;