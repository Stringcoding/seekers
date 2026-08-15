'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import {
  Target,
  ChevronLeft,
  Clock,
  Award,
  Users,
  BookOpen,
  Star,
  CheckCircle2,
  Brain,
  Lock,
  Play,
  Share2,
  Copy,
  Check,
  Eye,
  Info,
  AlertCircle,
  TrendingUp,
  BarChart3,
  Trophy,
  Medal,
  Gem,
  Diamond,
  ArrowUpRight,
  ArrowDownRight,
  Activity,
  Timer,
  MessageCircle,
  Heart,
  Plus,
  Minus,
  ChevronDown,
  ChevronUp,
  LayoutGrid,
  Sparkle,
  Wand2,
  Settings,
  Bookmark,
  Tag,
  SortAsc,
  SortDesc,
  Columns,
  FileSpreadsheet,
  Printer,
  Send,
  Archive,
  Undo2,
  Redo2,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Minimize2,
  GripVertical,
  GripHorizontal,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  Bold,
  Italic,
  Underline,
  Strikethrough,
  List as ListIcon,
  ListOrdered,
  Quote,
  Code as CodeIcon,
  Link as LinkIcon,
  Image as ImageIcon,
  Video,
  Music,
  File,
  Folder,
  FolderOpen,
  FolderPlus,
  FilePlus,
  FileMinus,
  FileCheck as FileCheckIcon,
  FileX,
  FileSearch,
  FileText as FileTextIcon,
  FileSpreadsheet as FileSpreadsheetIcon,
  Image as ImageIcon2,
  Video as VideoIcon,
  Music as MusicIcon,
  FileArchive,
  FileKey,
  FileLock,
  RefreshCw, // ✅ Added missing import  // ✅ Added missing import
  Mail,      // ✅ Added missing import
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { FaTwitter, FaLinkedin } from 'react-icons/fa'
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import { Separator } from '@/components/ui/separator';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils/cn';
import { createClient } from '@/lib/supabase/client';
import { useToast } from '@/providers/toast-provider';
import { useAuth } from '@/providers/auth-provider';
import { ErrorBoundary } from '@/components/shared/error-boundary';

// =============================================
// TYPES - Aligned with V2 Schema
// =============================================

interface Assessment {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  assessment_type: 'practice' | 'course' | 'professional' | 'certification';
  question_count: number;
  duration_minutes: number;
  passing_percentage: number;
  max_attempts: number;
  randomize_questions: boolean;
  randomize_options: boolean;
  show_results: boolean;
  show_correct_answers: boolean;
  allow_review: boolean;
  allow_resume: boolean;
  retake_delay_hours: number;
  attempt_policy: 'single' | 'multiple' | 'limited';
  is_paid: boolean;
  price: number;
  currency: string;
  status: 'draft' | 'published' | 'archived';
  created_at: string;
  updated_at: string;
  // Course info
  course_id: string | null;
  course_title: string | null;
  course_slug: string | null;
  // Aggregated
  attempt_count: number;
  completed_count: number;
  pass_count: number;
  avg_score: number;
}

interface UserAttempt {
  id: string;
  attempt_number: number;
  status: 'in_progress' | 'submitted' | 'expired' | 'graded';
  started_at: string;
  submitted_at: string | null;
  expires_at: string | null;
  result?: {
    percentage: number;
    passed: boolean;
    total_questions: number;
    correct_answers: number;
    incorrect_answers: number;
    skipped_answers: number;
    earned_points: number;
    total_points: number;
  };
}

interface AssessmentRule {
  id: string;
  exam_id: string;
  difficulty: string | null;
  skill_id: string | null;
  topic: string | null;
  question_count: number;
  skill_name?: string;
}

// =============================================
// CONSTANTS
// =============================================

const TYPE_CONFIG = {
  practice: {
    label: 'Practice',
    emoji: '📝',
    color: 'bg-blue-500/10 text-blue-500 border-blue-500/20',
    description: 'Test your knowledge with unlimited practice',
    icon: Brain
  },
  course: {
    label: 'Course Assessment',
    emoji: '📚',
    color: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
    description: 'Complete your course with a final assessment',
    icon: BookOpen
  },
  professional: {
    label: 'Professional',
    emoji: '🏆',
    color: 'bg-amber-500/10 text-amber-500 border-amber-500/20',
    description: 'Validate your skills with professional assessment',
    icon: Trophy
  },
  certification: {
    label: 'Certification',
    emoji: '🎓',
    color: 'bg-purple-500/10 text-purple-500 border-purple-500/20',
    description: 'Earn a certification with official examination',
    icon: Award
  },
};

