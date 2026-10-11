// app/components/jobs/job-search.tsx

'use client';

import { useState, useEffect, useRef, useCallback, forwardRef, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import {
  Search,
  X,
  TrendingUp,
  Clock,
  Briefcase,
  Sparkles,
  Mic,
  Loader2,
  Hash,
  Zap,
  Building2,
  Star,
  Globe,
  BadgeCheck,
  ArrowUp,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils/cn';
import { useDebounce } from '@/lib/hooks/use-debounce';
import { createClient } from '@/lib/supabase/client';
import { useToast } from '@/providers/toast-provider';
import { ErrorBoundary } from '@/components/shared/error-boundary';

// =============================================
// TYPES
// =============================================

interface SearchSuggestion {
  id: string;
  type: 'job' | 'category' | 'company' | 'skill' | 'trending' | 'location';
  label: string;
  icon?: React.ReactNode;
  count?: number;
  category?: string;
  slug?: string;
  description?: string;
}

interface JobSearchProps {
  placeholder?: string;
  className?: string;
  onSearch?: (query: string) => void;
  autoFocus?: boolean;
  variant?: 'default' | 'hero' | 'compact';
  suggestions?: SearchSuggestion[];
  trendingSearches?: string[];
  recentSearches?: string[];
  showCategories?: boolean;
  showCompanies?: boolean;
  showSkills?: boolean;
  showLocations?: boolean;
  maxSuggestions?: number;
  value?: string;
}

// =============================================
// COMPONENT
// =============================================

const JobSearchContent = forwardRef<HTMLInputElement, JobSearchProps>(({
  placeholder = 'Search by role, skill, domain, or platform...',
  className,
  onSearch,
  autoFocus = false,
  variant = 'default',
  trendingSearches: initialTrending = [
    'AI Training',
    'Data Annotation',
    'Prompt Engineering',
    'LLM Evaluation',
    'Python Coding',
    'Alignerr',
    'Outlier',
    'Mercor'
  ],
  recentSearches: initialRecent = [],
  showCategories = true,
  showCompanies = true,
  showSkills = true,
  showLocations = true,
  maxSuggestions = 8,
  value: externalValue = '',
}, ref) => {
  const router = useRouter();
  const { addError } = useToast();
  const supabase = createClient();

  const [query, setQuery] = useState(externalValue);
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [suggestions, setSuggestions] = useState<SearchSuggestion[]>([]);
  const [trendingSearches] = useState(initialTrending);
  const [recentSearches, setRecentSearches] = useState<string[]>(initialRecent);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const [showTrending, setShowTrending] = useState(true);
  const [isFocused, setIsFocused] = useState(false);

  const internalRef = useRef<HTMLInputElement>(null);
  const searchContainerRef = useRef<HTMLDivElement>(null);
  const debouncedQuery = useDebounce(query, 300);

  const setRefs = useCallback((element: HTMLInputElement | null) => {
    internalRef.current = element;
    if (typeof ref === 'function') {
      ref(element);
    } else if (ref) {
      ref.current = element;
    }
  }, [ref]);

  useEffect(() => {
    if (externalValue !== undefined) {
      setQuery(externalValue);
    }
  }, [externalValue]);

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

  const saveRecentSearch = useCallback((searchTerm: string) => {
    if (!searchTerm.trim()) return;

    setRecentSearches(prev => {
      const filtered = prev.filter(item => item !== searchTerm);
      const updated = [searchTerm, ...filtered].slice(0, 5);
      localStorage.setItem('ai-seeker-recent-searches', JSON.stringify(updated));
      return updated;
    });
  }, []);

  useEffect(() => {
    if (!debouncedQuery.trim()) {
      setShowTrending(true);
      setSuggestions([]);
      setIsLoading(false);
      return;
    }

    const fetchSuggestions = async () => {
      setIsLoading(true);
      setShowTrending(false);

      try {
        const queryLower = debouncedQuery.toLowerCase();
        const newSuggestions: SearchSuggestion[] = [];

        const { data: jobsData, error: jobsError } = await supabase
          .from('jobs')
          .select('id, title, slug, company_id, companies(name, slug), is_featured, is_urgent')
          .or(`title.ilike.%${queryLower}%,description.ilike.%${queryLower}%`)
          .eq('is_active', true)
          .order('is_featured', { ascending: false })
          .limit(4);

        if (!jobsError && jobsData) {
          jobsData.forEach((job: any) => {
            newSuggestions.push({
              id: `job-${job.id}`,
              type: 'job',
              label: job.title,
              icon: job.is_featured ? <Star className="h-4 w-4 text-amber-500 fill-amber-500" /> : <Briefcase className="h-4 w-4 text-blue-600" />,
              category: job.companies?.name || 'Partner Company',
              slug: job.slug,
              description: job.is_urgent ? '🚀 Urgent' : undefined,
            });
          });
        }

        if (showCategories) {
          const { data: categoriesData, error: categoriesError } = await supabase
            .from('categories')
            .select('id, name, slug, icon')
            .ilike('name', `%${queryLower}%`)
            .eq('is_active', true)
            .limit(2);

          if (!categoriesError && categoriesData) {
            categoriesData.forEach((cat: any) => {
              newSuggestions.push({
                id: `category-${cat.id}`,
                type: 'category',
                label: cat.name,
                icon: cat.icon || <Hash className="h-4 w-4 text-blue-600" />,
                category: 'Category',
                slug: cat.slug,
              });
            });
          }
        }

        if (showCompanies) {
          const { data: companiesData, error: companiesError } = await supabase
            .from('companies')
            .select('id, name, slug, logo_url, is_verified')
            .ilike('name', `%${queryLower}%`)
            .limit(2);

          if (!companiesError && companiesData) {
            companiesData.forEach((comp: any) => {
              newSuggestions.push({
                id: `company-${comp.id}`,
                type: 'company',
                label: comp.name,
                icon: comp.is_verified ? <BadgeCheck className="h-4 w-4 text-emerald-600" /> : <Building2 className="h-4 w-4 text-blue-600" />,
                category: comp.is_verified ? 'Verified Company' : 'Company',
                slug: comp.slug,
              });
            });
          }
        }

        const uniqueSuggestions = new Set<string>();
        const deduped = newSuggestions.filter(item => {
          const key = `${item.type}-${item.label}`;
          if (uniqueSuggestions.has(key)) return false;
          uniqueSuggestions.add(key);
          return true;
        });

        if (deduped.length === 0 && debouncedQuery.length > 1) {
          deduped.push({
            id: 'fallback-1',
            type: 'job',
            label: `${debouncedQuery} Specialist`,
            icon: <Briefcase className="h-4 w-4 text-blue-600" />,
            category: 'Suggested Role',
          });
        }

        setSuggestions(deduped.slice(0, maxSuggestions));
      } catch (error) {
        console.error('Error fetching suggestions:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchSuggestions();
  }, [debouncedQuery, supabase, showCategories, showCompanies, showSkills, showLocations, maxSuggestions]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
        setSelectedIndex(-1);
        setIsFocused(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const displayItems = useMemo(() => {
    if (suggestions.length > 0) return suggestions;
    if (showTrending) return trendingSearches;
    return [];
  }, [suggestions, showTrending, trendingSearches]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    const items = displayItems;
    const maxIndex = items.length - 1;

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setSelectedIndex(prev => (prev < maxIndex ? prev + 1 : 0));
        break;
      case 'ArrowUp':
        e.preventDefault();
        setSelectedIndex(prev => (prev > 0 ? prev - 1 : maxIndex));
        break;
      case 'Enter':
        e.preventDefault();
        if (selectedIndex >= 0 && selectedIndex < items.length) {
          const selected = items[selectedIndex];
          if (typeof selected === 'object' && 'label' in selected) {
            handleSuggestionClick(selected);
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
        internalRef.current?.blur();
        break;
    }
  };

  const handleSearch = (searchTerm: string) => {
    const trimmed = searchTerm.trim();
    if (!trimmed) return;

    saveRecentSearch(trimmed);
    setIsOpen(false);
    setSelectedIndex(-1);
    setIsFocused(false);

    if (onSearch) {
      onSearch(trimmed);
    } else {
      router.push(`/jobs?q=${encodeURIComponent(trimmed)}`);
    }
  };

  const handleSuggestionClick = (suggestion: SearchSuggestion | string) => {
    if (typeof suggestion === 'string') {
      handleSearch(suggestion);
      return;
    }

    if (suggestion.type === 'job' && suggestion.slug) {
      router.push(`/jobs/${suggestion.slug}`);
      setIsOpen(false);
      return;
    }

    if (suggestion.type === 'category' && suggestion.slug) {
      router.push(`/jobs?category=${suggestion.slug}`);
      setIsOpen(false);
      return;
    }

    if (suggestion.type === 'company' && suggestion.slug) {
      router.push(`/companies/${suggestion.slug}`);
      setIsOpen(false);
      return;
    }

    handleSearch(suggestion.label);
  };

  const handleVoiceSearch = () => {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      addError('Voice search is not supported in your browser');
      return;
    }

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    const recognition = new SpeechRecognition();

    recognition.lang = 'en-US';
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
    setShowTrending(true);
    internalRef.current?.focus();
    if (onSearch) onSearch('');
  };

  const renderSuggestion = (item: SearchSuggestion | string, index: number) => {
    const isSelected = selectedIndex === index;

    if (typeof item === 'string') {
      return (
        <div
          key={`trending-${index}`}
          className={cn(
            'flex items-center justify-between px-4 py-3 mx-2 rounded-xl cursor-pointer transition-all',
            isSelected ? 'bg-blue-600 text-white shadow-sm font-semibold' : 'hover:bg-blue-50 text-gray-700'
          )}
          onClick={() => handleSearch(item)}
          onMouseEnter={() => setSelectedIndex(index)}
        >
          <div className="flex items-center gap-3">
            <div className={cn('p-2 rounded-lg transition-colors', isSelected ? 'bg-blue-700 text-white' : 'bg-blue-50 text-blue-600')}>
              <TrendingUp className="h-4 w-4" />
            </div>
            <span className="text-sm font-medium">{item}</span>
          </div>
          <Badge className="text-[10px] bg-amber-50 text-amber-700 border-amber-200 font-bold px-2 py-0.5">
            Trending
          </Badge>
        </div>
      );
    }

    return (
      <div
        key={item.id}
        className={cn(
          'flex items-center justify-between px-4 py-3 mx-2 rounded-xl cursor-pointer transition-all',
          isSelected ? 'bg-blue-600 text-white shadow-sm font-semibold' : 'hover:bg-blue-50 text-gray-700'
        )}
        onClick={() => handleSuggestionClick(item)}
        onMouseEnter={() => setSelectedIndex(index)}
      >
        <div className="flex items-center gap-3.5 flex-1 min-w-0">
          <div className={cn('p-2 rounded-lg shrink-0 transition-colors', isSelected ? 'bg-blue-700 text-white' : 'bg-blue-50 text-blue-600')}>
            {item.icon}
          </div>
          <div className="flex-1 min-w-0">
            <div className={cn("text-sm truncate font-bold tracking-tight", isSelected ? 'text-white' : 'text-gray-900')}>{item.label}</div>
            {item.category && (
              <div className={cn("text-xs flex items-center gap-1.5 mt-0.5 font-medium", isSelected ? 'text-blue-100' : 'text-gray-500')}>
                <span className="truncate">{item.category}</span>
                {item.description && <span className={cn("text-[11px] font-bold", isSelected ? 'text-amber-200' : 'text-amber-600')}>{item.description}</span>}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  const showRecent = !query && recentSearches.length > 0 && !showTrending;

  return (
    <div
      ref={searchContainerRef}
      className={cn(
        'relative w-full',
        variant === 'hero' && 'max-w-4xl mx-auto',
        variant === 'compact' && 'max-w-sm',
        className
      )}
    >
      {/* Enterprise Blue & White Search Bar Wrapper */}
      <div
        className={cn(
          'relative flex items-center w-full rounded-2xl transition-all duration-300 overflow-hidden bg-white border shadow-sm',
          isOpen || isFocused
            ? 'border-blue-600 ring-4 ring-blue-600/10 shadow-md'
            : 'border-blue-200 hover:border-blue-400 hover:shadow-md',
          variant === 'hero' && 'p-1.5 sm:p-2'
        )}
      >
        <div className="shrink-0 pl-4 pr-2">
          <Search className={cn('h-5 w-5 transition-colors', isOpen || isFocused ? 'text-blue-600' : 'text-gray-400')} />
        </div>

        <input
          ref={setRefs}
          type="text"
          placeholder={placeholder}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setIsOpen(true);
            setSelectedIndex(-1);
          }}
          onFocus={() => {
            setIsOpen(true);
            setIsFocused(true);
          }}
          onBlur={() => setIsFocused(false)}
          onKeyDown={handleKeyDown}
          autoFocus={autoFocus}
          className={cn(
            'flex-1 min-w-0 bg-transparent px-2 text-gray-900 outline-none border-none focus:ring-0',
            'placeholder:text-gray-400 text-sm sm:text-base font-medium tracking-tight',
            variant === 'hero' && 'py-3 sm:py-3.5'
          )}
          aria-label="Search for AI jobs"
          aria-expanded={isOpen}
          role="combobox"
        />

        <div className="flex items-center gap-1 shrink-0 pr-1">
          <button
            type="button"
            onClick={handleVoiceSearch}
            className={cn(
              'p-2.5 rounded-xl transition-all',
              isListening ? 'text-blue-600 bg-blue-50 animate-pulse' : 'text-gray-400 hover:text-gray-900 hover:bg-blue-50'
            )}
            title="Voice Search"
          >
            {isListening ? <Loader2 className="h-4 w-4 animate-spin text-blue-600" /> : <Mic className="h-4 w-4" />}
          </button>

          {query && (
            <button
              type="button"
              onClick={clearSearch}
              className="p-2.5 rounded-xl text-gray-400 hover:text-gray-900 hover:bg-blue-50 transition-all"
            >
              <X className="h-4 w-4" />
            </button>
          )}

          <Button
            onClick={() => handleSearch(query)}
            className={cn(
              'rounded-xl font-bold transition-all shrink-0 bg-blue-600 hover:bg-blue-700 text-white shadow-sm',
              variant === 'hero' ? 'h-10 px-5 sm:h-12 sm:px-7 text-sm sm:text-base' : 'h-9 px-4 text-xs'
            )}
          >
            <Search className="h-4 w-4 mr-1.5 hidden sm:inline" />
            <span>Search</span>
          </Button>
        </div>
      </div>

      {/* Suggestion Dropdown */}
      {isOpen && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-blue-100 rounded-2xl shadow-xl overflow-hidden z-50 animate-in fade-in-50 duration-200">
          {showRecent && (
            <div className="border-b border-blue-50 pb-2">
              <div className="flex items-center justify-between px-5 pt-3 pb-1">
                <span className="text-[10px] font-black uppercase tracking-wider text-gray-400">Recent Searches</span>
                <button
                  type="button"
                  onClick={() => {
                    setRecentSearches([]);
                    localStorage.removeItem('ai-seeker-recent-searches');
                  }}
                  className="text-xs font-bold text-blue-600 hover:underline"
                >
                  Clear all
                </button>
              </div>
              <div className="space-y-1">
                {recentSearches.map((search, index) => (
                  <div
                    key={`recent-${index}`}
                    className="flex items-center gap-3 px-4 py-2 mx-2 rounded-xl cursor-pointer hover:bg-blue-50 text-gray-700 font-medium text-sm"
                    onClick={() => handleSearch(search)}
                  >
                    <Clock className="h-4 w-4 text-gray-400" />
                    <span>{search}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {displayItems.length > 0 && (
            <div className="py-2">
              {!query && showTrending && (
                <div className="px-5 pb-2 pt-1">
                  <span className="text-[10px] font-black uppercase tracking-wider text-gray-400 flex items-center gap-1.5">
                    <Sparkles className="h-3.5 w-3.5 text-blue-600" /> Trending Searches
                  </span>
                </div>
              )}
              <div className="max-h-[320px] overflow-y-auto space-y-1">
                {displayItems.map((item, index) => renderSuggestion(item, index))}
              </div>
            </div>
          )}

          {isLoading && (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-5 w-5 animate-spin text-blue-600" />
              <span className="ml-2 text-xs font-bold text-gray-500">Searching jobs...</span>
            </div>
          )}

          {!isLoading && query && displayItems.length === 0 && (
            <div className="text-center py-8 px-4">
              <p className="text-sm font-bold text-gray-900">No active roles found for "{query}"</p>
              <p className="text-xs text-gray-500 mt-1">Try keywords like Python, AI Training, or React.</p>
            </div>
          )}

          <div className="border-t border-blue-50 px-4 py-2.5 bg-blue-50/40 flex items-center justify-between text-[11px] text-gray-500 font-medium">
            <span className="font-bold text-blue-600">AI Seeker Search</span>
            <div className="hidden sm:flex items-center gap-2">
              <span>↑↓ Navigate</span>
              <span>↵ Select</span>
              <span>Esc Close</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
});

JobSearchContent.displayName = 'JobSearchContent';

export const JobSearch = forwardRef<HTMLInputElement, JobSearchProps>((props, ref) => {
  return (
    <ErrorBoundary variant="compact" showReport={true} onError={(error) => console.error('JobSearch error:', error)}>
      <JobSearchContent {...props} ref={ref} />
    </ErrorBoundary>
  );
});

JobSearch.displayName = 'JobSearch';

export default JobSearch;
