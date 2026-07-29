'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import {
  Search,
  X,
  Mic,
  Loader2,
  Sparkles,
  TrendingUp,
  Clock,
  Briefcase,
  Building2,
  Hash,
  Zap,
  ArrowRight
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils/cn';
import { useDebounce } from '@/lib/hooks/use-debounce';
import { createClient } from '@/lib/supabase/client';
import { useToast } from '@/providers/toast-provider';

// =============================================
// TYPES
// =============================================

export interface SearchSuggestion {
  id: string;
  type: 'job' | 'company' | 'category' | 'skill' | 'trending' | 'recent';
  label: string;
  icon?: React.ReactNode;
  count?: number;
  category?: string;
  slug?: string;
}

export interface SearchBarProps {
  placeholder?: string;
  className?: string;
  onSearch?: (query: string) => void;
  onSuggestionClick?: (suggestion: SearchSuggestion) => void;
  autoFocus?: boolean;
  variant?: 'default' | 'hero' | 'compact' | 'minimal';
  suggestions?: SearchSuggestion[];
  trendingSearches?: string[];
  recentSearches?: string[];
  showVoiceSearch?: boolean;
  showSuggestions?: boolean;
  showTrending?: boolean;
  showRecent?: boolean;
  loading?: boolean;
  disabled?: boolean;
  size?: 'sm' | 'default' | 'lg';
  fullWidth?: boolean;
  // ✅ FIXED: Added 'xl' to the union type
  rounded?: 'none' | 'sm' | 'default' | 'lg' | 'xl' | 'full';
  onFocus?: () => void;
  onBlur?: () => void;
  onClear?: () => void;
}

// =============================================
// CONSTANTS
// =============================================

const TRENDING_SEARCHES = [
  'AI Training',
  'Data Annotation',
  'Prompt Engineering',
  'Machine Learning',
  'Remote Jobs',
  'Python',
  'Writing',
  'Translation',
];

const VARIANT_STYLES = {
  default: 'bg-background/80 dark:bg-slate-900/80 backdrop-blur-xl border border-white/20 dark:border-white/10 shadow-lg shadow-black/5',
  hero: 'bg-background/70 dark:bg-slate-950/70 backdrop-blur-2xl border-2 border-white/30 dark:border-white/15 shadow-2xl shadow-primary/10',
  compact: 'bg-muted/60 dark:bg-slate-900/60 backdrop-blur-md border border-border/60',
  minimal: 'bg-transparent border-0 shadow-none',
};

const SIZE_STYLES = {
  sm: 'h-9 text-xs px-3',
  default: 'h-11 text-sm px-4',
  lg: 'h-14 text-base px-5',
};

// ✅ FIXED: Added 'xl' to the ROUNDED_STYLES object
const ROUNDED_STYLES = {
  none: 'rounded-none',
  sm: 'rounded-lg',
  default: 'rounded-xl',
  lg: 'rounded-2xl',
  xl: 'rounded-3xl',
  full: 'rounded-full',
};

// =============================================
// COMPONENT
// =============================================

