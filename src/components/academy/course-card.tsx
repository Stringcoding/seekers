'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  Clock,
  Users,
  Star,
  Sparkles,
  CheckCircle,
  Crown,
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  ChevronRight,
  Loader2,
  BookOpen,
  GraduationCap,
  Award
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils/cn';
import { useToast } from '@/providers/toast-provider';

// =============================================
// TYPES
// =============================================

export interface Course {
  id: string;
  slug: string;
  title: string;
  description: string;
  fullDescription?: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced' | 'Expert';
  levelColor?: string;
  duration: string;
  lessons: number;
  students: number;
  rating: number;
  category: string;
  icon: React.ReactNode;
  image?: string;
  isPopular?: boolean;
  isNew?: boolean;
  isFeatured?: boolean;
  price: string | number;
  progress?: number;
  instructor: {
    name: string;
    role: string;
    avatar: string;
    bio?: string;
  };
  curriculum?: {
    module: string;
    lessons: { title: string; duration: string; type: string }[];
  }[];
  prerequisites?: string[];
  learningOutcomes?: string[];
  includes?: string[];
  [key: string]: any;
}

export interface CourseCardProps {
  course: Course;
  className?: string;
  variant?: 'default' | 'compact' | 'minimal' | 'featured';
  viewMode?: 'grid' | 'list';
  showActions?: boolean;
  showProgress?: boolean;
  showInstructor?: boolean;
  onSave?: (courseId: string) => void;
  onEnroll?: (courseId: string) => void;
  isSaved?: boolean;
  isEnrolled?: boolean;
  loading?: boolean;
  index?: number;
}

// =============================================
// CONSTANTS
// =============================================

const LEVEL_STYLES: Record<string, string> = {
  'Beginner': 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
  'Intermediate': 'bg-blue-500/20 text-blue-300 border-blue-500/30',
  'Advanced': 'bg-purple-500/20 text-purple-300 border-purple-500/30',
  'Expert': 'bg-amber-500/20 text-amber-300 border-amber-500/30',
};

const GRADIENT_COLORS = [
  'from-blue-500/30 to-indigo-600/20 border-blue-500/30 text-blue-300',
  'from-emerald-500/30 to-teal-600/20 border-emerald-500/30 text-emerald-300',
  'from-purple-500/30 to-pink-600/20 border-purple-500/30 text-purple-300',
  'from-amber-500/30 to-orange-600/20 border-amber-500/30 text-amber-300',
  'from-rose-500/30 to-red-600/20 border-rose-500/30 text-rose-300',
  'from-cyan-500/30 to-blue-600/20 border-cyan-500/30 text-cyan-300',
];

// =============================================
// COMPONENT
// =============================================

