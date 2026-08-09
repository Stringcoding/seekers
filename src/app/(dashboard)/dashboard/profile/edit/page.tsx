'use client';

import {
  useState,
  useEffect,
  useCallback,
  useMemo,
} from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

import {
  User,
  Briefcase,
  Globe,
  Save,
  X,
  Camera,
  Loader2,
  Plus,
  Trash2,
  Search,
  Sliders,
  Code2,
  Languages as LanguagesIcon,
  Heart,
  Building,
  Shield,
  Link2,
  Check,
  Target,
  AlertCircle,
} from 'lucide-react';

import {
  FaGithub,
  FaLinkedin,
} from 'react-icons/fa';

import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { Progress } from '@/components/ui/progress';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs';

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

import { cn } from '@/lib/utils/cn';
import { useAuth } from '@/providers/auth-provider';
import { useToast } from '@/providers/toast-provider';
import { createClient } from '@/lib/supabase/client';
import { useCountry } from '@/providers/country-provider';
import { getInitials } from '@/lib/utils';
import { ErrorBoundary } from '@/components/shared/error-boundary';

// ============================================
// TYPES
// ============================================

interface FormData {
  full_name: string;
  username: string;
  bio: string;
  country: string;
  city: string;
  experience_level: string;
  current_occupation: string;
  employer: string;
  highest_education: string;
  field_of_study: string;
  school: string;
  linkedin_url: string;
  github_url: string;
  website_url: string;
  avatar_url: string | null;
  languages: string[];
  skills: string[];
  interests: string[];
  email_notifications: boolean;
  job_alerts: boolean;
  is_public: boolean;
  opt_in_talent_pool: boolean;
}

interface FormErrors {
  full_name?: string;
  username?: string;
  linkedin_url?: string;
  github_url?: string;
  website_url?: string;
  [key: string]: string | undefined;
}

// ============================================
// CONSTANTS
// ============================================

const PLATFORM_OPTIONS = [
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
  'Labelbox',
  'Hive',
  'CloudFactory',
  'Sama',
  'CrowdFlower',
  'Figure Eight',
  'Playment',
  'Mighty AI',
];

const EXPERIENCE_LEVELS = [
  {
    value: 'entry',
    label: 'Entry Level',
    icon: '🌱',
  },
  {
    value: 'mid',
    label: 'Mid Level',
    icon: '🌿',
  },
  {
    value: 'senior',
    label: 'Senior Level',
    icon: '🌳',
  },
  {
    value: 'lead',
    label: 'Lead',
    icon: '👑',
  },
  {
    value: 'director',
    label: 'Director',
    icon: '🎯',
  },
];

const EDUCATION_OPTIONS = [
  {
    value: 'high_school',
    label: 'High School Diploma',
  },
  {
    value: 'associate',
    label: 'Associate Degree',
  },
  {
    value: 'bachelor',
    label: "Bachelor's Degree",
  },
  {
    value: 'master',
    label: "Master's Degree",
  },
  {
    value: 'phd',
    label: 'PhD / Doctorate',
  },
  {
    value: 'certification',
    label: 'Professional Certification',
  },
];

const COUNTRY_OPTIONS = [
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
  'New Zealand',
  'Ireland',
  'Portugal',
  'Switzerland',
  'Austria',
  'Belgium',
  'Czech Republic',
  'Hungary',
  'Slovakia',
];

const SKILL_SUGGESTIONS = [
  'Python',
  'JavaScript',
  'TypeScript',
  'React',
  'Next.js',
  'Node.js',
  'Tailwind CSS',
  'SQL',
  'PostgreSQL',
  'MongoDB',
  'AWS',
  'Docker',
  'Kubernetes',
  'Git',
  'CI/CD',
  'Machine Learning',
  'Deep Learning',
  'NLP',
  'Computer Vision',
  'RLHF',
  'Prompt Engineering',
  'Data Annotation',
  'Data Labeling',
  'AI Training',
  'Model Evaluation',
  'Data Science',
  'Analytics',
  'Project Management',
  'Agile',
  'Scrum',
  'Leadership',
  'Communication',
  'Problem Solving',
  'Critical Thinking',
];

const LANGUAGE_SUGGESTIONS = [
  'English',
  'Spanish',
  'French',
  'German',
  'Chinese',
  'Japanese',
  'Korean',
  'Arabic',
  'Hindi',
  'Portuguese',
  'Russian',
  'Italian',
  'Dutch',
  'Swedish',
  'Norwegian',
  'Danish',
  'Finnish',
  'Polish',
  'Turkish',
  'Greek',
  'Hebrew',
  'Thai',
  'Vietnamese',
  'Indonesian',
  'Malay',
  'Swahili',
  'Yoruba',
  'Hausa',
  'Igbo',
  'Zulu',
];

const INTEREST_SUGGESTIONS = [
  'LLM Evaluation',
  'AI Safety',
  'Ethics in AI',
  'Generative AI',
  'Natural Language Processing',
  'Computer Vision',
  'Reinforcement Learning',
  'Data Privacy',
  'Cybersecurity',
  'Cloud Computing',
  'DevOps',
  'Web Development',
  'Mobile Development',
  'Game Development',
  'Blockchain',
  'FinTech',
  'EdTech',
  'HealthTech',
  'Remote Work',
  'Open Source',
  'Mentoring',
  'Teaching',
];

// ============================================
// DEFAULT FORM
// ============================================

const EMPTY_FORM: FormData = {
  full_name: '',
  username: '',
  bio: '',
  country: '',
  city: '',
  experience_level: '',
  current_occupation: '',
  employer: '',
  highest_education: '',
  field_of_study: '',
  school: '',
  linkedin_url: '',
  github_url: '',
  website_url: '',
  avatar_url: null,
  languages: [],
  skills: [],
  interests: [],
  email_notifications: true,
  job_alerts: true,
  is_public: true,
  opt_in_talent_pool: false,
};

// ============================================
// PROFILE SECTION
// ============================================

interface ProfileSectionProps {
  title: string;
  description?: string;
  icon: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

function ProfileSection({
  title,
  description,
  icon,
  children,
  className,
}: ProfileSectionProps) {
  return (
    <Card
      className={cn(
        'p-5 sm:p-6 backdrop-blur-xl bg-card/70 border border-border/50 shadow-sm rounded-2xl space-y-5',
        className
      )}
    >
      <div className="flex items-start gap-3 border-b border-border/40 pb-3">
        <div className="h-8 w-8 rounded-xl bg-primary/10 flex items-center justify-center text-primary flex-shrink-0">
          {icon}
        </div>

        <div className="min-w-0">
          <h3 className="font-semibold text-base">
            {title}
          </h3>

          {description && (
            <p className="text-xs text-muted-foreground mt-0.5">
              {description}
            </p>
          )}
        </div>
      </div>

      {children}
    </Card>
  );
}

// ============================================
// TAG INPUT
// ============================================

interface TagInputProps {
  label: string;
  placeholder: string;
  tags: string[];
  suggestions: string[];
  onAddTag: (tag: string) => void;
  onRemoveTag: (tag: string) => void;
  maxTags?: number;
}

function TagInput({
  label,
  placeholder,
  tags,
  suggestions,
  onAddTag,
  onRemoveTag,
  maxTags = 20,
}: TagInputProps) {
  const [input, setInput] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);

  const filteredSuggestions = suggestions
    .filter(
      (suggestion) =>
        suggestion
          .toLowerCase()
          .includes(input.toLowerCase()) &&
        !tags.includes(suggestion)
    )
    .slice(0, 8);

  const handleKeyDown = (
    e: React.KeyboardEvent<HTMLInputElement>
  ) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();

      const value = input.trim();

      if (
        value &&
        tags.length < maxTags &&
        !tags.some(
          (tag) =>
            tag.toLowerCase() === value.toLowerCase()
        )
      ) {
        onAddTag(value);
        setInput('');
        setShowSuggestions(false);
      }
    }

    if (
      e.key === 'Backspace' &&
      !input &&
      tags.length > 0
    ) {
      onRemoveTag(tags[tags.length - 1]);
    }
  };

  return (
    <div className="space-y-2">
      <label className="text-xs font-medium text-muted-foreground">
        {label}
      </label>

      <div className="flex flex-wrap gap-1.5 p-2 border rounded-xl bg-background/50 min-h-[44px]">
        {tags.map((tag) => (
          <Badge
            key={tag}
            variant="secondary"
            className="gap-1 px-2.5 py-1 text-xs"
          >
            {tag}

            <button
              type="button"
              onClick={() => onRemoveTag(tag)}
              className="hover:text-destructive transition-colors ml-0.5"
              aria-label={`Remove ${tag}`}
            >
              <X className="h-3 w-3" />
            </button>
          </Badge>
        ))}

        <div className="relative flex-1 min-w-[140px]">
          <Input
            value={input}
            onChange={(e) => {
              setInput(e.target.value);
              setShowSuggestions(true);
            }}
            onKeyDown={handleKeyDown}
            onFocus={() => setShowSuggestions(true)}
            onBlur={() =>
              setTimeout(
                () => setShowSuggestions(false),
                200
              )
            }
            placeholder={
              tags.length < maxTags
                ? placeholder
                : `Max ${maxTags} tags`
            }
            disabled={tags.length >= maxTags}
            className="border-0 shadow-none p-0 h-8 text-sm focus-visible:ring-0 bg-transparent"
          />

          {showSuggestions &&
            filteredSuggestions.length > 0 && (
              <div className="absolute top-full left-0 right-0 mt-1 bg-background border rounded-lg shadow-xl z-50 max-h-48 overflow-y-auto p-1">
                {filteredSuggestions.map(
                  (suggestion) => (
                    <button
                      key={suggestion}
                      type="button"
                      onMouseDown={(e) =>
                        e.preventDefault()
                      }
                      onClick={() => {
                        onAddTag(suggestion);
                        setInput('');
                        setShowSuggestions(false);
                      }}
                      className="w-full text-left px-3 py-2 text-sm rounded hover:bg-muted transition-colors"
                    >
                      {suggestion}
                    </button>
                  )
                )}
              </div>
            )}
        </div>
      </div>

      <p className="text-[10px] text-muted-foreground">
        {tags.length}/{maxTags} • Press Enter or comma to
        add
      </p>
    </div>
  );
}

// ============================================
// ERROR MESSAGE HELPER
// ============================================

function getDatabaseErrorMessage(error: any): string {
  const code = error?.code;
  const message =
    error?.message ||
    error?.details ||
    error?.hint ||
    '';

  if (code === '23505') {
    if (
      message.toLowerCase().includes('username')
    ) {
      return 'That username is already taken. Please choose another username.';
    }

    return 'Some of the information already exists and must be unique.';
  }

  if (code === '23503') {
    return 'This profile contains a reference to information that does not exist.';
  }

  if (code === '23502') {
    return 'A required profile field is missing.';
  }

  if (
    code === '42501' ||
    message.toLowerCase().includes('row-level security')
  ) {
    return 'You do not have permission to update this profile. Please check your account permissions.';
  }

  if (
    message
      .toLowerCase()
      .includes('column')
  ) {
    return 'Your profile database is missing a required column. Please check your Supabase profiles table.';
  }

  if (message) {
    return message;
  }

  return 'Failed to save your profile. Please try again.';
}

// ============================================
// MAIN CONTENT
// ============================================

