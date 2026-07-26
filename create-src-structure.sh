#!/bin/bash

# AI Seeker - Src Folder Structure Generator (Minimal)
# Run this script from the root of your project

echo "🚀 Creating AI Seeker src folder structure..."

# Create src directory and all subdirectories
mkdir -p src/app/{\(auth\)/{sign-in,sign-up,forgot-password},\(public\)/{jobs/\[slug\],companies/\[slug\],one-time-gigs,full-time-roles,academy/\[course-slug\],categories/\[slug\],blog/\[slug\],guides/\[slug\],about,contact},\(dashboard\)/dashboard/{profile/edit,saved-jobs,applications,talent-pool,settings},\(admin\)/admin/{jobs/new,companies,categories,users,analytics,referrals,settings}}
mkdir -p src/components/{ui,layout,jobs,companies,gigs,academy,profile,forms,analytics,shared,modals}
mkdir -p src/lib/{supabase,utils,hooks,constants,actions/{jobs,companies,auth,profile,analytics}}
mkdir -p src/types
mkdir -p src/styles
mkdir -p src/providers

# Function to create RAFCE file
create_component() {
  local file_path="$1"
  local component_name=$(basename "$file_path" .tsx)
  local folder_name=$(basename "$(dirname "$file_path")")
  
  # Convert to PascalCase for component name
  local pascal_name=$(echo "$component_name" | sed 's/-/ /g' | awk '{for(i=1;i<=NF;i++) $i=toupper(substr($i,1,1)) tolower(substr($i,2))}1' | sed 's/ //g')
  
  # Special case for page.tsx files
  if [[ "$component_name" == "page" ]]; then
    pascal_name="Page"
    if [[ "$folder_name" == "dashboard" ]]; then
      pascal_name="DashboardPage"
    elif [[ "$folder_name" == "admin" ]]; then
      pascal_name="AdminPage"
    elif [[ "$folder_name" == "profile" ]]; then
      pascal_name="ProfilePage"
    elif [[ "$folder_name" == "edit" ]]; then
      pascal_name="EditProfilePage"
    elif [[ "$folder_name" == "saved-jobs" ]]; then
      pascal_name="SavedJobsPage"
    elif [[ "$folder_name" == "applications" ]]; then
      pascal_name="ApplicationsPage"
    elif [[ "$folder_name" == "talent-pool" ]]; then
      pascal_name="TalentPoolPage"
    elif [[ "$folder_name" == "settings" ]]; then
      pascal_name="SettingsPage"
    elif [[ "$folder_name" == "jobs" ]]; then
      pascal_name="JobsPage"
    elif [[ "$folder_name" == "one-time-gigs" ]]; then
      pascal_name="OneTimeGigsPage"
    elif [[ "$folder_name" == "full-time-roles" ]]; then
      pascal_name="FullTimeRolesPage"
    elif [[ "$folder_name" == "companies" ]]; then
      pascal_name="CompaniesPage"
    elif [[ "$folder_name" == "academy" ]]; then
      pascal_name="AcademyPage"
    elif [[ "$folder_name" == "blog" ]]; then
      pascal_name="BlogPage"
    elif [[ "$folder_name" == "guides" ]]; then
      pascal_name="GuidesPage"
    elif [[ "$folder_name" == "about" ]]; then
      pascal_name="AboutPage"
    elif [[ "$folder_name" == "contact" ]]; then
      pascal_name="ContactPage"
    elif [[ "$folder_name" == "sign-in" ]]; then
      pascal_name="SignInPage"
    elif [[ "$folder_name" == "sign-up" ]]; then
      pascal_name="SignUpPage"
    elif [[ "$folder_name" == "forgot-password" ]]; then
      pascal_name="ForgotPasswordPage"
    elif [[ "$folder_name" == "new" ]]; then
      pascal_name="CreateJobPage"
    fi
  fi
  
  # Create the file with RAFCE template
  cat > "$file_path" << EOF
import React from 'react';

const ${pascal_name} = () => {
  return (
    <div>
      ${pascal_name} Component
    </div>
  );
};

export default ${pascal_name};
EOF
}

