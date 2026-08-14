'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  GraduationCap,
  BookOpen,
  Award,
  Users,
  Star,
  CheckCircle2,
  Brain,
  Target,
  Clock,
  Calendar,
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
  Play,
  Eye,
  Info,
  AlertCircle,
  Sparkles,
  Crown,
  Zap,
  Flame,
  Rocket,
  Coffee,
  Target as TargetIcon,
  Users as UsersIcon,
  Award as AwardIcon
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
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

interface Course {
  id: string;
  title: string;
  slug: string;
  short_description: string | null;
  thumbnail_url: string | null;
  difficulty: 'beginner' | 'intermediate' | 'advanced' | 'expert';
  is_free: boolean;
  is_featured: boolean;
  estimated_duration: number;
  lessons_count: number;
  enrolled_count: number;
  rating: number;
}

interface Enrollment {
  id: string;
  course_id: string;
  status: 'active' | 'completed' | 'paused' | 'dropped' | 'expired';
  progress: number;
  current_lesson_id: string | null;
  enrolled_at: string;
  completed_at: string | null;
  expires_at: string | null;
}

interface CourseProgress {
  course_id: string;
  total_lessons: number;
  completed_lessons: number;
  progress: number;
  status: string;
}

interface Assessment {
  id: string;
  title: string;
  slug: string;
  assessment_type: 'practice' | 'course' | 'professional' | 'certification';
  passing_percentage: number;
}

interface AssessmentAttempt {
  id: string;
  exam_id: string;
  status: 'in_progress' | 'submitted' | 'expired' | 'graded';
  result?: {
    percentage: number;
    passed: boolean;
  };
}

interface Credential {
  id: string;
  credential_number: string;
  title: string;
  issued_at: string;
  status: 'active' | 'revoked' | 'expired';
}

interface Skill {
  id: string;
  name: string;
  score: number;
  level: 'beginner' | 'intermediate' | 'advanced' | 'expert';
  verification_status: 'unverified' | 'verified' | 'certified';
}

interface Stats {
  total_courses: number;
  total_enrollments: number;
  active_enrollments: number;
  completed_courses: number;
  total_credentials: number;
  total_assessments: number;
  passed_assessments: number;
  avg_score: number;
  total_practice_sessions: number;
  avg_practice_score: number;
}

// =============================================
// CONSTANTS
// =============================================

