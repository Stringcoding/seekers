'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { FaTwitter, FaLinkedin } from "react-icons/fa";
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
  Download,
  Printer as PrinterIcon,
  Mail,
  XCircle,
  RefreshCw
} from 'lucide-react';
import { Button } from '@/components/ui/button';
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

interface Result {
  id: string;
  attempt_id: string;
  user_id: string;
  exam_id: string;
  total_questions: number;
  correct_answers: number;
  incorrect_answers: number;
  skipped_answers: number;
  total_points: number;
  earned_points: number;
  percentage: number;
  passed: boolean;
  time_spent_seconds: number;
  skill_scores: Record<string, number>;
  created_at: string;
  // Related data
  academy_exam_attempts?: {
    id: string;
    attempt_number: number;
    started_at: string;
    submitted_at: string;
    academy_exams: {
      id: string;
      title: string;
      slug: string;
      description: string | null;
      passing_percentage: number;
      assessment_type: string;
      question_count: number;
      duration_minutes: number;
    };
  };
  academy_credentials?: {
    id: string;
    credential_number: string;
    title: string;
    issued_at: string;
    status: string;
  }[];
}

interface SkillBreakdown {
  name: string;
  score: number;
  level: 'beginner' | 'intermediate' | 'advanced' | 'expert';
  color: string;
}

// =============================================
// CONSTANTS
// =============================================

