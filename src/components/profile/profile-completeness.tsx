'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  CheckCircle,
  Circle,
  AlertCircle,
  User,
  Mail,
  MapPin,
  Building2,
  Briefcase,
  GraduationCap,
  BookOpen,
  Globe,
  Link as LinkIcon,
  Sparkles,
  Shield,
  Users,
  Award,
  Clock,
  Calendar,
  FileText,
  Download,
  Upload,
  Camera,
  Loader2,
  ArrowRight,
  ChevronRight,
  Lock,
  Key,
  Settings,
  LogOut,
  Heart,
  Star,
  TrendingUp,
  Zap,
  Rocket,
  Crown,
  Medal,
  Trophy,
  Briefcase as BriefcaseIcon,
  GraduationCap as GraduationCapIcon,
  Languages,
  Code,
  PenTool,
  BarChart,
  Globe as GlobeIcon,
  Mail as MailIcon,
  Phone,
  MapPin as MapPinIcon,
  Building,
  UserCheck,
  Check,
  X as XIcon,
  Plus,
  Minus,
  Trash2,
  Edit,
  Copy,
  ExternalLink,
  AlertTriangle,
  Info,
  ThumbsUp,
  MessageSquare,
  Send,
  FileText as FileTextIcon,
  ListChecks,
  Target,
  Flag,
  Trophy as TrophyIcon,
  Medal as MedalIcon,
  Crown as CrownIcon,
  Sparkle,
  AtSign
} from 'lucide-react';
import { FaTwitter, FaFacebook, FaGithub, FaLinkedin } from "react-icons/fa";
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils/cn';
import { useAuth } from '@/providers/auth-provider';
import { useToast } from '@/providers/toast-provider';
import { createClient } from '@/lib/supabase/client';

// Types with flexible any support
export interface ProfileCompletenessProps {
  className?: string;
  onComplete?: () => void;
  loading?: boolean;
  variant?: 'default' | 'compact' | 'minimal';
  showTips?: boolean;
  autoCalculate?: boolean;
  [key: string]: any;
}

export interface CompletenessItem {
  id: string;
  label: string;
  description: string;
  completed: boolean;
  required: boolean;
  icon: React.ReactNode;
  link?: string;
  action?: () => void;
  [key: string]: any;
}

