'use client';

import { useState, useEffect, useRef, useCallback, forwardRef } from 'react';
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
  Command,
  Star,
  Globe,
  MapPin,
  DollarSign,
  Users,
  Award,
  Target,
  Flame,
  Crown,
  BadgeCheck,
  Rocket,
  Wand2,
  Sparkle,
  ZapIcon,
  Settings,
  Bookmark,
  Tag,
  AlertCircle,
  HelpCircle,
  Info,
  PlusCircle,
  MinusCircle,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  MoreVertical,
  Copy,
  ArrowUp,
  ArrowDown,
  TrendingDown,
  BarChart3,
  LineChart,
  PieChart as PieChartIcon,
  Radar,
  Activity as ActivityIcon,
  Calendar as CalendarIcon,
  Clock as ClockIcon,
  Users as UsersIcon,
  Briefcase as BriefcaseIcon,
  Building2 as Building2Icon,
  DollarSign as DollarSignIcon,
  Globe as GlobeIcon,
  Layers as LayersIcon,
  Eye as EyeIcon,
  Percent as PercentIcon,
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
  value?: string; // ✅ Added for controlled component
}

// =============================================
// COMPONENT - WITH forwardRef
// =============================================

export const JobSearch = forwardRef<HTMLInputElement, JobSearchProps>(({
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
  value: externalValue = '', // ✅ Controlled value from parent
}, ref) => {
  const router = useRouter();
  const { addError, addSuccess } = useToast();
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
  const [searchHistory, setSearchHistory] = useState<string[]>([]);
  const [isFocused, setIsFocused] = useState(false);

  // Internal ref for component logic
  const internalRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const searchContainerRef = useRef<HTMLDivElement>(null);
  const debouncedQuery = useDebounce(query, 300);

  // ✅ Combine refs - forward ref to parent
  const setRefs = useCallback((element: HTMLInputElement | null) => {
    internalRef.current = element;
    if (typeof ref === 'function') {
      ref(element);
    } else if (ref) {
      ref.current = element;
    }
  }, [ref]);

  // ✅ Sync external value with internal state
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

        // 1. Search Jobs (prioritize exact matches)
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
              icon: job.is_featured ? <Star className="h-4 w-4 text-amber-500" /> : <Briefcase className="h-4 w-4" />,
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
                icon: cat.icon || <Hash className="h-4 w-4" />,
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
                icon: comp.is_verified ? <BadgeCheck className="h-4 w-4 text-emerald-500" /> : <Building2 className="h-4 w-4" />,
                category: comp.is_verified ? 'Verified Company' : 'Company',
                slug: comp.slug,
              });
            });
          }
        }

        // 4. Search Skills (from required_skills in jobs)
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
                icon: <Zap className="h-4 w-4 text-amber-500" />,
                category: 'Skill',
              });
            });
          }
        }

        // 5. Search Locations (from countries in jobs)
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
                icon: <Globe className="h-4 w-4 text-emerald-500" />,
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

        // If no real results, fallback to smart suggestions
        if (deduped.length === 0 && debouncedQuery.length > 1) {
          // Try to find any matching jobs by skill
          const { data: fallbackJobs } = await supabase
            .from('jobs')
            .select('id, title, slug, companies(name)')
            .eq('is_active', true)
            .limit(3);

          if (fallbackJobs && fallbackJobs.length > 0) {
            fallbackJobs.forEach((job: any) => {
              deduped.push({
                id: `fallback-${job.id}`,
                type: 'job',
                label: job.title,
                icon: <Briefcase className="h-4 w-4" />,
                category: job.companies?.name || 'Unknown Company',
                slug: job.slug,
              });
            });
          } else {
            // Generic fallback
            deduped.push({
              id: 'fallback-1',
              type: 'job',
              label: `${debouncedQuery} Specialist`,
              icon: <Briefcase className="h-4 w-4" />,
              category: 'Suggested Role',
            });
            deduped.push({
              id: 'fallback-2',
              type: 'skill',
              label: `${debouncedQuery} Skills`,
              icon: <Zap className="h-4 w-4" />,
              category: 'Skill Match',
            });
          }
        }

        setSuggestions(deduped.slice(0, maxSuggestions));

      } catch (error: any) {
        console.error('Error fetching suggestions:', error);
        // Fallback to mock suggestions
        const mockSuggestions: SearchSuggestion[] = [
          {
            id: '1',
            type: 'job',
            label: `${debouncedQuery} AI Specialist`,
            icon: <Briefcase className="h-4 w-4" />,
            category: 'AI Training',
          },
          {
            id: '2',
            type: 'category',
            label: debouncedQuery,
            icon: <Hash className="h-4 w-4" />,
            category: 'Domain & Skill',
          },
          {
            id: '3',
            type: 'skill',
            label: `${debouncedQuery} Engineering`,
            icon: <Zap className="h-4 w-4" />,
            category: 'Skill Match',
          },
        ];
        setSuggestions(mockSuggestions);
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
        internalRef.current?.blur();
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
    setIsFocused(false);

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

    // Handle different suggestion types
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

    // Default: search by label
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
    internalRef.current?.focus();
    // Notify parent about cleared search
    if (onSearch) {
      onSearch('');
    }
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
            <div className="text-sm truncate font-medium">{item.label}</div>
            {item.category && (
              <div className="text-[11px] text-muted-foreground flex items-center gap-1">
                <span className="truncate">{item.category}</span>
                {item.description && (
                  <span className="text-[10px] text-amber-500 font-medium">{item.description}</span>
                )}
              </div>
            )}
          </div>
          {item.count && (
            <Badge variant="secondary" className="text-[10px] shrink-0 bg-primary/10 text-primary border-none">
              {item.count} jobs
            </Badge>
          )}
          {item.type === 'company' && (
            <Badge variant="outline" className="text-[10px] shrink-0 bg-emerald-500/10 text-emerald-500 border-emerald-500/20">
              <BadgeCheck className="h-3 w-3 mr-0.5" />
              Verified
            </Badge>
          )}
          {item.type === 'job' && (
            <Badge variant="outline" className="text-[10px] shrink-0 bg-primary/10 text-primary border-primary/20">
              <ArrowUp className="h-3 w-3 mr-0.5" />
              Apply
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
          'relative flex items-center w-full rounded-2xl transition-all duration-300 overflow-hidden',
          'bg-card/70 border backdrop-blur-xl shadow-lg',
          isOpen || isFocused
            ? 'border-primary/80 ring-4 ring-primary/10 shadow-primary/10'
            : 'border-border/70 hover:border-primary/40 hover:shadow-xl',
          variant === 'hero' && 'p-1.5 sm:p-2'
        )}
      >
        {/* Search Icon */}
        <div className="shrink-0 pl-3 pr-1">
          <Search
            className={cn(
              'h-4 w-4 sm:h-5 sm:w-5 transition-colors duration-200',
              isOpen || isFocused ? 'text-primary' : 'text-muted-foreground'
            )}
          />
        </div>

        {/* Input Field - with forwarded ref */}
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
            'flex-1 min-w-0 bg-transparent px-2 text-foreground outline-none border-none focus:ring-0',
            'placeholder:text-muted-foreground/60 text-xs sm:text-base font-normal',
            variant === 'hero' && 'py-2 sm:py-3'
          )}
          aria-label="Search for AI jobs"
          aria-expanded={isOpen}
          aria-autocomplete="list"
          role="combobox"
        />

        {/* Action Controls Group */}
        <div className="flex items-center gap-1 shrink-0">
          {/* Voice Search Button */}
          <button
            type="button"
            onClick={handleVoiceSearch}
            className={cn(
              'p-1.5 sm:p-2 rounded-xl transition-all duration-200',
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
              className="p-1.5 sm:p-2 rounded-xl text-muted-foreground hover:text-foreground hover:bg-muted/70 transition-all duration-200"
              aria-label="Clear search"
            >
              <X className="h-4 w-4" />
            </button>
          )}

          {/* Search Button */}
          <Button
            onClick={() => handleSearch(query)}
            className={cn(
              'rounded-xl font-bold transition-all shadow-md shrink-0 bg-blue-600 text-white hover:bg-blue-700',
              variant === 'hero' ? 'h-9 px-3 sm:h-11 sm:px-5 text-xs sm:text-sm' : 'h-8 px-2.5 text-xs'
            )}
            aria-label="Submit search"
          >
            <Search className="h-3.5 w-3.5 sm:h-4 sm:w-4 sm:mr-1.5 hidden sm:inline" />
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
                    🔥 Trending Searches
                  </span>
                </div>
              )}
              {!query && showTrending && (
                <div className="px-4 pb-2 text-[10px] text-muted-foreground">
                  <span>Most popular searches from the AI community</span>
                </div>
              )}
              <div className="max-h-[350px] overflow-y-auto space-y-0.5 scrollbar-thin">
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
              <p className="text-xs text-muted-foreground mt-1 max-w-xs mx-auto">
                Try searching for skills like <span className="text-primary font-medium">Python</span>, <span className="text-primary font-medium">STEM</span>, or <span className="text-primary font-medium">Alignerr</span>.
              </p>
              <div className="flex flex-wrap justify-center gap-1.5 mt-3">
                {['Python', 'JavaScript', 'AI Training', 'Data Annotation'].map((s) => (
                  <button
                    key={s}
                    onClick={() => {
                      setQuery(s);
                      handleSearch(s);
                    }}
                    className="px-2.5 py-1 rounded-lg bg-muted/50 hover:bg-primary/10 text-xs transition-colors"
                  >
                    {s}
                  </button>
                ))}
              </div>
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
});

JobSearch.displayName = 'JobSearch';

export default JobSearch;