# Function to create RAFCE for components folder
create_component_export() {
  local file_path="$1"
  local component_name=$(basename "$file_path" .tsx)
  local pascal_name=$(echo "$component_name" | sed 's/-/ /g' | awk '{for(i=1;i<=NF;i++) $i=toupper(substr($i,1,1)) tolower(substr($i,2))}1' | sed 's/ //g')
  
  cat > "$file_path" << EOF
import React from 'react';

interface ${pascal_name}Props {
  // Add props here
}

const ${pascal_name}: React.FC<${pascal_name}Props> = () => {
  return (
    <div>
      ${pascal_name} Component
    </div>
  );
};

export default ${pascal_name};
EOF
}

# Create app files - RAFCE templates
create_component "src/app/layout.tsx"
create_component "src/app/page.tsx"

# Auth pages
create_component "src/app/(auth)/sign-in/page.tsx"
create_component "src/app/(auth)/sign-up/page.tsx"
create_component "src/app/(auth)/forgot-password/page.tsx"

# Public pages
create_component "src/app/(public)/jobs/page.tsx"
create_component "src/app/(public)/jobs/[slug]/page.tsx"
create_component "src/app/(public)/companies/page.tsx"
create_component "src/app/(public)/companies/[slug]/page.tsx"
create_component "src/app/(public)/one-time-gigs/page.tsx"
create_component "src/app/(public)/full-time-roles/page.tsx"
create_component "src/app/(public)/academy/page.tsx"
create_component "src/app/(public)/academy/[course-slug]/page.tsx"
create_component "src/app/(public)/blog/page.tsx"
create_component "src/app/(public)/blog/[slug]/page.tsx"
create_component "src/app/(public)/guides/page.tsx"
create_component "src/app/(public)/guides/[slug]/page.tsx"
create_component "src/app/(public)/about/page.tsx"
create_component "src/app/(public)/contact/page.tsx"

# Dashboard pages
create_component "src/app/(dashboard)/dashboard/page.tsx"
create_component "src/app/(dashboard)/dashboard/profile/page.tsx"
create_component "src/app/(dashboard)/dashboard/profile/edit/page.tsx"
create_component "src/app/(dashboard)/dashboard/saved-jobs/page.tsx"
create_component "src/app/(dashboard)/dashboard/applications/page.tsx"
create_component "src/app/(dashboard)/dashboard/talent-pool/page.tsx"
create_component "src/app/(dashboard)/dashboard/settings/page.tsx"

# Admin pages
create_component "src/app/(admin)/admin/page.tsx"
create_component "src/app/(admin)/admin/jobs/page.tsx"
create_component "src/app/(admin)/admin/jobs/new/page.tsx"
create_component "src/app/(admin)/admin/companies/page.tsx"
create_component "src/app/(admin)/admin/categories/page.tsx"
create_component "src/app/(admin)/admin/users/page.tsx"
create_component "src/app/(admin)/admin/analytics/page.tsx"
create_component "src/app/(admin)/admin/referrals/page.tsx"
create_component "src/app/(admin)/admin/settings/page.tsx"

# UI Components
create_component_export "src/components/ui/button.tsx"
create_component_export "src/components/ui/card.tsx"
create_component_export "src/components/ui/input.tsx"
create_component_export "src/components/ui/select.tsx"
create_component_export "src/components/ui/badge.tsx"
create_component_export "src/components/ui/tabs.tsx"
create_component_export "src/components/ui/dialog.tsx"
create_component_export "src/components/ui/dropdown-menu.tsx"
create_component_export "src/components/ui/avatar.tsx"
create_component_export "src/components/ui/skeleton.tsx"
create_component_export "src/components/ui/toast.tsx"
create_component_export "src/components/ui/tooltip.tsx"

# Layout Components
create_component_export "src/components/layout/header.tsx"
create_component_export "src/components/layout/footer.tsx"
create_component_export "src/components/layout/sidebar.tsx"
create_component_export "src/components/layout/mobile-nav.tsx"
create_component_export "src/components/layout/country-selector.tsx"

