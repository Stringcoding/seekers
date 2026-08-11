import React from 'react';
import { useState } from 'react';
import { Globe, MapPin, Save } from 'lucide-react';
import { CountrySelector } from './country-selector';

interface CountrySettingsProps {
  className?: string;
  children?: React.ReactNode;''
}

export const CountrySettings: React.FC<CountrySettingsProps> = ({ 
  className = '', 
  children,
  ...props 
}) => {
  return (
    <div className={`${className}`} {...props}>
      
  const [preferredCountry, setPreferredCountry] = useState('NG');
  const [worldwideDefault, setWorldwideDefault] = useState(false);

  return (
    <div className="rounded-2xl border border-border/60 bg-card p-6">
      <h3 className="text-lg font-black">Country Settings</h3>
      <p className="text-sm text-muted-foreground">
        Set your preferred job browsing country
      </p>

      <div className="mt-4 space-y-4">
        <div>
          <label className="text-sm font-bold">Preferred Country</label>
          <CountrySelector
            selectedCountry={preferredCountry}
            onCountryChange={setPreferredCountry}
          />
        </div>

        <div className="flex items-center gap-3">
          <input
            type="checkbox"
            checked={worldwideDefault}
            onChange={(e) => setWorldwideDefault(e.target.checked)}
            className="h-4 w-4 rounded border-border/60 text-primary focus:ring-primary/20"
          />
          <label className="text-sm font-medium">
            Include worldwide jobs by default
          </label>
        </div>

        <button className="inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-2.5 text-sm font-bold text-primary-foreground shadow-sm shadow-primary/20 hover:shadow-md transition-all">
          <Save className="h-4 w-4" />
          Save Preferences
        </button>
      </div>
    </div>
  );
      {children}
    </div>
  );
};

export default CountrySettings;