export const ProfileCompleteness = ({
  className,
  onComplete,
  loading: initialLoading = false,
  variant = 'default',
  showTips = true,
  autoCalculate = true,
}: ProfileCompletenessProps) => {
  const { user, loading: authLoading } = useAuth();
  // ✅ FIXED: Use individual toast methods
  const { addError } = useToast();
  const supabase = createClient();

  const [profile, setProfile] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(initialLoading);
  const [completeness, setCompleteness] = useState(0);
  const [items, setItems] = useState<CompletenessItem[]>([]);
  const [expandedTips, setExpandedTips] = useState(false);

  // Check profile completeness
  const checkCompleteness = (profileData: any) => {
    const checks = [
      {
        id: 'full_name',
        label: 'Full Name',
        description: 'Add your full name so employers can identify you',
        completed: !!profileData?.full_name?.trim(),
        required: true,
        icon: <User className="h-4 w-4" />,
        link: '/dashboard/profile/edit',
      },
      {
        id: 'username',
        label: 'Username',
        description: 'Choose a unique username for your profile',
        completed: !!profileData?.username?.trim(),
        required: true,
        icon: <AtSign className="h-4 w-4" />,
        link: '/dashboard/profile/edit',
      },
      {
        id: 'bio',
        label: 'Bio',
        description: 'Tell employers about yourself and your experience',
        completed: !!profileData?.bio?.trim() && profileData.bio.length > 20,
        required: false,
        icon: <FileTextIcon className="h-4 w-4" />,
        link: '/dashboard/profile/edit',
      },
      {
        id: 'country',
        label: 'Location',
        description: 'Add your country and city for location-based opportunities',
        completed: !!profileData?.country?.trim(),
        required: false,
        icon: <MapPinIcon className="h-4 w-4" />,
        link: '/dashboard/profile/edit',
      },
      {
        id: 'experience_level',
        label: 'Experience Level',
        description: 'Set your experience level for better job matches',
        completed: !!profileData?.experience_level?.trim(),
        required: false,
        icon: <BarChart className="h-4 w-4" />,
        link: '/dashboard/profile/edit',
      },
      {
        id: 'current_occupation',
        label: 'Current Occupation',
        description: 'Let employers know what you do',
        completed: !!profileData?.current_occupation?.trim(),
        required: false,
        icon: <BriefcaseIcon className="h-4 w-4" />,
        link: '/dashboard/profile/edit',
      },
      {
        id: 'skills',
        label: 'Skills',
        description: 'Add your skills to get matched with relevant jobs',
        completed: profileData?.skills?.length > 0,
        required: false,
        icon: <Code className="h-4 w-4" />,
        link: '/dashboard/profile/edit',
      },
      {
        id: 'languages',
        label: 'Languages',
        description: 'Add languages you speak for multilingual opportunities',
        completed: profileData?.languages?.length > 0,
        required: false,
        icon: <Languages className="h-4 w-4" />,
        link: '/dashboard/profile/edit',
      },
      {
        id: 'linkedin',
        label: 'LinkedIn Profile',
        description: 'Connect your LinkedIn for professional verification',
        completed: !!profileData?.linkedin_url?.trim(),
        required: false,
        icon: <FaLinkedin className="h-4 w-4" />,
        link: '/dashboard/profile/edit',
      },
      {
        id: 'github',
        label: 'GitHub Profile',
        description: 'Showcase your projects and code',
        completed: !!profileData?.github_url?.trim(),
        required: false,
        icon: <FaGithub className="h-4 w-4" />,
        link: '/dashboard/profile/edit',
      },
      {
        id: 'resume',
        label: 'Resume',
        description: 'Upload your resume for easy application',
        completed: !!profileData?.resume_url?.trim(),
        required: false,
        icon: <FileTextIcon className="h-4 w-4" />,
        link: '/dashboard/profile/edit',
      },
      {
        id: 'talent_pool',
        label: 'Talent Pool',
        description: 'Opt-in to get discovered by companies',
        completed: profileData?.opt_in_talent_pool === true,
        required: false,
        icon: <Users className="h-4 w-4" />,
        link: '/dashboard/talent-pool',
      },
    ];

    return checks;
  };

  // Calculate completeness percentage
  const calculateCompleteness = (items: CompletenessItem[]) => {
    const total = items.length;
    const completed = items.filter(item => item.completed).length;
    return Math.round((completed / total) * 100);
  };

  // Get completion message
  const getCompletionMessage = (percentage: number) => {
    if (percentage === 100) {
      return {
        title: 'Profile Complete! 🎉',
        message: "Your profile is fully optimized. You're ready to start applying!",
        color: 'text-emerald-400',
        bgColor: 'bg-emerald-500/10 border-emerald-500/20',
      };
    }
    if (percentage >= 75) {
      return {
        title: 'Almost There! 🚀',
        message: 'Your profile looks great! A few more details will make it perfect.',
        color: 'text-primary',
        bgColor: 'bg-primary/10 border-primary/20',
      };
    }
    if (percentage >= 50) {
      return {
        title: 'Good Progress! 💪',
        message: "You're on the right track. Complete more sections to stand out.",
        color: 'text-amber-400',
        bgColor: 'bg-amber-500/10 border-amber-500/20',
      };
    }
    if (percentage >= 25) {
      return {
        title: 'Getting Started! 📝',
        message: 'Fill in your profile details to attract more opportunities.',
        color: 'text-blue-400',
        bgColor: 'bg-blue-500/10 border-blue-500/20',
      };
    }
    return {
      title: "Let's Get Started! ✨",
      message: 'Complete your profile to unlock all features and opportunities.',
      color: 'text-muted-foreground',
      bgColor: 'bg-white/5 border-white/10',
    };
  };

  // Get next steps
  const getNextSteps = (items: CompletenessItem[]) => {
    const incomplete = items.filter(item => !item.completed);
    return incomplete.slice(0, 3);
  };

  // Load profile data
  useEffect(() => {
    if (!user) return;

    const fetchProfile = async () => {
      setIsLoading(true);
      try {
        const { data, error } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', user.id)
          .single();

        if (error) throw error;

        setProfile(data);

        const items = checkCompleteness(data);
        setItems(items);
        const percentage = calculateCompleteness(items);
        setCompleteness(percentage);

        if (percentage === 100) {
          onComplete?.();
        }

      } catch (error) {
        console.error('Error fetching profile:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchProfile();
  }, [user, supabase]);

  // Loading state
  if (isLoading || authLoading) {
    return (
      <div className="p-8 rounded-3xl bg-white/5 backdrop-blur-2xl border border-white/10 shadow-2xl space-y-4">
        <div className="flex items-center justify-between">
          <Skeleton className="h-6 w-32 bg-white/10 rounded-lg" />
          <Skeleton className="h-6 w-16 bg-white/10 rounded-lg" />
        </div>
        <Skeleton className="h-3 w-full bg-white/10 rounded-full" />
        <Skeleton className="h-16 w-full bg-white/10 rounded-2xl" />
        <div className="space-y-2">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-12 w-full bg-white/10 rounded-2xl" />
          ))}
        </div>
      </div>
    );
  }

  const message = getCompletionMessage(completeness);
  const nextSteps = getNextSteps(items);

  // Compact variant
  if (variant === 'compact') {
    return (
      <div className={cn('p-6 rounded-3xl bg-white/5 backdrop-blur-2xl border border-white/10 shadow-2xl relative overflow-hidden', className)}>
        <div className="absolute top-0 right-0 w-36 h-36 bg-primary/10 rounded-full blur-3xl pointer-events-none -mr-10 -mt-10" />
        <div className="flex items-center gap-4">
          <div className="relative flex-shrink-0">
            <div className="w-16 h-16 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center backdrop-blur-md shadow-inner">
              <span className="text-xl font-extrabold text-primary">{completeness}%</span>
            </div>
            {completeness === 100 && (
              <div className="absolute -top-1.5 -right-1.5 bg-emerald-500 rounded-full p-0.5 shadow-lg">
                <CheckCircle className="h-4 w-4 text-white" />
              </div>
            )}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <h4 className="font-bold text-foreground text-base tracking-tight">Profile Completeness</h4>
              <span className={cn('px-2.5 py-0.5 rounded-full text-xs font-semibold border backdrop-blur-md', completeness === 100 ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30' : 'bg-white/10 text-foreground border-white/20')}>
                {completeness}%
              </span>
            </div>
            <p className="text-xs text-muted-foreground line-clamp-1">{message.message}</p>
            <div className="w-full bg-white/10 rounded-full h-2 mt-3 overflow-hidden p-0.5 border border-white/5">
              <div
                className="bg-gradient-to-r from-primary to-purple-600 h-full rounded-full transition-all duration-500 shadow-sm"
                style={{ width: `${completeness}%` }}
              />
            </div>
          </div>
        </div>
        {completeness < 100 && showTips && (
          <div className="mt-4 pt-4 border-t border-white/10">
            <p className="text-xs text-muted-foreground font-medium">
              {nextSteps.length > 0 ? (
                <>
                  Recommended next: <span className="text-foreground">{nextSteps.map(s => s.label).join(', ')}</span>
                </>
              ) : (
                'Add more details to reach 100%'
              )}
            </p>
          </div>
        )}
      </div>
    );
  }

  // Minimal variant
  if (variant === 'minimal') {
    return (
      <div className={cn('space-y-2.5 p-4 rounded-2xl bg-white/5 backdrop-blur-xl border border-white/10 shadow-lg', className)}>
        <div className="flex items-center justify-between text-xs">
          <span className="font-bold text-foreground tracking-tight">Profile Completeness</span>
          <span className="font-extrabold text-primary">{completeness}%</span>
        </div>
        <div className="w-full bg-white/10 rounded-full h-2 overflow-hidden p-0.5 border border-white/5">
          <div
            className="bg-gradient-to-r from-primary to-purple-600 h-full rounded-full transition-all duration-500 shadow-sm"
            style={{ width: `${completeness}%` }}
          />
        </div>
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
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <h3 className="font-bold text-xl text-foreground tracking-tight">Profile Completeness</h3>
            <p className="text-xs text-muted-foreground mt-0.5">Optimize your credentials for maximum visibility</p>
          </div>
        </div>
        <span className={cn('px-3.5 py-1.5 rounded-full text-xs font-bold border backdrop-blur-md shadow-sm flex items-center gap-1.5', completeness === 100 ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30' : 'bg-white/10 text-foreground border-white/20')}>
          {completeness === 100 ? (
            <>
              <CheckCircle className="h-3.5 w-3.5 text-emerald-400" />
              Complete
            </>
          ) : (
            `${completeness}% Completed`
          )}
        </span>
      </div>

      {/* Progress Bar */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground font-medium">Overall Progress</span>
          <span className="font-extrabold text-foreground">{completeness}%</span>
        </div>
        <div className="w-full bg-white/10 rounded-full h-3 overflow-hidden p-0.5 border border-white/10 backdrop-blur-md">
          <div
            className="bg-gradient-to-r from-primary via-purple-500 to-indigo-500 h-full rounded-full transition-all duration-700 shadow-md"
            style={{ width: `${completeness}%` }}
          />
        </div>
      </div>

      {/* Message Box */}
      <div className={cn(
        'p-4 rounded-2xl border backdrop-blur-xl shadow-lg transition-all duration-300',
        message.bgColor
      )}>
        <div className="flex items-start gap-3.5">
          <div className="flex-shrink-0 mt-0.5">
            {completeness === 100 ? (
              <CheckCircle className="h-5 w-5 text-emerald-400" />
            ) : completeness >= 75 ? (
              <Rocket className="h-5 w-5 text-primary" />
            ) : completeness >= 50 ? (
              <Target className="h-5 w-5 text-amber-400" />
            ) : (
              <Info className="h-5 w-5 text-blue-400" />
            )}
          </div>
          <div>
            <p className={cn('font-bold text-sm tracking-tight', message.color)}>{message.title}</p>
            <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">{message.message}</p>
          </div>
        </div>
      </div>

      {/* Completion Items List */}
      <div className="space-y-2.5 max-h-[360px] overflow-y-auto pr-1 custom-scrollbar">
        {items.map((item) => (
          <div
            key={item.id}
            className={cn(
              'flex items-center gap-3.5 p-3.5 rounded-2xl border transition-all duration-300 backdrop-blur-md',
              item.completed
                ? 'bg-white/[0.02] border-white/5 opacity-75'
                : 'bg-white/5 border-white/10 hover:bg-white/10 hover:border-white/20 shadow-sm'
            )}
          >
            <div className="flex-shrink-0">
              {item.completed ? (
                <div className="w-7 h-7 rounded-xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shadow-inner">
                  <CheckCircle className="h-4 w-4" />
                </div>
              ) : item.required ? (
                <div className="w-7 h-7 rounded-xl bg-amber-500/20 border border-amber-500/30 flex items-center justify-center text-amber-400 shadow-inner">
                  <AlertCircle className="h-4 w-4" />
                </div>
              ) : (
                <div className="w-7 h-7 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center text-muted-foreground shadow-inner">
                  <Circle className="h-4 w-4" />
                </div>
              )}
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className={cn(
                  'text-sm font-semibold tracking-tight',
                  item.completed ? 'text-muted-foreground line-through' : 'text-foreground'
                )}>
                  {item.label}
                </span>
                {item.required && !item.completed && (
                  <span className="px-2 py-0.5 rounded-md bg-destructive/20 border border-destructive/30 text-[10px] font-bold text-destructive">
                    Required
                  </span>
                )}
              </div>
              <p className="text-xs text-muted-foreground truncate mt-0.5">
                {item.description}
              </p>
            </div>

            {!item.completed && item.link && (
              <Link href={item.link}>
                <Button
                  size="sm"
                  className="rounded-xl gap-1.5 bg-white/10 border border-white/20 hover:bg-white/25 text-foreground text-xs font-semibold h-9 px-3.5 shadow-sm transition-all duration-300"
                >
                  <Edit className="h-3.5 w-3.5" />
                  Add
                </Button>
              </Link>
            )}
          </div>
        ))}
      </div>

      {/* Next Steps / Recommendations */}
      {completeness < 100 && showTips && nextSteps.length > 0 && (
        <div className="pt-4 border-t border-white/10">
          <div className="flex items-center gap-2 mb-3">
            <Target className="h-4 w-4 text-primary" />
            <span className="text-sm font-bold text-foreground tracking-tight">Recommended Next Steps</span>
          </div>
          <div className="flex flex-wrap gap-2.5">
            {nextSteps.map((step) => (
              <Link key={step.id} href={step.link || '#'}>
                <Button
                  size="sm"
                  variant="outline"
                  className="rounded-2xl gap-2 text-xs font-semibold bg-white/5 border-white/15 hover:bg-white/10 text-foreground h-10 px-4 backdrop-blur-md shadow-sm transition-all duration-300"
                >
                  <Plus className="h-3.5 w-3.5 text-primary" />
                  Add {step.label}
                </Button>
              </Link>
            ))}
            {items.filter(i => !i.completed).length > 3 && (
              <Link href="/dashboard/profile/edit">
                <Button
                  size="sm"
                  variant="ghost"
                  className="rounded-2xl text-xs font-semibold text-muted-foreground hover:text-foreground h-10 px-4 transition-all duration-300"
                >
                  View All ({items.filter(i => !i.completed).length})
                  <ArrowRight className="h-3.5 w-3.5 ml-1" />
                </Button>
              </Link>
            )}
          </div>
        </div>
      )}

      {/* Completion Celebration Footer */}
      {completeness === 100 && (
        <div className="pt-4 border-t border-white/10 text-center space-y-3">
          <div className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-gradient-to-r from-amber-500/20 to-amber-500/10 border border-amber-500/30 backdrop-blur-md shadow-lg">
            <Trophy className="h-4 w-4 text-amber-400 animate-bounce" />
            <span className="text-sm font-bold text-amber-200">Profile Fully Optimized! 🎉</span>
          </div>
          <p className="text-xs text-muted-foreground">
            You're fully ready to apply to top opportunities and get noticed by recruiters!
          </p>
          <div className="pt-1">
            <Link href="/jobs">
              <Button className="rounded-2xl gap-2 bg-gradient-to-r from-primary to-purple-600 hover:from-primary/90 hover:to-purple-600/90 text-white font-semibold shadow-xl shadow-primary/25 h-12 px-6">
                Explore Job Matches
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProfileCompleteness;