'use client';

import { useState } from 'react';
import { Globe, MapPin, Save } from 'lucide-react';
import { CountrySelector } from './country-selector';
import { useCountry } from '@/providers/country-provider';

interface CountrySettingsProps {
  className?: string;
  children?: React.ReactNode;
}

export const CountrySettings = ({
  className = '',
  children,
}: CountrySettingsProps) => {
  const {
    selectedCountry,
    isWorldwide,
    setCountry,
    setWorldwide,
  } = useCountry();

  const [worldwideDefault, setWorldwideDefault] = useState(isWorldwide);

  const handleCountryChange = (countryCode: string) => {
    if (countryCode === 'WW') {
      setWorldwide();
    } else {
      setCountry(countryCode);
    }
  };

  const handleWorldwideChange = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const checked = event.target.checked;

    setWorldwideDefault(checked);

    if (checked) {
      setWorldwide();
    } else if (selectedCountry) {
      setCountry(selectedCountry);
    }
  };

  const handleSave = () => {
    // Country state is already managed by CountryProvider.
    // Keep this handler available for future persistence logic.
    if (worldwideDefault) {
      setWorldwide();
    } else if (selectedCountry) {
      setCountry(selectedCountry);
    }
  };

  return (
    <div className={`rounded-2xl border border-border/60 bg-card p-6 ${className}`}>
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10">
          <Globe className="h-5 w-5 text-primary" />
        </div>

        <div>
          <h3 className="text-lg font-black">Country Settings</h3>

          <p className="text-sm text-muted-foreground">
            Set your preferred job browsing country.
          </p>
        </div>
      </div>

      <div className="mt-6 space-y-5">
        {/* Preferred Country */}
        <div className="space-y-2">
          <label
            htmlFor="preferred-country"
            className="flex items-center gap-2 text-sm font-bold"
          >
            <MapPin className="h-4 w-4 text-muted-foreground" />
            Preferred Country
          </label>

          <CountrySelector
            className="w-full"
            variant="full"
          />
        </div>

        {/* Worldwide */}
        <div className="flex items-start gap-3 rounded-xl border border-border/50 bg-muted/20 p-4">
          <input
            id="worldwide-default"
            type="checkbox"
            checked={worldwideDefault}
            onChange={handleWorldwideChange}
            className="mt-0.5 h-4 w-4 rounded border-border/60 text-primary focus:ring-primary/20"
          />

          <div>
            <label
              htmlFor="worldwide-default"
              className="cursor-pointer text-sm font-bold"
            >
              Include worldwide jobs by default
            </label>

            <p className="mt-1 text-xs text-muted-foreground">
              Show jobs from your selected country and worldwide opportunities.
            </p>
          </div>
        </div>

        {/* Save */}
        <button
          type="button"
          onClick={handleSave}
          className="inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-2.5 text-sm font-bold text-primary-foreground shadow-sm shadow-primary/20 transition-all hover:shadow-md"
        >
          <Save className="h-4 w-4" />
          Save Preferences
        </button>

        {children}
      </div>
    </div>
  );
};

export default CountrySettings;