const DIFFICULTY_CONFIG = {
  easy: { label: 'Easy', emoji: '🌱', color: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' },
  medium: { label: 'Medium', emoji: '🌿', color: 'bg-amber-500/10 text-amber-500 border-amber-500/20' },
  hard: { label: 'Hard', emoji: '🚀', color: 'bg-rose-500/10 text-rose-500 border-rose-500/20' },
  expert: { label: 'Expert', emoji: '🏆', color: 'bg-purple-500/10 text-purple-500 border-purple-500/20' },
};

// =============================================
// UTILITY FUNCTIONS
// =============================================

const formatCurrency = (amount: number, currency: string = 'USD'): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
};

const getTimeAgo = (dateString: string) => {
  const diff = Date.now() - new Date(dateString).getTime();
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  if (days === 0) return 'Today';
  if (days === 1) return 'Yesterday';
  if (days < 7) return `${days} days ago`;
  if (days < 30) return `${Math.floor(days / 7)} weeks ago`;
  if (days < 365) return `${Math.floor(days / 30)} months ago`;
  return `${Math.floor(days / 365)} years ago`;
};

// ✅ ADDED: Share function
const shareOnPlatform = (platform: string, slug: string, title: string) => {
  const url = `${window.location.origin}/academy/assessments/${slug}`;
  const text = `Check out "${title}" on AI Seeker!`;
  
  const shareUrls: Record<string, string> = {
    twitter: `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`,
    linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`,
    email: `mailto:?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(`${text}\n\n${url}`)}`,
  };
  
  const shareUrl = shareUrls[platform];
  if (shareUrl) {
    window.open(shareUrl, '_blank', 'noopener,noreferrer');
  }
};

// =============================================
// MAIN COMPONENT
// =============================================

function AssessmentDetailContent() {
  const params = useParams();
  const router = useRouter();
  const { addError, addSuccess } = useToast();
  const { user } = useAuth();
  const supabase = createClient();
  const slug = params?.slug as string;

  // State
  const [assessment, setAssessment] = useState<Assessment | null>(null);
  const [rules, setRules] = useState<AssessmentRule[]>([]);
  const [userAttempts, setUserAttempts] = useState<UserAttempt[]>([]);
  const [bestResult, setBestResult] = useState<UserAttempt['result'] | null>(null);
  const [hasActiveAttempt, setHasActiveAttempt] = useState(false);
  const [activeAttemptId, setActiveAttemptId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isStarting, setIsStarting] = useState(false);
  const [showStartDialog, setShowStartDialog] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Refs
  const fetchedRef = useRef(false);

  // ============================================
  // FETCH DATA
  // ============================================

  const fetchAssessment = useCallback(async () => {
    if (!slug) return;
    setIsLoading(true);

    try {
      // 1. Fetch assessment
      const { data: assessmentData, error: assessmentError } = await supabase
        .from('academy_exams')
        .select(`
          *,
          academy_courses!left (
            id,
            title,
            slug
          ),
          academy_exam_attempts(count),
          academy_assessment_results(count),
          academy_assessment_results!inner(passed, percentage)
        `)
        .eq('slug', slug)
        .eq('status', 'published')
        .single();

      if (assessmentError || !assessmentData) {
        addError('Assessment not found');
        router.push('/academy/assessments');
        return;
      }

      // Transform data
      const results = assessmentData.academy_assessment_results || [];
      const totalResults = results.length;
      const passedResults = results.filter((r: any) => r.passed).length;
      const avgScore = results.length > 0 
        ? results.reduce((sum: number, r: any) => sum + (r.percentage || 0), 0) / results.length 
        : 0;

      const transformed: Assessment = {
        ...assessmentData,
        attempt_count: assessmentData.academy_exam_attempts?.[0]?.count || 0,
        completed_count: totalResults,
        pass_count: passedResults,
        avg_score: Math.round(avgScore),
        course_id: assessmentData.academy_courses?.id || null,
        course_title: assessmentData.academy_courses?.title || null,
        course_slug: assessmentData.academy_courses?.slug || null,
      };
      setAssessment(transformed);

      // 2. Fetch assessment rules
      const { data: rulesData, error: rulesError } = await supabase
        .from('academy_assessment_rules')
        .select(`
          *,
          academy_skills!left (
            name
          )
        `)
        .eq('exam_id', assessmentData.id);

      if (!rulesError && rulesData) {
        const formattedRules = rulesData.map((rule: any) => ({
          ...rule,
          skill_name: rule.academy_skills?.name || null,
        }));
        setRules(formattedRules);
      }

      // 3. Fetch user attempts if logged in
      if (user) {
        const { data: attemptsData, error: attemptsError } = await supabase
          .from('academy_exam_attempts')
          .select(`
            *,
            academy_assessment_results!left (
              percentage,
              passed,
              total_questions,
              correct_answers,
              incorrect_answers,
              skipped_answers,
              earned_points,
              total_points
            )
          `)
          .eq('user_id', user.id)
          .eq('exam_id', assessmentData.id)
          .order('created_at', { ascending: false });

        if (!attemptsError && attemptsData) {
          const formattedAttempts = attemptsData.map((attempt: any) => ({
            ...attempt,
            result: attempt.academy_assessment_results || null,
          }));
          setUserAttempts(formattedAttempts);

          // Check for active attempt
          const active = formattedAttempts.find(a => a.status === 'in_progress');
          if (active) {
            setHasActiveAttempt(true);
            setActiveAttemptId(active.id);
          }

          // Find best result
          const completed = formattedAttempts.filter(a => a.result && a.status === 'graded');
          if (completed.length > 0) {
            const best = completed.reduce((best: any, current: any) => {
              const bestScore = best.result?.percentage || 0;
              const currentScore = current.result?.percentage || 0;
              return currentScore > bestScore ? current : best;
            }, completed[0]);
            setBestResult(best.result);
          }
        }
      }

    } catch (error: any) {
      console.error('Error fetching assessment:', error);
      addError('Failed to load assessment');
    } finally {
      setIsLoading(false);
    }
  }, [slug, supabase, addError, router, user]);

  // ✅ FIXED: Use setTimeout to break synchronous state updates
  useEffect(() => {
    if (!fetchedRef.current) {
      fetchedRef.current = true;
      
      const timer = setTimeout(() => {
        fetchAssessment();
      }, 0);
      
      return () => clearTimeout(timer);
    }
  }, [fetchAssessment]);

  // ============================================
  // START ASSESSMENT
  // ============================================

  const handleStartAssessment = async () => {
    if (!user) {
      addError('Please sign in to start this assessment');
      router.push(`/sign-in?redirect=/academy/assessments/${slug}`);
      return;
    }

    if (!assessment) return;

    // Check if user has reached max attempts
    const completedAttempts = userAttempts.filter(a => a.status === 'graded' || a.status === 'submitted');
    if (completedAttempts.length >= assessment.max_attempts) {
      addError(`You've reached the maximum of ${assessment.max_attempts} attempts`);
      return;
    }

    // Check if there's an active attempt
    if (hasActiveAttempt) {
      router.push(`/academy/assessments/${slug}/attempt/${activeAttemptId}`);
      return;
    }

    // Check if paid
    if (assessment.is_paid && assessment.price > 0) {
      // TODO: Integrate with Lemon Squeezy
      addSuccess('Redirecting to checkout...');
      return;
    }

    // Start assessment
    setShowStartDialog(false);
    setIsStarting(true);

    try {
      const response = await fetch('/api/academy/start-assessment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          exam_id: assessment.id,
          user_id: user.id,
        }),
      });

      const result = await response.json();

      if (!result.success) {
        throw new Error(result.error || 'Failed to start assessment');
      }

      addSuccess('Assessment started! Good luck! 🎯');
      router.push(`/academy/assessments/${slug}/attempt/${result.attempt_id}`);

    } catch (error: any) {
      console.error('Error starting assessment:', error);
      addError(error.message || 'Failed to start assessment');
    } finally {
      setIsStarting(false);
    }
  };

  // ============================================
  // HELPERS
  // ============================================

  const copyLink = async () => {
    const url = `${window.location.origin}/academy/assessments/${slug}`;
    await navigator.clipboard.writeText(url);
    setCopiedId('link');
    addSuccess('Assessment link copied to clipboard');
    setTimeout(() => setCopiedId(null), 3000);
  };

  const getAttemptsRemaining = () => {
    if (!assessment) return 0;
    const completed = userAttempts.filter(a => a.status === 'graded' || a.status === 'submitted');
    return Math.max(0, assessment.max_attempts - completed.length);
  };

  const getStatusBadge = () => {
    if (!user || userAttempts.length === 0) {
      return (
        <Badge variant="outline" className="text-xs border-border/50">
          Not Started
        </Badge>
      );
    }

    if (hasActiveAttempt) {
      return (
        <Badge className="bg-amber-500/10 text-amber-500 border-amber-500/20">
          <Clock className="h-3 w-3 mr-1" />
          In Progress
        </Badge>
      );
    }

    if (bestResult?.passed) {
      return (
        <Badge className="bg-emerald-500/10 text-emerald-500 border-emerald-500/20">
          <CheckCircle2 className="h-3 w-3 mr-1" />
          Passed
        </Badge>
      );
    }

    if (userAttempts.some(a => a.status === 'graded')) {
      return (
        <Badge className="bg-rose-500/10 text-rose-500 border-rose-500/20">
          <AlertCircle className="h-3 w-3 mr-1" />
          Failed
        </Badge>
      );
    }

    return (
      <Badge variant="outline" className="text-xs border-border/50">
        Not Started
      </Badge>
    );
  };

  const getButtonText = () => {
    if (!user) return 'Sign In to Start';
    if (hasActiveAttempt) return 'Continue Assessment';
    if (getAttemptsRemaining() === 0) return 'No Attempts Remaining';
    if (bestResult?.passed) return 'Review Assessment';
    if (userAttempts.some(a => a.status === 'graded')) return 'Retake Assessment';
    return 'Start Assessment';
  };

  const isButtonDisabled = () => {
    if (!user) return false;
    if (hasActiveAttempt) return false;
    if (getAttemptsRemaining() === 0) return true;
    return false;
  };

  // ============================================
  // RENDER HELPERS
  // ============================================

  const renderTypeBadge = () => {
    if (!assessment) return null;
    const config = TYPE_CONFIG[assessment.assessment_type as keyof typeof TYPE_CONFIG];
    if (!config) return null;
    return (
      <Badge className={cn('text-sm font-semibold border-0 px-4 py-1.5', config.color)}>
        {config.emoji} {config.label}
      </Badge>
    );
  };

  const renderDifficultyBadge = (difficulty: string) => {
    const config = DIFFICULTY_CONFIG[difficulty as keyof typeof DIFFICULTY_CONFIG];
    if (!config) return null;
    return (
      <Badge className={cn('text-[10px] font-semibold border-0', config.color)}>
        {config.emoji} {config.label}
      </Badge>
    );
  };

  // ============================================
  // LOADING STATE
  // ============================================

  if (isLoading) {
    return <AssessmentDetailSkeleton />;
  }

  if (!assessment) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="h-20 w-20 rounded-full bg-muted/20 flex items-center justify-center border border-border/30 mx-auto">
            <Target className="h-10 w-10 text-muted-foreground/40" />
          </div>
          <h2 className="text-2xl font-bold">Assessment Not Found</h2>
          <p className="text-muted-foreground">The assessment you&apos;re looking for doesn&apos;t exist.</p>
          <Button onClick={() => router.push('/academy/assessments')} className="rounded-xl">
            Browse Assessments
          </Button>
        </div>
      </div>
    );
  }

  const config = TYPE_CONFIG[assessment.assessment_type as keyof typeof TYPE_CONFIG] || TYPE_CONFIG.practice;
  const attemptsRemaining = getAttemptsRemaining();

  // ============================================
  // MAIN RENDER
  // ============================================

  return (
    <div className="min-h-screen bg-background">
      {/* Ambient Background */}
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-primary/5 blur-[120px] rounded-full" />
        <div className="absolute bottom-1/3 right-10 w-[400px] h-[400px] bg-sky-500/5 blur-[100px] rounded-full" />
        <div className="absolute top-1/2 left-10 w-[300px] h-[300px] bg-purple-500/5 blur-[80px] rounded-full" />
      </div>

      {/* Back Button */}
      <div className="container mx-auto px-4 pt-6 max-w-7xl">
        <Link href="/academy/assessments">
          <Button variant="ghost" className="gap-2 text-muted-foreground hover:text-foreground rounded-xl -ml-3">
            <ChevronLeft className="h-4 w-4" />
            Back to Assessments
          </Button>
        </Link>
      </div>

      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-border/40 bg-gradient-to-b from-primary/5 via-background to-background">
        <div className="container mx-auto px-4 py-8 max-w-7xl">
          <div className="flex flex-col lg:flex-row gap-8">
            {/* Left Column - Content */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-3 mb-4 flex-wrap">
                {renderTypeBadge()}
                {getStatusBadge()}
                {assessment.is_paid && assessment.price > 0 && (
                  <Badge className="bg-gradient-to-r from-amber-500 to-orange-500 text-white border-0">
                    <Lock className="h-3 w-3 mr-1" />
                    {formatCurrency(assessment.price, assessment.currency)}
                  </Badge>
                )}
                {assessment.course_title && (
                  <Badge variant="outline" className="text-xs border-border/50">
                    <BookOpen className="h-3 w-3 mr-1" />
                    {assessment.course_title}
                  </Badge>
                )}
              </div>

              <h1 className="text-3xl md:text-4xl lg:text-5xl font-extrabold tracking-tight leading-tight">
                {assessment.title}
              </h1>

              {assessment.description && (
                <p className="text-lg text-muted-foreground mt-4 max-w-2xl leading-relaxed">
                  {assessment.description}
                </p>
              )}

              <div className="flex flex-wrap items-center gap-4 mt-4 text-sm">
                <div className="flex items-center gap-2">
                  <FileTextIcon className="h-4 w-4 text-muted-foreground" />
                  <span className="font-medium">{assessment.question_count}</span>
                  <span className="text-muted-foreground">questions</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-muted-foreground" />
                  <span className="font-medium">{assessment.duration_minutes}</span>
                  <span className="text-muted-foreground">minutes</span>
                </div>
                <div className="flex items-center gap-2">
                  <Target className="h-4 w-4 text-muted-foreground" />
                  <span className="font-medium">{assessment.passing_percentage}%</span>
                  <span className="text-muted-foreground">to pass</span>
                </div>
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-muted-foreground" />
                  <span className="font-medium">{assessment.attempt_count || 0}</span>
                  <span className="text-muted-foreground">attempts</span>
                </div>
                {assessment.avg_score > 0 && (
                  <div className="flex items-center gap-2 text-amber-500">
                    <Star className="h-4 w-4 fill-amber-500" />
                    <span className="font-medium">{assessment.avg_score}%</span>
                    <span className="text-muted-foreground">average score</span>
                  </div>
                )}
              </div>

              {/* Rules */}
              {rules.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-2">
                  {rules.map((rule) => (
                    <Badge key={rule.id} variant="outline" className="text-xs border-border/50">
                      {rule.difficulty && renderDifficultyBadge(rule.difficulty)}
                      {rule.skill_name && (
                        <span className="ml-1">• {rule.skill_name}</span>
                      )}
                      {rule.topic && (
                        <span className="ml-1">• {rule.topic}</span>
                      )}
                      <span className="ml-1 text-muted-foreground">({rule.question_count})</span>
                    </Badge>
                  ))}
                </div>
              )}
            </div>

            {/* Right Column - Action Card */}
            <div className="lg:w-[360px] flex-shrink-0">
              <Card className="sticky top-24 bg-card/80 backdrop-blur-xl border-border/40 shadow-2xl rounded-2xl overflow-hidden">
                <div className="p-6 space-y-4">
                  {/* Icon */}
                  <div className="flex justify-center">
                    <div className={cn(
                      "h-16 w-16 rounded-full flex items-center justify-center text-3xl",
                      config.color.replace('border', 'bg').replace('text', 'text')
                    )}>
                      {config.emoji}
                    </div>
                  </div>

                  <div className="text-center">
                    <h3 className="font-semibold">{config.label}</h3>
                    <p className="text-xs text-muted-foreground mt-0.5">{config.description}</p>
                  </div>

                  <Separator />

                  {/* Stats */}
                  <div className="grid grid-cols-3 gap-2 text-center">
                    <div>
                      <p className="text-lg font-bold">{assessment.question_count}</p>
                      <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Questions</p>
                    </div>
                    <div>
                      <p className="text-lg font-bold">{assessment.duration_minutes}m</p>
                      <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Duration</p>
                    </div>
                    <div>
                      <p className="text-lg font-bold">{assessment.passing_percentage}%</p>
                      <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Passing</p>
                    </div>
                  </div>

                  {/* Attempts Info */}
                  {user && (
                    <div className="text-center text-sm">
                      <p className="text-muted-foreground">
                        Attempts remaining: <span className="font-bold text-foreground">{attemptsRemaining}</span>
                      </p>
                      {userAttempts.length > 0 && (
                        <p className="text-xs text-muted-foreground mt-0.5">
                          {userAttempts.length} attempt{userAttempts.length > 1 ? 's' : ''} total
                        </p>
                      )}
                      {bestResult && (
                        <p className={cn(
                          "text-xs mt-1",
                          bestResult.passed ? "text-emerald-500" : "text-amber-500"
                        )}>
                          Best score: {bestResult.percentage}% {bestResult.passed ? '✅' : '📚'}
                        </p>
                      )}
                    </div>
                  )}

                  {/* Action Button */}
                  <Button
                    onClick={handleStartAssessment}
                    disabled={isButtonDisabled() || isStarting}
                    className={cn(
                      "w-full h-12 text-base font-semibold rounded-xl shadow-lg transition-all",
                      hasActiveAttempt
                        ? "bg-gradient-to-r from-amber-500 to-amber-600 shadow-amber-500/30"
                        : bestResult?.passed
                          ? "bg-gradient-to-r from-emerald-500 to-emerald-600 shadow-emerald-500/30"
                          : "bg-gradient-to-r from-primary to-primary/80 shadow-primary/30 hover:shadow-primary/50"
                    )}
                  >
                    {isStarting ? (
                      <>
                        <div className="h-4 w-4 animate-spin rounded-full border-2 border-background border-t-transparent mr-2" />
                        Starting...
                      </>
                    ) : (
                      <>
                        {getButtonText() === 'Sign In to Start' && (
                          <Lock className="h-5 w-5 mr-2" />
                        )}
                        {getButtonText() === 'Continue Assessment' && (
                          <Clock className="h-5 w-5 mr-2" />
                        )}
                        {getButtonText() === 'Start Assessment' && (
                          <Play className="h-5 w-5 mr-2" />
                        )}
                        {getButtonText() === 'Review Assessment' && (
                          <Eye className="h-5 w-5 mr-2" />
                        )}
                        {getButtonText() === 'Retake Assessment' && (
                          <RefreshCw className="h-5 w-5 mr-2" />
                        )}
                        {getButtonText()}
                      </>
                    )}
                  </Button>

                  {/* Share */}
                  <div className="flex items-center gap-2 pt-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1 gap-2 rounded-xl border-border/40"
                      onClick={copyLink}
                    >
                      {copiedId === 'link' ? (
                        <Check className="h-4 w-4 text-emerald-500" />
                      ) : (
                        <Copy className="h-4 w-4" />
                      )}
                      Copy Link
                    </Button>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="outline" size="sm" className="rounded-xl border-border/40">
                          <Share2 className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Share</DropdownMenuLabel>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onClick={() => shareOnPlatform('twitter', slug, assessment.title)}>
                          <FaTwitter className="h-4 w-4 mr-2 text-sky-500" />
                          Twitter
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => shareOnPlatform('linkedin', slug, assessment.title)}>
                          <FaLinkedin className="h-4 w-4 mr-2 text-blue-600" />
                          LinkedIn
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => shareOnPlatform('email', slug, assessment.title)}>
                          <Mail className="h-4 w-4 mr-2" />
                          Email
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Details Section */}
      <section className="container mx-auto px-4 py-8 max-w-7xl">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Details */}
          <div className="lg:col-span-2 space-y-6">
            {/* Assessment Details */}
            <Card className="p-6 bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl">
              <h3 className="font-semibold text-lg mb-4">Assessment Details</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <DetailItem 
                  icon={FileTextIcon} 
                  label="Questions" 
                  value={assessment.question_count.toString()} 
                />
                <DetailItem 
                  icon={Clock} 
                  label="Duration" 
                  value={`${assessment.duration_minutes} minutes`} 
                />
                <DetailItem 
                  icon={Target} 
                  label="Passing Score" 
                  value={`${assessment.passing_percentage}%`} 
                />
                <DetailItem 
                  icon={Users} 
                  label="Max Attempts" 
                  value={assessment.max_attempts.toString()} 
                />
              </div>
              <Separator className="my-4" />
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="flex items-center gap-2">
                  <div className={cn(
                    "h-2 w-2 rounded-full",
                    assessment.randomize_questions ? "bg-emerald-500" : "bg-muted-foreground/30"
                  )} />
                  <span className="text-muted-foreground">
                    {assessment.randomize_questions ? 'Randomized questions' : 'Fixed questions'}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <div className={cn(
                    "h-2 w-2 rounded-full",
                    assessment.randomize_options ? "bg-emerald-500" : "bg-muted-foreground/30"
                  )} />
                  <span className="text-muted-foreground">
                    {assessment.randomize_options ? 'Randomized options' : 'Fixed options'}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <div className={cn(
                    "h-2 w-2 rounded-full",
                    assessment.allow_resume ? "bg-emerald-500" : "bg-muted-foreground/30"
                  )} />
                  <span className="text-muted-foreground">
                    {assessment.allow_resume ? 'Resumable' : 'No resume'}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <div className={cn(
                    "h-2 w-2 rounded-full",
                    assessment.show_results ? "bg-emerald-500" : "bg-muted-foreground/30"
                  )} />
                  <span className="text-muted-foreground">
                    {assessment.show_results ? 'Show results' : 'Hide results'}
                  </span>
                </div>
              </div>
            </Card>

            {/* Attempt History */}
            {user && userAttempts.length > 0 && (
              <Card className="p-6 bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl">
                <h3 className="font-semibold text-lg mb-4">Your Attempt History</h3>
                <div className="space-y-3">
                  {userAttempts.map((attempt) => (
                    <AttemptHistoryItem 
                      key={attempt.id} 
                      attempt={attempt}
                      passingPercentage={assessment.passing_percentage}
                    />
                  ))}
                </div>
              </Card>
            )}
          </div>

          {/* Sidebar - Related */}
          <div className="lg:col-span-1 space-y-6">
            {assessment.course_id && (
              <Card className="p-6 bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl">
                <h4 className="font-medium text-sm mb-3">Related Course</h4>
                <Link href={`/academy/courses/${assessment.course_slug}`}>
                  <div className="flex items-center gap-3 p-3 bg-muted/20 rounded-xl border border-border/30 hover:border-primary/30 transition-all cursor-pointer">
                    <BookOpen className="h-5 w-5 text-primary flex-shrink-0" />
                    <div className="min-w-0">
                      <p className="text-sm font-medium truncate">{assessment.course_title}</p>
                      <p className="text-xs text-muted-foreground">View course →</p>
                    </div>
                  </div>
                </Link>
              </Card>
            )}

            <Card className="p-6 bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl">
              <h4 className="font-medium text-sm mb-3">Assessment Rules</h4>
              <ul className="space-y-2 text-sm">
                <li className="flex items-start gap-2 text-muted-foreground">
                  <CheckCircle2 className="h-4 w-4 text-emerald-500 flex-shrink-0 mt-0.5" />
                  <span>Complete all questions to pass</span>
                </li>
                <li className="flex items-start gap-2 text-muted-foreground">
                  <CheckCircle2 className="h-4 w-4 text-emerald-500 flex-shrink-0 mt-0.5" />
                  <span>Score {assessment.passing_percentage}% or higher to pass</span>
                </li>
                <li className="flex items-start gap-2 text-muted-foreground">
                  <CheckCircle2 className="h-4 w-4 text-emerald-500 flex-shrink-0 mt-0.5" />
                  <span>You have {assessment.max_attempts} attempt{assessment.max_attempts > 1 ? 's' : ''}</span>
                </li>
                {assessment.retake_delay_hours > 0 && (
                  <li className="flex items-start gap-2 text-muted-foreground">
                    <Clock className="h-4 w-4 text-amber-500 flex-shrink-0 mt-0.5" />
                    <span>Wait {assessment.retake_delay_hours} hours between attempts</span>
                  </li>
                )}
              </ul>
            </Card>
          </div>
        </div>
      </section>

      {/* Start Dialog */}
      <Dialog open={showStartDialog} onOpenChange={setShowStartDialog}>
        <DialogContent className="sm:max-w-md rounded-3xl bg-card/95 backdrop-blur-2xl border-border/40 shadow-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-3 text-xl font-bold">
              <div className="p-2 rounded-xl bg-primary/10 border border-primary/20">
                <Target className="h-5 w-5 text-primary" />
              </div>
              Start Assessment
            </DialogTitle>
            <DialogDescription>
              You&apos;re about to start this assessment. Make sure you&apos;re ready.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="p-4 bg-muted/20 rounded-xl border border-border/40">
              <p className="font-medium text-sm">{assessment.title}</p>
              <div className="flex flex-wrap gap-3 mt-2 text-xs text-muted-foreground">
                <span>📝 {assessment.question_count} questions</span>
                <span>⏱️ {assessment.duration_minutes} minutes</span>
                <span>🎯 {assessment.passing_percentage}% to pass</span>
              </div>
            </div>
            <div className="bg-primary/5 p-4 rounded-xl border border-primary/20 text-sm text-muted-foreground flex items-start gap-2.5">
              <Info className="h-4 w-4 flex-shrink-0 mt-0.5 text-primary" />
              <span>Once started, the timer cannot be paused. Make sure you have enough time.</span>
            </div>
          </div>

          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setShowStartDialog(false)} className="rounded-xl">
              Cancel
            </Button>
            <Button
              onClick={handleStartAssessment}
              disabled={isStarting}
              className="rounded-xl gap-2 bg-gradient-to-r from-primary to-primary/80 shadow-lg shadow-primary/30"
            >
              {isStarting ? (
                <>
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-background border-t-transparent" />
                  Starting...
                </>
              ) : (
                <>
                  <Play className="h-4 w-4" />
                  Start Now
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// =============================================
// SUB-COMPONENTS
// =============================================

function DetailItem({ icon: Icon, label, value }: any) {
  return (
    <div className="p-3 bg-muted/10 rounded-xl border border-border/30 text-center">
      <Icon className="h-4 w-4 text-primary mx-auto mb-1" />
      <p className="font-bold text-sm">{value}</p>
      <p className="text-[10px] text-muted-foreground uppercase tracking-wider">{label}</p>
    </div>
  );
}

function AttemptHistoryItem({ attempt, passingPercentage }: any) {
  const isPassed = attempt.result?.passed || false;
  const isInProgress = attempt.status === 'in_progress';
  const isGraded = attempt.status === 'graded';

  return (
    <div className="flex items-center justify-between p-3 bg-muted/10 rounded-xl border border-border/30">
      <div className="flex items-center gap-3">
        <div className={cn(
          "h-8 w-8 rounded-full flex items-center justify-center text-sm font-bold",
          isPassed ? "bg-emerald-500/10 text-emerald-500" :
          isInProgress ? "bg-amber-500/10 text-amber-500" :
          isGraded ? "bg-rose-500/10 text-rose-500" :
          "bg-muted/20 text-muted-foreground"
        )}>
          {isPassed ? '✓' : isInProgress ? '⏳' : isGraded ? '✗' : '○'}
        </div>
        <div>
          <p className="text-sm font-medium">Attempt #{attempt.attempt_number}</p>
          <p className="text-xs text-muted-foreground">
            {attempt.status === 'in_progress' ? 'In progress' :
             attempt.status === 'submitted' ? 'Submitted' :
             attempt.status === 'graded' ? 'Graded' : 'Expired'}
          </p>
        </div>
      </div>
      <div className="text-right">
        {attempt.result ? (
          <>
            <p className={cn(
              "text-sm font-bold",
              isPassed ? "text-emerald-500" : "text-rose-500"
            )}>
              {attempt.result.percentage}%
            </p>
            <p className="text-[10px] text-muted-foreground">
              {attempt.result.correct_answers}/{attempt.result.total_questions} correct
            </p>
          </>
        ) : (
          <p className="text-sm text-muted-foreground">
            {attempt.status === 'in_progress' ? 'In progress' : 'No result'}
          </p>
        )}
      </div>
    </div>
  );
}

function AssessmentDetailSkeleton() {
  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 pt-6 max-w-7xl">
        <Skeleton className="h-10 w-32 rounded-xl" />
      </div>
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        <div className="flex flex-col lg:flex-row gap-8">
          <div className="flex-1 space-y-4">
            <Skeleton className="h-8 w-48" />
            <Skeleton className="h-12 w-3/4" />
            <Skeleton className="h-6 w-1/2" />
            <div className="flex gap-4">
              <Skeleton className="h-6 w-24" />
              <Skeleton className="h-6 w-24" />
              <Skeleton className="h-6 w-24" />
            </div>
            <Skeleton className="h-40 w-full" />
          </div>
          <div className="lg:w-[360px]">
            <Skeleton className="h-[480px] rounded-2xl" />
          </div>
        </div>
      </div>
    </div>
  );
}

// =============================================
// EXPORT WITH ERROR BOUNDARY
// =============================================

export default function AssessmentDetailPage() {
  return (
    <ErrorBoundary 
      variant="hero"
      showReport={true}
      onError={(error) => {
        console.error('Assessment detail page error:', error);
      }}
      onReset={() => {
        window.location.reload();
      }}
    >
      <AssessmentDetailContent />
    </ErrorBoundary>
  );
}