# Job Components
create_component_export "src/components/jobs/job-card.tsx"
create_component_export "src/components/jobs/job-list.tsx"
create_component_export "src/components/jobs/job-filters.tsx"
create_component_export "src/components/jobs/job-search.tsx"
create_component_export "src/components/jobs/job-detail.tsx"
create_component_export "src/components/jobs/job-apply-button.tsx"
create_component_export "src/components/jobs/job-save-button.tsx"
create_component_export "src/components/jobs/job-reference-id.tsx"
create_component_export "src/components/jobs/featured-jobs.tsx"
create_component_export "src/components/jobs/category-section.tsx"
create_component_export "src/components/jobs/saved-job-list.tsx"

# Company Components
create_component_export "src/components/companies/company-card.tsx"
create_component_export "src/components/companies/company-list.tsx"
create_component_export "src/components/companies/company-logo.tsx"
create_component_export "src/components/companies/company-detail.tsx"

# Gig Components
create_component_export "src/components/gigs/gig-card.tsx"
create_component_export "src/components/gigs/gig-list.tsx"

# Academy Components
create_component_export "src/components/academy/course-card.tsx"
create_component_export "src/components/academy/course-progress.tsx"
create_component_export "src/components/academy/certification-badge.tsx"

# Profile Components
create_component_export "src/components/profile/profile-form.tsx"
create_component_export "src/components/profile/profile-completeness.tsx"
create_component_export "src/components/profile/language-selector.tsx"
create_component_export "src/components/profile/platform-selector.tsx"
create_component_export "src/components/profile/talent-pool-opt-in.tsx"

# Form Components
create_component_export "src/components/forms/search-bar.tsx"
create_component_export "src/components/forms/email-subscription.tsx"
create_component_export "src/components/forms/job-alert-form.tsx"

# Analytics Components
create_component_export "src/components/analytics/country-stats.tsx"
create_component_export "src/components/analytics/job-stats.tsx"
create_component_export "src/components/analytics/referral-stats.tsx"

# Shared Components
create_component_export "src/components/shared/loading-spinner.tsx"
create_component_export "src/components/shared/error-boundary.tsx"
create_component_export "src/components/shared/empty-state.tsx"
create_component_export "src/components/shared/pagination.tsx"
create_component_export "src/components/shared/breadcrumb.tsx"
create_component_export "src/components/shared/theme-toggle.tsx"

# Modal Components
create_component_export "src/components/modals/apply-modal.tsx"
create_component_export "src/components/modals/share-job-modal.tsx"
create_component_export "src/components/modals/report-job-modal.tsx"

# Dashboard Components
create_component_export "src/components/dashboard/dashboard-stats.tsx"
create_component_export "src/components/dashboard/saved-jobs-preview.tsx"
create_component_export "src/components/dashboard/application-list.tsx"

# Admin Components
create_component_export "src/components/admin/admin-stats.tsx"
create_component_export "src/components/admin/recent-jobs.tsx"

# Blog Components
create_component_export "src/components/blog/blog-list.tsx"

# Lib files
cat > src/lib/utils/cn.ts << 'EOF'
export const cn = (...classes: string[]) => {
  return classes.filter(Boolean).join(' ');
};
EOF

cat > src/lib/supabase/client.ts << 'EOF'
import { createBrowserClient } from '@supabase/ssr';

export const createClient = () => {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
};
EOF

cat > src/lib/supabase/server.ts << 'EOF'
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';

export const createClient = () => {
  const cookieStore = cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          } catch {
            // The `setAll` method was called from a Server Component.
            // This can be ignored if you have middleware refreshing
            // user sessions.
          }
        },
      },
    }
  );
};
EOF