const DIFFICULTY_CONFIG = {
  beginner: { label: 'Beginner', emoji: '🌱', color: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' },
  intermediate: { label: 'Intermediate', emoji: '🌿', color: 'bg-amber-500/10 text-amber-500 border-amber-500/20' },
  advanced: { label: 'Advanced', emoji: '🚀', color: 'bg-rose-500/10 text-rose-500 border-rose-500/20' },
  expert: { label: 'Expert', emoji: '🏆', color: 'bg-purple-500/10 text-purple-500 border-purple-500/20' },
};

const SKILL_LEVELS = {
  beginner: { label: 'Beginner', emoji: '🌱', color: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' },
  intermediate: { label: 'Intermediate', emoji: '🌿', color: 'bg-amber-500/10 text-amber-500 border-amber-500/20' },
  advanced: { label: 'Advanced', emoji: '🚀', color: 'bg-rose-500/10 text-rose-500 border-rose-500/20' },
  expert: { label: 'Expert', emoji: '🏆', color: 'bg-purple-500/10 text-purple-500 border-purple-500/20' },
};

// =============================================
// UTILITY FUNCTIONS
// =============================================

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

const getDaysRemaining = (dateString: string | null) => {
  if (!dateString) return null;
  const diff = Math.ceil((new Date(dateString).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
  return diff;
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

function AcademyDashboardContent() {
  const router = useRouter();
  const { addError, addSuccess } = useToast();
  const { user } = useAuth();
  const supabase = createClient();

  // State
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [courseProgress, setCourseProgress] = useState<CourseProgress[]>([]);
  const [courseDetails, setCourseDetails] = useState<Record<string, Course>>({});
  const [credentials, setCredentials] = useState<Credential[]>([]);
  const [skills, setSkills] = useState<Skill[]>([]);
  const [assessmentAttempts, setAssessmentAttempts] = useState<AssessmentAttempt[]>([]);
  const [assessments, setAssessments] = useState<Record<string, Assessment>>({});
  const [stats, setStats] = useState<Stats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'courses' | 'skills' | 'credentials'>('overview');

  // ============================================
  // FETCH DATA
  // ============================================

  const fetchDashboardData = useCallback(async () => {
    if (!user) return;
    setIsLoading(true);

    try {
      // 1. Fetch enrollments
      const { data: enrollmentsData, error: enrollmentsError } = await supabase
        .from('academy_course_enrollments')
        .select('*')
        .eq('user_id', user.id)
        .order('enrolled_at', { ascending: false });

      if (enrollmentsError) throw enrollmentsError;
      setEnrollments(enrollmentsData || []);

      // 2. Fetch course details for enrolled courses
      const courseIds = (enrollmentsData || []).map(e => e.course_id);
      if (courseIds.length > 0) {
        const { data: coursesData, error: coursesError } = await supabase
          .from('academy_courses')
          .select('*')
          .in('id', courseIds);

        if (!coursesError && coursesData) {
          const courseMap: Record<string, Course> = {};
          coursesData.forEach((c: any) => {
            courseMap[c.id] = c;
          });
          setCourseDetails(courseMap);
        }
      }

      // 3. Fetch course progress (lessons completed)
      if (courseIds.length > 0) {
        const { data: progressData, error: progressError } = await supabase
          .from('academy_lesson_progress')
          .select('lesson_id, is_completed')
          .eq('user_id', user.id);

        if (!progressError && progressData) {
          // Calculate progress per course
          const progressMap: Record<string, { total: number; completed: number }> = {};
          
          // Get total lessons per course
          const { data: lessonsData } = await supabase
            .from('academy_lessons')
            .select('id, module_id')
            .in('module_id', 
              (await supabase
                .from('academy_modules')
                .select('id')
                .in('course_id', courseIds)
              ).data?.map(m => m.id) || []
            );

          if (lessonsData) {
            lessonsData.forEach((lesson: any) => {
              // Find which course this lesson belongs to
              const moduleId = lesson.module_id;
              const courseId = courseIds.find(cid => 
                (enrollmentsData || []).some(e => e.course_id === cid)
              );
              if (courseId) {
                if (!progressMap[courseId]) {
                  progressMap[courseId] = { total: 0, completed: 0 };
                }
                progressMap[courseId].total++;
              }
            });
          }

          // Count completed lessons
          (progressData || []).forEach((p: any) => {
            if (p.is_completed) {
              // Find course for this lesson
              // Simplified: use enrollment course IDs
              courseIds.forEach(cid => {
                if (!progressMap[cid]) {
                  progressMap[cid] = { total: 0, completed: 0 };
                }
                progressMap[cid].completed++;
              });
            }
          });

          const progressList: CourseProgress[] = courseIds.map(cid => {
            const p = progressMap[cid] || { total: 0, completed: 0 };
            return {
              course_id: cid,
              total_lessons: p.total,
              completed_lessons: p.completed,
              progress: p.total > 0 ? Math.round((p.completed / p.total) * 100) : 0,
              status: enrollmentsData?.find(e => e.course_id === cid)?.status || 'active',
            };
          });
          setCourseProgress(progressList);
        }
      }

      // 4. Fetch credentials
      const { data: credentialsData, error: credentialsError } = await supabase
        .from('academy_credentials')
        .select('*')
        .eq('user_id', user.id)
        .eq('status', 'active')
        .order('issued_at', { ascending: false });

      if (!credentialsError && credentialsData) {
        setCredentials(credentialsData);
      }

      // 5. Fetch skills
      const { data: skillsData, error: skillsError } = await supabase
        .from('academy_user_skills')
        .select(`
          *,
          academy_skills!skill_id (
            name
          )
        `)
        .eq('user_id', user.id)
        .order('score', { ascending: false });

      if (!skillsError && skillsData) {
        const formattedSkills = skillsData.map((s: any) => ({
          id: s.id,
          name: s.academy_skills?.name || 'Unknown Skill',
          score: s.score,
          level: s.level || 'beginner',
          verification_status: s.verification_status || 'unverified',
        }));
        setSkills(formattedSkills);
      }

      // 6. Fetch assessment attempts
      const { data: attemptsData, error: attemptsError } = await supabase
        .from('academy_exam_attempts')
        .select(`
          *,
          academy_assessment_results!left (
            percentage,
            passed
          )
        `)
        .eq('user_id', user.id)
        .order('started_at', { ascending: false });

      if (!attemptsError && attemptsData) {
        const formattedAttempts = attemptsData.map((a: any) => ({
          ...a,
          result: a.academy_assessment_results || undefined,
        }));
        setAssessmentAttempts(formattedAttempts);

        // Get assessment details
        const examIds = attemptsData.map(a => a.exam_id).filter((id, i, arr) => arr.indexOf(id) === i);
        if (examIds.length > 0) {
          const { data: examsData } = await supabase
            .from('academy_exams')
            .select('id, title, slug, assessment_type, passing_percentage')
            .in('id', examIds);

          if (examsData) {
            const examMap: Record<string, Assessment> = {};
            examsData.forEach((e: any) => {
              examMap[e.id] = e;
            });
            setAssessments(examMap);
          }
        }
      }

      // 7. Calculate stats
      const totalEnrollments = enrollmentsData?.length || 0;
      const activeEnrollments = enrollmentsData?.filter(e => e.status === 'active').length || 0;
      const completedCourses = enrollmentsData?.filter(e => e.status === 'completed').length || 0;

      const totalCredentials = credentialsData?.length || 0;

      const totalAssessments = attemptsData?.length || 0;
      const passedAssessments = attemptsData?.filter(a => a.academy_assessment_results?.passed).length || 0;
      
      const scores = attemptsData
        ?.filter(a => a.academy_assessment_results)
        .map(a => a.academy_assessment_results?.percentage || 0) || [];
      const avgScore = scores.length > 0 
        ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) 
        : 0;

      setStats({
        total_courses: courseIds.length,
        total_enrollments: totalEnrollments,
        active_enrollments: activeEnrollments,
        completed_courses: completedCourses,
        total_credentials: totalCredentials,
        total_assessments: totalAssessments,
        passed_assessments: passedAssessments,
        avg_score: avgScore,
        total_practice_sessions: 0,
        avg_practice_score: 0,
      });

    } catch (error: any) {
      console.error('Error fetching dashboard:', error);
      addError('Failed to load dashboard data');
    } finally {
      setIsLoading(false);
    }
  }, [user, supabase, addError]);

  useEffect(() => {
    if (user) {
      fetchDashboardData();
    }
  }, [fetchDashboardData, user]);

  // ============================================
  // HELPERS
  // ============================================

  const getCourseProgress = (courseId: string) => {
    return courseProgress.find(p => p.course_id === courseId);
  };

  const getEnrollment = (courseId: string) => {
    return enrollments.find(e => e.course_id === courseId);
  };

  const getDaysRemaining = (courseId: string) => {
    const enrollment = getEnrollment(courseId);
    if (!enrollment?.expires_at) return null;
    return getDaysRemaining(enrollment.expires_at);
  };

  const getDifficultyConfig = (difficulty: string) => {
    return DIFFICULTY_CONFIG[difficulty as keyof typeof DIFFICULTY_CONFIG] || DIFFICULTY_CONFIG.beginner;
  };

  const getSkillLevelConfig = (level: string) => {
    return SKILL_LEVELS[level as keyof typeof SKILL_LEVELS] || SKILL_LEVELS.beginner;
  };

  // ============================================
  // LOADING STATE
  // ============================================

  if (isLoading) {
    return <DashboardSkeleton />;
  }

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

      {/* Header */}
      <div className="border-b border-border/40 bg-background/60 backdrop-blur-xl">
        <div className="container mx-auto px-4 py-6 max-w-7xl">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold tracking-tight">My Academy</h1>
              <p className="text-muted-foreground text-sm mt-1">
                Track your learning progress, skills, and achievements
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Link href="/academy/courses">
                <Button className="gap-2 rounded-xl shadow-lg shadow-primary/20">
                  <BookOpen className="h-4 w-4" />
                  Browse Courses
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Stats */}
      {stats && (
        <div className="container mx-auto px-4 py-6 max-w-7xl">
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
            <StatCard
              label="Active Courses"
              value={stats.active_enrollments}
              icon={BookOpen}
              color="primary"
            />
            <StatCard
              label="Completed"
              value={stats.completed_courses}
              icon={CheckCircle2}
              color="emerald"
            />
            <StatCard
              label="Certificates"
              value={stats.total_credentials}
              icon={Award}
              color="amber"
            />
            <StatCard
              label="Assessments"
              value={stats.total_assessments}
              icon={Target}
              color="blue"
            />
            <StatCard
              label="Pass Rate"
              value={stats.total_assessments > 0 ? `${Math.round((stats.passed_assessments / stats.total_assessments) * 100)}%` : 'N/A'}
              icon={TrendingUp}
              color="purple"
            />
            <StatCard
              label="Avg Score"
              value={stats.avg_score > 0 ? `${stats.avg_score}%` : 'N/A'}
              icon={Star}
              color="amber"
            />
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="container mx-auto px-4 pb-8 max-w-7xl">
        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as any)} className="w-full">
          <TabsList className="w-full justify-start bg-muted/20 p-1 rounded-xl border border-border/30 mb-6">
            <TabsTrigger value="overview" className="rounded-lg data-[state=active]:bg-background">
              <LayoutGrid className="h-4 w-4 mr-2" />
              Overview
            </TabsTrigger>
            <TabsTrigger value="courses" className="rounded-lg data-[state=active]:bg-background">
              <BookOpen className="h-4 w-4 mr-2" />
              My Courses
              <Badge variant="secondary" className="ml-2 h-5 px-1.5 text-[10px] bg-muted/50">
                {enrollments.length}
              </Badge>
            </TabsTrigger>
            <TabsTrigger value="skills" className="rounded-lg data-[state=active]:bg-background">
              <Brain className="h-4 w-4 mr-2" />
              Skills
              <Badge variant="secondary" className="ml-2 h-5 px-1.5 text-[10px] bg-muted/50">
                {skills.length}
              </Badge>
            </TabsTrigger>
            <TabsTrigger value="credentials" className="rounded-lg data-[state=active]:bg-background">
              <Award className="h-4 w-4 mr-2" />
              Credentials
              <Badge variant="secondary" className="ml-2 h-5 px-1.5 text-[10px] bg-muted/50">
                {credentials.length}
              </Badge>
            </TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Recent Courses */}
              <div className="lg:col-span-2 space-y-6">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold text-lg">Recent Courses</h3>
                  <Link href="/dashboard/academy/courses" className="text-sm text-primary hover:underline">
                    View all →
                  </Link>
                </div>
                {enrollments.slice(0, 3).map((enrollment) => {
                  const course = courseDetails[enrollment.course_id];
                  if (!course) return null;
                  const progress = getCourseProgress(enrollment.course_id);
                  const daysLeft = getDaysRemaining(enrollment.course_id);
                  const difficulty = getDifficultyConfig(course.difficulty);

                  return (
                    <RecentCourseCard
                      key={enrollment.id}
                      course={course}
                      enrollment={enrollment}
                      progress={progress}
                      daysLeft={daysLeft}
                      difficulty={difficulty}
                    />
                  );
                })}
                {enrollments.length === 0 && (
                  <EmptyState
                    title="No courses yet"
                    description="Start your learning journey by enrolling in a course"
                    actionLabel="Browse Courses"
                    actionHref="/academy/courses"
                  />
                )}
              </div>

              {/* Sidebar */}
              <div className="space-y-6">
                {/* Recent Credentials */}
                {credentials.length > 0 && (
                  <Card className="p-4 bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl">
                    <h4 className="font-medium text-sm mb-3">Recent Credentials</h4>
                    <div className="space-y-2">
                      {credentials.slice(0, 3).map((cred) => (
                        <Link key={cred.id} href={`/academy/certificates/${cred.id}`}>
                          <div className="flex items-center gap-3 p-2 hover:bg-muted/20 rounded-xl transition-colors">
                            <div className="h-8 w-8 rounded-full bg-amber-500/10 flex items-center justify-center text-sm">
                              🏆
                            </div>
                            <div className="min-w-0">
                              <p className="text-sm font-medium truncate">{cred.title}</p>
                              <p className="text-xs text-muted-foreground">
                                {formatDate(cred.issued_at)}
                              </p>
                            </div>
                          </div>
                        </Link>
                      ))}
                    </div>
                    <Link href="/dashboard/academy/credentials" className="text-xs text-primary hover:underline mt-2 block">
                      View all credentials →
                    </Link>
                  </Card>
                )}

                {/* Quick Stats */}
                <Card className="p-4 bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl">
                  <h4 className="font-medium text-sm mb-3">Quick Stats</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Courses enrolled</span>
                      <span className="font-medium">{enrollments.length}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Completed courses</span>
                      <span className="font-medium text-emerald-500">
                        {enrollments.filter(e => e.status === 'completed').length}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Assessments taken</span>
                      <span className="font-medium">{assessmentAttempts.length}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Certificates earned</span>
                      <span className="font-medium text-amber-500">{credentials.length}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Skills verified</span>
                      <span className="font-medium text-purple-500">
                        {skills.filter(s => s.verification_status === 'verified' || s.verification_status === 'certified').length}
                      </span>
                    </div>
                  </div>
                </Card>
              </div>
            </div>
          </TabsContent>

          {/* Courses Tab */}
          <TabsContent value="courses">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {enrollments.map((enrollment) => {
                const course = courseDetails[enrollment.course_id];
                if (!course) return null;
                const progress = getCourseProgress(enrollment.course_id);
                const daysLeft = getDaysRemaining(enrollment.course_id);
                const difficulty = getDifficultyConfig(course.difficulty);

                return (
                  <CourseCard
                    key={enrollment.id}
                    course={course}
                    enrollment={enrollment}
                    progress={progress}
                    daysLeft={daysLeft}
                    difficulty={difficulty}
                  />
                );
              })}
              {enrollments.length === 0 && (
                <div className="col-span-full">
                  <EmptyState
                    title="No courses yet"
                    description="Start your learning journey by enrolling in a course"
                    actionLabel="Browse Courses"
                    actionHref="/academy/courses"
                  />
                </div>
              )}
            </div>
          </TabsContent>

          {/* Skills Tab */}
          <TabsContent value="skills">
            {skills.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {skills.map((skill) => {
                  const level = getSkillLevelConfig(skill.level);
                  return (
                    <SkillCard key={skill.id} skill={skill} level={level} />
                  );
                })}
              </div>
            ) : (
              <EmptyState
                title="No skills yet"
                description="Complete assessments to build your skill profile"
                actionLabel="Browse Assessments"
                actionHref="/academy/assessments"
              />
            )}
          </TabsContent>

          {/* Credentials Tab */}
          <TabsContent value="credentials">
            {credentials.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {credentials.map((cred) => (
                  <CredentialCard key={cred.id} credential={cred} />
                ))}
              </div>
            ) : (
              <EmptyState
                title="No credentials yet"
                description="Complete and pass assessments to earn certificates"
                actionLabel="Browse Assessments"
                actionHref="/academy/assessments"
              />
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

// =============================================
// SUB-COMPONENTS
// =============================================

function StatCard({ label, value, icon: Icon, color = 'primary' }: any) {
  const colorClasses = {
    primary: 'bg-primary/5 text-primary border-primary/20',
    emerald: 'bg-emerald-500/5 text-emerald-500 border-emerald-500/20',
    amber: 'bg-amber-500/5 text-amber-500 border-amber-500/20',
    blue: 'bg-blue-500/5 text-blue-500 border-blue-500/20',
    purple: 'bg-purple-500/5 text-purple-500 border-purple-500/20',
  };

  return (
    <Card className="p-4 bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl">
      <div className="flex items-center gap-3">
        <div className={cn("h-9 w-9 rounded-lg flex items-center justify-center", colorClasses[color])}>
          <Icon className="h-4 w-4" />
        </div>
        <div>
          <p className="text-2xl font-bold">{value}</p>
          <p className="text-[10px] text-muted-foreground uppercase tracking-wider">{label}</p>
        </div>
      </div>
    </Card>
  );
}

function RecentCourseCard({ course, enrollment, progress, daysLeft, difficulty }: any) {
  return (
    <Card className="p-4 bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl hover:border-primary/20 transition-all">
      <div className="flex items-center gap-4">
        <div className="h-12 w-12 rounded-lg bg-gradient-to-br from-primary/10 to-primary/5 flex items-center justify-center text-2xl flex-shrink-0">
          {course.thumbnail_url ? (
            <img src={course.thumbnail_url} alt={course.title} className="h-full w-full rounded-lg object-cover" />
          ) : (
            '📚'
          )}
        </div>
        <div className="flex-1 min-w-0">
          <Link href={`/academy/courses/${course.slug}`}>
            <h4 className="font-medium hover:text-primary transition-colors truncate">
              {course.title}
            </h4>
          </Link>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Badge className={cn('text-[10px] font-medium border-0', difficulty.color)}>
              {difficulty.emoji} {difficulty.label}
            </Badge>
            <span>•</span>
            <span>{course.estimated_duration || 0} min</span>
            <span>•</span>
            <span>{enrollment.status === 'completed' ? '✅ Completed' : `${progress?.progress || 0}% complete`}</span>
          </div>
        </div>
        <Link href={`/academy/courses/${course.slug}/learn`}>
          <Button variant="ghost" size="sm" className="rounded-xl">
            {enrollment.status === 'completed' ? 'Review' : 'Continue'}
            <ArrowUpRight className="h-3 w-3 ml-1" />
          </Button>
        </Link>
      </div>
    </Card>
  );
}

function CourseCard({ course, enrollment, progress, daysLeft, difficulty }: any) {
  return (
    <Card className="overflow-hidden bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl hover:border-primary/20 transition-all">
      <div className="relative h-32 bg-gradient-to-br from-primary/10 to-primary/5">
        {course.thumbnail_url ? (
          <img src={course.thumbnail_url} alt={course.title} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-4xl">📚</div>
        )}
        {enrollment.status === 'completed' && (
          <Badge className="absolute top-2 right-2 bg-gradient-to-r from-emerald-500 to-emerald-600 text-white border-0">
            <CheckCircle2 className="h-3 w-3 mr-1" />
            Completed
          </Badge>
        )}
        {daysLeft !== null && daysLeft <= 7 && daysLeft > 0 && enrollment.status !== 'completed' && (
          <Badge className="absolute bottom-2 right-2 bg-gradient-to-r from-amber-500 to-red-500 text-white border-0 text-[10px] animate-pulse">
            <Clock className="h-3 w-3 mr-1" />
            {daysLeft} days left
          </Badge>
        )}
        <div className="absolute bottom-2 left-2">
          <Badge className={cn('text-[10px] font-medium border-0', difficulty.color)}>
            {difficulty.emoji} {difficulty.label}
          </Badge>
        </div>
      </div>
      <div className="p-4">
        <Link href={`/academy/courses/${course.slug}`}>
          <h4 className="font-medium hover:text-primary transition-colors line-clamp-1">
            {course.title}
          </h4>
        </Link>
        <p className="text-xs text-muted-foreground line-clamp-2 mt-1">
          {course.short_description || 'No description'}
        </p>
        <div className="mt-3">
          <div className="flex justify-between text-xs mb-1">
            <span className="text-muted-foreground">Progress</span>
            <span className="font-medium">{progress?.progress || 0}%</span>
          </div>
          <Progress value={progress?.progress || 0} className="h-1.5 bg-muted/30" />
        </div>
        <div className="flex items-center justify-between mt-3">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <BookOpen className="h-3 w-3" />
            <span>{progress?.completed_lessons || 0}/{progress?.total_lessons || 0} lessons</span>
          </div>
          <Link href={`/academy/courses/${course.slug}/learn`}>
            <Button variant="ghost" size="sm" className="h-8 rounded-xl text-xs">
              {enrollment.status === 'completed' ? 'Review' : 'Continue'}
              <ArrowUpRight className="h-3 w-3 ml-1" />
            </Button>
          </Link>
        </div>
      </div>
    </Card>
  );
}

function SkillCard({ skill, level }: any) {
  return (
    <Card className="p-4 bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl hover:border-primary/20 transition-all">
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h4 className="font-medium">{skill.name}</h4>
            {skill.verification_status === 'certified' && (
              <Badge className="bg-purple-500/10 text-purple-500 border-purple-500/20 text-[10px]">
                🎓 Certified
              </Badge>
            )}
            {skill.verification_status === 'verified' && (
              <Badge className="bg-emerald-500/10 text-emerald-500 border-emerald-500/20 text-[10px]">
                ✅ Verified
              </Badge>
            )}
          </div>
          <Badge className={cn('text-[10px] font-medium border-0 mt-1', level.color)}>
            {level.emoji} {level.label}
          </Badge>
        </div>
        <div className="text-right">
          <p className="text-2xl font-bold">{skill.score}%</p>
        </div>
      </div>
      <div className="mt-2">
        <Progress value={skill.score} className="h-1.5 bg-muted/30" />
      </div>
    </Card>
  );
}

function CredentialCard({ credential }: any) {
  return (
    <Link href={`/academy/certificates/${credential.id}`}>
      <Card className="p-4 bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl hover:border-primary/20 transition-all hover:shadow-lg cursor-pointer">
        <div className="flex items-start gap-3">
          <div className="h-10 w-10 rounded-full bg-amber-500/10 flex items-center justify-center text-xl flex-shrink-0">
            🏆
          </div>
          <div className="flex-1 min-w-0">
            <h4 className="font-medium truncate">{credential.title}</h4>
            <p className="text-xs text-muted-foreground font-mono">
              {credential.credential_number}
            </p>
            <p className="text-[10px] text-muted-foreground mt-1">
              Issued: {formatDate(credential.issued_at)}
            </p>
          </div>
          <ArrowUpRight className="h-4 w-4 text-muted-foreground flex-shrink-0" />
        </div>
      </Card>
    </Link>
  );
}

function EmptyState({ title, description, actionLabel, actionHref }: any) {
  return (
    <Card className="p-12 text-center bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl">
      <div className="flex flex-col items-center gap-4">
        <div className="h-16 w-16 rounded-full bg-muted/20 flex items-center justify-center border border-border/30">
          <BookOpen className="h-8 w-8 text-muted-foreground/30" />
        </div>
        <div>
          <h3 className="text-lg font-semibold">{title}</h3>
          <p className="text-sm text-muted-foreground max-w-sm">{description}</p>
        </div>
        <Link href={actionHref}>
          <Button className="rounded-xl gap-2">
            <Plus className="h-4 w-4" />
            {actionLabel}
          </Button>
        </Link>
      </div>
    </Card>
  );
}

function DashboardSkeleton() {
  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-6 max-w-7xl">
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <Skeleton className="h-8 w-48" />
            <Skeleton className="h-4 w-64" />
          </div>
          <Skeleton className="h-10 w-32 rounded-xl" />
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4 mt-6">
          {[...Array(6)].map((_, i) => (
            <Skeleton key={i} className="h-20 rounded-2xl" />
          ))}
        </div>
        <div className="mt-6">
          <Skeleton className="h-10 w-full rounded-xl" />
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6">
            <div className="lg:col-span-2 space-y-4">
              {[...Array(3)].map((_, i) => (
                <Skeleton key={i} className="h-20 rounded-2xl" />
              ))}
            </div>
            <div className="space-y-4">
              <Skeleton className="h-40 rounded-2xl" />
              <Skeleton className="h-32 rounded-2xl" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// =============================================
// EXPORT WITH ERROR BOUNDARY
// =============================================

export default function AcademyDashboardPage() {
  return (
    <ErrorBoundary 
      variant="hero"
      showReport={true}
      onError={(error) => {
        console.error('Academy dashboard error:', error);
      }}
      onReset={() => {
        window.location.reload();
      }}
    >
      <AcademyDashboardContent />
    </ErrorBoundary>
  );
}