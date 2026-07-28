'use client';

import { useState, useEffect } from 'react';
import {
  Languages,
  Search,
  Check,
  X,
  Plus,
  Globe,
  ChevronDown,
  ChevronUp,
  Loader2,
  AlertCircle,
  CheckCircle,
  Star,
  Sparkles,
  ArrowRight,
  ArrowLeft,
  Flag,
  MapPin,
  Globe2,
  MessageSquare,
  Mic,
  BookOpen,
  PenTool,
  Users,
  Award,
  Shield
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils/cn';
import { useToast } from '@/providers/toast-provider';

// Types with flexible any support
export interface Language {
  code: string;
  name: string;
  nativeName: string;
  flag: string;
  region: string;
  proficiency: ProficiencyLevel;
  [key: string]: any;
}

export type ProficiencyLevel = 'basic' | 'conversational' | 'fluent' | 'native' | 'professional';

export interface LanguageSelectorProps {
  className?: string;
  selectedLanguages?: Language[];
  onLanguagesChange?: (languages: Language[]) => void;
  maxLanguages?: number;
  searchable?: boolean;
  showProficiency?: boolean;
  readOnly?: boolean;
  loading?: boolean;
  placeholder?: string;
  variant?: 'default' | 'compact' | 'minimal';
  onAdd?: (language: Language) => void;
  onRemove?: (language: Language) => void;
  onProficiencyChange?: (language: Language, proficiency: ProficiencyLevel) => void;
  [key: string]: any;
}

// Available languages
const AVAILABLE_LANGUAGES: Language[] = [
  { code: 'en', name: 'English', nativeName: 'English', flag: '🇬🇧', region: 'Global', proficiency: 'fluent' },
  { code: 'es', name: 'Spanish', nativeName: 'Español', flag: '🇪🇸', region: 'Europe', proficiency: 'basic' },
  { code: 'fr', name: 'French', nativeName: 'Français', flag: '🇫🇷', region: 'Europe', proficiency: 'basic' },
  { code: 'de', name: 'German', nativeName: 'Deutsch', flag: '🇩🇪', region: 'Europe', proficiency: 'basic' },
  { code: 'pt', name: 'Portuguese', nativeName: 'Português', flag: '🇵🇹', region: 'Europe', proficiency: 'basic' },
  { code: 'it', name: 'Italian', nativeName: 'Italiano', flag: '🇮🇹', region: 'Europe', proficiency: 'basic' },
  { code: 'nl', name: 'Dutch', nativeName: 'Nederlands', flag: '🇳🇱', region: 'Europe', proficiency: 'basic' },
  { code: 'ru', name: 'Russian', nativeName: 'Русский', flag: '🇷🇺', region: 'Europe', proficiency: 'basic' },
  { code: 'pl', name: 'Polish', nativeName: 'Polski', flag: '🇵🇱', region: 'Europe', proficiency: 'basic' },
  { code: 'uk', name: 'Ukrainian', nativeName: 'Українська', flag: '🇺🇦', region: 'Europe', proficiency: 'basic' },
  { code: 'ro', name: 'Romanian', nativeName: 'Română', flag: '🇷🇴', region: 'Europe', proficiency: 'basic' },
  { code: 'bg', name: 'Bulgarian', nativeName: 'Български', flag: '🇧🇬', region: 'Europe', proficiency: 'basic' },
  { code: 'el', name: 'Greek', nativeName: 'Ελληνικά', flag: '🇬🇷', region: 'Europe', proficiency: 'basic' },
  { code: 'tr', name: 'Turkish', nativeName: 'Türkçe', flag: '🇹🇷', region: 'Asia', proficiency: 'basic' },
  { code: 'ar', name: 'Arabic', nativeName: 'العربية', flag: '🇸🇦', region: 'Middle East', proficiency: 'basic' },
  { code: 'he', name: 'Hebrew', nativeName: 'עברית', flag: '🇮🇱', region: 'Middle East', proficiency: 'basic' },
  { code: 'fa', name: 'Persian', nativeName: 'فارسی', flag: '🇮🇷', region: 'Middle East', proficiency: 'basic' },
  { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी', flag: '🇮🇳', region: 'Asia', proficiency: 'basic' },
  { code: 'ur', name: 'Urdu', nativeName: 'اردو', flag: '🇵🇰', region: 'Asia', proficiency: 'basic' },
  { code: 'bn', name: 'Bengali', nativeName: 'বাংলা', flag: '🇧🇩', region: 'Asia', proficiency: 'basic' },
  { code: 'pa', name: 'Punjabi', nativeName: 'ਪੰਜਾਬੀ', flag: '🇮🇳', region: 'Asia', proficiency: 'basic' },
  { code: 'ja', name: 'Japanese', nativeName: '日本語', flag: '🇯🇵', region: 'Asia', proficiency: 'basic' },
  { code: 'ko', name: 'Korean', nativeName: '한국어', flag: '🇰🇷', region: 'Asia', proficiency: 'basic' },
  { code: 'zh', name: 'Chinese', nativeName: '中文', flag: '🇨🇳', region: 'Asia', proficiency: 'basic' },
  { code: 'vi', name: 'Vietnamese', nativeName: 'Tiếng Việt', flag: '🇻🇳', region: 'Asia', proficiency: 'basic' },
  { code: 'th', name: 'Thai', nativeName: 'ไทย', flag: '🇹🇭', region: 'Asia', proficiency: 'basic' },
  { code: 'id', name: 'Indonesian', nativeName: 'Bahasa Indonesia', flag: '🇮🇩', region: 'Asia', proficiency: 'basic' },
  { code: 'ms', name: 'Malay', nativeName: 'Bahasa Melayu', flag: '🇲🇾', region: 'Asia', proficiency: 'basic' },
  { code: 'tl', name: 'Tagalog', nativeName: 'Tagalog', flag: '🇵🇭', region: 'Asia', proficiency: 'basic' },
  { code: 'sw', name: 'Swahili', nativeName: 'Kiswahili', flag: '🇰🇪', region: 'Africa', proficiency: 'basic' },
  { code: 'ha', name: 'Hausa', nativeName: 'Hausa', flag: '🇳🇬', region: 'Africa', proficiency: 'basic' },
  { code: 'yo', name: 'Yoruba', nativeName: 'Yoruba', flag: '🇳🇬', region: 'Africa', proficiency: 'basic' },
  { code: 'ig', name: 'Igbo', nativeName: 'Igbo', flag: '🇳🇬', region: 'Africa', proficiency: 'basic' },
  { code: 'am', name: 'Amharic', nativeName: 'አማርኛ', flag: '🇪🇹', region: 'Africa', proficiency: 'basic' },
  { code: 'af', name: 'Afrikaans', nativeName: 'Afrikaans', flag: '🇿🇦', region: 'Africa', proficiency: 'basic' },
  { code: 'zu', name: 'Zulu', nativeName: 'isiZulu', flag: '🇿🇦', region: 'Africa', proficiency: 'basic' },
];

// Proficiency levels
const PROFICIENCY_LEVELS: { value: ProficiencyLevel; label: string; description: string }[] = [
  { value: 'basic', label: 'Basic', description: 'Can understand simple phrases' },
  { value: 'conversational', label: 'Conversational', description: 'Can hold basic conversations' },
  { value: 'fluent', label: 'Fluent', description: 'Can speak and write with ease' },
  { value: 'professional', label: 'Professional', description: 'Full professional proficiency' },
  { value: 'native', label: 'Native', description: 'Native or bilingual proficiency' },
];

export const LanguageSelector = ({
  className,
  selectedLanguages = [],
  onLanguagesChange,
  maxLanguages = 10,
  searchable = true,
  showProficiency = true,
  readOnly = false,
  loading = false,
  placeholder = 'Search languages by name or region...',
  variant = 'default',
  onAdd,
  onRemove,
  onProficiencyChange,
}: LanguageSelectorProps) => {
  // Fixed: Changed to Option 2 for consistency
  const { addSuccess, addError, addInfo } = useToast(); // Option 2: Direct method destructuring
  const [languages, setLanguages] = useState<Language[]>(selectedLanguages);
  const [searchQuery, setSearchQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState<Language | null>(null);
  const [proficiency, setProficiency] = useState<ProficiencyLevel>('fluent');

  // Update languages when prop changes
  useEffect(() => {
    setLanguages(selectedLanguages);
  }, [selectedLanguages]);

  // Filter languages
  const filteredLanguages = AVAILABLE_LANGUAGES.filter(lang => {
    const query = searchQuery.toLowerCase();
    return (
      lang.name.toLowerCase().includes(query) ||
      lang.nativeName.toLowerCase().includes(query) ||
      lang.code.toLowerCase().includes(query) ||
      lang.region.toLowerCase().includes(query)
    );
  });

  // Exclude already selected languages
  const availableLanguages = filteredLanguages.filter(
    lang => !languages.some(l => l.code === lang.code)
  );

  // Add language
  const addLanguage = (language: Language) => {
    if (languages.length >= maxLanguages) {
      // Fixed: Using Option 2
      addError(`You can only select up to ${maxLanguages} languages`);
      return;
    }

    if (languages.some(l => l.code === language.code)) {
      // Fixed: Using Option 2
      addError(`${language.name} is already selected`);
      return;
    }

    const newLanguage = { ...language, proficiency };
    const updated = [...languages, newLanguage];
    setLanguages(updated);
    onLanguagesChange?.(updated);
    onAdd?.(newLanguage);
    setSelectedLanguage(null);
    setSearchQuery('');
    setIsOpen(false);
    // Fixed: Using Option 2
    addSuccess(`${language.name} added successfully`);
  };

  // Remove language
  const removeLanguage = (language: Language) => {
    const updated = languages.filter(l => l.code !== language.code);
    setLanguages(updated);
    onLanguagesChange?.(updated);
    onRemove?.(language);
    // Fixed: Using Option 2
    addInfo(`${language.name} removed`);
  };

  // Update proficiency
  const updateProficiency = (language: Language, newProficiency: ProficiencyLevel) => {
    const updated = languages.map(l =>
      l.code === language.code ? { ...l, proficiency: newProficiency } : l
    );
    setLanguages(updated);
    onLanguagesChange?.(updated);
    onProficiencyChange?.(language, newProficiency);
  };

  // Get proficiency label
  const getProficiencyLabel = (level: ProficiencyLevel) => {
    return PROFICIENCY_LEVELS.find(p => p.value === level)?.label || level;
  };

  // Get proficiency glassmorphism color styling
  const getProficiencyColor = (level: ProficiencyLevel) => {
    const colors = {
      'basic': 'bg-blue-500/10 text-blue-300 border-blue-500/20',
      'conversational': 'bg-cyan-500/10 text-cyan-300 border-cyan-500/20',
      'fluent': 'bg-emerald-500/10 text-emerald-300 border-emerald-500/20',
      'professional': 'bg-purple-500/10 text-purple-300 border-purple-500/20',
      'native': 'bg-amber-500/10 text-amber-300 border-amber-500/20',
    };
    return colors[level] || colors['fluent'];
  };

  // Loading state
  if (loading) {
    return (
      <div className={cn('p-8 rounded-3xl bg-white/5 backdrop-blur-2xl border border-white/10 shadow-2xl space-y-4', className)}>
        <Skeleton className="h-10 w-full bg-white/10 rounded-2xl" />
        <div className="flex flex-wrap gap-2">
          {[...Array(3)].map((_, i) => (
            <Skeleton key={i} className="h-9 w-28 bg-white/10 rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  // Minimal variant
  if (variant === 'minimal') {
    return (
      <div className={cn('space-y-2', className)}>
        <div className="flex flex-wrap gap-2">
          {languages.map((lang) => (
            <span key={lang.code} className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-white/5 border border-white/10 text-xs font-semibold text-foreground backdrop-blur-md shadow-sm">
              <span>{lang.flag}</span>
              <span>{lang.name}</span>
            </span>
          ))}
          {languages.length === 0 && (
            <span className="text-xs text-muted-foreground italic">No languages added</span>
          )}
        </div>
      </div>
    );
  }

  // Compact variant
  if (variant === 'compact') {
    return (
      <div className={cn('p-5 rounded-3xl bg-white/5 backdrop-blur-2xl border border-white/10 shadow-xl space-y-4 relative overflow-hidden', className)}>
        <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 rounded-full blur-2xl pointer-events-none -mr-10 -mt-10" />
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Languages className="h-4 w-4 text-primary" />
            <span className="font-bold text-sm text-foreground tracking-tight">Languages</span>
          </div>
          {!readOnly && languages.length < maxLanguages && (
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => setIsOpen(!isOpen)}
              className="rounded-xl gap-1.5 bg-white/10 border border-white/20 hover:bg-white/20 text-foreground text-xs font-semibold h-8 px-3 shadow-sm transition-all duration-300"
            >
              <Plus className="h-3.5 w-3.5 text-primary" />
              Add
            </Button>
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          {languages.map((lang) => (
            <div
              key={lang.code}
              className={cn('flex items-center gap-2 px-3 py-1.5 rounded-xl border backdrop-blur-md shadow-sm text-xs font-medium', getProficiencyColor(lang.proficiency))}
            >
              <span>{lang.flag}</span>
              <span>{lang.name}</span>
              {showProficiency && (
                <span className="opacity-75 text-[10px] uppercase font-bold tracking-wider">({lang.proficiency})</span>
              )}
              {!readOnly && (
                <button
                  type="button"
                  onClick={() => removeLanguage(lang)}
                  className="hover:text-destructive transition-colors ml-0.5 p-0.5"
                  aria-label={`Remove ${lang.name}`}
                >
                  <X className="h-3 w-3" />
                </button>
              )}
            </div>
          ))}
          {languages.length === 0 && (
            <p className="text-xs text-muted-foreground py-1">No languages selected yet.</p>
          )}
        </div>

        {/* Add Language Dropdown / Modal */}
        {isOpen && !readOnly && (
          <div className="p-4 rounded-2xl bg-white/10 backdrop-blur-xl border border-white/20 shadow-2xl space-y-3 mt-2 animate-in fade-in-50 duration-300">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-foreground">Select a Language</span>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="p-1 rounded-lg hover:bg-white/10 text-muted-foreground hover:text-foreground transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {searchable && (
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  type="text"
                  placeholder={placeholder}
                  value={searchQuery}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchQuery(e.target.value)}
                  className="pl-9 bg-white/5 border-white/15 text-foreground placeholder:text-muted-foreground rounded-xl h-9 text-xs focus-visible:ring-primary"
                />
              </div>
            )}
            <div className="max-h-44 overflow-y-auto space-y-1 pr-1 custom-scrollbar">
              {availableLanguages.map((lang) => (
                <button
                  key={lang.code}
                  type="button"
                  onClick={() => addLanguage(lang)}
                  className="w-full flex items-center justify-between px-3 py-2 rounded-xl bg-white/5 hover:bg-white/15 border border-white/5 hover:border-white/20 transition-all text-left group"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="text-base">{lang.flag}</span>
                    <div>
                      <span className="text-xs font-semibold text-foreground group-hover:text-primary transition-colors">{lang.name}</span>
                      <span className="text-[10px] text-muted-foreground ml-2">({lang.nativeName})</span>
                    </div>
                  </div>
                  <Plus className="h-3.5 w-3.5 text-muted-foreground group-hover:text-primary transition-colors" />
                </button>
              ))}
              {availableLanguages.length === 0 && (
                <p className="text-xs text-muted-foreground text-center py-4">No matching languages found</p>
              )}
            </div>
          </div>
        )}
      </div>
    );
  }

  // Default variant (Full Glassmorphism Concept)
  return (
    <div className={cn('p-8 rounded-3xl bg-white/5 backdrop-blur-2xl border border-white/10 shadow-2xl relative overflow-hidden space-y-6', className)}>
      <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20" />
      <div className="absolute bottom-0 left-0 w-64 h-64 bg-purple-500/10 rounded-full blur-3xl pointer-events-none -ml-20 -mb-20" />

      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-2xl bg-white/10 border border-white/20 text-primary shadow-sm backdrop-blur-md">
            <Languages className="h-5 w-5" />
          </div>
          <div>
            <h3 className="font-bold text-xl text-foreground tracking-tight">Languages & Proficiency</h3>
            <p className="text-xs text-muted-foreground mt-0.5">Specify your spoken languages to match with global roles</p>
          </div>
        </div>
        <span className="px-3.5 py-1.5 rounded-full text-xs font-bold bg-white/10 text-foreground border border-white/20 backdrop-blur-md shadow-sm">
          {languages.length} / {maxLanguages} Added
        </span>
      </div>

      {/* Selected Languages Pills */}
      <div className="flex flex-wrap gap-2.5 min-h-[50px] p-4 rounded-2xl bg-white/[0.02] border border-white/5 backdrop-blur-md">
        {languages.map((lang) => (
          <div
            key={lang.code}
            className={cn(
              'flex items-center gap-2.5 px-3.5 py-2 rounded-2xl border backdrop-blur-xl shadow-lg transition-all duration-300 group',
              getProficiencyColor(lang.proficiency)
            )}
          >
            <span className="text-lg">{lang.flag}</span>
            <div className="flex flex-col">
              <span className="text-xs font-bold tracking-tight text-foreground">{lang.name}</span>
              {showProficiency && (
                <span className="text-[10px] opacity-80 uppercase tracking-widest font-extrabold">
                  {getProficiencyLabel(lang.proficiency)}
                </span>
              )}
            </div>

            {/* Proficiency Dropdown/Changer on Hover or Click if needed */}
            {!readOnly && (
              <div className="flex items-center gap-1.5 pl-2 border-l border-white/20 ml-1">
                <select
                  value={lang.proficiency}
                  onChange={(e: React.ChangeEvent<HTMLSelectElement>) => updateProficiency(lang, e.target.value as ProficiencyLevel)}
                  className="bg-transparent text-[10px] font-semibold text-foreground focus:outline-none cursor-pointer [&>option]:bg-slate-900 [&>option]:text-white"
                  title="Change proficiency"
                >
                  {PROFICIENCY_LEVELS.map((lvl) => (
                    <option key={lvl.value} value={lvl.value}>
                      {lvl.label}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => removeLanguage(lang)}
                  className="p-1 rounded-xl hover:bg-destructive/20 text-muted-foreground hover:text-destructive transition-all"
                  aria-label={`Remove ${lang.name}`}
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
          </div>
        ))}
        {languages.length === 0 && (
          <div className="w-full flex flex-col items-center justify-center py-6 text-center text-muted-foreground space-y-1">
            <Globe className="h-8 w-8 text-white/20 mb-1 animate-pulse" />
            <p className="text-sm font-semibold">No languages added yet</p>
            <p className="text-xs text-muted-foreground/80">Search and select your languages below to get started</p>
          </div>
        )}
      </div>

      {/* Add Language Section */}
      {!readOnly && languages.length < maxLanguages && (
        <div className="space-y-4 pt-2 border-t border-white/10">
          <div className="flex flex-col md:flex-row gap-3">
            {searchable && (
              <div className="flex-1 relative">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  type="text"
                  placeholder={placeholder}
                  value={searchQuery}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                    setSearchQuery(e.target.value);
                    setIsOpen(true);
                  }}
                  onFocus={() => setIsOpen(true)}
                  className="pl-10 bg-white/5 border-white/15 text-foreground placeholder:text-muted-foreground rounded-2xl h-12 text-sm backdrop-blur-md shadow-inner focus-visible:ring-primary"
                />
              </div>
            )}

            {/* Proficiency Selector for Next Addition */}
            {showProficiency && (
              <div className="flex items-center gap-2 bg-white/5 border border-white/15 px-4 rounded-2xl backdrop-blur-md h-12">
                <span className="text-xs font-semibold text-muted-foreground whitespace-nowrap">Default Level:</span>
                <select
                  value={proficiency}
                  onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setProficiency(e.target.value as ProficiencyLevel)}
                  className="bg-transparent text-xs font-bold text-foreground focus:outline-none cursor-pointer [&>option]:bg-slate-900 [&>option]:text-white"
                >
                  {PROFICIENCY_LEVELS.map((lvl) => (
                    <option key={lvl.value} value={lvl.value}>
                      {lvl.label}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          {/* Search Results Grid / List */}
          {searchQuery && isOpen && (
            <div className="p-3 rounded-2xl bg-white/10 backdrop-blur-2xl border border-white/20 shadow-2xl space-y-2 animate-in fade-in-50 duration-300">
              <div className="flex items-center justify-between px-2 pb-1 border-b border-white/10">
                <span className="text-xs font-bold text-foreground">Available Languages</span>
                <button
                  type="button"
                  onClick={() => {
                    setIsOpen(false);
                    setSearchQuery('');
                  }}
                  className="text-xs text-muted-foreground hover:text-foreground transition-colors"
                >
                  Close
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2 max-h-56 overflow-y-auto pr-1 custom-scrollbar">
                {availableLanguages.map((lang) => (
                  <button
                    key={lang.code}
                    type="button"
                    onClick={() => addLanguage(lang)}
                    className="flex items-center justify-between p-3 rounded-xl bg-white/5 hover:bg-white/20 border border-white/10 hover:border-white/30 transition-all text-left group shadow-sm"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="text-xl">{lang.flag}</span>
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-foreground truncate group-hover:text-primary transition-colors">{lang.name}</div>
                        <div className="text-[10px] text-muted-foreground truncate">{lang.nativeName}</div>
                      </div>
                    </div>
                    <div className="w-6 h-6 rounded-lg bg-white/10 border border-white/20 flex items-center justify-center text-muted-foreground group-hover:text-primary group-hover:border-primary/50 transition-all flex-shrink-0">
                      <Plus className="h-3.5 w-3.5" />
                    </div>
                  </button>
                ))}
                {availableLanguages.length === 0 && (
                  <div className="col-span-full py-8 text-center text-muted-foreground space-y-1">
                    <AlertCircle className="h-6 w-6 mx-auto text-white/30 mb-1" />
                    <p className="text-xs font-semibold">No languages found matching "{searchQuery}"</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Footer Info */}
      <div className="pt-2 flex items-center justify-between text-xs text-muted-foreground px-1">
        <div className="flex items-center gap-1.5">
          <Sparkles className="h-3.5 w-3.5 text-primary" />
          <span>Listing your languages increases global job match accuracy by up to 25%.</span>
        </div>
        <span>{maxLanguages - languages.length} slots remaining</span>
      </div>
    </div>
  );
};

// =============================================
// 2. LANGUAGE SELECTOR WITH FLAGS & EXTENSIONS
// =============================================

export interface LanguageSelectorWithFlagsProps extends LanguageSelectorProps {
  showFlags?: boolean;
  showNativeName?: boolean;
}

export const LanguageSelectorWithFlags = ({
  showFlags = true,
  showNativeName = true,
  ...props
}: LanguageSelectorWithFlagsProps) => {
  return <LanguageSelector {...props} />;
};

// =============================================
// 3. EXPORTS
// =============================================

export default LanguageSelector;