function EditProfileContent() {
  const router = useRouter();

  const {
    user,
    loading: authLoading,
  } = useAuth();

  const {
    addError,
    addSuccess,
  } = useToast();

  const {
    country: userCountry,
  } = useCountry();

  // IMPORTANT:
  // Keep one Supabase browser client for this component.
  const supabase = useMemo(
    () => createClient(),
    []
  );

  const [isLoading, setIsLoading] =
    useState(true);

  const [isSaving, setIsSaving] =
    useState(false);

  const [errors, setErrors] =
    useState<FormErrors>({});

  const [touched, setTouched] =
    useState<Record<string, boolean>>({});

  const [activeTab, setActiveTab] =
    useState('basic');

  const [profileCompletion, setProfileCompletion] =
    useState(0);

  const [formData, setFormData] =
    useState<FormData>(EMPTY_FORM);

  const [selectedPlatforms, setSelectedPlatforms] =
    useState<string[]>([]);

  const [platformSearch, setPlatformSearch] =
    useState('');

  const [showSaveDialog, setShowSaveDialog] =
    useState(false);

  // ============================================
  // PROFILE COMPLETION
  // ============================================

  const calculateProfileCompletion =
    useCallback((data: Partial<FormData>) => {
      const fields = [
        data.full_name,
        data.username,
        data.bio,
        data.country,
        data.city,
        data.experience_level,
        data.current_occupation,
        data.highest_education,
        data.linkedin_url ||
          data.github_url ||
          data.website_url,
      ];

      const filled = fields.filter(
        (value) =>
          typeof value === 'string'
            ? value.trim().length > 0
            : Boolean(value)
      ).length;

      const percentage = Math.round(
        (filled / fields.length) * 100
      );

      setProfileCompletion(percentage);
    }, []);

  // ============================================
  // FETCH PROFILE
  // ============================================

  const fetchProfile = useCallback(
    async () => {
      if (!user) {
        setIsLoading(false);
        return;
      }

      setIsLoading(true);

      try {
        const [
          profileResult,
          platformsResult,
        ] = await Promise.all([
          supabase
            .from('profiles')
            .select('*')
            .eq('id', user.id)
            .maybeSingle(),

          supabase
            .from('user_platforms')
            .select('platform_name')
            .eq('user_id', user.id),
        ]);

        if (profileResult.error) {
          console.error(
            'PROFILE FETCH ERROR:',
            profileResult.error
          );

          throw profileResult.error;
        }

        if (platformsResult.error) {
          console.error(
            'PLATFORM FETCH ERROR:',
            platformsResult.error
          );

          throw platformsResult.error;
        }

        const profileData =
          profileResult.data;

        const platforms =
          (platformsResult.data || [])
            .map(
              (platform) =>
                platform.platform_name
            )
            .filter(Boolean);

        setSelectedPlatforms(platforms);

        if (profileData) {
          const loadedForm: FormData = {
            full_name:
              profileData.full_name || '',

            username:
              profileData.username || '',

            bio:
              profileData.bio || '',

            country:
              profileData.country ||
              userCountry ||
              '',

            city:
              profileData.city || '',

            experience_level:
              profileData.experience_level ||
              '',

            current_occupation:
              profileData.current_occupation ||
              '',

            employer:
              profileData.employer || '',

            highest_education:
              profileData.highest_education ||
              '',

            field_of_study:
              profileData.field_of_study ||
              '',

            school:
              profileData.school || '',

            linkedin_url:
              profileData.linkedin_url ||
              '',

            github_url:
              profileData.github_url ||
              '',

            website_url:
              profileData.website_url ||
              '',

            avatar_url:
              profileData.avatar_url ||
              null,

            languages:
              Array.isArray(
                profileData.languages
              )
                ? profileData.languages
                : [],

            skills:
              Array.isArray(
                profileData.skills
              )
                ? profileData.skills
                : [],

            interests:
              Array.isArray(
                profileData.interests
              )
                ? profileData.interests
                : [],

            email_notifications:
              profileData.email_notifications !==
              false,

            job_alerts:
              profileData.job_alerts !== false,

            is_public:
              profileData.is_public !== false,

            opt_in_talent_pool:
              profileData.opt_in_talent_pool ===
              true,
          };

          setFormData(loadedForm);
          calculateProfileCompletion(
            loadedForm
          );
        } else {
          const newForm: FormData = {
            ...EMPTY_FORM,
            country:
              country: userCountry?.name || '',
          };

          setFormData(newForm);
          calculateProfileCompletion(
            newForm
          );
        }
      } catch (error: any) {
        console.error(
          'Error fetching profile:',
          error
        );

        addError(
          getDatabaseErrorMessage(error)
        );
      } finally {
        setIsLoading(false);
      }
    },
    [
      user,
      userCountry,
      supabase,
      addError,
      calculateProfileCompletion,
    ]
  );

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  // ============================================
  // VALIDATION
  // ============================================

  const validateField = useCallback(
    (
      field: keyof FormData,
      value: any
    ) => {
      const newErrors: FormErrors = {};

      switch (field) {
        case 'full_name':
          if (!value?.trim()) {
            newErrors.full_name =
              'Full name is required';
          } else if (
            value.trim().length < 2
          ) {
            newErrors.full_name =
              'Name must be at least 2 characters';
          }
          break;

        case 'username':
          if (!value?.trim()) {
            newErrors.username =
              'Username is required';
          } else if (
            value.trim().length < 3
          ) {
            newErrors.username =
              'Username must be at least 3 characters';
          } else if (
            !/^[a-zA-Z0-9_]+$/.test(
              value.trim()
            )
          ) {
            newErrors.username =
              'Only letters, numbers, and underscores are allowed';
          }
          break;

        case 'linkedin_url':
          if (
            value &&
            !/^https?:\/\/(www\.)?linkedin\.com\/.*$/i.test(
              value.trim()
            )
          ) {
            newErrors.linkedin_url =
              'Enter a valid LinkedIn URL';
          }
          break;

        case 'github_url':
          if (
            value &&
            !/^https?:\/\/(www\.)?github\.com\/.*$/i.test(
              value.trim()
            )
          ) {
            newErrors.github_url =
              'Enter a valid GitHub URL';
          }
          break;

        case 'website_url':
          if (
            value &&
            !/^https?:\/\/.*\..*$/i.test(
              value.trim()
            )
          ) {
            newErrors.website_url =
              'Enter a valid website URL';
          }
          break;
      }

      setErrors((previous) => {
        const updated = {
          ...previous,
        };

        delete updated[field];

        return {
          ...updated,
          ...newErrors,
        };
      });

      return (
        Object.keys(newErrors).length === 0
      );
    },
    []
  );

  const handleBlur = (
    field: keyof FormData
  ) => {
    setTouched((previous) => ({
      ...previous,
      [field]: true,
    }));

    validateField(
      field,
      formData[field]
    );
  };

  const handleChange = <
    K extends keyof FormData
  >(
    field: K,
    value: FormData[K]
  ) => {
    setFormData((previous) => {
      const updated = {
        ...previous,
        [field]: value,
      };

      calculateProfileCompletion(
        updated
      );

      return updated;
    });

    if (errors[field]) {
      validateField(field, value);
    }
  };

  // ============================================
  // TAG MANAGEMENT
  // ============================================

  const addTag = (
    type:
      | 'languages'
      | 'skills'
      | 'interests',
    value: string
  ) => {
    const trimmed = value.trim();

    if (!trimmed) return;

    const alreadyExists =
      formData[type].some(
        (item) =>
          item.toLowerCase() ===
          trimmed.toLowerCase()
      );

    if (alreadyExists) return;

    setFormData((previous) => {
      const updated = {
        ...previous,
        [type]: [
          ...previous[type],
          trimmed,
        ],
      };

      calculateProfileCompletion(
        updated
      );

      return updated;
    });
  };

  const removeTag = (
    type:
      | 'languages'
      | 'skills'
      | 'interests',
    value: string
  ) => {
    setFormData((previous) => {
      const updated = {
        ...previous,
        [type]: previous[type].filter(
          (item) => item !== value
        ),
      };

      calculateProfileCompletion(
        updated
      );

      return updated;
    });
  };

  // ============================================
  // PLATFORM MANAGEMENT
  // ============================================

  const togglePlatform = (
    platform: string
  ) => {
    setSelectedPlatforms(
      (previous) =>
        previous.includes(platform)
          ? previous.filter(
              (item) => item !== platform
            )
          : [
              ...previous,
              platform,
            ]
    );
  };

  const filteredPlatforms =
    PLATFORM_OPTIONS.filter(
      (platform) =>
        platform
          .toLowerCase()
          .includes(
            platformSearch.toLowerCase()
          )
    );

  // ============================================
  // SUBMIT VALIDATION
  // ============================================

  const handleSubmit = () => {
    if (!user) {
      addError(
        'You must be signed in to save your profile.'
      );
      return;
    }

    if (isSaving) return;

    let isValid = true;

    const requiredFields: Array<
      keyof FormData
    > = [
      'full_name',
      'username',
    ];

    requiredFields.forEach((field) => {
      setTouched((previous) => ({
        ...previous,
        [field]: true,
      }));

      const valid = validateField(
        field,
        formData[field]
      );

      if (!valid) {
        isValid = false;
      }
    });

    [
      'linkedin_url',
      'github_url',
      'website_url',
    ].forEach((field) => {
      const valid = validateField(
        field as keyof FormData,
        formData[
          field as keyof FormData
        ]
      );

      if (!valid) {
        isValid = false;
      }
    });

    if (!isValid) {
      addError(
        'Please fix the highlighted validation errors before saving.'
      );
      return;
    }

    setShowSaveDialog(true);
  };

  // ============================================
  // SAVE PROFILE
  // ============================================

  const confirmSave = async () => {
    if (!user || isSaving) {
      return;
    }

    setShowSaveDialog(false);
    setIsSaving(true);

    try {
      // ----------------------------------------
      // CLEAN DATA
      // ----------------------------------------

      const profilePayload = {
        full_name:
          formData.full_name.trim(),

        username:
          formData.username.trim(),

        bio:
          formData.bio.trim() || null,

        country:
          formData.country.trim() || null,

        city:
          formData.city.trim() || null,

        experience_level:
          formData.experience_level ||
          null,

        current_occupation:
          formData.current_occupation.trim() ||
          null,

        employer:
          formData.employer.trim() || null,

        highest_education:
          formData.highest_education ||
          null,

        field_of_study:
          formData.field_of_study.trim() ||
          null,

        school:
          formData.school.trim() || null,

        linkedin_url:
          formData.linkedin_url.trim() ||
          null,

        github_url:
          formData.github_url.trim() ||
          null,

        website_url:
          formData.website_url.trim() ||
          null,

        avatar_url:
          formData.avatar_url || null,

        languages:
          formData.languages || [],

        skills:
          formData.skills || [],

        interests:
          formData.interests || [],

        email_notifications:
          formData.email_notifications,

        job_alerts:
          formData.job_alerts,

        is_public:
          formData.is_public,

        opt_in_talent_pool:
          formData.opt_in_talent_pool,

        updated_at:
          new Date().toISOString(),
      };

      // ----------------------------------------
      // STEP 1: UPDATE EXISTING PROFILE
      // ----------------------------------------

      const {
        data: updatedProfile,
        error: profileUpdateError,
      } = await supabase
        .from('profiles')
        .update(profilePayload)
        .eq('id', user.id)
        .select('id')
        .maybeSingle();

      if (profileUpdateError) {
        console.error(
          'PROFILE UPDATE ERROR:',
          {
            code:
              profileUpdateError.code,
            message:
              profileUpdateError.message,
            details:
              profileUpdateError.details,
            hint:
              profileUpdateError.hint,
          }
        );

        throw profileUpdateError;
      }

      // ----------------------------------------
      // STEP 2: FALLBACK INSERT ONLY IF
      // PROFILE DOES NOT EXIST
      // ----------------------------------------

      if (!updatedProfile) {
        const {
          error: profileInsertError,
        } = await supabase
          .from('profiles')
          .insert({
            id: user.id,
            ...profilePayload,
          });

        if (profileInsertError) {
          console.error(
            'PROFILE INSERT ERROR:',
            {
              code:
                profileInsertError.code,
              message:
                profileInsertError.message,
              details:
                profileInsertError.details,
              hint:
                profileInsertError.hint,
            }
          );

          throw profileInsertError;
        }
      }

      // ----------------------------------------
      // STEP 3: REMOVE OLD PLATFORMS
      // ----------------------------------------

      const {
        error: deletePlatformsError,
      } = await supabase
        .from('user_platforms')
        .delete()
        .eq('user_id', user.id);

      if (deletePlatformsError) {
        console.error(
          'DELETE USER PLATFORMS ERROR:',
          {
            code:
              deletePlatformsError.code,
            message:
              deletePlatformsError.message,
            details:
              deletePlatformsError.details,
            hint:
              deletePlatformsError.hint,
          }
        );

        throw new Error(
          `Platform preferences could not be updated: ${deletePlatformsError.message}`
        );
      }

      // ----------------------------------------
      // STEP 4: INSERT SELECTED PLATFORMS
      // ----------------------------------------

      if (
        selectedPlatforms.length >
        0
      ) {
        const platformRows =
          selectedPlatforms.map(
            (platform) => ({
              user_id: user.id,
              platform_name:
                platform,
            })
          );

        const {
          error: insertPlatformsError,
        } = await supabase
          .from('user_platforms')
          .insert(platformRows);

        if (
          insertPlatformsError
        ) {
          console.error(
            'INSERT USER PLATFORMS ERROR:',
            {
              code:
                insertPlatformsError.code,
              message:
                insertPlatformsError.message,
              details:
                insertPlatformsError.details,
              hint:
                insertPlatformsError.hint,
            }
          );

          throw new Error(
            `Platform preferences could not be saved: ${insertPlatformsError.message}`
          );
        }
      }

      // ----------------------------------------
      // STEP 5: UPDATE LOCAL COMPLETION
      // ----------------------------------------

      calculateProfileCompletion(
        formData
      );

      // ----------------------------------------
      // SUCCESS
      // ----------------------------------------

      addSuccess(
        'Profile saved successfully! 🎉'
      );

      // Give Supabase/UI a moment to finish
      // before navigating.
      setTimeout(() => {
        router.push(
          '/dashboard/profile'
        );
      }, 300);
    } catch (error: any) {
      console.error(
        '===================================='
      );
      console.error(
        'PROFILE SAVE FAILED'
      );
      console.error(
        '===================================='
      );
      console.error(
        'Error:',
        error
      );
      console.error(
        'Code:',
        error?.code
      );
      console.error(
        'Message:',
        error?.message
      );
      console.error(
        'Details:',
        error?.details
      );
      console.error(
        'Hint:',
        error?.hint
      );

      const message =
        getDatabaseErrorMessage(
          error
        );

      addError(message);
    } finally {
      setIsSaving(false);
    }
  };

  // ============================================
  // AVATAR UPLOAD
  // ============================================

  const handleAvatarUpload = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file =
      e.target.files?.[0];

    if (!file) return;

    const validTypes = [
      'image/jpeg',
      'image/png',
      'image/webp',
      'image/gif',
    ];

    if (!validTypes.includes(file.type)) {
      addError(
        'Please upload a valid image: JPEG, PNG, WebP, or GIF.'
      );

      e.target.value = '';
      return;
    }

    const maxSize =
      5 * 1024 * 1024;

    if (file.size > maxSize) {
      addError(
        'Image must be smaller than 5MB.'
      );

      e.target.value = '';
      return;
    }

    if (!user) {
      addError(
        'You must be signed in to upload a profile photo.'
      );

      e.target.value = '';
      return;
    }

    setIsSaving(true);

    try {
      const bucketName =
        'avatars';

      const fileExt =
        file.name
          .split('.')
          .pop()
          ?.toLowerCase() ||
        'jpg';

      // Cleaner bucket structure:
      // avatars/{userId}/{timestamp}.{ext}
      const filePath =
        `${user.id}/${Date.now()}.${fileExt}`;

      // ----------------------------------------
      // UPLOAD
      // ----------------------------------------

      const {
        error: uploadError,
      } = await supabase.storage
        .from(bucketName)
        .upload(
          filePath,
          file,
          {
            cacheControl:
              '3600',
            upsert: true,
            contentType:
              file.type,
          }
        );

      if (uploadError) {
        console.error(
          'AVATAR UPLOAD ERROR:',
          uploadError
        );

        throw uploadError;
      }

      // ----------------------------------------
      // PUBLIC URL
      // ----------------------------------------

      const {
        data: urlData,
      } = supabase.storage
        .from(bucketName)
        .getPublicUrl(
          filePath
        );

      const avatarUrl =
        urlData?.publicUrl;

      if (!avatarUrl) {
        throw new Error(
          'Could not generate the profile image URL.'
        );
      }

      // ----------------------------------------
      // UPDATE LOCAL FORM
      // ----------------------------------------

      setFormData(
        (previous) => ({
          ...previous,
          avatar_url:
            avatarUrl,
        })
      );

      // ----------------------------------------
      // UPDATE DATABASE
      // ----------------------------------------

      const {
        error: avatarDbError,
      } = await supabase
        .from('profiles')
        .update({
          avatar_url:
            avatarUrl,
          updated_at:
            new Date().toISOString(),
        })
        .eq(
          'id',
          user.id
        );

      if (avatarDbError) {
        console.error(
          'AVATAR DATABASE UPDATE ERROR:',
          avatarDbError
        );

        throw avatarDbError;
      }

      addSuccess(
        'Profile photo updated successfully! 🎉'
      );

      // Refresh profile state without
      // showing the full-page loader.
      const {
        data: refreshedProfile,
        error:
          refreshedProfileError,
      } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .maybeSingle();

      if (
        refreshedProfileError
      ) {
        console.warn(
          'Profile refresh after avatar upload failed:',
          refreshedProfileError
        );
      }

      if (refreshedProfile) {
        setFormData(
          (previous) => ({
            ...previous,
            avatar_url:
              refreshedProfile.avatar_url ||
              avatarUrl,
          })
        );
      }
    } catch (error: any) {
      console.error(
        'AVATAR PROCESS FAILED:',
        error
      );

      addError(
        getDatabaseErrorMessage(
          error
        )
      );
    } finally {
      setIsSaving(false);

      // Allow selecting the same image again.
      e.target.value = '';
    }
  };

  // ============================================
  // LOADING
  // ============================================

  if (
    isLoading ||
    authLoading
  ) {
    return (
      <div className="container mx-auto px-4 py-6 sm:py-8 max-w-7xl space-y-6">
        <div className="flex items-center justify-between gap-4">
          <Skeleton className="h-10 w-48" />
          <Skeleton className="h-10 w-32" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Skeleton className="h-96 rounded-2xl" />

          <Skeleton className="h-96 lg:col-span-2 rounded-2xl" />
        </div>
      </div>
    );
  }

  // ============================================
  // MAIN RENDER
  // ============================================

  return (
    <div className="container mx-auto px-4 py-5 sm:py-8 max-w-7xl space-y-6 sm:space-y-8 pb-10">

      {/* HEADER */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="min-w-0">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium bg-primary/10 text-primary border border-primary/20 backdrop-blur-md mb-2">
            <User className="h-3.5 w-3.5" />

            Profile Settings
          </div>

          <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight bg-gradient-to-r from-foreground via-foreground/90 to-muted-foreground bg-clip-text text-transparent">
            Edit Profile
          </h1>

          <p className="text-muted-foreground text-sm mt-1">
            Complete your profile to get discovered by top AI companies
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <Link
            href="/dashboard/profile"
            className="flex-1 sm:flex-none"
          >
            <Button
              variant="outline"
              size="sm"
              className="gap-2 w-full"
              disabled={isSaving}
            >
              <X className="h-4 w-4" />

              Cancel
            </Button>
          </Link>

          <Button
            onClick={handleSubmit}
            disabled={
              isSaving ||
              !user
            }
            size="sm"
            className="gap-2 shadow-lg shadow-primary/20 flex-1 sm:flex-none"
          >
            {isSaving ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />

                Saving...
              </>
            ) : (
              <>
                <Save className="h-4 w-4" />

                Save Profile
              </>
            )}
          </Button>
        </div>
      </div>

      {/* PROFILE COMPLETION */}
      <Card className="p-4 bg-gradient-to-r from-primary/5 via-primary/10 to-primary/5 border-primary/20">
        <div className="flex flex-col md:flex-row md:items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
              <Target className="h-5 w-5 text-primary" />
            </div>

            <div>
              <p className="text-sm font-medium">
                Profile Completion
              </p>

              <p className="text-xs text-muted-foreground">
                {profileCompletion}% complete
              </p>
            </div>
          </div>

          <div className="flex-1 w-full">
            <Progress
              value={
                profileCompletion
              }
              className="h-2"
            />
          </div>

          <div className="text-sm font-semibold text-primary">
            {profileCompletion <
            50
              ? '📝 Complete your profile'
              : profileCompletion <
                80
              ? '💪 Almost there!'
              : '🎉 Great profile!'}
          </div>
        </div>
      </Card>

      {/* TABS */}
      <Tabs
        value={activeTab}
        onValueChange={
          setActiveTab
        }
      >
        <TabsList className="grid grid-cols-2 md:grid-cols-4 gap-1 h-auto p-1">
          <TabsTrigger
            value="basic"
            className="gap-2 py-2.5"
          >
            <User className="h-4 w-4" />

            <span>Basic Info</span>
          </TabsTrigger>

          <TabsTrigger
            value="professional"
            className="gap-2 py-2.5"
          >
            <Briefcase className="h-4 w-4" />

            <span>Professional</span>
          </TabsTrigger>

          <TabsTrigger
            value="skills"
            className="gap-2 py-2.5"
          >
            <Code2 className="h-4 w-4" />

            <span>Skills</span>
          </TabsTrigger>

          <TabsTrigger
            value="preferences"
            className="gap-2 py-2.5"
          >
            <Sliders className="h-4 w-4" />

            <span>Preferences</span>
          </TabsTrigger>
        </TabsList>

        {/* ======================================
            BASIC INFO
        ====================================== */}

        <TabsContent
          value="basic"
          className="mt-6 space-y-6"
        >
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

            {/* AVATAR */}
            <ProfileSection
              title="Profile Photo"
              description="Upload a professional photo"
              icon={
                <Camera className="h-4 w-4" />
              }
            >
              <div className="flex flex-col items-center">
                <div className="relative">
                  <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-2xl bg-gradient-to-br from-primary to-primary/80 text-primary-foreground font-bold text-5xl flex items-center justify-center border-4 border-background shadow-xl overflow-hidden">
                    {formData.avatar_url ? (
                      <img
                        src={
                          formData.avatar_url
                        }
                        alt={
                          formData.full_name ||
                          'Profile avatar'
                        }
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      getInitials(
                        formData.full_name ||
                          user?.email ||
                          'U'
                      )
                    )}
                  </div>

                  <label
                    htmlFor="avatar-upload-edit"
                    className="absolute -bottom-1 -right-1 p-2 rounded-xl bg-primary text-primary-foreground hover:scale-105 transition-transform shadow-md cursor-pointer"
                    aria-label="Upload profile photo"
                  >
                    {isSaving ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Camera className="h-4 w-4" />
                    )}
                  </label>

                  <input
                    id="avatar-upload-edit"
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    className="hidden"
                    onChange={
                      handleAvatarUpload
                    }
                    disabled={
                      isSaving
                    }
                  />
                </div>

                <p className="text-xs text-muted-foreground mt-3 text-center">
                  PNG, JPG, WebP or GIF
                  <br />
                  Maximum 5MB
                </p>
              </div>
            </ProfileSection>

            {/* PERSONAL INFO */}
            <div className="lg:col-span-2 space-y-6">
              <ProfileSection
                title="Personal Information"
                description="Tell us about yourself"
                icon={
                  <User className="h-4 w-4" />
                }
              >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

                  {/* FULL NAME */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-muted-foreground">
                      Full Name{' '}
                      <span className="text-destructive">
                        *
                      </span>
                    </label>

                    <Input
                      value={
                        formData.full_name
                      }
                      onChange={(e) =>
                        handleChange(
                          'full_name',
                          e.target.value
                        )
                      }
                      onBlur={() =>
                        handleBlur(
                          'full_name'
                        )
                      }
                      placeholder="Your full name"
                      className={cn(
                        'bg-background/50',
                        touched.full_name &&
                          errors.full_name &&
                          'border-destructive'
                      )}
                    />

                    {touched.full_name &&
                      errors.full_name && (
                        <p className="text-[11px] text-destructive flex items-center gap-1">
                          <AlertCircle className="h-3 w-3" />

                          {
                            errors.full_name
                          }
                        </p>
                      )}
                  </div>

                  {/* USERNAME */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-muted-foreground">
                      Username{' '}
                      <span className="text-destructive">
                        *
                      </span>
                    </label>

                    <Input
                      value={
                        formData.username
                      }
                      onChange={(e) =>
                        handleChange(
                          'username',
                          e.target.value
                        )
                      }
                      onBlur={() =>
                        handleBlur(
                          'username'
                        )
                      }
                      placeholder="Username"
                      className={cn(
                        'bg-background/50',
                        touched.username &&
                          errors.username &&
                          'border-destructive'
                      )}
                    />

                    {touched.username &&
                      errors.username && (
                        <p className="text-[11px] text-destructive flex items-center gap-1">
                          <AlertCircle className="h-3 w-3" />

                          {
                            errors.username
                          }
                        </p>
                      )}
                  </div>
                </div>

                {/* BIO */}
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-muted-foreground">
                    Bio
                  </label>

                  <textarea
                    value={
                      formData.bio
                    }
                    maxLength={500}
                    onChange={(e) =>
                      handleChange(
                        'bio',
                        e.target.value
                      )
                    }
                    placeholder="Tell us about your expertise, background, and goals..."
                    className="w-full min-h-[100px] rounded-xl border border-border/60 bg-background/50 px-3 py-2 text-sm focus:ring-1 focus:ring-primary outline-none transition-all resize-y"
                  />

                  <p className="text-[10px] text-muted-foreground text-right">
                    {
                      formData.bio
                        ?.length || 0
                    }
                    /500 characters
                  </p>
                </div>

                {/* LOCATION */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-muted-foreground">
                      Country
                    </label>

                    <select
                      value={
                        formData.country
                      }
                      onChange={(e) =>
                        handleChange(
                          'country',
                          e.target.value
                        )
                      }
                      className="w-full h-11 rounded-xl bg-background/50 border border-border/60 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all appearance-none cursor-pointer"
                    >
                      <option value="">
                        Select country...
                      </option>

                      {COUNTRY_OPTIONS.map(
                        (country) => (
                          <option
                            key={
                              country
                            }
                            value={
                              country
                            }
                          >
                            {country}
                          </option>
                        )
                      )}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-muted-foreground">
                      City
                    </label>

                    <Input
                      value={
                        formData.city
                      }
                      onChange={(e) =>
                        handleChange(
                          'city',
                          e.target.value
                        )
                      }
                      placeholder="e.g. Lagos, San Francisco"
                      className="bg-background/50"
                    />
                  </div>
                </div>
              </ProfileSection>
            </div>
          </div>
        </TabsContent>

        {/* ======================================
            PROFESSIONAL
        ====================================== */}

        <TabsContent
          value="professional"
          className="mt-6 space-y-6"
        >
          <ProfileSection
            title="Professional Details"
            description="Your career and education information"
            icon={
              <Briefcase className="h-4 w-4" />
            }
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground">
                  Experience Level
                </label>

                <select
                  value={
                    formData.experience_level
                  }
                  onChange={(e) =>
                    handleChange(
                      'experience_level',
                      e.target.value
                    )
                  }
                  className="w-full h-11 rounded-xl bg-background/50 border border-border/60 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all appearance-none cursor-pointer"
                >
                  <option value="">
                    Select level...
                  </option>

                  {EXPERIENCE_LEVELS.map(
                    (level) => (
                      <option
                        key={
                          level.value
                        }
                        value={
                          level.value
                        }
                      >
                        {level.icon}{' '}
                        {level.label}
                      </option>
                    )
                  )}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground">
                  Current Occupation
                </label>

                <Input
                  value={
                    formData.current_occupation
                  }
                  onChange={(e) =>
                    handleChange(
                      'current_occupation',
                      e.target.value
                    )
                  }
                  placeholder="e.g. AI Data Specialist"
                  className="bg-background/50"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground">
                  Employer
                </label>

                <Input
                  value={
                    formData.employer
                  }
                  onChange={(e) =>
                    handleChange(
                      'employer',
                      e.target.value
                    )
                  }
                  placeholder="Company name"
                  className="bg-background/50"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground">
                  Highest Education
                </label>

                <select
                  value={
                    formData.highest_education
                  }
                  onChange={(e) =>
                    handleChange(
                      'highest_education',
                      e.target.value
                    )
                  }
                  className="w-full h-11 rounded-xl bg-background/50 border border-border/60 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all appearance-none cursor-pointer"
                >
                  <option value="">
                    Select degree...
                  </option>

                  {EDUCATION_OPTIONS.map(
                    (education) => (
                      <option
                        key={
                          education.value
                        }
                        value={
                          education.value
                        }
                      >
                        {
                          education.label
                        }
                      </option>
                    )
                  )}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground">
                  Field of Study
                </label>

                <Input
                  value={
                    formData.field_of_study
                  }
                  onChange={(e) =>
                    handleChange(
                      'field_of_study',
                      e.target.value
                    )
                  }
                  placeholder="e.g. Computer Science"
                  className="bg-background/50"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground">
                  School / Institution
                </label>

                <Input
                  value={
                    formData.school
                  }
                  onChange={(e) =>
                    handleChange(
                      'school',
                      e.target.value
                    )
                  }
                  placeholder="University / College"
                  className="bg-background/50"
                />
              </div>
            </div>
          </ProfileSection>

          {/* SOCIAL LINKS */}
          <ProfileSection
            title="Social & Professional Links"
            description="Connect your online presence"
            icon={
              <Link2 className="h-4 w-4" />
            }
          >
            <div className="space-y-4">

              {/* LINKEDIN */}
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground flex items-center gap-1.5">
                  <FaLinkedin className="h-3.5 w-3.5 text-blue-500" />

                  LinkedIn
                </label>

                <Input
                  value={
                    formData.linkedin_url
                  }
                  onChange={(e) =>
                    handleChange(
                      'linkedin_url',
                      e.target.value
                    )
                  }
                  onBlur={() =>
                    handleBlur(
                      'linkedin_url'
                    )
                  }
                  placeholder="https://linkedin.com/in/username"
                  className={cn(
                    'bg-background/50',
                    touched.linkedin_url &&
                      errors.linkedin_url &&
                      'border-destructive'
                  )}
                />

                {touched.linkedin_url &&
                  errors.linkedin_url && (
                    <p className="text-[11px] text-destructive">
                      {
                        errors.linkedin_url
                      }
                    </p>
                  )}
              </div>

              {/* GITHUB */}
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground flex items-center gap-1.5">
                  <FaGithub className="h-3.5 w-3.5" />

                  GitHub
                </label>

                <Input
                  value={
                    formData.github_url
                  }
                  onChange={(e) =>
                    handleChange(
                      'github_url',
                      e.target.value
                    )
                  }
                  onBlur={() =>
                    handleBlur(
                      'github_url'
                    )
                  }
                  placeholder="https://github.com/username"
                  className={cn(
                    'bg-background/50',
                    touched.github_url &&
                      errors.github_url &&
                      'border-destructive'
                  )}
                />

                {touched.github_url &&
                  errors.github_url && (
                    <p className="text-[11px] text-destructive">
                      {
                        errors.github_url
                      }
                    </p>
                  )}
              </div>

              {/* WEBSITE */}
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground flex items-center gap-1.5">
                  <Globe className="h-3.5 w-3.5 text-emerald-500" />

                  Portfolio / Website
                </label>

                <Input
                  value={
                    formData.website_url
                  }
                  onChange={(e) =>
                    handleChange(
                      'website_url',
                      e.target.value
                    )
                  }
                  onBlur={() =>
                    handleBlur(
                      'website_url'
                    )
                  }
                  placeholder="https://yourwebsite.com"
                  className={cn(
                    'bg-background/50',
                    touched.website_url &&
                      errors.website_url &&
                      'border-destructive'
                  )}
                />

                {touched.website_url &&
                  errors.website_url && (
                    <p className="text-[11px] text-destructive">
                      {
                        errors.website_url
                      }
                    </p>
                  )}
              </div>
            </div>
          </ProfileSection>
        </TabsContent>

        {/* ======================================
            SKILLS
        ====================================== */}

        <TabsContent
          value="skills"
          className="mt-6 space-y-6"
        >
          <ProfileSection
            title="Skills & Expertise"
            description="Showcase your technical abilities"
            icon={
              <Code2 className="h-4 w-4" />
            }
          >
            <TagInput
              label="Technical Skills"
              placeholder="Add a skill (e.g. Python, RLHF)..."
              tags={
                formData.skills
              }
              suggestions={
                SKILL_SUGGESTIONS
              }
              onAddTag={(tag) =>
                addTag(
                  'skills',
                  tag
                )
              }
              onRemoveTag={(tag) =>
                removeTag(
                  'skills',
                  tag
                )
              }
              maxTags={20}
            />
          </ProfileSection>

          <ProfileSection
            title="Languages"
            description="Languages you speak"
            icon={
              <LanguagesIcon className="h-4 w-4" />
            }
          >
            <TagInput
              label="Languages"
              placeholder="Add a language (e.g. English, French)..."
              tags={
                formData.languages
              }
              suggestions={
                LANGUAGE_SUGGESTIONS
              }
              onAddTag={(tag) =>
                addTag(
                  'languages',
                  tag
                )
              }
              onRemoveTag={(tag) =>
                removeTag(
                  'languages',
                  tag
                )
              }
              maxTags={10}
            />
          </ProfileSection>

          <ProfileSection
            title="Interests & Specializations"
            description="Areas you're passionate about"
            icon={
              <Heart className="h-4 w-4" />
            }
          >
            <TagInput
              label="Interests"
              placeholder="Add interest (e.g. LLM Evaluation)..."
              tags={
                formData.interests
              }
              suggestions={
                INTEREST_SUGGESTIONS
              }
              onAddTag={(tag) =>
                addTag(
                  'interests',
                  tag
                )
              }
              onRemoveTag={(tag) =>
                removeTag(
                  'interests',
                  tag
                )
              }
              maxTags={15}
            />
          </ProfileSection>
        </TabsContent>

        {/* ======================================
            PREFERENCES
        ====================================== */}

        <TabsContent
          value="preferences"
          className="mt-6 space-y-6"
        >
          {/* PLATFORMS */}
          <ProfileSection
            title="Platform Experience"
            description="Select the AI platforms you've worked with"
            icon={
              <Building className="h-4 w-4" />
            }
          >
            <div className="relative">
              <Search className="h-3.5 w-3.5 absolute left-3 top-3 text-muted-foreground" />

              <Input
                placeholder="Search platforms..."
                value={
                  platformSearch
                }
                onChange={(e) =>
                  setPlatformSearch(
                    e.target.value
                  )
                }
                className="pl-9 text-xs h-9 bg-background/50 border-border/60"
              />
            </div>

            <div className="flex flex-wrap gap-2 max-h-56 overflow-y-auto pr-1">
              {filteredPlatforms.map(
                (platform) => {
                  const isSelected =
                    selectedPlatforms.includes(
                      platform
                    );

                  return (
                    <button
                      key={
                        platform
                      }
                      type="button"
                      onClick={() =>
                        togglePlatform(
                          platform
                        )
                      }
                      className={cn(
                        'px-3 py-1.5 rounded-xl text-xs font-medium transition-all duration-200 border flex items-center gap-1.5',
                        isSelected
                          ? 'bg-primary text-primary-foreground border-primary shadow-sm'
                          : 'bg-background/40 hover:bg-muted/80 border-border/60 text-muted-foreground'
                      )}
                    >
                      {isSelected && (
                        <Check className="h-3 w-3" />
                      )}

                      {platform}
                    </button>
                  );
                }
              )}
            </div>

            <p className="text-[10px] text-muted-foreground">
              {
                selectedPlatforms.length
              }{' '}
              platforms selected
            </p>
          </ProfileSection>

          {/* PRIVACY */}
          <ProfileSection
            title="Privacy & Preferences"
            description="Control your visibility and notifications"
            icon={
              <Shield className="h-4 w-4" />
            }
          >
            <div className="space-y-4">

              {/* TALENT POOL */}
              <div className="flex items-center justify-between gap-4 p-3 border rounded-lg">
                <div className="min-w-0">
                  <p className="text-sm font-medium">
                    Talent Pool
                  </p>

                  <p className="text-xs text-muted-foreground">
                    Allow recruiters to discover your profile
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    handleChange(
                      'opt_in_talent_pool',
                      !formData.opt_in_talent_pool
                    )
                  }
                  className={cn(
                    'w-11 h-6 rounded-full transition-colors relative shrink-0',
                    formData.opt_in_talent_pool
                      ? 'bg-primary'
                      : 'bg-muted'
                  )}
                  aria-label="Toggle talent pool"
                >
                  <span
                    className={cn(
                      'absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white transition-transform shadow-sm',
                      formData.opt_in_talent_pool &&
                        'translate-x-5'
                    )}
                  />
                </button>
              </div>

              {/* EMAIL */}
              <div className="flex items-center justify-between gap-4 p-3 border rounded-lg">
                <div className="min-w-0">
                  <p className="text-sm font-medium">
                    Email Notifications
                  </p>

                  <p className="text-xs text-muted-foreground">
                    Receive important account updates
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    handleChange(
                      'email_notifications',
                      !formData.email_notifications
                    )
                  }
                  className={cn(
                    'w-11 h-6 rounded-full transition-colors relative shrink-0',
                    formData.email_notifications
                      ? 'bg-primary'
                      : 'bg-muted'
                  )}
                  aria-label="Toggle email notifications"
                >
                  <span
                    className={cn(
                      'absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white transition-transform shadow-sm',
                      formData.email_notifications &&
                        'translate-x-5'
                    )}
                  />
                </button>
              </div>

              {/* JOB ALERTS */}
              <div className="flex items-center justify-between gap-4 p-3 border rounded-lg">
                <div className="min-w-0">
                  <p className="text-sm font-medium">
                    Job Alerts
                  </p>

                  <p className="text-xs text-muted-foreground">
                    Get notified about new opportunities
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    handleChange(
                      'job_alerts',
                      !formData.job_alerts
                    )
                  }
                  className={cn(
                    'w-11 h-6 rounded-full transition-colors relative shrink-0',
                    formData.job_alerts
                      ? 'bg-primary'
                      : 'bg-muted'
                  )}
                  aria-label="Toggle job alerts"
                >
                  <span
                    className={cn(
                      'absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white transition-transform shadow-sm',
                      formData.job_alerts &&
                        'translate-x-5'
                    )}
                  />
                </button>
              </div>

              {/* PUBLIC PROFILE */}
              <div className="flex items-center justify-between gap-4 p-3 border rounded-lg">
                <div className="min-w-0">
                  <p className="text-sm font-medium">
                    Public Profile
                  </p>

                  <p className="text-xs text-muted-foreground">
                    Allow others to view your profile
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    handleChange(
                      'is_public',
                      !formData.is_public
                    )
                  }
                  className={cn(
                    'w-11 h-6 rounded-full transition-colors relative shrink-0',
                    formData.is_public
                      ? 'bg-primary'
                      : 'bg-muted'
                  )}
                  aria-label="Toggle public profile"
                >
                  <span
                    className={cn(
                      'absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white transition-transform shadow-sm',
                      formData.is_public &&
                        'translate-x-5'
                    )}
                  />
                </button>
              </div>
            </div>
          </ProfileSection>
        </TabsContent>
      </Tabs>

      {/* ======================================
          SAVE CONFIRMATION
      ====================================== */}

      <AlertDialog
        open={
          showSaveDialog
        }
        onOpenChange={
          setShowSaveDialog
        }
      >
        <AlertDialogContent className="max-w-md">
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <Save className="h-5 w-5 text-primary" />

              Save Changes?
            </AlertDialogTitle>

            <AlertDialogDescription>
              Are you sure you want to save your profile changes?

              <br />

              <span className="text-muted-foreground text-sm">
                Your updated profile will be visible according to your privacy settings.
              </span>
            </AlertDialogDescription>
          </AlertDialogHeader>

          <AlertDialogFooter className="flex-col sm:flex-row gap-2">
            <AlertDialogCancel
              disabled={isSaving}
              className="w-full sm:w-auto"
            >
              Cancel
            </AlertDialogCancel>

            <AlertDialogAction
              onClick={
                confirmSave
              }
              disabled={
                isSaving
              }
              className="bg-primary text-primary-foreground hover:bg-primary/90 w-full sm:w-auto"
            >
              {isSaving ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />

                  Saving...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4 mr-2" />

                  Save Profile
                </>
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

// ============================================
// ERROR BOUNDARY
// ============================================

export default function EditProfilePage() {
  return (
    <ErrorBoundary
      variant="hero"
      showReport={true}
      onError={(error) => {
        console.error(
          'Edit Profile page error:',
          error
        );
      }}
      onReset={() => {
        if (
          typeof window !==
          'undefined'
        ) {
          window.location.reload();
        }
      }}
    >
      <EditProfileContent />
    </ErrorBoundary>
  );
}