cat > src/lib/supabase/types.ts << 'EOF'
export type Database = {
  public: {
    Tables: {
      companies: {
        Row: {
          id: string;
          slug: string;
          name: string;
          description: string | null;
          logo_url: string | null;
          website_url: string | null;
          referral_program: string | null;
          is_verified: boolean;
          created_at: string;
          updated_at: string;
        };
      };
      jobs: {
        Row: {
          id: string;
          company_id: string | null;
          title: string;
          slug: string;
          description: string | null;
          requirements: string | null;
          responsibilities: string | null;
          benefits: string | null;
          location: string | null;
          is_remote: boolean;
          countries: string[] | null;
          employment_type: string;
          salary_min: number | null;
          salary_max: number | null;
          salary_currency: string;
          salary_type: string;
          experience_level: string;
          application_url: string | null;
          referral_url: string | null;
          reference_id: string | null;
          is_featured: boolean;
          is_active: boolean;
          expires_at: string | null;
          posted_at: string;
          updated_at: string;
        };
      };
      profiles: {
        Row: {
          id: string;
          full_name: string | null;
          country: string | null;
          timezone: string | null;
          experience_level: string | null;
          current_occupation: string | null;
          employer: string | null;
          highest_education: string | null;
          field_of_study: string | null;
          school: string | null;
          languages: any;
          linkedin_url: string | null;
          bio: string | null;
          resume_url: string | null;
          opt_in_talent_pool: boolean;
          created_at: string;
          updated_at: string;
        };
      };
    };
  };
};
EOF

# Hooks
cat > src/lib/hooks/use-country.ts << 'EOF'
import { useState, useEffect } from 'react';

export const useCountry = () => {
  const [country, setCountry] = useState<string>('Nigeria');

  useEffect(() => {
    const stored = localStorage.getItem('selected-country');
    if (stored) {
      setCountry(stored);
    }
  }, []);

  const updateCountry = (newCountry: string) => {
    setCountry(newCountry);
    localStorage.setItem('selected-country', newCountry);
  };

  return { country, setCountry: updateCountry };
};
EOF

cat > src/lib/hooks/use-jobs.ts << 'EOF'
import { useState, useEffect } from 'react';

export const useJobs = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Fetch jobs here
    setLoading(false);
  }, []);

  return { jobs, loading, error };
};
EOF

cat > src/lib/hooks/use-filters.ts << 'EOF'
import { useState } from 'react';

export const useFilters = () => {
  const [filters, setFilters] = useState({
    employmentType: [],
    experienceLevel: [],
    location: '',
    salaryRange: '',
  });

  const updateFilters = (newFilters: Partial<typeof filters>) => {
    setFilters((prev) => ({ ...prev, ...newFilters }));
  };

  const resetFilters = () => {
    setFilters({
      employmentType: [],
      experienceLevel: [],
      location: '',
      salaryRange: '',
    });
  };

  return { filters, updateFilters, resetFilters };
};
EOF

cat > src/lib/hooks/use-auth.ts << 'EOF'
import { useState, useEffect } from 'react';

export const useAuth = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check auth status here
    setLoading(false);
  }, []);

  return { user, loading };
};
EOF

cat > src/lib/hooks/use-debounce.ts << 'EOF'
import { useState, useEffect } from 'react';

export const useDebounce = <T>(value: T, delay: number = 500): T => {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(timer);
    };
  }, [value, delay]);

  return debouncedValue;
};
EOF

cat > src/lib/hooks/use-local-storage.ts << 'EOF'
import { useState, useEffect } from 'react';

export const useLocalStorage = <T>(key: string, initialValue: T) => {
  const [storedValue, setStoredValue] = useState<T>(() => {
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.log(error);
      return initialValue;
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(storedValue));
    } catch (error) {
      console.log(error);
    }
  }, [key, storedValue]);

  return [storedValue, setStoredValue] as const;
};
EOF

cat > src/lib/hooks/use-toast.ts << 'EOF'
import { useState, useCallback } from 'react';

interface Toast {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info' | 'warning';
}

export const useToast = () => {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const addToast = useCallback((
    message: string,
    type: Toast['type'] = 'info'
  ) => {
    const id = Math.random().toString(36).substr(2, 9);
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((toast) => toast.id !== id));
    }, 3000);
  }, []);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  }, []);

  return { toasts, addToast, removeToast };
};
EOF