export const CourseCard = ({
  course,
  className,
  variant = 'default',
  viewMode = 'grid',
  showActions = true,
  showProgress = true,
  showInstructor = true,
  onSave,
  onEnroll,
  isSaved = false,
  isEnrolled = false,
  loading = false,
  index = 0,
}: CourseCardProps) => {
  // ✅ FIXED: Use individual toast methods
  const { addSuccess } = useToast();
  const [isHovered, setIsHovered] = useState(false);
  const [isSavedState, setIsSavedState] = useState(isSaved);
  const [isEnrolling, setIsEnrolling] = useState(false);

  // Get gradient color based on index for image placeholder
  const getGradientColor = (index: number) => {
    return GRADIENT_COLORS[index % GRADIENT_COLORS.length];
  };

  // Get level badge style
  const getLevelStyle = (level: string) => {
    return LEVEL_STYLES[level] || 'bg-white/10 text-muted-foreground border-white/10';
  };

  // Handle save toggle
  const handleSave = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const newState = !isSavedState;
    setIsSavedState(newState);
    onSave?.(course.id);
    addSuccess(newState ? 'Course saved successfully' : 'Course removed from saved');
  };

  // Handle enroll
  const handleEnroll = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (isEnrolled) return;

    setIsEnrolling(true);
    onEnroll?.(course.id);
    setTimeout(() => {
      setIsEnrolling(false);
      addSuccess('Successfully enrolled in the course! 🎉');
    }, 1500);
  };

  // Loading state
  if (loading) {
    return (
      <div className="p-6 rounded-3xl bg-white/5 backdrop-blur-2xl border border-white/10 shadow-xl space-y-4">
        <Skeleton className="h-44 w-full rounded-2xl bg-white/10" />
        <Skeleton className="h-5 w-3/4 bg-white/10 rounded-lg" />
        <Skeleton className="h-4 w-1/2 bg-white/10 rounded-lg" />
        <div className="flex gap-2">
          <Skeleton className="h-6 w-16 bg-white/10 rounded-full" />
          <Skeleton className="h-6 w-16 bg-white/10 rounded-full" />
        </div>
        <Skeleton className="h-11 w-full bg-white/10 rounded-2xl" />
      </div>
    );
  }

  // Minimal variant
  if (variant === 'minimal') {
    return (
      <Link href={`/academy/${course.slug}`} className="block group">
        <div className={cn(
          'flex items-center gap-3.5 p-4 rounded-2xl bg-white/5 backdrop-blur-xl border border-white/10',
          'hover:bg-white/10 hover:border-primary/40 transition-all duration-300 shadow-lg',
          className
        )}>
          <div className={cn(
            'w-11 h-11 rounded-2xl bg-gradient-to-br flex items-center justify-center text-lg border shadow-inner flex-shrink-0',
            getGradientColor(index)
          )}>
            {course.icon}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-sm text-foreground group-hover:text-primary transition-colors truncate">
                {course.title}
              </span>
              {course.isNew && (
                <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-[10px] font-bold border border-amber-500/30 flex items-center gap-1">
                  <Sparkles className="h-2.5 w-2.5" />
                  New
                </span>
              )}
            </div>
            <div className="flex items-center gap-2 text-xs text-muted-foreground mt-0.5">
              <span className="flex items-center gap-1">
                <Clock className="h-3 w-3 text-primary/70" />
                {course.duration}
              </span>
              <span className="w-1 h-1 rounded-full bg-white/20" />
              <span className="flex items-center gap-1">
                <BookOpen className="h-3 w-3 text-primary/70" />
                {course.lessons} lessons
              </span>
            </div>
          </div>
          <div className="w-8 h-8 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-muted-foreground group-hover:text-primary group-hover:bg-primary/10 group-hover:border-primary/30 transition-all">
            <ChevronRight className="h-4 w-4 group-hover:translate-x-0.5 transition-transform" />
          </div>
        </div>
      </Link>
    );
  }

  // Compact variant
  if (variant === 'compact') {
    return (
      <Link href={`/academy/${course.slug}`} className="block group">
        <div className={cn(
          'p-5 rounded-3xl bg-white/5 backdrop-blur-2xl border border-white/10',
          'hover:bg-white/10 hover:border-primary/40 hover:shadow-2xl hover:shadow-primary/5 transition-all duration-300',
          className
        )}>
          <div className="flex items-start gap-4">
            <div className={cn(
              'w-12 h-12 rounded-2xl bg-gradient-to-br flex items-center justify-center text-xl border shadow-inner flex-shrink-0',
              getGradientColor(index)
            )}>
              {course.icon}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <h4 className="font-bold text-base text-foreground group-hover:text-primary transition-colors truncate">
                  {course.title}
                </h4>
                {course.isPopular && (
                  <Sparkles className="h-4 w-4 text-primary flex-shrink-0 animate-pulse" />
                )}
              </div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground mt-1.5">
                <span className={cn('px-2.5 py-0.5 rounded-full text-[10px] font-bold border', getLevelStyle(course.level))}>
                  {course.level}
                </span>
                <span className="flex items-center gap-1">
                  <Clock className="h-3 w-3 text-primary/70" />
                  {course.duration}
                </span>
                <span className="flex items-center gap-1">
                  <Users className="h-3 w-3 text-primary/70" />
                  {course.students.toLocaleString()}
                </span>
              </div>
            </div>
          </div>
          {showProgress && course.progress !== undefined && (
            <div className="mt-4 space-y-1.5">
              <div className="flex justify-between text-xs text-muted-foreground font-medium">
                <span>Progress</span>
                <span className="text-primary font-bold">{course.progress}%</span>
              </div>
              <Progress value={course.progress} className="h-1.5 bg-white/10" />
            </div>
          )}
        </div>
      </Link>
    );
  }

  // Featured variant
  if (variant === 'featured') {
    return (
      <Link href={`/academy/${course.slug}`} className="block group">
        <div className={cn(
          'p-6 md:p-8 rounded-3xl bg-gradient-to-br from-primary/10 via-white/5 to-purple-600/10 backdrop-blur-2xl',
          'border border-primary/30 hover:border-primary/60 hover:shadow-2xl hover:shadow-primary/20 transition-all duration-300 relative overflow-hidden',
          className
        )}>
          <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20" />

          <div className="absolute top-4 right-4 z-10">
            <span className="px-3 py-1 rounded-full bg-gradient-to-r from-primary to-purple-600 text-white text-xs font-bold shadow-lg shadow-primary/25 flex items-center gap-1.5 border border-white/20">
              <Crown className="h-3.5 w-3.5" />
              Featured Masterclass
            </span>
          </div>

          <div className="flex items-start gap-5 relative z-10">
            <div className={cn(
              'w-16 h-16 md:w-20 md:h-20 rounded-3xl bg-gradient-to-br flex items-center justify-center text-3xl border shadow-xl flex-shrink-0',
              getGradientColor(index)
            )}>
              {course.icon}
            </div>

            <div className="flex-1 min-w-0 pr-16 md:pr-0">
              <div className="flex items-center gap-2.5 flex-wrap">
                <h3 className="text-xl md:text-2xl font-bold font-heading text-foreground group-hover:text-primary transition-colors">
                  {course.title}
                </h3>
                {course.isNew && (
                  <span className="px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-xs font-bold border border-amber-500/30 flex items-center gap-1">
                    <Sparkles className="h-3 w-3" />
                    New
                  </span>
                )}
              </div>

              <p className="text-sm text-muted-foreground mt-2 line-clamp-2 leading-relaxed">
                {course.description}
              </p>

              <div className="flex flex-wrap items-center gap-4 mt-4 pt-4 border-t border-white/10 text-sm">
                <span className={cn('px-3 py-1 rounded-full text-xs font-bold border', getLevelStyle(course.level))}>
                  {course.level}
                </span>
                <span className="flex items-center gap-1.5 text-muted-foreground">
                  <Clock className="h-4 w-4 text-primary/70" />
                  {course.duration}
                </span>
                <span className="flex items-center gap-1.5 text-muted-foreground">
                  <Users className="h-4 w-4 text-primary/70" />
                  {course.students.toLocaleString()} students
                </span>
                <span className="flex items-center gap-1.5 text-amber-400 font-bold">
                  <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                  {course.rating}
                </span>
              </div>
            </div>
          </div>

          {showActions && (
            <div className="flex items-center justify-between mt-6 pt-5 border-t border-white/10 relative z-10">
              <div className="font-mono font-bold text-lg text-primary">
                {course.price === 'Free' ? 'Free Course' : `$${course.price}`}
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={handleSave}
                  className="p-2.5 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/15 text-foreground transition-all"
                  aria-label="Save course"
                >
                  {isSavedState ? (
                    <BookmarkCheck className="h-4 w-4 text-primary" />
                  ) : (
                    <Bookmark className="h-4 w-4" />
                  )}
                </button>
                <Button
                  onClick={handleEnroll}
                  disabled={isEnrolling}
                  className="rounded-2xl gap-2 bg-gradient-to-r from-primary to-purple-600 hover:from-primary/90 hover:to-purple-600/90 text-white font-semibold shadow-lg shadow-primary/25 h-11 px-6"
                >
                  {isEnrolled ? (
                    <>
                      <CheckCircle className="h-4 w-4" />
                      Enrolled
                    </>
                  ) : isEnrolling ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Enrolling...
                    </>
                  ) : (
                    <>
                      {course.price === 'Free' ? 'Start Learning' : 'Enroll Now'}
                      <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                    </>
                  )}
                </Button>
              </div>
            </div>
          )}
        </div>
      </Link>
    );
  }

  // Default variant (Grid or List view)
  return (
    <Link href={`/academy/${course.slug}`} className="block group h-full">
      <div
        className={cn(
          'p-6 rounded-3xl bg-white/5 backdrop-blur-2xl border border-white/10',
          'hover:bg-white/10 hover:border-primary/40 hover:shadow-2xl hover:shadow-primary/10',
          'transition-all duration-300 flex flex-col justify-between h-full relative overflow-hidden',
          viewMode === 'list' && 'md:flex-row md:items-center gap-6',
          className
        )}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        {/* Top Glow Accent */}
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-primary/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

        <div className="space-y-4 flex-1">
          {/* Card Media / Icon Box */}
          <div className={cn(
            'w-full h-44 rounded-2xl bg-gradient-to-br flex flex-col items-center justify-center text-4xl border shadow-inner relative overflow-hidden transition-transform duration-500',
            getGradientColor(index),
            isHovered && 'scale-[1.02]'
          )}>
            {course.image ? (
              <img
                src={course.image}
                alt={course.title}
                className="w-full h-full object-cover"
                onError={(e) => {
                  (e.target as HTMLImageElement).style.display = 'none';
                }}
              />
            ) : (
              <div className="flex flex-col items-center gap-2 z-10">
                <div className="p-4 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 text-primary shadow-xl">
                  {course.icon}
                </div>
                <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">{course.category}</span>
              </div>
            )}

            {/* Badges positioned over the media */}
            <div className="absolute top-3 right-3 flex items-center gap-1.5 z-20">
              {course.isPopular && (
                <span className="px-2.5 py-1 rounded-full bg-primary/80 backdrop-blur-md text-white text-[11px] font-bold shadow-lg flex items-center gap-1 border border-white/20">
                  <Star className="h-3 w-3 fill-white" />
                  Popular
                </span>
              )}
              {course.isNew && (
                <span className="px-2.5 py-1 rounded-full bg-amber-500/80 backdrop-blur-md text-white text-[11px] font-bold shadow-lg flex items-center gap-1 border border-white/20">
                  <Sparkles className="h-3 w-3" />
                  New
                </span>
              )}
            </div>
          </div>

          {/* Title & Info */}
          <div className="space-y-2">
            <h3 className="font-bold text-lg font-heading text-foreground group-hover:text-primary transition-colors line-clamp-1">
              {course.title}
            </h3>

            {viewMode === 'grid' && (
              <p className="text-sm text-muted-foreground line-clamp-2 leading-relaxed">
                {course.description}
              </p>
            )}

            {/* Tags row */}
            <div className="flex flex-wrap gap-1.5 pt-1">
              <span className={cn('px-2.5 py-0.5 rounded-full text-xs font-bold border', getLevelStyle(course.level))}>
                {course.level}
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-white/5 text-muted-foreground text-xs font-medium border border-white/10 flex items-center gap-1">
                <Clock className="h-3 w-3 text-primary/70" />
                {course.duration}
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-white/5 text-muted-foreground text-xs font-medium border border-white/10 flex items-center gap-1">
                <BookOpen className="h-3 w-3 text-primary/70" />
                {course.lessons} lessons
              </span>
            </div>
          </div>

          {/* Instructor Profile */}
          {showInstructor && course.instructor && (
            <div className="flex items-center gap-2.5 pt-2 border-t border-white/5">
              <div className="w-7 h-7 rounded-full bg-primary/20 border border-primary/30 flex items-center justify-center text-xs font-bold text-primary overflow-hidden">
                {course.instructor.avatar ? (
                  <img
                    src={course.instructor.avatar}
                    alt={course.instructor.name}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      (e.target as HTMLImageElement).style.display = 'none';
                    }}
                  />
                ) : (
                  course.instructor.name.charAt(0)
                )}
              </div>
              <div className="text-xs">
                <span className="font-medium text-foreground">{course.instructor.name}</span>
                <span className="text-muted-foreground block text-[10px]">{course.instructor.role}</span>
              </div>
            </div>
          )}
        </div>

        {/* Footer / Actions & Pricing */}
        <div className={cn(
          'mt-6 pt-4 border-t border-white/10 flex items-center justify-between gap-4',
          viewMode === 'list' && 'mt-0 pt-0 border-t-0 md:border-l md:pl-6 md:min-w-[240px] flex-col md:items-end justify-center'
        )}>
          <div>
            <div className="font-mono font-bold text-lg text-primary">
              {course.price === 'Free' ? 'Free' : `$${course.price}`}
            </div>
            <div className="flex items-center gap-3 text-xs text-muted-foreground mt-0.5">
              <span className="flex items-center gap-1">
                <Users className="h-3 w-3 text-primary/70" />
                {course.students.toLocaleString()}
              </span>
              <span>•</span>
              <span className="flex items-center gap-1 text-amber-400 font-semibold">
                <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                {course.rating}
              </span>
            </div>
          </div>

          {showActions && (
            <div className="flex items-center gap-2">
              <button
                onClick={handleSave}
                className="p-2.5 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/15 text-foreground transition-all"
                aria-label="Save course"
              >
                {isSavedState ? (
                  <BookmarkCheck className="h-4 w-4 text-primary" />
                ) : (
                  <Bookmark className="h-4 w-4" />
                )}
              </button>
              <button
                onClick={handleEnroll}
                disabled={isEnrolling}
                className="w-10 h-10 rounded-2xl bg-gradient-to-r from-primary to-purple-600 text-white flex items-center justify-center shadow-lg shadow-primary/25 group-hover:scale-105 transition-all disabled:opacity-50"
                aria-label="Enroll course"
              >
                {isEnrolling ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : isEnrolled ? (
                  <CheckCircle className="h-5 w-5 text-emerald-300" />
                ) : (
                  <ChevronRight className="h-5 w-5 group-hover:translate-x-0.5 transition-transform" />
                )}
              </button>
            </div>
          )}
        </div>

        {/* Progress Bar */}
        {showProgress && course.progress !== undefined && (
          <div className="mt-4 pt-3 border-t border-white/5 space-y-1.5">
            <div className="flex justify-between text-xs font-medium">
              <span className="text-muted-foreground">Course Progress</span>
              <span className="text-primary font-bold">{course.progress}%</span>
            </div>
            <Progress value={course.progress} className="h-1.5 bg-white/10" />
          </div>
        )}
      </div>
    </Link>
  );
};

export default CourseCard;