export const SearchBar = ({
  placeholder = 'Search jobs, companies, or skills...',
  className,
  onSearch,
  onSuggestionClick,
  autoFocus = false,
  variant = 'default',
  suggestions: initialSuggestions = [],
  trendingSearches: initialTrending = TRENDING_SEARCHES,
  recentSearches: initialRecent = [],
  showVoiceSearch = true,
  showSuggestions = true,
  showTrending = true,
  showRecent = true,
  loading = false,
  disabled = false,
  size = 'default',
  fullWidth = true,
  rounded = 'xl',
  onFocus,
  onBlur,
  onClear,
}: SearchBarProps) => {
  const router = useRouter();

  const { addError, addSuccess } = useToast();
  const supabase = createClient();

  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [suggestions, setSuggestions] = useState<SearchSuggestion[]>([]);
  const [trendingSearches] = useState(initialTrending);
  const [recentSearches, setRecentSearches] = useState<string[]>(initialRecent);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const [showTrendingState, setShowTrendingState] = useState(true);
  const [isFocused, setIsFocused] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const searchContainerRef = useRef<HTMLDivElement>(null);
  const debouncedQuery = useDebounce(query, 300);

  // Load recent searches from localStorage
  useEffect(() => {
    const stored = localStorage.getItem('ai-seeker-recent-searches');
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        setRecentSearches(parsed.slice(0, 5));
      } catch {
        // Ignore parse errors
      }
    }
  }, []);

  // Save recent searches to localStorage
  const saveRecentSearch = useCallback((searchTerm: string) => {
    if (!searchTerm.trim()) return;

    setRecentSearches(prev => {
      const filtered = prev.filter(item => item !== searchTerm);
      const updated = [searchTerm, ...filtered].slice(0, 5);
      localStorage.setItem('ai-seeker-recent-searches', JSON.stringify(updated));
      return updated;
    });
  }, []);

  // Fetch real suggestions from Supabase
  useEffect(() => {
    if (!debouncedQuery.trim()) {
      setShowTrendingState(true);
      setSuggestions([]);
      setIsLoading(false);
      return;
    }

    const fetchSuggestions = async () => {
      setIsLoading(true);
      setShowTrendingState(false);

      try {
        const queryLower = debouncedQuery.toLowerCase();
        const newSuggestions: SearchSuggestion[] = [];

        // 1. Search jobs
        const { data: jobsData } = await supabase
          .from('jobs')
          .select('id, title, slug')
          .ilike('title', `%${queryLower}%`)
          .eq('is_active', true)
          .limit(3);

        jobsData?.forEach((job: any) => {
          newSuggestions.push({
            id: `job-${job.id}`,
            type: 'job',
            label: job.title,
            icon: <Briefcase className="h-4 w-4" />,
            slug: job.slug,
          });
        });

        // 2. Search companies
        const { data: companiesData } = await supabase
          .from('companies')
          .select('id, name, slug')
          .ilike('name', `%${queryLower}%`)
          .limit(2);

        companiesData?.forEach((company: any) => {
          newSuggestions.push({
            id: `company-${company.id}`,
            type: 'company',
            label: company.name,
            icon: <Building2 className="h-4 w-4" />,
            slug: company.slug,
          });
        });

        // 3. Search categories
        const { data: categoriesData } = await supabase
          .from('categories')
          .select('id, name, slug')
          .ilike('name', `%${queryLower}%`)
          .eq('is_active', true)
          .limit(2);

        categoriesData?.forEach((cat: any) => {
          newSuggestions.push({
            id: `category-${cat.id}`,
            type: 'category',
            label: cat.name,
            icon: <Hash className="h-4 w-4" />,
            slug: cat.slug,
          });
        });

        // 4. If no results, add fallback suggestions
        if (newSuggestions.length === 0 && debouncedQuery.length > 1) {
          newSuggestions.push({
            id: 'fallback-1',
            type: 'job',
            label: `${debouncedQuery} AI Trainer`,
            icon: <Briefcase className="h-4 w-4" />,
          });
          newSuggestions.push({
            id: 'fallback-2',
            type: 'skill',
            label: `${debouncedQuery} Specialist`,
            icon: <Zap className="h-4 w-4" />,
          });
        }

        setSuggestions(newSuggestions.slice(0, 8));

      } catch (error: any) {
        console.error('Error fetching suggestions:', error);
        // Fallback to static suggestions
        const fallback: SearchSuggestion[] = [
          {
            id: 'fallback-1',
            type: 'job',
            label: `${debouncedQuery} AI Trainer`,
            icon: <Briefcase className="h-4 w-4" />,
          },
          {
            id: 'fallback-2',
            type: 'skill',
            label: `${debouncedQuery} Development`,
            icon: <Zap className="h-4 w-4" />,
          },
        ];
        setSuggestions(fallback);
      } finally {
        setIsLoading(false);
      }
    };

    fetchSuggestions();
  }, [debouncedQuery, supabase]);

  // Handle click outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
        setSelectedIndex(-1);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Handle keyboard navigation
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    const items = getDisplayItems();
    const maxIndex = items.length - 1;

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setSelectedIndex(prev => prev < maxIndex ? prev + 1 : 0);
        break;
      case 'ArrowUp':
        e.preventDefault();
        setSelectedIndex(prev => prev > 0 ? prev - 1 : maxIndex);
        break;
      case 'Enter':
        e.preventDefault();
        if (selectedIndex >= 0 && selectedIndex < items.length) {
          const selected = items[selectedIndex];
          if (typeof selected === 'object' && selected !== null && 'type' in selected) {
            handleSuggestionClick(selected as SearchSuggestion);
          } else {
            handleSearch(selected as string);
          }
        } else if (query.trim()) {
          handleSearch(query);
        }
        break;
      case 'Escape':
        setIsOpen(false);
        setSelectedIndex(-1);
        inputRef.current?.blur();
        break;
    }
  };

  const getDisplayItems = () => {
    if (suggestions.length > 0) {
      return suggestions;
    }
    if (showTrendingState) {
      return trendingSearches;
    }
    return [];
  };

  const handleSearch = (searchTerm: string) => {
    const trimmed = searchTerm.trim();
    if (!trimmed) return;

    saveRecentSearch(trimmed);
    setIsOpen(false);
    setSelectedIndex(-1);

    if (onSearch) {
      onSearch(trimmed);
    } else {
      router.push(`/jobs?search=${encodeURIComponent(trimmed)}`);
    }
  };

  const handleSuggestionClick = (suggestion: SearchSuggestion | string) => {
    if (typeof suggestion === 'string') {
      handleSearch(suggestion);
      return;
    }
    onSuggestionClick?.(suggestion);
    handleSearch(suggestion.label);
  };

  const handleVoiceSearch = () => {
    const SpeechRecognitionAPI = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognitionAPI) {
      addError('Voice search is not supported in your browser');
      return;
    }

    const recognition = new SpeechRecognitionAPI();
    recognition.lang = 'en-US';
    recognition.continuous = false;
    recognition.interimResults = false;

    setIsListening(true);

    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      setQuery(transcript);
      handleSearch(transcript);
      setIsListening(false);
    };

    recognition.onerror = () => {
      setIsListening(false);
      addError('Voice recognition failed. Please try again.');
    };
    recognition.onend = () => setIsListening(false);
    recognition.start();
  };

  const clearSearch = () => {
    setQuery('');
    setSuggestions([]);
    setShowTrendingState(true);
    inputRef.current?.focus();
    onClear?.();
  };

  const handleFocus = () => {
    setIsFocused(true);
    setIsOpen(true);
    onFocus?.();
  };

  const handleBlur = () => {
    setIsFocused(false);
    onBlur?.();
  };

  const renderSuggestion = (item: SearchSuggestion | string, index: number) => {
    if (typeof item === 'string') {
      return (
        <div
          key={`trending-${index}`}
          className={cn(
            'flex items-center justify-between px-4 py-3 cursor-pointer transition-all duration-200 rounded-xl mx-2 my-0.5',
            selectedIndex === index
              ? 'bg-primary/10 text-primary font-medium shadow-sm'
              : 'hover:bg-muted/60 text-foreground/80'
          )}
          onClick={() => handleSearch(item)}
          onMouseEnter={() => setSelectedIndex(index)}
        >
          <div className="flex items-center gap-3">
            <div className={cn(
              "p-2 rounded-lg transition-colors",
              selectedIndex === index ? "bg-primary/20 text-primary" : "bg-muted text-muted-foreground"
            )}>
              <TrendingUp className="h-4 w-4" />
            </div>
            <span className="text-sm">{item}</span>
          </div>
          <Badge variant="outline" className="text-xs text-muted-foreground border-border/60 bg-background/50">
            Trending
          </Badge>
        </div>
      );
    }

    return (
      <div
        key={item.id}
        className={cn(
          'flex items-center justify-between px-4 py-3 cursor-pointer transition-all duration-200 rounded-xl mx-2 my-0.5',
          selectedIndex === index
            ? 'bg-primary/10 text-primary font-medium shadow-sm'
            : 'hover:bg-muted/60 text-foreground/80'
        )}
        onClick={() => handleSuggestionClick(item)}
        onMouseEnter={() => setSelectedIndex(index)}
      >
        <div className="flex items-center gap-3 flex-1 min-w-0">
          <div className={cn(
            "p-2 rounded-lg transition-colors flex-shrink-0",
            selectedIndex === index ? "bg-primary/20 text-primary" : "bg-muted text-muted-foreground"
          )}>
            {item.icon}
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-sm truncate font-medium">{item.label}</div>
            {item.category && (
              <div className="text-xs text-muted-foreground/80">{item.category}</div>
            )}
          </div>
          {item.count && (
            <Badge variant="secondary" className="flex-shrink-0 bg-secondary/60 text-secondary-foreground text-[10px]">
              {item.count} jobs
            </Badge>
          )}
        </div>
      </div>
    );
  };

  const displayItems = getDisplayItems();

  if (loading) {
    return (
      <div className={cn('flex items-center gap-3', className)}>
        <Skeleton className="h-12 flex-1 rounded-2xl" />
        <Skeleton className="h-12 w-24 rounded-2xl" />
      </div>
    );
  }

  // Show recent searches when query is empty and not showing trending
  const showRecentSearches = !query && showRecent && recentSearches.length > 0;

  return (
    <div
      ref={searchContainerRef}
      className={cn(
        'relative w-full group',
        variant === 'hero' && 'max-w-3xl mx-auto',
        variant === 'compact' && 'max-w-sm',
        className
      )}
    >
      {/* Outer Glow Effect on Focus */}
      <div className={cn(
        'absolute -inset-0.5 rounded-[inherit] bg-gradient-to-r from-primary/50 via-purple-500/30 to-blue-500/50 opacity-0 transition-opacity duration-500 blur-sm pointer-events-none',
        isFocused && 'opacity-100'
      )} />

      {/* Main Search Bar Wrapper */}
      <div className={cn(
        'relative flex items-center w-full transition-all duration-300 z-10',
        VARIANT_STYLES[variant as keyof typeof VARIANT_STYLES] || VARIANT_STYLES.default,
        isFocused ? 'ring-2 ring-primary/40 shadow-xl shadow-primary/10' : 'hover:border-primary/40',
        ROUNDED_STYLES[rounded as keyof typeof ROUNDED_STYLES] || ROUNDED_STYLES.default,
        fullWidth && 'w-full'
      )}>
        {/* Search Icon */}
        <div className="flex-shrink-0 pl-4">
          <Search className={cn(
            'transition-colors duration-300',
            isFocused ? 'text-primary scale-110' : 'text-muted-foreground',
            size === 'sm' ? 'h-4 w-4' : size === 'lg' ? 'h-5 w-5' : 'h-4 w-4'
          )} />
        </div>

        {/* Input Field */}
        <input
          ref={inputRef}
          type="text"
          placeholder={placeholder}
          value={query}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
            setQuery(e.target.value);
            setIsOpen(true);
            setSelectedIndex(-1);
          }}
          onFocus={handleFocus}
          onBlur={handleBlur}
          onKeyDown={handleKeyDown}
          autoFocus={autoFocus}
          disabled={disabled}
          className={cn(
            'flex-1 bg-transparent outline-none px-3 font-medium text-foreground',
            'placeholder:text-muted-foreground/60',
            SIZE_STYLES[size as keyof typeof SIZE_STYLES] || SIZE_STYLES.default,
            disabled && 'opacity-50 cursor-not-allowed'
          )}
          aria-label="Search"
          aria-expanded={isOpen}
          aria-autocomplete="list"
          role="combobox"
        />

        {/* Voice Search Button */}
        {showVoiceSearch && (
          <button
            onClick={handleVoiceSearch}
            className={cn(
              'p-2.5 mx-1 rounded-xl transition-all duration-300',
              isListening
                ? 'text-primary bg-primary/20 animate-pulse ring-2 ring-primary/50'
                : 'text-muted-foreground hover:text-foreground hover:bg-muted/80'
            )}
            aria-label="Voice search"
            disabled={disabled || isListening}
            title="Search by voice"
          >
            {isListening ? (
              <Loader2 className={cn('animate-spin', size === 'sm' ? 'h-4 w-4' : size === 'lg' ? 'h-5 w-5' : 'h-4 w-4')} />
            ) : (
              <Mic className={cn(size === 'sm' ? 'h-4 w-4' : size === 'lg' ? 'h-5 w-5' : 'h-4 w-4')} />
            )}
          </button>
        )}

        {/* Clear Button */}
        {query && (
          <button
            onClick={clearSearch}
            className="p-2 mr-1 rounded-xl text-muted-foreground hover:text-foreground hover:bg-muted/80 transition-all duration-200"
            aria-label="Clear search"
          >
            <X className={cn(size === 'sm' ? 'h-4 w-4' : size === 'lg' ? 'h-5 w-5' : 'h-4 w-4')} />
          </button>
        )}

        {/* Search Submit Button */}
        {variant !== 'minimal' && (
          <Button
            onClick={() => handleSearch(query)}
            className={cn(
              'flex-shrink-0 mr-1.5 rounded-xl font-medium shadow-md transition-all duration-300 hover:shadow-primary/25 hover:scale-[1.02] active:scale-[0.98]',
              variant === 'hero' ? 'h-11 px-6 bg-gradient-to-r from-primary to-purple-600 text-white' :
                size === 'sm' ? 'h-7 px-3 text-xs' :
                  size === 'lg' ? 'h-12 px-7' : 'h-9 px-5'
            )}
            aria-label="Search jobs"
            disabled={disabled}
          >
            <Search className={cn('mr-2', size === 'sm' ? 'h-3 w-3' : size === 'lg' ? 'h-4 w-4' : 'h-3.5 w-3.5')} />
            <span>Search</span>
          </Button>
        )}
      </div>

      {/* Glassmorphic Dropdown Suggestions */}
      {isOpen && showSuggestions && (
        <div
          ref={dropdownRef}
          className={cn(
            'absolute top-full left-0 right-0 mt-3',
            'bg-background/85 dark:bg-slate-950/85 backdrop-blur-2xl',
            'rounded-2xl border border-white/20 dark:border-white/10',
            'shadow-2xl shadow-black/15 dark:shadow-black/50 overflow-hidden',
            'transition-all duration-300 z-50',
            'animate-in slide-in-from-top-3 fade-in duration-300'
          )}
        >
          {/* Recent Searches Section */}
          {showRecentSearches && (
            <div className="border-b border-border/50 p-2">
              <div className="flex items-center justify-between px-3 py-1.5">
                <span className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
                  <Clock className="h-3 w-3 text-primary" />
                  Recent Searches
                </span>
                <button
                  onClick={() => {
                    setRecentSearches([]);
                    localStorage.removeItem('ai-seeker-recent-searches');
                  }}
                  className="text-xs text-muted-foreground hover:text-primary transition-colors"
                >
                  Clear all
                </button>
              </div>
              <div className="mt-1 space-y-0.5">
                {recentSearches.map((search, index) => (
                  <div
                    key={`recent-${index}`}
                    className="flex items-center justify-between px-3 py-2.5 cursor-pointer hover:bg-muted/60 rounded-xl transition-all duration-150 group/item"
                    onClick={() => handleSearch(search)}
                    onMouseEnter={() => setSelectedIndex(index + displayItems.length)}
                  >
                    <div className="flex items-center gap-2.5">
                      <Clock className="h-3.5 w-3.5 text-muted-foreground group-hover/item:text-primary transition-colors" />
                      <span className="text-sm font-medium text-foreground/90">{search}</span>
                    </div>
                    <ArrowRight className="h-3.5 w-3.5 text-muted-foreground opacity-0 group-hover/item:opacity-100 transition-opacity" />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Trending / Filtered Suggestions Section */}
          {displayItems.length > 0 && (
            <div className="p-2">
              {!query && showTrending && (
                <div className="px-3 py-1.5 mb-1">
                  <span className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
                    <Sparkles className="h-3 w-3 text-primary" />
                    Trending Searches
                  </span>
                </div>
              )}
              <div className="max-h-[300px] overflow-y-auto space-y-0.5 pr-1 custom-scrollbar">
                {displayItems.map((item, index) => renderSuggestion(item, index))}
              </div>
            </div>
          )}

          {/* Loading State */}
          {isLoading && (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-5 w-5 animate-spin text-primary" />
              <span className="ml-2 text-sm text-muted-foreground font-medium">Searching opportunities...</span>
            </div>
          )}

          {/* Empty State */}
          {!isLoading && query && displayItems.length === 0 && (
            <div className="text-center py-10 px-4">
              <div className="w-12 h-12 mx-auto rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center mb-3">
                <Search className="h-5 w-5 text-primary" />
              </div>
              <p className="text-sm font-medium text-foreground">
                No matches found for &ldquo;<span className="text-primary">{query}</span>&rdquo;
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                Try checking for typos or searching with broader tech keywords
              </p>
            </div>
          )}

          {/* Dropdown Footer */}
          <div className="border-t border-border/50 px-4 py-2.5 bg-muted/30 backdrop-blur-md flex items-center justify-between text-xs text-muted-foreground">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center justify-center w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="font-medium text-foreground/80">AI Job Matcher Active</span>
            </div>
            <div className="hidden sm:flex items-center gap-2.5">
              <kbd className="px-1.5 py-0.5 bg-background/80 border border-border/60 rounded-md text-[10px] font-mono shadow-sm">↑↓</kbd>
              <span>Navigate</span>
              <kbd className="px-1.5 py-0.5 bg-background/80 border border-border/60 rounded-md text-[10px] font-mono shadow-sm">Enter</kbd>
              <span>Select</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// Add TypeScript declarations for Speech Recognition API
declare global {
  interface Window {
    SpeechRecognition: any;
    webkitSpeechRecognition: any;
  }
}

export default SearchBar;