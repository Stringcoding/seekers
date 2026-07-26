'use client';

import { useState } from 'react';
import {
  CheckCircle,
  Circle,
  Clock,
  FileText,
  ListChecks,
  Target,
  Video,
  BookOpen,
  Award,
  Trophy,
  ArrowRight,
  ChevronDown,
  Check,
  Loader2,
  Lock,
  Download,
  ChevronRight
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils/cn';
import { useToast } from '@/providers/toast-provider';

// =============================================
// TYPES
// =============================================

export interface Lesson {
  id: string;
  title: string;
  type: 'video' | 'reading' | 'quiz' | 'practical' | 'assignment';
  duration: string;
  isCompleted: boolean;
  isLocked?: boolean;
  description?: string;
  [key: string]: any;
}

export interface Module {
  id: string;
  title: string;
  description?: string;
  lessons: Lesson[];
  isCompleted: boolean;
  progress?: number;
  [key: string]: any;
}

export interface CourseProgressProps {
  modules: Module[];
  courseTitle?: string;
  className?: string;
  onLessonClick?: (moduleId: string, lessonId: string) => void;
  onModuleToggle?: (moduleId: string) => void;
  onComplete?: () => void;
  isLoading?: boolean;
  showStats?: boolean;
  showCertificate?: boolean;
  isEnrolled?: boolean;
  [key: string]: any;
}

// =============================================
// CONSTANTS
// =============================================

const LESSON_ICONS: Record<string, React.ReactNode> = {
  'video': <Video className="h-4 w-4" />,
  'reading': <BookOpen className="h-4 w-4" />,
  'quiz': <ListChecks className="h-4 w-4" />,
  'practical': <Target className="h-4 w-4" />,
  'assignment': <FileText className="h-4 w-4" />,
};

const LESSON_TYPE_STYLES: Record<string, string> = {
  'video': 'bg-blue-500/20 text-blue-300 border-blue-500/30',
  'reading': 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
  'quiz': 'bg-amber-500/20 text-amber-300 border-amber-500/30',
  'practical': 'bg-purple-500/20 text-purple-300 border-purple-500/30',
  'assignment': 'bg-rose-500/20 text-rose-300 border-rose-500/30',
};

// =============================================
// COMPONENT
// =============================================

export const CourseProgress = ({
  modules,
  courseTitle,
  className,
  onLessonClick,
  onModuleToggle,
  onComplete,
  isLoading = false,
  showStats = true,
  showCertificate = true,
  isEnrolled = true,
}: CourseProgressProps) => {
  const { toast } = useToast();
  const [expandedModules, setExpandedModules] = useState<Set<string>>(
    new Set(modules.map(m => m.id))
  );
  const [selectedLesson, setSelectedLesson] = useState<string | null>(null);
  const [isCompleting, setIsCompleting] = useState(false);

  // Calculate overall progress
  const totalLessons = modules.reduce((acc, m) => acc + m.lessons.length, 0);
  const completedLessons = modules.reduce(
    (acc, m) => acc + m.lessons.filter(l => l.isCompleted).length,
    0
  );
  const overallProgress = totalLessons > 0 ? (completedLessons / totalLessons) * 100 : 0;

  // Get lesson icon
  const getLessonIcon = (type: Lesson['type']) => {
    return LESSON_ICONS[type] || <FileText className="h-4 w-4" />;
  };

  // Get lesson type style
  const getLessonTypeStyle = (type: Lesson['type']) => {
    return LESSON_TYPE_STYLES[type] || 'bg-white/10 text-muted-foreground border-white/10';
  };

  // Toggle module expansion
  const toggleModule = (moduleId: string) => {
    setExpandedModules(prev => {
      const newSet = new Set(prev);
      if (newSet.has(moduleId)) {
        newSet.delete(moduleId);
      } else {
        newSet.add(moduleId);
      }
      return newSet;
    });
    onModuleToggle?.(moduleId);
  };

  // Handle lesson click
  const handleLessonClick = (moduleId: string, lessonId: string) => {
    setSelectedLesson(lessonId);
    onLessonClick?.(moduleId, lessonId);
  };

  // Handle complete course
  const handleComplete = async () => {
    setIsCompleting(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 1500));
      onComplete?.();
      toast.addSuccess('Course completed successfully! 🎉');
    } catch (error) {
      toast.addError('Failed to complete course');
    } finally {
      setIsCompleting(false);
    }
  };

  // Handle certificate download
  const handleDownloadCertificate = () => {
    toast.addSuccess('Certificate download started!');
    // In a real implementation, this would generate and download a PDF
  };

  // Loading state
  if (isLoading) {
    return (
      <div className={cn('p-6 md:p-8 rounded-3xl bg-white/5 backdrop-blur-2xl border border-white/10 shadow-2xl space-y-6', className)}>
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <Skeleton className="h-7 w-48 bg-white/10 rounded-lg" />
            <Skeleton className="h-4 w-32 bg-white/10 rounded-lg" />
          </div>
          <Skeleton className="h-11 w-32 bg-white/10 rounded-2xl" />
        </div>
        <div className="space-y-2">
          <Skeleton className="h-2 w-full bg-white/10 rounded-full" />
          <div className="flex justify-between">
            <Skeleton className="h-4 w-16 bg-white/10 rounded" />
            <Skeleton className="h-4 w-24 bg-white/10 rounded" />
          </div>
        </div>
        <div className="space-y-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="border border-white/10 rounded-2xl p-4 bg-white/5 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Skeleton className="h-5 w-5 rounded-full bg-white/10" />
                  <Skeleton className="h-5 w-40 bg-white/10 rounded" />
                </div>
                <Skeleton className="h-5 w-16 bg-white/10 rounded" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Not enrolled
  if (!isEnrolled) {
    return (
      <div className={cn('p-8 md:p-12 rounded-3xl bg-white/5 backdrop-blur-2xl border border-white/10 shadow-2xl text-center', className)}>
        <div className="w-20 h-20 mx-auto rounded-3xl bg-white/10 border border-white/20 flex items-center justify-center mb-5 shadow-inner">
          <Lock className="h-10 w-10 text-primary/70" />
        </div>
        <h3 className="text-xl font-bold font-heading text-foreground mb-2">Enroll to Access Content</h3>
        <p className="text-muted-foreground max-w-md mx-auto mb-6 text-sm leading-relaxed">
          Enroll in this course to track your live learning progress, interact with mentors, and unlock all modules.
        </p>
        <Button className="rounded-2xl gap-2 bg-gradient-to-r from-primary to-purple-600 hover:from-primary/90 hover:to-purple-600/90 text-white font-semibold shadow-lg shadow-primary/25 h-11 px-8">
          Enroll Now
          <ArrowRight className="h-4 w-4" />
        </Button>
      </div>
    );
  }

  return (
    <div className={cn('p-6 md:p-8 rounded-3xl bg-white/5 backdrop-blur-2xl border border-white/10 shadow-2xl relative overflow-hidden', className)}>
      {/* Background glow accent */}
      <div className="absolute top-0 right-0 w-80 h-80 bg-primary/10 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20" />

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 relative z-10">
        <div>
          <h3 className="text-xl md:text-2xl font-bold font-heading text-foreground">
            {courseTitle || 'Course Progress'}
          </h3>
          <p className="text-sm text-muted-foreground mt-0.5">
            <span className="text-primary font-semibold">{completedLessons}</span> of {totalLessons} lessons completed
          </p>
        </div>
        {overallProgress === 100 && showCertificate && (
          <Button
            onClick={handleDownloadCertificate}
            className="rounded-2xl gap-2 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white font-semibold shadow-lg shadow-amber-500/25 h-11 px-6"
          >
            <Award className="h-4 w-4" />
            Claim Certificate
          </Button>
        )}
      </div>

      {/* Overall Progress Bar */}
      <div className="space-y-2 mb-8 relative z-10 p-5 rounded-2xl bg-white/5 border border-white/10 shadow-inner">
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground font-medium">Overall Progress</span>
          <span className="font-bold text-primary">{Math.round(overallProgress)}%</span>
        </div>
        <Progress value={overallProgress} className="h-2.5 bg-white/10" />
        <div className="flex items-center gap-6 text-xs text-muted-foreground pt-1">
          <span className="flex items-center gap-1.5">
            <CheckCircle className="h-3.5 w-3.5 text-emerald-400" />
            {completedLessons} completed
          </span>
          <span className="flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5 text-primary/70" />
            {totalLessons - completedLessons} remaining
          </span>
        </div>
      </div>

      {/* Stats Cards */}
      {showStats && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-8 relative z-10">
          <div className="p-4 rounded-2xl bg-white/5 border border-white/10 text-center shadow-lg backdrop-blur-md">
            <div className="text-xl font-bold font-mono text-primary">{modules.length}</div>
            <div className="text-xs text-muted-foreground mt-0.5 font-medium">Modules</div>
          </div>
          <div className="p-4 rounded-2xl bg-white/5 border border-white/10 text-center shadow-lg backdrop-blur-md">
            <div className="text-xl font-bold font-mono text-primary">{totalLessons}</div>
            <div className="text-xs text-muted-foreground mt-0.5 font-medium">Lessons</div>
          </div>
          <div className="p-4 rounded-2xl bg-white/5 border border-white/10 text-center shadow-lg backdrop-blur-md">
            <div className="text-xl font-bold font-mono text-emerald-400">{completedLessons}</div>
            <div className="text-xs text-muted-foreground mt-0.5 font-medium">Completed</div>
          </div>
          <div className="p-4 rounded-2xl bg-white/5 border border-white/10 text-center shadow-lg backdrop-blur-md">
            <div className="text-xl font-bold font-mono text-amber-400">{Math.round(overallProgress)}%</div>
            <div className="text-xs text-muted-foreground mt-0.5 font-medium">Progress</div>
          </div>
        </div>
      )}

      {/* Modules List */}
      <div className="space-y-4 relative z-10">
        {modules.map((module, index) => {
          const isExpanded = expandedModules.has(module.id);
          const moduleProgress = module.progress ||
            (module.lessons.length > 0
              ? (module.lessons.filter(l => l.isCompleted).length / module.lessons.length) * 100
              : 0);
          const isCompleted = module.lessons.length > 0 && module.lessons.every(l => l.isCompleted);

          return (
            <div
              key={module.id}
              className={cn(
                'rounded-2xl bg-white/5 backdrop-blur-xl border border-white/10 overflow-hidden',
                'transition-all duration-300 hover:border-primary/40 shadow-xl'
              )}
            >
              {/* Module Header */}
              <button
                onClick={() => toggleModule(module.id)}
                className="w-full flex items-center justify-between p-5 hover:bg-white/5 transition-colors text-left"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="flex-shrink-0">
                    {isCompleted ? (
                      <CheckCircle className="h-5 w-5 text-emerald-400" />
                    ) : moduleProgress > 0 ? (
                      <Target className="h-5 w-5 text-primary" />
                    ) : (
                      <Circle className="h-5 w-5 text-muted-foreground" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <span className="font-bold text-foreground text-sm md:text-base">
                        Module {index + 1}: {module.title}
                      </span>
                      {isCompleted && (
                        <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold border border-emerald-500/30 flex items-center gap-1">
                          <CheckCircle className="h-2.5 w-2.5" />
                          Complete
                        </span>
                      )}
                    </div>
                    {module.description && (
                      <p className="text-xs text-muted-foreground mt-1 truncate">
                        {module.description}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-4 flex-shrink-0">
                  <div className="hidden sm:flex items-center gap-3">
                    <span className="text-xs text-muted-foreground font-mono">
                      {module.lessons.filter(l => l.isCompleted).length}/{module.lessons.length}
                    </span>
                    <Progress value={moduleProgress} className="w-20 h-1.5 bg-white/10" />
                  </div>
                  <div className="w-8 h-8 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-muted-foreground">
                    <ChevronDown className={cn(
                      'h-4 w-4 transition-transform duration-300',
                      isExpanded && 'rotate-180 text-primary'
                    )} />
                  </div>
                </div>
              </button>

              {/* Module Lessons */}
              {isExpanded && (
                <div className="border-t border-white/10 bg-black/20 p-4 space-y-2">
                  {module.lessons.map((lesson) => {
                    const isSelected = selectedLesson === lesson.id;
                    const isLocked = lesson.isLocked;

                    return (
                      <button
                        key={lesson.id}
                        onClick={() => !isLocked && handleLessonClick(module.id, lesson.id)}
                        disabled={isLocked}
                        className={cn(
                          'w-full flex items-center justify-between p-3.5 rounded-2xl transition-all border border-transparent',
                          isLocked && 'opacity-50 cursor-not-allowed',
                          lesson.isCompleted && 'bg-emerald-500/10 border-emerald-500/20 text-emerald-200',
                          isSelected && 'bg-primary/15 border-primary/40 text-primary-foreground shadow-lg shadow-primary/5',
                          !isLocked && !lesson.isCompleted && 'bg-white/5 hover:bg-white/10 hover:border-white/20',
                          'group'
                        )}
                      >
                        <div className="flex items-center gap-3.5 min-w-0">
                          <div className="flex-shrink-0">
                            {lesson.isCompleted ? (
                              <CheckCircle className="h-4 w-4 text-emerald-400" />
                            ) : isLocked ? (
                              <Lock className="h-4 w-4 text-muted-foreground" />
                            ) : (
                              getLessonIcon(lesson.type)
                            )}
                          </div>
                          <div className="min-w-0 text-left">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className={cn(
                                'text-sm font-medium truncate',
                                lesson.isCompleted && 'text-muted-foreground line-through',
                                isSelected && 'text-primary font-bold'
                              )}>
                                {lesson.title}
                              </span>
                              <span className={cn('px-2 py-0.5 rounded-full text-[10px] font-bold border', getLessonTypeStyle(lesson.type))}>
                                {lesson.type.charAt(0).toUpperCase() + lesson.type.slice(1)}
                              </span>
                            </div>
                            {lesson.description && (
                              <p className="text-xs text-muted-foreground truncate mt-0.5">
                                {lesson.description}
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center gap-3 flex-shrink-0">
                          <span className="text-xs text-muted-foreground font-mono">
                            {lesson.duration}
                          </span>
                          {lesson.isCompleted && (
                            <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold border border-emerald-500/30 flex items-center gap-1">
                              <Check className="h-2.5 w-2.5" />
                              Done
                            </span>
                          )}
                          {!isLocked && !lesson.isCompleted && (
                            <div className="w-7 h-7 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-muted-foreground group-hover:text-primary group-hover:bg-primary/10 transition-all">
                              <ChevronRight className="h-3.5 w-3.5 group-hover:translate-x-0.5 transition-transform" />
                            </div>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Complete Course Action */}
      {overallProgress === 100 && (
        <div className="mt-8 pt-6 border-t border-white/10 text-center relative z-10">
          <Button
            onClick={handleComplete}
            disabled={isCompleting}
            className="rounded-2xl gap-2 bg-gradient-to-r from-primary to-purple-600 hover:from-primary/90 hover:to-purple-600/90 text-white font-semibold shadow-lg shadow-primary/25 h-12 px-8 text-base"
          >
            {isCompleting ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" />
                Completing Course...
              </>
            ) : (
              <>
                <Trophy className="h-5 w-5 text-amber-300" />
                Complete Course & Finalize
                <ArrowRight className="h-5 w-5" />
              </>
            )}
          </Button>
          <p className="text-xs text-muted-foreground mt-2.5">
            Mark all lessons as complete to finish this educational journey
          </p>
        </div>
      )}

      {/* Certificate Ready Banner */}
      {overallProgress === 100 && showCertificate && (
        <div className="mt-6 p-5 rounded-2xl bg-gradient-to-br from-amber-500/15 via-orange-500/10 to-white/5 border border-amber-500/30 backdrop-blur-xl relative z-10 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-xl">
          <div className="flex items-center gap-3.5">
            <div className="p-3 rounded-2xl bg-amber-500/20 border border-amber-500/30 text-amber-300">
              <Award className="h-6 w-6" />
            </div>
            <div>
              <h4 className="font-bold text-base text-foreground">Certificate Unlocked!</h4>
              <p className="text-xs text-muted-foreground">
                You've successfully completed all curriculum milestones. Claim your verifiable certificate now.
              </p>
            </div>
          </div>
          <Button
            onClick={handleDownloadCertificate}
            variant="outline"
            className="rounded-xl gap-2 bg-white/10 border-white/20 hover:bg-white/20 text-foreground font-semibold h-10 px-5 w-full sm:w-auto"
          >
            <Download className="h-4 w-4" />
            Download PDF
          </Button>
        </div>
      )}
    </div>
  );
};

export default CourseProgress;