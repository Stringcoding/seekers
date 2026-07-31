'use client';

import { useState, useEffect, useMemo, useCallback } from 'react';
import Link from 'next/link';
import {
  GraduationCap,
  Sparkles,
  Clock,
  Award,
  Users,
  BookOpen,
  ChevronRight,
  Star,
  CheckCircle2,
  Brain,
  Code,
  Languages,
  PenTool,
  Target,
  Shield,
  Rocket,
  Search,
  Filter,
  Loader2,
  Crown,
  Play,
  Lock,
  Calendar,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils/cn';
import { createClient } from '@/lib/supabase/client';
import { useToast } from '@/providers/toast-provider';
import { useAuth } from '@/providers/auth-provider';
import { useCountry } from '@/providers/country-provider';

// =============================================
// TYPES
// =============================================

interface Course {
  id: string;
  title: string;
  slug: string;
  description: string;
  content: string | null;
  cover_image: string | null;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  category: string;
  price_amount: number;
  currency: string;
  duration: string;
  lessons_count: number;
  skills: string[];
  instructor: string;
  instructor_avatar: string | null;
  is_published: boolean;
  is_featured: boolean;
  enrolled_count: number;
  rating: number;
  reviews_count: number;
  created_at: string;
}

interface Enrollment {
  id: string;
  course_id: string;
  status: 'active' | 'completed' | 'expired' | 'dropped';
  progress: number;
  expires_at: string;
}

// =============================================
// CONSTANTS
// =============================================

const CATEGORIES = [
  'All',
  'AI Training',
  'Prompt Engineering',
  'Data Annotation',
  'Machine Learning',
  'Languages',
  'AI Safety',
  'Career',
];

const LEVELS = ['All', 'Beginner', 'Intermediate', 'Advanced'];

// =============================================
// COMPONENT
// =============================================

export default function AcademyPage() {
  const { addError } = useToast();
  const { user } = useAuth();
  const { country } = useCountry();
  const supabase = createClient();

  const [courses, setCourses] = useState<Course[]>([]);
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedLevel, setSelectedLevel] = useState('All');
  const [showFilters, setShowFilters] = useState(false);
  const [enrolledCourseIds, setEnrolledCourseIds] = useState<Set<string>>(new Set());
  const [stats, setStats] = useState<{ total: number; free: number; premium: number } | null>(null);

  // Fetch data
  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);

      try {
        // Fetch published courses
        const { data: coursesData, error: coursesError } = await supabase
          .from('academy_courses')
          .select('*')
          .eq('is_published', true)
          .order('is_featured', { ascending: false })
          .order('created_at', { ascending: false });

        if (coursesError) throw coursesError;

        setCourses(coursesData || []);

        // Calculate stats
        const total = coursesData?.length || 0;
        const premium = coursesData?.filter(c => c.price_amount > 0).length || 0;
        const free = total - premium;
        setStats({ total, free, premium });

        // Fetch user enrollments
        if (user) {
          const { data: enrollmentsData, error: enrollmentsError } = await supabase
            .from('academy_enrollments')
            .select('*')
            .eq('user_id', user.id);

          if (enrollmentsError) throw enrollmentsError;

          setEnrollments(enrollmentsData || []);

          const enrolledSet = new Set(
            (enrollmentsData || [])
              .filter((e: any) => e.status === 'active' || e.status === 'completed')
              .map((e: any) => e.course_id)
          );
          setEnrolledCourseIds(enrolledSet);
        }

      } catch (error: any) {
        console.error('Error fetching courses:', error);
        addError('Failed to load courses');
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [supabase, addError, user]);

  // Filter logic
  const filteredCourses = useMemo(() => {
    return courses.filter((course) => {
      const matchesSearch = course.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        course.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        course.skills.some(skill => skill.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchesCategory = selectedCategory === 'All' || course.category === selectedCategory;
      const matchesLevel = selectedLevel === 'All' || course.level === selectedLevel;

      return matchesSearch && matchesCategory && matchesLevel;
    });
  }, [courses, searchQuery, selectedCategory, selectedLevel]);

  // Get user's enrollment for a course
  const getUserEnrollment = (courseId: string) => {
    return enrollments.find(e => e.course_id === courseId);
  };

  // Check if user is enrolled
  const isEnrolled = (courseId: string) => {
    return enrolledCourseIds.has(courseId);
  };

  // Get enrollment status
  const getEnrollmentStatus = (courseId: string) => {
    const enrollment = getUserEnrollment(courseId);
    if (!enrollment) return null;
    return enrollment.status;
  };

  // Get days remaining
  const getDaysRemaining = (courseId: string) => {
    const enrollment = getUserEnrollment(courseId);
    if (!enrollment || !enrollment.expires_at) return null;
    const diff = Math.ceil((new Date(enrollment.expires_at).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
    return diff;
  };

  // Get category icon
  const getCategoryIcon = (category: string) => {
    const icons: Record<string, React.ReactNode> = {
      'AI Training': <Brain className="h-6 w-6" />,
      'Prompt Engineering': <PenTool className="h-6 w-6" />,
      'Data Annotation': <Target className="h-6 w-6" />,
      'Machine Learning': <Code className="h-6 w-6" />,
      'Languages': <Languages className="h-6 w-6" />,
      'AI Safety': <Shield className="h-6 w-6" />,
      'Career': <Rocket className="h-6 w-6" />,
    };
    return icons[category] || <BookOpen className="h-6 w-6" />;
  };

  // Get level color
  const getLevelColor = (level: string) => {
    const colors: Record<string, string> = {
      'Beginner': 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20',
      'Intermediate': 'bg-amber-500/10 text-amber-600 border-amber-500/20',
      'Advanced': 'bg-rose-500/10 text-rose-600 border-rose-500/20',
    };
    return colors[level] || 'bg-muted/10 text-muted-foreground border-border/20';
  };

  // Loading state
  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-8 max-w-6xl">
          <div className="space-y-8">
            <div className="space-y-4">
              <Skeleton className="h-8 w-64 mx-auto" />
              <Skeleton className="h-4 w-96 mx-auto" />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <Skeleton key={i} className="h-80 rounded-xl" />
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b bg-gradient-to-b from-primary/5 via-background to-background pt-12 pb-16">
        <div className="container mx-auto px-4 max-w-6xl">
          <div className="max-w-3xl mx-auto text-center space-y-4">
            <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20 gap-1.5">
              <GraduationCap className="h-3.5 w-3.5" />
              AI Seeker Academy
            </Badge>

            <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight">
              Master AI Training & <br />
              <span className="bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
                Shape the Future of Technology
              </span>
            </h1>

            <p className="text-muted-foreground text-sm md:text-base max-w-2xl mx-auto">
              Gain hands-on skills in Prompt Engineering, Data Annotation, RLHF, and AI Safety. 
              Get certified and fast-track your AI career.
            </p>

            {/* Stats */}
            {stats && (
              <div className="flex flex-wrap justify-center gap-6 pt-2 text-sm">
                <div className="flex items-center gap-2">
                  <BookOpen className="h-4 w-4 text-primary" />
                  <span className="font-semibold">{stats.total}</span>
                  <span className="text-muted-foreground">Courses</span>
                </div>
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-primary" />
                  <span className="font-semibold">15,000+</span>
                  <span className="text-muted-foreground">Students</span>
                </div>
                <div className="flex items-center gap-2">
                  <Award className="h-4 w-4 text-primary" />
                  <span className="font-semibold">8</span>
                  <span className="text-muted-foreground">Certifications</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Search & Filters */}
      <section className="sticky top-16 z-30 bg-background/80 backdrop-blur-xl border-b">
        <div className="container mx-auto px-4 py-4 max-w-6xl">
          <div className="flex flex-col md:flex-row gap-3 items-center justify-between">
            <div className="relative flex-1 w-full">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search courses, skills, or topics..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 h-10 bg-background/50 border-border/60 rounded-xl"
              />
            </div>
            <div className="flex items-center gap-2 w-full md:w-auto">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowFilters(!showFilters)}
                className="h-10 px-4 rounded-xl gap-2"
              >
                <Filter className="h-4 w-4" />
                Filters
                {(selectedCategory !== 'All' || selectedLevel !== 'All') && (
                  <Badge variant="secondary" className="ml-1 h-5 w-5 p-0 flex items-center justify-center rounded-full">
                    {(selectedCategory !== 'All' ? 1 : 0) + (selectedLevel !== 'All' ? 1 : 0)}
                  </Badge>
                )}
              </Button>
            </div>
          </div>

          {/* Filter Panel */}
          {showFilters && (
            <div className="mt-3 pt-3 border-t border-border/40 flex flex-wrap gap-4">
              <div className="flex flex-wrap gap-2">
                <span className="text-xs text-muted-foreground font-medium mr-1">Category:</span>
                {CATEGORIES.map((category) => (
                  <button
                    key={category}
                    onClick={() => setSelectedCategory(category)}
                    className={cn(
                      'px-3 py-1 rounded-full text-xs font-medium transition-all border',
                      selectedCategory === category
                        ? 'bg-primary text-primary-foreground border-primary'
                        : 'bg-background hover:bg-muted text-muted-foreground border-border/60'
                    )}
                  >
                    {category}
                  </button>
                ))}
              </div>
              <div className="flex flex-wrap gap-2">
                <span className="text-xs text-muted-foreground font-medium mr-1">Level:</span>
                {LEVELS.map((level) => (
                  <button
                    key={level}
                    onClick={() => setSelectedLevel(level)}
                    className={cn(
                      'px-3 py-1 rounded-full text-xs font-medium transition-all border',
                      selectedLevel === level
                        ? 'bg-primary text-primary-foreground border-primary'
                        : 'bg-background hover:bg-muted text-muted-foreground border-border/60'
                    )}
                  >
                    {level}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Courses Grid */}
      <section className="container mx-auto px-4 py-8 max-w-6xl">
        {filteredCourses.length > 0 ? (
          <>
            <div className="flex items-center justify-between mb-6">
              <p className="text-sm text-muted-foreground">
                Showing <span className="font-semibold text-foreground">{filteredCourses.length}</span> courses
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredCourses.map((course) => {
                const enrolled = isEnrolled(course.id);
                const daysRemaining = getDaysRemaining(course.id);
                const status = getEnrollmentStatus(course.id);

                return (
                  <Link
                    key={course.id}
                    href={enrolled ? `/academy/${course.slug}/learn` : `/academy/${course.slug}`}
                    className="group bg-background rounded-xl border border-border/60 hover:border-primary/40 transition-all hover:shadow-lg overflow-hidden"
                  >
                    {/* Cover Image */}
                    <div className="relative h-40 bg-gradient-to-br from-primary/10 to-primary/5">
                      {course.cover_image ? (
                        <img
                          src={course.cover_image}
                          alt={course.title}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <div className="w-16 h-16 rounded-full bg-background/80 flex items-center justify-center text-3xl">
                            {getCategoryIcon(course.category)}
                          </div>
                        </div>
                      )}
                      
                      {/* Badges */}
                      <div className="absolute top-3 right-3 flex flex-col gap-1.5">
                        {course.is_featured && (
                          <Badge className="bg-amber-500/90 text-white border-0 text-[10px]">
                            <Star className="h-3 w-3 mr-1 fill-white" />
                            Featured
                          </Badge>
                        )}
                        {enrolled && (
                          <Badge className="bg-emerald-500/90 text-white border-0 text-[10px]">
                            <CheckCircle2 className="h-3 w-3 mr-1" />
                            {status === 'completed' ? 'Completed' : 'Enrolled'}
                          </Badge>
                        )}
                        {enrolled && daysRemaining !== null && daysRemaining <= 7 && daysRemaining > 0 && (
                          <Badge className="bg-amber-500/90 text-white border-0 text-[10px]">
                            <Clock className="h-3 w-3 mr-1" />
                            {daysRemaining} days left
                          </Badge>
                        )}
                      </div>

                      {/* Price Badge */}
                      <div className="absolute bottom-3 left-3">
                        <Badge
                          variant={course.price_amount > 0 ? 'default' : 'secondary'}
                          className={cn(
                            'text-xs font-semibold px-2.5 py-0.5 shadow-sm',
                            course.price_amount > 0
                              ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white border-0'
                              : 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20'
                          )}
                        >
                          {course.price_amount > 0 ? (
                            <>
                              <Crown className="h-3 w-3 mr-1 inline" />
                              ${course.price_amount}
                            </>
                          ) : (
                            'Free'
                          )}
                        </Badge>
                      </div>
                    </div>

                    {/* Content */}
                    <div className="p-5 space-y-3">
                      <div className="flex items-center gap-2">
                        <Badge className={cn('text-[10px] font-medium border', getLevelColor(course.level))}>
                          {course.level}
                        </Badge>
                        <span className="text-xs text-muted-foreground">• {course.category}</span>
                      </div>

                      <h3 className="font-bold text-base group-hover:text-primary transition-colors line-clamp-1">
                        {course.title}
                      </h3>

                      <p className="text-sm text-muted-foreground line-clamp-2">
                        {course.description}
                      </p>

                      {/* Skills */}
                      {course.skills && course.skills.length > 0 && (
                        <div className="flex flex-wrap gap-1">
                          {course.skills.slice(0, 3).map((skill) => (
                            <span
                              key={skill}
                              className="text-[10px] px-2 py-0.5 rounded-md bg-muted/60 text-muted-foreground border border-border/40"
                            >
                              {skill}
                            </span>
                          ))}
                          {course.skills.length > 3 && (
                            <span className="text-[10px] text-muted-foreground">
                              +{course.skills.length - 3}
                            </span>
                          )}
                        </div>
                      )}

                      {/* Meta */}
                      <div className="flex items-center gap-3 text-xs text-muted-foreground pt-2 border-t border-border/40">
                        <span className="flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5" />
                          {course.duration}
                        </span>
                        <span className="flex items-center gap-1">
                          <BookOpen className="h-3.5 w-3.5" />
                          {course.lessons_count} lessons
                        </span>
                        {course.rating > 0 && (
                          <span className="flex items-center gap-1 ml-auto">
                            <Star className="h-3.5 w-3.5 text-amber-500 fill-amber-500" />
                            {course.rating.toFixed(1)}
                          </span>
                        )}
                      </div>

                      {/* Instructor */}
                      <div className="flex items-center gap-2 text-xs">
                        <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center text-[10px] font-bold text-primary">
                          {course.instructor_avatar || course.instructor.charAt(0)}
                        </div>
                        <span className="text-muted-foreground">{course.instructor}</span>
                      </div>

                      {/* Action Button */}
                      <Button
                        variant={enrolled ? 'default' : course.price_amount > 0 ? 'default' : 'outline'}
                        size="sm"
                        className="w-full gap-2 text-xs"
                      >
                        {enrolled ? (
                          <>
                            <Play className="h-3.5 w-3.5" />
                            {status === 'completed' ? 'Review Course' : 'Continue Learning'}
                          </>
                        ) : course.price_amount > 0 ? (
                          <>
                            <Lock className="h-3.5 w-3.5" />
                            Enroll Now - ${course.price_amount}
                          </>
                        ) : (
                          <>
                            <Play className="h-3.5 w-3.5" />
                            Start Free Course
                          </>
                        )}
                        <ChevronRight className="h-3.5 w-3.5 group-hover:translate-x-0.5 transition-transform" />
                      </Button>
                    </div>
                  </Link>
                );
              })}
            </div>
          </>
        ) : (
          <div className="text-center py-16 border rounded-xl bg-muted/10">
            <BookOpen className="h-12 w-12 mx-auto text-muted-foreground/60 mb-4" />
            <h3 className="text-lg font-semibold mb-2">No courses found</h3>
            <p className="text-sm text-muted-foreground max-w-md mx-auto mb-6">
              {searchQuery ? 'Try adjusting your search or filters.' : 'Check back soon for new courses.'}
            </p>
            {(searchQuery || selectedCategory !== 'All' || selectedLevel !== 'All') && (
              <Button
                variant="outline"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('All');
                  setSelectedLevel('All');
                }}
              >
                Clear Filters
              </Button>
            )}
          </div>
        )}
      </section>
    </div>
  );
}