# Constants
cat > src/lib/constants/categories.ts << 'EOF'
export const CATEGORIES = [
  { id: 'writing', label: 'Writing' },
  { id: 'languages', label: 'Languages' },
  { id: 'stem', label: 'STEM' },
  { id: 'programming', label: 'Programming' },
  { id: 'data-annotation', label: 'Data Annotation' },
  { id: 'prompt-engineering', label: 'Prompt Engineering' },
  { id: 'translation', label: 'Translation' },
  { id: 'linguistics', label: 'Linguistics' },
  { id: 'cybersecurity', label: 'Cybersecurity' },
  { id: 'healthcare', label: 'Healthcare' },
  { id: 'finance', label: 'Finance' },
  { id: 'legal', label: 'Legal' },
  { id: 'mathematics', label: 'Mathematics' },
  { id: 'physics', label: 'Physics' },
  { id: 'chemistry', label: 'Chemistry' },
];
EOF

cat > src/lib/constants/countries.ts << 'EOF'
export const COUNTRIES = [
  'Nigeria',
  'United States',
  'United Kingdom',
  'Canada',
  'India',
  'Germany',
  'Philippines',
  'Brazil',
  'Australia',
  'Kenya',
  'South Africa',
  'Mexico',
  'Spain',
  'France',
  'Italy',
  'Netherlands',
  'Sweden',
  'Norway',
  'Denmark',
  'Finland',
  'Poland',
  'Ukraine',
  'Romania',
  'Bulgaria',
  'Greece',
  'Turkey',
  'Israel',
  'United Arab Emirates',
  'Saudi Arabia',
  'Singapore',
  'Malaysia',
  'Indonesia',
  'Vietnam',
  'Thailand',
  'Pakistan',
  'Bangladesh',
  'Egypt',
  'Morocco',
  'Tunisia',
  'Algeria',
  'Ghana',
  'Cameroon',
  'Uganda',
  'Tanzania',
  'Zimbabwe',
  'Worldwide',
];
EOF

cat > src/lib/constants/platforms.ts << 'EOF'
export const PLATFORMS = [
  'Outlier',
  'Scale AI',
  'Mercor',
  'Alignerr',
  'Surge AI',
  'Invisible',
  'Remotasks',
  'DataAnnotation',
  'Toloka',
  'Appen',
  'micro1',
  'Handshake',
  'SME Careers',
  'Turing',
  'Vetto',
  'AfterQuery',
  'Terac',
  'Ethos',
];
EOF

cat > src/lib/constants/experience-levels.ts << 'EOF'
export const EXPERIENCE_LEVELS = [
  'entry',
  'mid',
  'senior',
  'lead',
  'director',
];

export const EXPERIENCE_LABELS = {
  entry: 'Entry Level',
  mid: 'Mid Level',
  senior: 'Senior Level',
  lead: 'Lead',
  director: 'Director',
};
EOF

cat > src/lib/constants/employment-types.ts << 'EOF'
export const EMPLOYMENT_TYPES = [
  'contract',
  'full-time',
  'one-time-gig',
  'part-time',
  'freelance',
];

export const EMPLOYMENT_LABELS = {
  contract: 'Contract',
  'full-time': 'Full-Time',
  'one-time-gig': 'One-Time Gig',
  'part-time': 'Part-Time',
  freelance: 'Freelance',
};
EOF

cat > src/lib/constants/routes.ts << 'EOF'
export const ROUTES = {
  HOME: '/',
  JOBS: '/jobs',
  JOB_DETAIL: (slug: string) => `/jobs/${slug}`,
  ONE_TIME_GIGS: '/one-time-gigs',
  FULL_TIME_ROLES: '/full-time-roles',
  COMPANIES: '/companies',
  COMPANY_DETAIL: (slug: string) => `/companies/${slug}`,
  ACADEMY: '/academy',
  ACADEMY_COURSE: (slug: string) => `/academy/${slug}`,
  BLOG: '/blog',
  BLOG_POST: (slug: string) => `/blog/${slug}`,
  GUIDES: '/guides',
  GUIDE: (slug: string) => `/guides/${slug}`,
  ABOUT: '/about',
  CONTACT: '/contact',
  SIGN_IN: '/sign-in',
  SIGN_UP: '/sign-up',
  FORGOT_PASSWORD: '/forgot-password',
  DASHBOARD: '/dashboard',
  PROFILE: '/dashboard/profile',
  SAVED_JOBS: '/dashboard/saved-jobs',
  APPLICATIONS: '/dashboard/applications',
  TALENT_POOL: '/dashboard/talent-pool',
  SETTINGS: '/dashboard/settings',
  ADMIN: '/admin',
};
EOF

