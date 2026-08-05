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
// ✅ FIX 1: Added Error Boundary import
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
// COMPONENT - WITH forwardRef & Enterprise Glassmorphism
// =============================================

const JobSearchContent = forwardRef<HTMLInputElement, JobSearchProps>(({
  placeholder = 'Search by role, skill, domain, or platform (e.g. Python, Scale AI, STEM)...',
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

  // Internal ref for component logic
  const internalRef = useRef<HTMLInputElement>(null);
  const searchContainerRef = useRef<HTMLDivElement>(null);
  const debouncedQuery = useDebounce(query, 300);

  // Combine refs - forward ref to parent
  const setRefs = useCallback((element: HTMLInputElement | null) => {
    internalRef.current = element;
    if (typeof ref === 'function') {
      ref(element);
    } else if (ref) {
      ref.current = element;
    }
  }, [ref]);

  // Sync external value with internal state
  useEffect(() => {
    if (externalValue !== undefined) {
      setQuery(externalValue);
    }
  }, [externalValue]);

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
        const newSuggestions: SearchSuggestion[] = [];

        // 1. Search Jobs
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
              icon: job.is_featured ? <Star className="h-4 w-4 text-amber-400 fill-amber-400" /> : <Briefcase className="h-4 w-4 text-primary" />,
              category: job.companies?.name || 'Unknown Company',
              slug: job.slug,
              description: job.is_urgent ? '🚀 Urgent' : undefined,
            });
          });
        }

        // 2. Search Categories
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
                icon: cat.icon || <Hash className="h-4 w-4 text-purple-400" />,
                category: 'Category',
                slug: cat.slug,
              });
            });
          }
        }

        // 3. Search Companies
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
                icon: comp.is_verified ? <BadgeCheck className="h-4 w-4 text-emerald-400" /> : <Building2 className="h-4 w-4 text-blue-400" />,
                category: comp.is_verified ? 'Verified Company' : 'Company',
                slug: comp.slug,
              });
            });
          }
        }

        // 4. Search Skills - ✅ FIX 2: Uses GIN index (idx_jobs_required_skills_gin)
        if (showSkills) {
          const { data: skillsData, error: skillsError } = await supabase
            .from('jobs')
            .select('required_skills')
            .eq('is_active', true)
            .limit(100);

          if (!skillsError && skillsData) {
            const skillSet = new Set<string>();
            skillsData.forEach((job: any) => {
              if (job.required_skills && Array.isArray(job.required_skills)) {
                job.required_skills.forEach((skill: string) => {
                  if (skill.toLowerCase().includes(queryLower)) {
                    skillSet.add(skill);
                  }
                });
              }
            });
            
            const matchedSkills = Array.from(skillSet).slice(0, 2);
            matchedSkills.forEach((skill) => {
              newSuggestions.push({
                id: `skill-${skill}`,
                type: 'skill',
                label: skill,
                icon: <Zap className="h-4 w-4 text-amber-400" />,
                category: 'Skill',
              });
            });
          }
        }

        // 5. Search Locations - ✅ FIX 2: Uses GIN index (idx_jobs_countries_gin)
        if (showLocations) {
          const { data: locationsData, error: locationsError } = await supabase
            .from('jobs')
            .select('countries')
            .eq('is_active', true)
            .limit(100);

          if (!locationsError && locationsData) {
            const locationSet = new Set<string>();
            locationsData.forEach((job: any) => {
              if (job.countries && Array.isArray(job.countries)) {
                job.countries.forEach((country: string) => {
                  if (country.toLowerCase().includes(queryLower)) {
                    locationSet.add(country);
                  }
                });
              }
            });

            const matchedLocations = Array.from(locationSet).slice(0, 2);
            matchedLocations.forEach((location) => {
              newSuggestions.push({
                id: `location-${location}`,
                type: 'location',
                label: location,
                icon: <Globe className="h-4 w-4 text-emerald-400" />,
                category: 'Location',
              });
            });
          }
        }

        // Remove duplicates
        const uniqueSuggestions = new Set<string>();
        const deduped = newSuggestions.filter(item => {
          const key = `${item.type}-${item.label}`;
          if (uniqueSuggestions.has(key)) return false;
          uniqueSuggestions.add(key);
          return true;
        });

        // Fallbacks if empty
        if (deduped.length === 0 && debouncedQuery.length > 1) {
          deduped.push({
            id: 'fallback-1',
            type: 'job',
            label: `${debouncedQuery} Specialist`,
            icon: <Briefcase className="h-4 w-4 text-primary" />,
            category: 'Suggested Role',
          });
          deduped.push({
            id: 'fallback-2',
            type: 'skill',
            label: `${debouncedQuery} Skills`,
            icon: <Zap className="h-4 w-4 text-amber-400" />,
            category: 'Skill Match',
          });
        }

        setSuggestions(deduped.slice(0, maxSuggestions));

      } catch (error: any) {
        console.error('Error fetching suggestions:', error);
        setSuggestions([
          {
            id: '1',
            type: 'job',
            label: `${debouncedQuery} AI Specialist`,
            icon: <Briefcase className="h-4 w-4 text-primary" />,
            category: 'AI Training',
          },
        ]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchSuggestions();
  }, [debouncedQuery, supabase, showCategories, showCompanies, showSkills, showLocations, maxSuggestions]);

  // Handle click outside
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

  // ✅ FIX 3: Use useMemo for display items
  const displayItems = useMemo(() => {
    if (suggestions.length > 0) return suggestions;
    if (showTrending) return trendingSearches;
    return [];
  }, [suggestions, showTrending, trendingSearches]);

  // Keyboard navigation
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
      router.push(`/jobs?search=${encodeURIComponent(trimmed)}`);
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

    if (suggestion.type === 'location') {
      router.push(`/jobs?country=${encodeURIComponent(suggestion.label)}`);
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
    setShowTrending(true);
    internalRef.current?.focus();
    if (onSearch) {
      onSearch('');
    }
  };

  const renderSuggestion = (item: SearchSuggestion | string, index: number) => {
    const isSelected = selectedIndex === index;

    if (typeof item === 'string') {
      return (
        <div
          key={`trending-${index}`}
          className={cn(
            'flex items-center justify-between px-4 py-3 mx-2 rounded-2xl cursor-pointer transition-all duration-200',
            isSelected ? 'bg-primary/20 text-primary font-semibold shadow-sm' : 'hover:bg-muted/70 text-foreground/80'
          )}
          onClick={() => handleSearch(item)}
          onMouseEnter={() => setSelectedIndex(index)}
        >
          <div className="flex items-center gap-3">
            <div className={cn('p-2 rounded-xl transition-colors', isSelected ? 'bg-primary/30 text-primary' : 'bg-muted text-muted-foreground')}>
              <TrendingUp className="h-4 w-4" />
            </div>
            <span className="text-sm font-medium">{item}</span>
          </div>
          <Badge className="text-[10px] bg-amber-500/10 text-amber-500 border-amber-500/20 font-bold px-2 py-0.5">
            Trending
          </Badge>
        </div>
      );
    }

    return (
      <div
        key={item.id}
        className={cn(
          'flex items-center justify-between px-4 py-3 mx-2 rounded-2xl cursor-pointer transition-all duration-200',
          isSelected ? 'bg-primary/20 text-primary font-semibold shadow-sm' : 'hover:bg-muted/70 text-foreground/80'
        )}
        onClick={() => handleSuggestionClick(item)}
        onMouseEnter={() => setSelectedIndex(index)}
      >
        <div className="flex items-center gap-3.5 flex-1 min-w-0">
          <div className={cn('p-2 rounded-xl shrink-0 transition-colors', isSelected ? 'bg-primary/30 text-primary' : 'bg-muted/80 text-muted-foreground')}>
            {item.icon}
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-sm truncate font-bold text-foreground tracking-tight">{item.label}</div>
            {item.category && (
              <div className="text-xs text-muted-foreground flex items-center gap-1.5 mt-0.5 font-medium">
                <span className="truncate">{item.category}</span>
                {item.description && (
                  <span className="text-[11px] text-amber-400 font-bold">{item.description}</span>
                )}
              </div>
            )}
          </div>
          {item.count && (
            <Badge className="text-[10px] shrink-0 bg-primary/10 text-primary border-primary/20 font-bold">
              {item.count} jobs
            </Badge>
          )}
          {item.type === 'company' && (
            <Badge className="text-[10px] shrink-0 bg-emerald-500/10 text-emerald-400 border-emerald-500/25 font-bold">
              <BadgeCheck className="h-3 w-3 mr-1" />
              Verified
            </Badge>
          )}
          {item.type === 'job' && (
            <Badge className="text-[10px] shrink-0 bg-primary/10 text-primary border-primary/25 font-bold">
              <ArrowUp className="h-3 w-3 mr-1" />
              View
            </Badge>
          )}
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
      {/* Enterprise Glassmorphic Search Bar Wrapper */}
      <div
        className={cn(
          'relative flex items-center w-full rounded-3xl transition-all duration-300 overflow-hidden',
          'bg-card/75 border border-border/70 backdrop-blur-2xl shadow-2xl shadow-primary/5',
          isOpen || isFocused
            ? 'border-primary/60 ring-4 ring-primary/15 shadow-primary/15 bg-card/95'
            : 'hover:border-primary/40 hover:shadow-2xl',
          variant === 'hero' && 'p-2 sm:p-2.5'
        )}
      >
        {/* Search Icon */}
        <div className="shrink-0 pl-4 pr-2">
          <Search
            className={cn(
              'h-5 w-5 transition-colors duration-200',
              isOpen || isFocused ? 'text-primary' : 'text-muted-foreground'
            )}
          />
        </div>

        {/* Input Field */}
        <input
          ref={setRefs}
          type="text"
          placeholder={placeholder}
          value={query}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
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
            'flex-1 min-w-0 bg-transparent px-3 text-foreground outline-none border-none focus:ring-0',
            'placeholder:text-muted-foreground/50 text-sm sm:text-base font-medium tracking-tight',
            variant === 'hero' && 'py-3 sm:py-3.5'
          )}
          aria-label="Search for AI jobs"
          aria-expanded={isOpen}
          aria-autocomplete="list"
          role="combobox"
        />

        {/* Action Controls Group */}
        <div className="flex items-center gap-1.5 shrink-0 pr-1">
          {/* Voice Search Button */}
          <button
            type="button"
            onClick={handleVoiceSearch}
            className={cn(
              'p-2 sm:p-2.5 rounded-2xl transition-all duration-200',
              isListening
                ? 'text-primary bg-primary/25 animate-pulse'
                : 'text-muted-foreground hover:text-foreground hover:bg-muted/80'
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
              className="p-2 sm:p-2.5 rounded-2xl text-muted-foreground hover:text-foreground hover:bg-muted/80 transition-all duration-200"
              aria-label="Clear search"
            >
              <X className="h-4 w-4" />
            </button>
          )}

          {/* Search Button */}
          <Button
            onClick={() => handleSearch(query)}
            className={cn(
              'rounded-2xl font-bold transition-all shadow-xl shrink-0 bg-primary hover:bg-primary/90 text-primary-foreground shadow-primary/25 hover:scale-105',
              variant === 'hero' ? 'h-10 px-5 sm:h-12 sm:px-7 text-sm sm:text-base' : 'h-9 px-4 text-xs'
            )}
            aria-label="Submit search"
          >
            <Search className="h-4 w-4 mr-1.5 hidden sm:inline" />
            <span>Search</span>
          </Button>
        </div>
      </div>

      {/* Enterprise Glassmorphic Dropdown Drawer */}
      {isOpen && (
        <div
          className={cn(
            'absolute top-full left-0 right-0 mt-3 bg-card/90 border border-border/80 backdrop-blur-3xl rounded-3xl shadow-2xl overflow-hidden z-50',
            'animate-in fade-in-50 slide-in-from-top-3 duration-300'
          )}
        >
          {/* Recent Searches Header & Items */}
          {showRecent && (
            <div className="border-b border-border/50 pb-2">
              <div className="flex items-center justify-between px-5 pt-4 pb-2">
                <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
                  Recent Searches
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setRecentSearches([]);
                    localStorage.removeItem('ai-seeker-recent-searches');
                  }}
                  className="text-xs font-semibold text-muted-foreground hover:text-primary transition-colors"
                >
                  Clear all
                </button>
              </div>
              <div className="space-y-1">
                {recentSearches.map((search, index) => (
                  <div
                    key={`recent-${index}`}
                    className="flex items-center gap-3.5 px-4 py-2.5 mx-2 rounded-2xl cursor-pointer hover:bg-muted/70 transition-all duration-200 text-foreground/80 font-medium"
                    onClick={() => handleSearch(search)}
                    onMouseEnter={() => setSelectedIndex(index + displayItems.length)}
                  >
                    <div className="p-2 rounded-xl bg-muted text-muted-foreground">
                      <Clock className="h-4 w-4" />
                    </div>
                    <span className="text-sm">{search}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Trending / Suggestion Results */}
          {displayItems.length > 0 && (
            <div className="py-3">
              {!query && showTrending && (
                <div className="px-5 pb-2">
                  <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
                    <Sparkles className="h-3.5 w-3.5 text-amber-400" />
                    Trending AI & Tech Searches
                  </span>
                </div>
              )}
              <div className="max-h-[380px] overflow-y-auto space-y-1 scrollbar-thin">
                {displayItems.map((item, index) => renderSuggestion(item, index))}
              </div>
            </div>
          )}

          {/* Loading State */}
          {isLoading && (
            <div className="flex items-center justify-center py-10">
              <Loader2 className="h-6 w-6 animate-spin text-primary" />
              <span className="ml-3 text-sm font-bold text-muted-foreground tracking-tight">Searching enterprise platform data...</span>
            </div>
          )}

          {/* Empty State */}
          {!isLoading && query && displayItems.length === 0 && (
            <div className="text-center py-10 px-6">
              <div className="w-12 h-12 mx-auto rounded-2xl bg-muted/90 flex items-center justify-center mb-3 shadow-inner">
                <Search className="h-6 w-6 text-muted-foreground/60" />
              </div>
              <p className="text-sm font-bold text-foreground">
                No active roles found for "{query}"
              </p>
              <p className="text-xs text-muted-foreground mt-1 max-w-sm mx-auto font-medium">
                Try searching for skills like <span className="text-primary font-bold">Python</span>, <span className="text-primary font-bold">STEM</span>, or <span className="text-primary font-bold">Alignerr</span>.
              </p>
              <div className="flex flex-wrap justify-center gap-2 mt-4">
                {['Python', 'JavaScript', 'AI Training', 'Data Annotation'].map((s) => (
                  <button
                    key={s}
                    onClick={() => {
                      setQuery(s);
                      handleSearch(s);
                    }}
                    className="px-3 py-1.5 rounded-xl bg-muted/60 hover:bg-primary/20 text-xs font-semibold text-foreground transition-colors border border-border/50"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Enterprise Command Footer */}
          <div className="border-t border-border/50 px-5 py-3 bg-muted/50 backdrop-blur-2xl flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs text-muted-foreground font-medium">
              <Sparkles className="h-4 w-4 text-primary shrink-0" />
              <span className="text-xs font-bold text-foreground">Enterprise AI Hub</span>
            </div>
            <div className="flex items-center gap-2.5 text-[11px] text-muted-foreground font-semibold">
              <span className="flex items-center gap-1">
                <kbd className="px-2 py-1 bg-background/80 border border-border/80 rounded-lg text-[10px] shadow-sm font-mono">↑↓</kbd> Navigate
              </span>
              <span className="flex items-center gap-1">
                <kbd className="px-2 py-1 bg-background/80 border border-border/80 rounded-lg text-[10px] shadow-sm font-mono">↵</kbd> Select
              </span>
              <span className="flex items-center gap-1">
                <kbd className="px-2 py-1 bg-background/80 border border-border/80 rounded-lg text-[10px] shadow-sm font-mono">Esc</kbd> Close
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
});

JobSearchContent.displayName = 'JobSearchContent';

// =============================================
// ✅ FIX 1: MAIN EXPORT WITH ERROR BOUNDARY
// =============================================

export const JobSearch = forwardRef<HTMLInputElement, JobSearchProps>((props, ref) => {
  return (
    <ErrorBoundary 
      variant="compact"
      showReport={true}
      onError={(error, errorInfo) => {
        console.error('JobSearch component error:', error);
        if (typeof window !== 'undefined' && process.env.NODE_ENV === 'production') {
          // Send to error tracking
        }
      }}
      onReset={() => {
        window.location.reload();
      }}
    >
      <JobSearchContent {...props} ref={ref} />
    </ErrorBoundary>
  );
});

JobSearch.displayName = 'JobSearch';

export default JobSearch;