const SKILL_LEVELS = {
  beginner: { label: 'Beginner', emoji: '🌱', color: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' },
  intermediate: { label: 'Intermediate', emoji: '🌿', color: 'bg-amber-500/10 text-amber-500 border-amber-500/20' },
  advanced: { label: 'Advanced', emoji: '🚀', color: 'bg-rose-500/10 text-rose-500 border-rose-500/20' },
  expert: { label: 'Expert', emoji: '🏆', color: 'bg-purple-500/10 text-purple-500 border-purple-500/20' },
};

const TYPE_CONFIG = {
  practice: { label: 'Practice', emoji: '📝', color: 'bg-blue-500/10 text-blue-500 border-blue-500/20' },
  course: { label: 'Course Assessment', emoji: '📚', color: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' },
  professional: { label: 'Professional', emoji: '🏆', color: 'bg-amber-500/10 text-amber-500 border-amber-500/20' },
  certification: { label: 'Certification', emoji: '🎓', color: 'bg-purple-500/10 text-purple-500 border-purple-500/20' },
};

// =============================================
// UTILITY FUNCTIONS
// =============================================

const formatTime = (seconds: number) => {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  if (mins === 0) return `${secs}s`;
  return `${mins}m ${secs}s`;
};

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const getSkillLevel = (score: number): 'beginner' | 'intermediate' | 'advanced' | 'expert' => {
  if (score >= 90) return 'expert';
  if (score >= 75) return 'advanced';
  if (score >= 50) return 'intermediate';
  return 'beginner';
};

const getInitials = (name: string): string => {
  if (!name) return '?';
  return name
    .split(' ')
    .map(word => word[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
};

// =============================================
// MAIN COMPONENT
// =============================================

function ResultsContent() {
  const params = useParams();
  const router = useRouter();
  const { addError, addSuccess } = useToast();
  const { user } = useAuth();
  const supabase = createClient();
  const resultId = params?.resultId as string;

  // State
  const [result, setResult] = useState<Result | null>(null);
  const [skillBreakdown, setSkillBreakdown] = useState<SkillBreakdown[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Refs
  const fetchedRef = useRef(false);

  // ============================================
  // FETCH DATA
  // ============================================

  const fetchResult = useCallback(async () => {
    if (!resultId || !user) return;
    setIsLoading(true);

    try {
      const { data, error } = await supabase
        .from('academy_assessment_results')
        .select(`
          *,
          academy_exam_attempts!inner (
            id,
            attempt_number,
            started_at,
            submitted_at,
            academy_exams!inner (
              id,
              title,
              slug,
              description,
              passing_percentage,
              assessment_type,
              question_count,
              duration_minutes
            )
          ),
          academy_credentials (
            id,
            credential_number,
            title,
            issued_at,
            status
          )
        `)
        .eq('id', resultId)
        .eq('user_id', user.id)
        .single();

      if (error || !data) {
        addError('Result not found');
        router.push('/dashboard/academy');
        return;
      }

      setResult(data);

      // Parse skill scores
      if (data.skill_scores && typeof data.skill_scores === 'object') {
        const skills = Object.entries(data.skill_scores).map(([name, score]) => ({
          name,
          score: typeof score === 'number' ? score : 0,
          level: getSkillLevel(typeof score === 'number' ? score : 0),
          color: SKILL_LEVELS[getSkillLevel(typeof score === 'number' ? score : 0)]?.color || 'bg-muted/10 text-muted-foreground border-border/20',
        }));
        setSkillBreakdown(skills);
      }

    } catch (error: any) {
      console.error('Error fetching result:', error);
      addError('Failed to load result');
    } finally {
      setIsLoading(false);
    }
  }, [resultId, supabase, addError, router, user]);

  // ✅ FIXED: Use setTimeout to break synchronous state updates
  useEffect(() => {
    if (!fetchedRef.current && user) {
      fetchedRef.current = true;
      
      const timer = setTimeout(() => {
        fetchResult();
      }, 0);
      
      return () => clearTimeout(timer);
    }
  }, [fetchResult, user]);

  // ============================================
  // HELPERS
  // ============================================

  const copyLink = async () => {
    const url = `${window.location.origin}/academy/results/${resultId}`;
    await navigator.clipboard.writeText(url);
    setCopiedId('link');
    addSuccess('Result link copied to clipboard');
    setTimeout(() => setCopiedId(null), 3000);
  };

  const shareOnPlatform = (platform: string) => {
    if (!result) return;
    const url = encodeURIComponent(`${window.location.origin}/academy/results/${resultId}`);
    const title = encodeURIComponent(`🎉 I scored ${result.percentage}% on the ${result.academy_exam_attempts?.academy_exams?.title || 'assessment'}!`);
    
    const shareUrls: Record<string, string> = {
      twitter: `https://twitter.com/intent/tweet?url=${url}&text=${title}`,
      linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${url}`,
      email: `mailto:?subject=${title}&body=${title}%0A%0A${url}`,
    };

    const shareUrl = shareUrls[platform];
    if (shareUrl) {
      window.open(shareUrl, '_blank', 'width=600,height=500');
    }
  };

  const handlePrint = () => {
    window.print();
  };

  // ============================================
  // RENDER HELPERS
  // ============================================

  const renderTypeBadge = () => {
    if (!result) return null;
    const type = result.academy_exam_attempts?.academy_exams?.assessment_type || 'professional';
    const config = TYPE_CONFIG[type as keyof typeof TYPE_CONFIG] || TYPE_CONFIG.professional;
    return (
      <Badge className={cn('text-xs font-semibold border-0', config.color)}>
        {config.emoji} {config.label}
      </Badge>
    );
  };

  // ============================================
  // LOADING STATE
  // ============================================

  if (isLoading) {
    return <ResultsSkeleton />;
  }

  if (!result) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="h-20 w-20 rounded-full bg-muted/20 flex items-center justify-center border border-border/30 mx-auto">
            <Target className="h-10 w-10 text-muted-foreground/40" />
          </div>
          <h2 className="text-2xl font-bold">Result Not Found</h2>
          <p className="text-muted-foreground">The result you&apos;re looking for doesn&apos;t exist.</p>
          <Button onClick={() => router.push('/dashboard/academy')} className="rounded-xl">
            Back to Dashboard
          </Button>
        </div>
      </div>
    );
  }

  const exam = result.academy_exam_attempts?.academy_exams;
  const attempt = result.academy_exam_attempts;
  const passed = result.passed;
  const percentage = Math.round(result.percentage);
  const credential = result.academy_credentials?.[0];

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
      <div className="container mx-auto px-4 pt-6 max-w-4xl">
        <Link href="/dashboard/academy">
          <Button variant="ghost" className="gap-2 text-muted-foreground hover:text-foreground rounded-xl -ml-3">
            <ChevronLeft className="h-4 w-4" />
            Back to Dashboard
          </Button>
        </Link>
      </div>

      <div className="container mx-auto px-4 py-6 max-w-4xl">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold">Assessment Complete</h1>
          <p className="text-muted-foreground mt-1">{exam?.title}</p>
          <div className="flex items-center justify-center gap-2 mt-2">
            {renderTypeBadge()}
            <span className="text-xs text-muted-foreground">
              Attempt #{attempt?.attempt_number || 1}
            </span>
          </div>
        </div>

        {/* Score Card */}
        <Card className={cn(
          "p-8 text-center bg-gradient-to-br border-2",
          passed 
            ? "from-emerald-500/5 to-background border-emerald-500/30" 
            : "from-amber-500/5 to-background border-amber-500/30"
        )}>
          <div className="flex justify-center mb-4">
            <div className={cn(
              "h-24 w-24 rounded-full flex items-center justify-center text-4xl border-4",
              passed 
                ? "bg-emerald-500/10 border-emerald-500/30" 
                : "bg-amber-500/10 border-amber-500/30"
            )}>
              {passed ? '🎉' : '📚'}
            </div>
          </div>

          <div className="text-6xl font-bold mb-2">
            {percentage}%
          </div>

          <Badge className={cn(
            "text-lg px-6 py-1.5 font-bold border-0",
            passed 
              ? "bg-gradient-to-r from-emerald-500 to-emerald-600 text-white shadow-emerald-500/30" 
              : "bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-amber-500/30"
          )}>
            {passed ? '✅ PASSED' : '❌ NOT PASSED'}
          </Badge>

          <div className="mt-4 text-sm text-muted-foreground">
            Passing Score: {exam?.passing_percentage}%
          </div>
        </Card>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
          <StatCard
            label="Total Questions"
            value={result.total_questions}
            icon={FileTextIcon}
          />
          <StatCard
            label="Correct"
            value={result.correct_answers}
            icon={CheckCircle2}
            color="emerald"
          />
          <StatCard
            label="Incorrect"
            value={result.incorrect_answers}
            icon={XCircle}
            color="rose"
          />
          <StatCard
            label="Time Spent"
            value={formatTime(result.time_spent_seconds)}
            icon={Clock}
          />
        </div>

        {/* Score Breakdown */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
          {/* Points */}
          <Card className="p-6 bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl">
            <h3 className="font-semibold text-sm mb-3">Points Breakdown</h3>
            <div className="space-y-3">
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-muted-foreground">Earned Points</span>
                  <span className="font-medium text-emerald-500">{result.earned_points}</span>
                </div>
                <Progress 
                  value={(result.earned_points / result.total_points) * 100} 
                  className="h-1.5 bg-muted/30" 
                />
              </div>
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-muted-foreground">Total Points</span>
                  <span className="font-medium">{result.total_points}</span>
                </div>
                <Progress value={100} className="h-1.5 bg-muted/30" />
              </div>
            </div>
          </Card>

          {/* Time */}
          <Card className="p-6 bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl">
            <h3 className="font-semibold text-sm mb-3">Time Breakdown</h3>
            <div className="space-y-3">
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-muted-foreground">Time Spent</span>
                  <span className="font-medium">{formatTime(result.time_spent_seconds)}</span>
                </div>
                <Progress 
                  value={(result.time_spent_seconds / (exam?.duration_minutes || 60) * 60) * 100} 
                  className="h-1.5 bg-muted/30" 
                />
              </div>
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-muted-foreground">Time Limit</span>
                  <span className="font-medium">{exam?.duration_minutes || 60} min</span>
                </div>
                <Progress value={100} className="h-1.5 bg-muted/30" />
              </div>
            </div>
          </Card>
        </div>

        {/* Skill Breakdown */}
        {skillBreakdown.length > 0 && (
          <Card className="mt-6 p-6 bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl">
            <h3 className="font-semibold text-sm mb-4 flex items-center gap-2">
              <TrendingUp className="h-4 w-4" />
              Skill Breakdown
            </h3>
            <div className="space-y-4">
              {skillBreakdown.map((skill) => (
                <div key={skill.name}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="font-medium">{skill.name}</span>
                    <span className={cn(
                      "font-medium",
                      skill.score >= 70 ? "text-emerald-500" : 
                      skill.score >= 50 ? "text-amber-500" : 
                      "text-rose-500"
                    )}>
                      {skill.score}% 
                      <span className="text-xs text-muted-foreground ml-1">
                        ({SKILL_LEVELS[skill.level]?.label || 'Beginner'})
                      </span>
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <Progress 
                      value={skill.score} 
                      className="flex-1 h-2 bg-muted/30" 
                    />
                    <Badge className={cn('text-[10px] font-medium border-0', skill.color)}>
                      {SKILL_LEVELS[skill.level]?.emoji} {SKILL_LEVELS[skill.level]?.label}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        )}

        {/* Credential */}
        {passed && credential && (
          <Card className="mt-6 p-6 border-emerald-500/30 bg-emerald-500/5 rounded-2xl">
            <div className="flex items-start gap-4">
              <div className="h-12 w-12 rounded-full bg-emerald-500/10 flex items-center justify-center flex-shrink-0">
                <Award className="h-6 w-6 text-emerald-500" />
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="font-semibold text-lg">Certificate Issued</h4>
                <p className="text-sm text-muted-foreground">
                  {credential.title}
                </p>
                <div className="flex flex-wrap items-center gap-3 mt-2">
                  <Badge variant="outline" className="text-xs bg-background/50">
                    🏷️ {credential.credential_number}
                  </Badge>
                  <span className="text-xs text-muted-foreground">
                    Issued: {formatDate(credential.issued_at)}
                  </span>
                  <Badge className="bg-emerald-500/10 text-emerald-500 border-emerald-500/20 text-xs">
                    {credential.status === 'active' ? '✅ Active' : credential.status}
                  </Badge>
                </div>
                <div className="flex flex-wrap gap-2 mt-3">
                  <Link href={`/academy/certificates/${credential.id}`}>
                    <Button size="sm" className="rounded-xl gap-2">
                      <Eye className="h-4 w-4" />
                      View Certificate
                    </Button>
                  </Link>
                  <Button variant="outline" size="sm" className="rounded-xl gap-2">
                    <Download className="h-4 w-4" />
                    Download PDF
                  </Button>
                </div>
              </div>
            </div>
          </Card>
        )}

        {/* Actions */}
        <div className="flex flex-wrap gap-3 mt-8">
          {exam && (
            <Link href={`/academy/assessments/${exam.slug}`}>
              <Button variant="outline" className="rounded-xl gap-2">
                <Eye className="h-4 w-4" />
                View Assessment
              </Button>
            </Link>
          )}
          {!passed && exam && (
            <Link href={`/academy/assessments/${exam.slug}`}>
              <Button className="rounded-xl gap-2 bg-gradient-to-r from-primary to-primary/80 shadow-primary/30">
                <RefreshCw className="h-4 w-4" />
                Retake Assessment
              </Button>
            </Link>
          )}
          <Link href="/dashboard/academy">
            <Button variant="outline" className="rounded-xl gap-2">
              <BookOpen className="h-4 w-4" />
              My Courses
            </Button>
          </Link>
          <div className="flex items-center gap-2 ml-auto">
            <Button
              variant="outline"
              size="sm"
              className="rounded-xl gap-2 border-border/40"
              onClick={copyLink}
            >
              {copiedId === 'link' ? (
                <Check className="h-4 w-4 text-emerald-500" />
              ) : (
                <Copy className="h-4 w-4" />
              )}
              Copy Link
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="rounded-xl gap-2 border-border/40"
              onClick={handlePrint}
            >
              <PrinterIcon className="h-4 w-4" />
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
                <DropdownMenuItem onClick={() => shareOnPlatform('twitter')}>
                  <FaTwitter className="h-4 w-4 mr-2 text-sky-500" />
                  Twitter
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => shareOnPlatform('linkedin')}>
                  <FaLinkedin className="h-4 w-4 mr-2 text-blue-600" />
                  LinkedIn
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => shareOnPlatform('email')}>
                  <Mail className="h-4 w-4 mr-2" />
                  Email
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        {/* Attempt History */}
        <Card className="mt-6 p-6 bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl">
          <h3 className="font-semibold text-sm mb-3">Assessment Details</h3>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
            <div>
              <p className="text-muted-foreground">Started</p>
              <p className="font-medium">{formatDate(attempt?.started_at || '')}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Submitted</p>
              <p className="font-medium">{formatDate(attempt?.submitted_at || '')}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Attempt</p>
              <p className="font-medium">#{attempt?.attempt_number || 1}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Questions</p>
              <p className="font-medium">{result.total_questions}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Correct</p>
              <p className="font-medium text-emerald-500">{result.correct_answers}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Incorrect</p>
              <p className="font-medium text-rose-500">{result.incorrect_answers}</p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}

// =============================================
// SUB-COMPONENTS
// =============================================

function StatCard({ label, value, icon: Icon, color = 'primary' }: any) {
  // ✅ FIXED: Properly typed color mapping
  const colorClasses: Record<string, string> = {
    primary: 'text-primary bg-primary/5 border-primary/20',
    emerald: 'text-emerald-500 bg-emerald-500/5 border-emerald-500/20',
    rose: 'text-rose-500 bg-rose-500/5 border-rose-500/20',
    blue: 'text-blue-500 bg-blue-500/5 border-blue-500/20',
  };

  const colorClass = colorClasses[color] || colorClasses.primary;

  return (
    <Card className="p-4 text-center bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl">
      <Icon className={cn("h-5 w-5 mx-auto mb-1.5", colorClass)} />
      <p className="text-2xl font-bold">{value}</p>
      <p className="text-[10px] text-muted-foreground uppercase tracking-wider">{label}</p>
    </Card>
  );
}

function ResultsSkeleton() {
  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="space-y-6">
          <div className="text-center space-y-2">
            <Skeleton className="h-8 w-48 mx-auto rounded-xl" />
            <Skeleton className="h-4 w-64 mx-auto rounded-lg" />
          </div>
          <Skeleton className="h-64 rounded-2xl" />
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => (
              <Skeleton key={i} className="h-24 rounded-2xl" />
            ))}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Skeleton className="h-32 rounded-2xl" />
            <Skeleton className="h-32 rounded-2xl" />
          </div>
        </div>
      </div>
    </div>
  );
}

// =============================================
// EXPORT WITH ERROR BOUNDARY
// =============================================

export default function ResultsPage() {
  return (
    <ErrorBoundary 
      variant="hero"
      showReport={true}
      onError={(error) => {
        console.error('Results page error:', error);
      }}
      onReset={() => {
        window.location.reload();
      }}
    >
      <ResultsContent />
    </ErrorBoundary>
  );
}