# Providers
cat > src/providers/theme-provider.tsx << 'EOF'
'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';

interface ThemeContextType {
  theme: 'light' | 'dark';
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setTheme] = useState<'light' | 'dark'>('light');

  useEffect(() => {
    const stored = localStorage.getItem('theme') as 'light' | 'dark' | null;
    if (stored) {
      setTheme(stored);
      document.documentElement.classList.toggle('dark', stored === 'dark');
    }
  }, []);

  const toggleTheme = () => {
    const newTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
    localStorage.setItem('theme', newTheme);
    document.documentElement.classList.toggle('dark', newTheme === 'dark');
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};
EOF

cat > src/providers/auth-provider.tsx << 'EOF'
'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { User } from '@supabase/supabase-js';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Auth setup here
    setLoading(false);
  }, []);

  const signOut = async () => {
    // Sign out logic here
  };

  return (
    <AuthContext.Provider value={{ user, loading, signOut }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
EOF

cat > src/providers/country-provider.tsx << 'EOF'
'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';

interface CountryContextType {
  country: string;
  setCountry: (country: string) => void;
}

const CountryContext = createContext<CountryContextType | undefined>(undefined);

export const CountryProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [country, setCountry] = useState<string>('Nigeria');

  useEffect(() => {
    const stored = localStorage.getItem('selected-country');
    if (stored) {
      setCountry(stored);
    }
  }, []);

  const updateCountry = (newCountry: string) => {
    setCountry(newCountry);
    localStorage.setItem('selected-country', newCountry);
  };

  return (
    <CountryContext.Provider value={{ country, setCountry: updateCountry }}>
      {children}
    </CountryContext.Provider>
  );
};

export const useCountry = () => {
  const context = useContext(CountryContext);
  if (!context) {
    throw new Error('useCountry must be used within a CountryProvider');
  }
  return context;
};
EOF

cat > src/providers/toast-provider.tsx << 'EOF'
'use client';

import React, { createContext, useContext, useState, useCallback } from 'react';

interface Toast {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info' | 'warning';
}

interface ToastContextType {
  toasts: Toast[];
  addToast: (message: string, type?: Toast['type']) => void;
  removeToast: (id: string) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const addToast = useCallback((message: string, type: Toast['type'] = 'info') => {
    const id = Math.random().toString(36).substr(2, 9);
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((toast) => toast.id !== id));
    }, 3000);
  }, []);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  }, []);

  return (
    <ToastContext.Provider value={{ toasts, addToast, removeToast }}>
      {children}
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
};
EOF

# Types
cat > src/types/index.ts << 'EOF'
export * from './job';
export * from './company';
export * from './user';
export * from './category';
export * from './gig';
export * from './analytics';
EOF

cat > src/types/job.ts << 'EOF'
export interface Job {
  id: string;
  title: string;
  slug: string;
  company_id: string;
  description: string | null;
  requirements: string | null;
  responsibilities: string | null;
  benefits: string | null;
  location: string | null;
  is_remote: boolean;
  countries: string[] | null;
  employment_type: 'contract' | 'full-time' | 'one-time-gig' | 'part-time' | 'freelance';
  salary_min: number | null;
  salary_max: number | null;
  salary_currency: string;
  salary_type: 'hourly' | 'yearly' | 'monthly' | 'per-project' | 'per-task';
  experience_level: 'entry' | 'mid' | 'senior' | 'lead' | 'director';
  application_url: string | null;
  referral_url: string | null;
  reference_id: string | null;
  is_featured: boolean;
  is_active: boolean;
  expires_at: string | null;
  posted_at: string;
  updated_at: string;
}
EOF

cat > src/types/company.ts << 'EOF'
export interface Company {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  logo_url: string | null;
  website_url: string | null;
  referral_program: string | null;
  is_verified: boolean;
  created_at: string;
  updated_at: string;
}
EOF

