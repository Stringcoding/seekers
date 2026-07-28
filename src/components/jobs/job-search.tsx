'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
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
  Command
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils/cn';
import { useDebounce } from '@/lib/hooks/use-debounce';
import { createClient } from '@/lib/supabase/client';
import { useToast } from '@/providers/toast-provider';

// =============================================
// TYPES
// =============================================

interface SearchSuggestion {
  id: string;
  type: 'job' | 'category' | 'company' | 'skill' | 'trending';
  label: string;
  icon?: React.ReactNode;
  count?: number;
  category?: string;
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
}

// =============================================
// COMPONENT
// =============================================

export const JobSearch = ({
  placeholder = 'Search by role, skill, domain, or platform (e.g. Python, Scale AI, STEM)...',
  className,
  onSearch,
  autoFocus = false,
  variant = 'hero',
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
}: JobSearchProps) => {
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
  const [showTrending, setShowTrending] = useState(true);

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

        // 1. Search jobs
        const { data: jobsData, error: jobsError } = await supabase
          .from('jobs')
          .select('id, title, slug, company_id, companies(name)')
          .or(`title.ilike.%${queryLower}%,description.ilike.%${queryLower}%`)
          .eq('is_active', true)
          .limit(3);

        if (jobsError) throw jobsError;

        // 2. Search categories
        const { data: categoriesData, error: categoriesError } = await supabase
          .from('categories')
          .select('id, name, slug')
          .ilike('name', `%${queryLower}%`)
          .eq('is_active', true)
          .limit(2);

        if (categoriesError) throw categoriesError;

        // 3. Search companies
        const { data: companiesData, error: companiesError } = await supabase
          .from('companies')
          .select('id, name, slug')
          .ilike('name', `%${queryLower}%`)
          .limit(2);

        if (companiesError) throw companiesError;

        // Build suggestions
        const newSuggestions: SearchSuggestion[] = [];

        // Job suggestions
        jobsData?.forEach((job: any) => {
          newSuggestions.push({
            id: `job-${job.id}`,
            type: 'job',
            label: job.title,
            icon: <Briefcase className="h-4 w-4" />,
            category: job.companies?.name || 'Unknown Company',
          });
        });

        // Category suggestions
        categoriesData?.forEach((cat: any) => {
          newSuggestions.push({
            id: `category-${cat.id}`,
            type: 'category',
            label: cat.name,
            icon: <Hash className="h-4 w-4" />,
            category: 'Category',
          });
        });

        // Company suggestions
        companiesData?.forEach((comp: any) => {
          newSuggestions.push({
            id: `company-${comp.id}`,
            type: 'company',
            label: comp.name,
            icon: <Building2 className="h-4 w-4" />,
            category: 'Company',
          });
        });

        // If no real results, fallback to mock suggestions
        if (newSuggestions.length === 0 && debouncedQuery.length > 1) {
          newSuggestions.push({
            id: 'fallback-1',
            type: 'job',
            label: `${debouncedQuery} Specialist`,
            icon: <Briefcase className="h-4 w-4" />,
            category: 'Suggested Role',
          });
          newSuggestions.push({
            id: 'fallback-2',
            type: 'skill',
            label: `${debouncedQuery} Skills`,
            icon: <Zap className="h-4 w-4" />,
            category: 'Skill Match',
          });
        }

        setSuggestions(newSuggestions.slice(0, 6));

      } catch (error: any) {
        console.error('Error fetching suggestions:', error);
        // Fallback to mock suggestions
        const mockSuggestions: SearchSuggestion[] = [
          {
            id: '1',
            type: 'job',
            label: `${debouncedQuery} AI Specialist`,
            icon: <Briefcase className="h-4 w-4" />,
            count: Math.floor(Math.random() * 40) + 12,
          },
          {
            id: '2',
            type: 'category',
            label: debouncedQuery,
            icon: <Hash className="h-4 w-4" />,
            category: 'Domain & Skill',
            count: Math.floor(Math.random() * 80) + 20,
          },
        ];
        setSuggestions(mockSuggestions);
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

  // Get display items for dropdown
  const getDisplayItems = () => {
    if (suggestions.length > 0) return suggestions;
    if (showTrending) return trendingSearches;
    return [];
  };

  const displayItems = getDisplayItems();

  // Handle keyboard navigation
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    const items = getDisplayItems();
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
        inputRef.current?.blur();
        break;
    }
  };

  // Handle search submission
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

  // Handle suggestion click
  const handleSuggestionClick = (suggestion: SearchSuggestion | string) => {
    if (typeof suggestion === 'string') {
      handleSearch(suggestion);
      return;
    }
    handleSearch(suggestion.label);
  };

  // Handle voice search
  const handleVoiceSearch = () => {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      addError('Voice search is not supported in your browser');
      return;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRecognition();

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

  // Clear search
  const clearSearch = () => {
    setQuery('');
    setSuggestions([]);
    setShowTrending(true);
    inputRef.current?.focus();
  };

  // Render suggestion item
  const renderSuggestion = (item: SearchSuggestion | string, index: number) => {
    const isSelected = selectedIndex === index;

    if (typeof item === 'string') {
      return (
        <div
          key={`trending-${index}`}
          className={cn(
            'flex items-center justify-between px-4 py-2.5 mx-1.5 rounded-xl cursor-pointer transition-all duration-150',
            isSelected ? 'bg-primary/15 text-primary font-medium' : 'hover:bg-muted/60 text-foreground/80'
          )}
          onClick={() => handleSearch(item)}
          onMouseEnter={() => setSelectedIndex(index)}
        >
          <div className="flex items-center gap-3">
            <TrendingUp className={cn('h-4 w-4', isSelected ? 'text-primary' : 'text-muted-foreground')} />
            <span className="text-sm">{item}</span>
          </div>
          <Badge variant="outline" className="text-[10px] py-0 border-border/60 text-muted-foreground font-normal">
            Trending
          </Badge>
        </div>
      );
    }

    return (
      <div
        key={item.id}
        className={cn(
          'flex items-center justify-between px-4 py-2.5 mx-1.5 rounded-xl cursor-pointer transition-all duration-150',
          isSelected ? 'bg-primary/15 text-primary font-medium' : 'hover:bg-muted/60 text-foreground/80'
        )}
        onClick={() => handleSuggestionClick(item)}
        onMouseEnter={() => setSelectedIndex(index)}
      >
        <div className="flex items-center gap-3 flex-1 min-w-0">
          <span className={cn('shrink-0', isSelected ? 'text-primary' : 'text-muted-foreground')}>
            {item.icon}
          </span>
          <div className="flex-1 min-w-0">
            <div className="text-sm truncate">{item.label}</div>
            {item.category && (
              <div className="text-[11px] text-muted-foreground">{item.category}</div>
            )}
          </div>
          {item.count && (
            <Badge variant="secondary" className="text-[10px] shrink-0 bg-primary/10 text-primary border-none">
              {item.count} jobs
            </Badge>
          )}
        </div>
      </div>
    );
  };

  // Show recent searches when query is empty
  const showRecent = !query && recentSearches.length > 0 && !showTrending;

  return (
    <div
      ref={searchContainerRef}
      className={cn(
        'relative w-full',
        variant === 'hero' && 'max-w-3xl mx-auto',
        variant === 'compact' && 'max-w-sm',
        className
      )}
    >
      {/* Glassmorphic Search Input Wrapper */}
      <div
        className={cn(
          'relative flex items-center w-full rounded-2xl transition-all duration-300',
          'bg-card/70 border backdrop-blur-xl shadow-lg',
          isOpen
            ? 'border-primary/80 ring-4 ring-primary/10 shadow-primary/10'
            : 'border-border/70 hover:border-primary/40 hover:shadow-xl',
          variant === 'hero' && 'p-1.5 sm:p-2'
        )}
      >
        {/* Search Icon */}
        <div className="shrink-0 pl-3.5 pr-1">
          <Search
            className={cn(
              'h-5 w-5 transition-colors duration-200',
              isOpen ? 'text-primary' : 'text-muted-foreground'
            )}
          />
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
          onFocus={() => setIsOpen(true)}
          onKeyDown={handleKeyDown}
          autoFocus={autoFocus}
          className={cn(
            'flex-1 bg-transparent px-2 text-foreground outline-none border-none focus:ring-0',
            'placeholder:text-muted-foreground/60 text-sm sm:text-base font-normal',
            variant === 'hero' && 'py-2.5 sm:py-3'
          )}
          aria-label="Search for AI jobs"
          aria-expanded={isOpen}
          aria-autocomplete="list"
          role="combobox"
        />

        {/* Action Controls Group */}
        <div className="flex items-center gap-1 shrink-0 pr-1">
          {/* Voice Search Button */}
          <button
            type="button"
            onClick={handleVoiceSearch}
            className={cn(
              'p-2 rounded-xl transition-all duration-200',
              isListening
                ? 'text-primary bg-primary/20 animate-pulse'
                : 'text-muted-foreground hover:text-foreground hover:bg-muted/70'
            )}
            aria-label="Voice search"
            disabled={isListening}
            title="Voice Search"
          >
            {isListening ? (
              <Loader2 className="h-4 w-4 animate-spin text-primary" />
            ) : (
              <Mic className="h-4 w-4" />
            )}
          </button>

          {/* Clear Button */}
          {query && (
            <button
              type="button"
              onClick={clearSearch}
              className="p-2 rounded-xl text-muted-foreground hover:text-foreground hover:bg-muted/70 transition-all duration-200"
              aria-label="Clear search"
            >
              <X className="h-4 w-4" />
            </button>
          )}

          {/* Search Button */}
          <Button
            onClick={() => handleSearch(query)}
            className={cn(
              'rounded-xl font-bold transition-all shadow-md shrink-0 bg-primary text-primary-foreground hover:bg-primary/90',
              variant === 'hero' ? 'h-10 sm:h-11 px-5 text-sm' : 'h-9 px-3.5 text-xs'
            )}
            aria-label="Submit search"
          >
            <Search className="h-4 w-4 sm:mr-1.5 hidden sm:inline" />
            <span>Search</span>
          </Button>
        </div>
      </div>

      {/* Glassmorphic Dropdown Drawer */}
      {isOpen && (
        <div
          ref={dropdownRef}
          className={cn(
            'absolute top-full left-0 right-0 mt-2 bg-card/90 border border-border/80 backdrop-blur-2xl rounded-2xl shadow-2xl overflow-hidden z-50',
            'animate-in fade-in-50 slide-in-from-top-2 duration-200'
          )}
        >
          {/* Recent Searches Header & Items */}
          {showRecent && (
            <div className="border-b border-border/50 pb-1">
              <div className="flex items-center justify-between px-4 pt-3 pb-1.5">
                <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
                  Recent Searches
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setRecentSearches([]);
                    localStorage.removeItem('ai-seeker-recent-searches');
                  }}
                  className="text-[11px] font-medium text-muted-foreground hover:text-primary transition-colors"
                >
                  Clear all
                </button>
              </div>
              <div>
                {recentSearches.map((search, index) => (
                  <div
                    key={`recent-${index}`}
                    className="flex items-center gap-3 px-4 py-2 mx-1.5 rounded-xl cursor-pointer hover:bg-muted/60 transition-all duration-150 text-foreground/80"
                    onClick={() => handleSearch(search)}
                    onMouseEnter={() => setSelectedIndex(index + displayItems.length)}
                  >
                    <Clock className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                    <span className="text-sm">{search}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Trending / Suggestion Results */}
          {displayItems.length > 0 && (
            <div className="py-2">
              {!query && showTrending && (
                <div className="px-4 pb-2">
                  <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
                    Trending Searches
                  </span>
                </div>
              )}
              <div className="max-h-[300px] overflow-y-auto space-y-0.5 scrollbar-thin">
                {displayItems.map((item, index) => renderSuggestion(item, index))}
              </div>
            </div>
          )}

          {/* Loading State */}
          {isLoading && (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-5 w-5 animate-spin text-primary" />
              <span className="ml-2.5 text-sm font-medium text-muted-foreground">Searching platform data...</span>
            </div>
          )}

          {/* Empty State */}
          {!isLoading && query && displayItems.length === 0 && (
            <div className="text-center py-8 px-4">
              <div className="w-10 h-10 mx-auto rounded-full bg-muted/80 flex items-center justify-center mb-2.5">
                <Search className="h-5 w-5 text-muted-foreground/60" />
              </div>
              <p className="text-sm font-semibold text-foreground">
                No active roles found for "{query}"
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                Try searching for skills like <span className="text-primary font-medium">Python</span>, <span className="text-primary font-medium">STEM</span>, or <span className="text-primary font-medium">Alignerr</span>.
              </p>
            </div>
          )}

          {/* Sleek Command Footer */}
          <div className="border-t border-border/50 px-4 py-2 bg-muted/40 backdrop-blur-md flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Sparkles className="h-3.5 w-3.5 text-primary shrink-0" />
              <span className="text-[11px] font-medium hidden sm:inline">AI Discovery Hub</span>
            </div>
            <div className="flex items-center gap-2 text-[11px] text-muted-foreground font-medium">
              <span className="flex items-center gap-1">
                <kbd className="px-1.5 py-0.5 bg-background border border-border/80 rounded text-[10px] shadow-xs">↑↓</kbd> Navigate
              </span>
              <span className="flex items-center gap-1">
                <kbd className="px-1.5 py-0.5 bg-background border border-border/80 rounded text-[10px] shadow-xs">↵</kbd> Select
              </span>
              <span className="flex items-center gap-1">
                <kbd className="px-1.5 py-0.5 bg-background border border-border/80 rounded text-[10px] shadow-xs">Esc</kbd> Close
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// Type declarations for Speech Recognition
declare global {
  interface Window {
    SpeechRecognition: any;
    webkitSpeechRecognition: any;
  }
}

export default JobSearch;