cat > src/types/user.ts << 'EOF'
export interface Profile {
  id: string;
  full_name: string | null;
  country: string | null;
  timezone: string | null;
  experience_level: string | null;
  current_occupation: string | null;
  employer: string | null;
  highest_education: string | null;
  field_of_study: string | null;
  school: string | null;
  languages: Language[] | null;
  linkedin_url: string | null;
  bio: string | null;
  resume_url: string | null;
  opt_in_talent_pool: boolean;
  created_at: string;
  updated_at: string;
}

export interface Language {
  language: string;
  fluency: 'basic' | 'conversational' | 'fluent' | 'native';
}
EOF

cat > src/types/category.ts << 'EOF'
export interface Category {
  id: string;
  slug: string;
  name: string;
  icon: string | null;
  parent_id: string | null;
  is_active: boolean;
  created_at: string;
  children?: Category[];
}
EOF

cat > src/types/gig.ts << 'EOF'
export interface Gig {
  id: string;
  title: string;
  slug: string;
  company_id: string;
  description: string | null;
  payment: string | null;
  duration: string | null;
  requirements: string | null;
  is_active: boolean;
  expires_at: string | null;
  posted_at: string;
  updated_at: string;
}
EOF

cat > src/types/analytics.ts << 'EOF'
export interface AnalyticsDaily {
  id: string;
  date: string;
  country: string | null;
  page_view: number;
  job_click: number;
  referral_click: number;
  application_count: number;
}
EOF

# Create globals.css
cat > src/styles/globals.css << 'EOF'
@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  :root {
    --background: 0 0% 100%;
    --foreground: 222.2 84% 4.9%;
    --card: 0 0% 100%;
    --card-foreground: 222.2 84% 4.9%;
    --popover: 0 0% 100%;
    --popover-foreground: 222.2 84% 4.9%;
    --primary: 221.2 83.2% 53.3%;
    --primary-foreground: 210 40% 98%;
    --secondary: 210 40% 96.1%;
    --secondary-foreground: 222.2 47.4% 11.2%;
    --muted: 210 40% 96.1%;
    --muted-foreground: 215.4 16.3% 46.9%;
    --accent: 210 40% 96.1%;
    --accent-foreground: 222.2 47.4% 11.2%;
    --destructive: 0 84.2% 60.2%;
    --destructive-foreground: 210 40% 98%;
    --border: 214.3 31.8% 91.4%;
    --input: 214.3 31.8% 91.4%;
    --ring: 221.2 83.2% 53.3%;
    --radius: 0.5rem;
  }

  .dark {
    --background: 222.2 84% 4.9%;
    --foreground: 210 40% 98%;
    --card: 222.2 84% 4.9%;
    --card-foreground: 210 40% 98%;
    --popover: 222.2 84% 4.9%;
    --popover-foreground: 210 40% 98%;
    --primary: 217.2 91.2% 59.8%;
    --primary-foreground: 222.2 47.4% 11.2%;
    --secondary: 217.2 32.6% 17.5%;
    --secondary-foreground: 210 40% 98%;
    --muted: 217.2 32.6% 17.5%;
    --muted-foreground: 215 20.2% 65.1%;
    --accent: 217.2 32.6% 17.5%;
    --accent-foreground: 210 40% 98%;
    --destructive: 0 62.8% 30.6%;
    --destructive-foreground: 210 40% 98%;
    --border: 217.2 32.6% 17.5%;
    --input: 217.2 32.6% 17.5%;
    --ring: 224.3 76.3% 48%;
  }
}

@layer base {
  * {
    @apply border-border;
  }
  body {
    @apply bg-background text-foreground;
  }
}
EOF

echo "✅ src folder structure created successfully!"
echo "📁 Total files created: $(find src -type f | wc -l)"
echo ""
echo "📂 Folder structure created with RAFCE templates in all components!"
echo ""
echo "Next steps:"
echo "1. Copy the supabase/migrations folder to your project root"
echo "2. Install dependencies: npm install"
echo "3. Copy .env.local.example to .env.local and fill in your values"
echo "4. Run the development server: npm run dev"