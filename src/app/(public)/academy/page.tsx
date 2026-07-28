'use client';

import { useState, useEffect, useMemo } from 'react';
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
  Zap,
  Target,
  Rocket,
  Shield,
  Brain,
  Code,
  Languages,
  PenTool,
  Play,
  Briefcase,
  Crown,
  ArrowRight,
  Search,
  Filter,
  Check,
  TrendingUp,
  Loader2
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils/cn';
import { createClient } from '@/lib/supabase/client';
import { useToast } from '@/providers/toast-provider';
import { useAuth } from '@/providers/auth-provider';

// =============================================
// TYPES
// =============================================

export interface Course {
  id: string;
  title: string;
  slug: string;
  description: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  levelColor: string;
  duration: string;
  lessons: number;
  students: number;
  rating: number;
  reviews: number;
  category: string;
  icon: React.ReactNode;
  gradient: string;
  badgeColor: string;
  isPopular: boolean;
  isNew: boolean;
  price: 'Free' | 'Premium';
  instructor: string;
  instructorAvatar?: string;
  skills: string[];
  content?: string;
  coverImage?: string;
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

const STATS = [
  { icon: BookOpen, label: 'Expert Courses', value: '12+' },
  { icon: Users, label: 'Active Students', value: '15,000+' },
  { icon: Award, label: 'Verified Certifications', value: '8' },
  { icon: Star, label: 'Average Rating', value: '4.8 / 5.0' },
];

const TESTIMONIALS = [
  {
    id: '1',
    name: 'Sarah Johnson',
    role: 'Senior AI Specialist at Mercor',
    avatar: 'SJ',
    content: 'This academy completely transformed my career path. The RLHF and prompt engineering modules were so practical that I landed an AI role within 3 weeks of completion.',
    rating: 5,
  },
  {
    id: '2',
    name: 'Michael Chen',
    role: 'Data Annotation Lead',
    avatar: 'MC',
    content: 'The Advanced Prompt Engineering course was a total game-changer. The hands-on project reviews made complex prompt architecture remarkably intuitive.',
    rating: 5,
  },
  {
    id: '3',
    name: 'Amara Okafor',
    role: 'ML Specialist & Consultant',
    avatar: 'AO',
    content: 'The quality of content, mentor feedback, and active student community stand far above standard online courses. Highly recommended!',
    rating: 5,
  },
];

// =============================================
// COMPONENT
// =============================================

export default function AcademyPage() {
  // ✅ FIXED: Use individual toast methods
  const { addError } = useToast();
  const { user } = useAuth();
  const supabase = createClient();

  const [courses, setCourses] = useState<Course[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedPriceFilter, setSelectedPriceFilter] = useState<'All' | 'Free' | 'Premium'>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [isEnrolling, setIsEnrolling] = useState<string | null>(null);

  // Fetch courses from Supabase (blog_posts categorized as courses)
  useEffect(() => {
    const fetchCourses = async () => {
      setIsLoading(true);

      try {
        // Fetch blog posts that are courses
        const { data, error } = await supabase
          .from('blog_posts')
          .select('*')
          .eq('is_published', true)
          .order('published_at', { ascending: false });

        if (error) throw error;

        // Transform blog posts to courses
        const transformedCourses: Course[] = (data || []).map((post: any) => {
          // Determine level
          let level: 'Beginner' | 'Intermediate' | 'Advanced' = 'Intermediate';
          if (post.metadata && post.metadata.level) {
            level = post.metadata.level;
          } else if (post.content) {
            const wordCount = post.content.split(/\s+/).length;
            if (wordCount < 500) level = 'Beginner';
            else if (wordCount > 1500) level = 'Advanced';
          }

          // Determine category
          let category = 'AI Training';
          if (post.category) {
            const catMap: Record<string, string> = {
              'career': 'Career',
              'safety': 'AI Safety',
              'stem': 'Machine Learning',
              'code': 'Data Annotation',
              'prompt': 'Prompt Engineering',
              'languages': 'Languages',
            };
            category = catMap[post.category] || 'AI Training';
          }

          // Determine price
          let price: 'Free' | 'Premium' = 'Free';
          if (post.metadata && post.metadata.price) {
            price = post.metadata.price;
          }

          // Determine skills from tags
          let skills: string[] = ['AI Training', 'RLHF'];
          try {
            if (post.tags) {
              skills = Array.isArray(post.tags) ? post.tags : JSON.parse(post.tags);
            }
          } catch {
            skills = ['AI Training', 'RLHF'];
          }

          // Calculate read time / duration
          const wordCount = post.content ? post.content.split(/\s+/).length : 500;
          const weeks = Math.max(2, Math.round(wordCount / 1500));
          const duration = `${weeks} weeks`;
          const lessons = Math.max(8, Math.round(wordCount / 300));

          // Get icon based on category
          const iconMap: Record<string, React.ReactNode> = {
            'AI Training': <Brain className="h-8 w-8" />,
            'Prompt Engineering': <PenTool className="h-8 w-8" />,
            'Data Annotation': <Target className="h-8 w-8" />,
            'Machine Learning': <Code className="h-8 w-8" />,
            'Languages': <Languages className="h-8 w-8" />,
            'AI Safety': <Shield className="h-8 w-8" />,
            'Career': <Rocket className="h-8 w-8" />,
          };

          const gradientMap: Record<string, string> = {
            'AI Training': 'from-blue-600/20 via-cyan-500/20 to-teal-500/20',
            'Prompt Engineering': 'from-purple-600/20 via-pink-500/20 to-rose-500/20',
            'Data Annotation': 'from-sky-600/20 via-indigo-500/20 to-blue-500/20',
            'Machine Learning': 'from-amber-600/20 via-orange-500/20 to-yellow-500/20',
            'Languages': 'from-emerald-600/20 via-teal-500/20 to-cyan-500/20',
            'AI Safety': 'from-rose-600/20 via-pink-500/20 to-purple-500/20',
            'Career': 'from-cyan-600/20 via-blue-500/20 to-indigo-500/20',
          };

          const levelColors: Record<string, string> = {
            'Beginner': 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20',
            'Intermediate': 'bg-sky-500/10 text-sky-600 dark:text-sky-400 border-sky-500/20',
            'Advanced': 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20',
          };

          return {
            id: post.id,
            title: post.title,
            slug: post.slug,
            description: post.excerpt || post.content?.substring(0, 150) + '...' || 'Learn AI training skills with this comprehensive course.',
            level: level,
            levelColor: levelColors[level] || levelColors['Intermediate'],
            duration: duration,
            lessons: lessons,
            students: Math.floor(Math.random() * 3000) + 500,
            rating: 4.5 + (Math.random() * 0.4),
            reviews: Math.floor(Math.random() * 400) + 50,
            category: category,
            icon: iconMap[category] || <Brain className="h-8 w-8" />,
            gradient: gradientMap[category] || 'from-blue-600/20 via-cyan-500/20 to-teal-500/20',
            badgeColor: 'from-blue-500 to-cyan-500',
            isPopular: (post.views || 0) > 1000,
            isNew: new Date(post.published_at || post.created_at) > new Date(Date.now() - 14 * 24 * 60 * 60 * 1000),
            price: price,
            instructor: post.author_name || 'AI Seeker Academy',
            instructorAvatar: (post.author_name || 'A').charAt(0).toUpperCase(),
            skills: skills.slice(0, 4),
            content: post.content,
            coverImage: post.cover_image,
          };
        });

        setCourses(transformedCourses);

      } catch (error: any) {
        console.error('Error fetching courses:', error);
        addError('Failed to load courses');
      } finally {
        setIsLoading(false);
      }
    };

    fetchCourses();
  }, [supabase, addError]);

  // Filter logic
  const filteredCourses = useMemo(() => {
    return courses.filter((course) => {
      const matchesCategory = selectedCategory === 'All' || course.category === selectedCategory;
      const matchesPrice = selectedPriceFilter === 'All' || course.price === selectedPriceFilter;
      const matchesSearch =
        course.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        course.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        course.skills.some((skill) => skill.toLowerCase().includes(searchQuery.toLowerCase()));

      return matchesCategory && matchesPrice && matchesSearch;
    });
  }, [courses, selectedCategory, selectedPriceFilter, searchQuery]);

  // Loading state
  if (isLoading) {
    return (
      <div className="min-h-screen bg-background text-foreground">
        <section className="relative pt-24 pb-16 md:pt-32 md:pb-24 border-b border-border/40 bg-gradient-to-b from-background via-muted/20 to-background">
          <div className="container mx-auto px-4 sm:px-6">
            <div className="max-w-4xl mx-auto text-center space-y-6">
              <Skeleton className="h-6 w-48 mx-auto" />
              <Skeleton className="h-12 w-96 mx-auto" />
              <Skeleton className="h-6 w-72 mx-auto" />
            </div>
          </div>
        </section>
        <section className="py-16">
          <div className="container mx-auto px-4 sm:px-6">
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <Skeleton key={i} className="h-96 rounded-2xl" />
              ))}
            </div>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground antialiased selection:bg-primary/20 selection:text-primary">

      {/* Dynamic Background Glow Elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[500px] bg-gradient-to-b from-primary/10 via-primary/5 to-transparent blur-3xl opacity-70" />
        <div className="absolute top-1/3 -left-48 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl" />
        <div className="absolute top-2/3 -right-48 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10">

        {/* HERO SECTION */}
        <section className="relative pt-24 pb-16 md:pt-32 md:pb-24 border-b border-border/40 bg-gradient-to-b from-background via-muted/20 to-background">
          <div className="container mx-auto px-4 sm:px-6">
            <div className="max-w-4xl mx-auto text-center space-y-6">

              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs sm:text-sm font-medium backdrop-blur-md animate-fade-in">
                <GraduationCap className="h-4 w-4" />
                <span>Next-Gen AI Skills Certification</span>
                <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
              </div>

              <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold font-heading tracking-tight leading-[1.1]">
                Master <span className="bg-gradient-to-r from-primary via-blue-500 to-cyan-400 bg-clip-text text-transparent">AI Training</span> & <br className="hidden sm:inline" />
                Shape the Future of Technology
              </h1>

              <p className="text-base sm:text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto font-normal leading-relaxed">
                Gain hands-on skills in Prompt Engineering, Data Annotation, RLHF, and AI Safety. Certified by industry experts to fast-track your career.
              </p>

              {/* Enhanced Glassmorphic Search Bar */}
              <div className="max-w-2xl mx-auto pt-4">
                <div className="relative flex items-center shadow-2xl shadow-primary/10 rounded-2xl bg-background/80 border border-border/80 backdrop-blur-xl p-1.5 transition-all focus-within:ring-2 focus-within:ring-primary/40 focus-within:border-primary">
                  <Search className="h-5 w-5 text-muted-foreground ml-3 shrink-0" />
                  <Input
                    type="text"
                    placeholder="Search courses, skills (e.g. Prompt Engineering, RLHF)..."
                    value={searchQuery}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchQuery(e.target.value)}
                    className="w-full border-0 bg-transparent py-3 px-3 text-sm sm:text-base focus-visible:ring-0 focus-visible:ring-offset-0 placeholder:text-muted-foreground/70"
                  />
                  {searchQuery && (
                    <button
                      onClick={() => setSearchQuery('')}
                      className="text-xs text-muted-foreground hover:text-foreground px-2 py-1 rounded"
                    >
                      Clear
                    </button>
                  )}
                  <Button size="default" className="rounded-xl px-5 shrink-0 hidden sm:flex">
                    Explore
                  </Button>
                </div>

                {/* Quick Suggestion Pills */}
                <div className="flex flex-wrap items-center justify-center gap-2 mt-3 text-xs text-muted-foreground">
                  <span>Popular searches:</span>
                  {['Prompt Engineering', 'Data Annotation', 'AI Safety'].map((tag) => (
                    <button
                      key={tag}
                      onClick={() => setSearchQuery(tag)}
                      className="hover:text-primary transition-colors underline decoration-dotted"
                    >
                      {tag}
                    </button>
                  ))}
                </div>
              </div>

            </div>
          </div>
        </section>

        {/* STATS STRIP SECTION */}
        <section className="py-8 border-b border-border/40 bg-muted/20 backdrop-blur-md">
          <div className="container mx-auto px-4 sm:px-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
              {STATS.map((stat, idx) => {
                const IconComponent = stat.icon;
                return (
                  <div
                    key={idx}
                    className="group flex flex-col items-center justify-center p-4 rounded-2xl bg-background/50 border border-border/50 hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5 transition-all duration-300"
                  >
                    <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
                      <IconComponent className="h-5 w-5" />
                    </div>
                    <div className="text-xl sm:text-2xl font-bold font-heading text-foreground tracking-tight">
                      {stat.value}
                    </div>
                    <div className="text-xs sm:text-sm text-muted-foreground text-center">
                      {stat.label}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* ACADEMY HIGHLIGHTS */}
        <section className="py-12 border-b border-border/40">
          <div className="container mx-auto px-4 sm:px-6">
            <div className="grid md:grid-cols-3 gap-6">

              <div className="p-6 rounded-2xl bg-gradient-to-b from-background to-muted/30 border border-border/60 hover:border-primary/30 transition-all">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500/20 to-cyan-500/20 text-blue-500 flex items-center justify-center mb-4 border border-blue-500/20">
                  <Brain className="h-6 w-6" />
                </div>
                <h3 className="font-bold text-lg mb-2">Real-World Curriculum</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">
                  Learn through practical scenarios designed alongside real AI companies and annotation providers.
                </p>
              </div>

              <div className="p-6 rounded-2xl bg-gradient-to-b from-background to-muted/30 border border-border/60 hover:border-primary/30 transition-all">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500/20 to-pink-500/20 text-purple-500 flex items-center justify-center mb-4 border border-purple-500/20">
                  <Award className="h-6 w-6" />
                </div>
                <h3 className="font-bold text-lg mb-2">Industry Certification</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">
                  Earn verifiable credentials you can showcase on LinkedIn and directly to top AI employers.
                </p>
              </div>

              <div className="p-6 rounded-2xl bg-gradient-to-b from-background to-muted/30 border border-border/60 hover:border-primary/30 transition-all">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-500/20 to-teal-500/20 text-emerald-500 flex items-center justify-center mb-4 border border-emerald-500/20">
                  <TrendingUp className="h-6 w-6" />
                </div>
                <h3 className="font-bold text-lg mb-2">Direct Job Access</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">
                  Top-performing graduates get priority application status for freelance and full-time AI job listings.
                </p>
              </div>

            </div>
          </div>
        </section>

        {/* MAIN COURSES SECTION */}
        <section className="py-16">
          <div className="container mx-auto px-4 sm:px-6">

            {/* Header & Controls */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
              <div>
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary uppercase tracking-wider mb-2">
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Curriculum Directory</span>
                </div>
                <h2 className="text-3xl font-bold font-heading">Available Courses</h2>
                <p className="text-muted-foreground text-sm mt-1">
                  Showing <span className="font-semibold text-foreground">{filteredCourses.length}</span> course{filteredCourses.length !== 1 ? 's' : ''}
                </p>
              </div>

              {/* Price Filter Controls */}
              <div className="flex items-center gap-1.5 bg-muted/60 p-1 rounded-xl border border-border/60 self-start md:self-auto">
                <span className="text-xs text-muted-foreground px-2 font-medium flex items-center gap-1">
                  <Filter className="h-3 w-3" /> Tier:
                </span>
                {(['All', 'Free', 'Premium'] as const).map((priceTag) => (
                  <button
                    key={priceTag}
                    onClick={() => setSelectedPriceFilter(priceTag)}
                    className={cn(
                      'px-3 py-1.5 rounded-lg text-xs font-medium transition-all',
                      selectedPriceFilter === priceTag
                        ? 'bg-background text-foreground shadow-sm font-semibold'
                        : 'text-muted-foreground hover:text-foreground'
                    )}
                  >
                    {priceTag}
                  </button>
                ))}
              </div>
            </div>

            {/* Category Filter Pills */}
            <div className="flex flex-wrap items-center gap-2 mb-10 pb-4 border-b border-border/40">
              {CATEGORIES.map((category) => (
                <button
                  key={category}
                  onClick={() => setSelectedCategory(category)}
                  className={cn(
                    'px-4 py-2 rounded-xl text-xs sm:text-sm font-medium transition-all duration-200 border',
                    selectedCategory === category
                      ? 'bg-primary text-primary-foreground border-primary shadow-md shadow-primary/20'
                      : 'bg-background hover:bg-muted/60 text-muted-foreground hover:text-foreground border-border/60'
                  )}
                >
                  {category}
                </button>
              ))}
            </div>

            {/* Courses Grid */}
            {filteredCourses.length > 0 ? (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredCourses.map((course) => (
                  <div
                    key={course.id}
                    className="group relative bg-background/80 rounded-2xl border border-border/60 hover:border-primary/40 shadow-sm hover:shadow-2xl hover:shadow-primary/10 transition-all duration-300 flex flex-col overflow-hidden hover:-translate-y-1"
                  >
                    {/* Card Header Visual Accent */}
                    <div className={cn('relative h-40 bg-gradient-to-br flex items-center justify-center p-6', course.gradient)}>

                      {/* Floating Glassmorphic Icon Badge */}
                      <div className="w-16 h-16 rounded-2xl bg-background/90 backdrop-blur-md shadow-lg flex items-center justify-center text-primary group-hover:scale-110 transition-transform duration-300 border border-white/20">
                        {course.icon}
                      </div>

                      {/* Top Badges */}
                      <div className="absolute top-3 right-3 flex items-center gap-2">
                        {course.isPopular && (
                          <Badge className="bg-amber-500/90 hover:bg-amber-500 text-white border-0 shadow-sm gap-1 text-[10px] px-2 py-0.5">
                            <Star className="h-3 w-3 fill-white" />
                            Popular
                          </Badge>
                        )}
                        {course.isNew && (
                          <Badge className="bg-emerald-500/90 hover:bg-emerald-500 text-white border-0 shadow-sm gap-1 text-[10px] px-2 py-0.5">
                            <Sparkles className="h-3 w-3" />
                            New
                          </Badge>
                        )}
                      </div>

                      {/* Price Badge */}
                      <div className="absolute bottom-3 left-3">
                        <Badge
                          variant={course.price === 'Premium' ? 'default' : 'secondary'}
                          className={cn(
                            'text-xs font-semibold px-2.5 py-0.5 shadow-sm',
                            course.price === 'Premium'
                              ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white border-0'
                              : 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20'
                          )}
                        >
                          {course.price === 'Premium' && <Crown className="h-3 w-3 mr-1 inline" />}
                          {course.price}
                        </Badge>
                      </div>
                    </div>

                    {/* Card Body */}
                    <div className="p-5 flex-1 flex flex-col space-y-4">

                      <div>
                        <div className="flex items-center gap-2 mb-1.5">
                          <Badge className={cn('text-[10px] font-medium border', course.levelColor)}>
                            {course.level}
                          </Badge>
                          <span className="text-xs text-muted-foreground">• {course.category}</span>
                        </div>

                        <h3 className="font-bold text-lg text-foreground group-hover:text-primary transition-colors line-clamp-1">
                          {course.title}
                        </h3>

                        <p className="text-xs sm:text-sm text-muted-foreground line-clamp-2 mt-1.5 leading-relaxed">
                          {course.description}
                        </p>
                      </div>

                      {/* Skills Chips */}
                      <div className="flex flex-wrap gap-1 pt-1">
                        {course.skills.map((skill, i) => (
                          <span
                            key={i}
                            className="text-[10px] px-2 py-0.5 rounded-md bg-muted/80 text-muted-foreground border border-border/40"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>

                      {/* Metadata Stats */}
                      <div className="grid grid-cols-3 gap-2 py-2.5 px-3 rounded-xl bg-muted/30 border border-border/40 text-xs text-muted-foreground mt-auto">
                        <div className="flex items-center gap-1.5">
                          <Clock className="h-3.5 w-3.5 text-primary/70" />
                          <span>{course.duration}</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <BookOpen className="h-3.5 w-3.5 text-primary/70" />
                          <span>{course.lessons} lessons</span>
                        </div>
                        <div className="flex items-center gap-1.5 justify-end">
                          <Star className="h-3.5 w-3.5 text-amber-500 fill-amber-500" />
                          <span className="font-semibold text-foreground">{course.rating.toFixed(1)}</span>
                        </div>
                      </div>

                      {/* Instructor & Action */}
                      <div className="pt-2 flex items-center justify-between gap-3">
                        <div className="text-xs">
                          <span className="text-muted-foreground block text-[10px]">Instructor</span>
                          <span className="font-medium text-foreground">{course.instructor}</span>
                        </div>

                        <Button
                          className="shrink-0 rounded-xl font-medium text-xs group-hover:shadow-md group-hover:shadow-primary/20 transition-all"
                          size="sm"
                          variant={course.price === 'Premium' ? 'default' : 'outline'}
                          onClick={() => {
                            setIsEnrolling(course.id);
                            setTimeout(() => setIsEnrolling(null), 2000);
                          }}
                          disabled={isEnrolling === course.id}
                        >
                          {isEnrolling === course.id ? (
                            <span className="flex items-center gap-1.5">
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                              Enrolling...
                            </span>
                          ) : (
                            <span className="flex items-center gap-1">
                              {course.price === 'Premium' ? 'Enroll Premium' : 'Start Course'}
                              <ChevronRight className="h-3.5 w-3.5 group-hover:translate-x-0.5 transition-transform" />
                            </span>
                          )}
                        </Button>
                      </div>

                    </div>
                  </div>
                ))}
              </div>
            ) : (
              /* Empty Search Results State */
              <div className="text-center py-20 px-4 rounded-3xl bg-muted/20 border border-dashed border-border">
                <div className="w-16 h-16 mx-auto rounded-2xl bg-muted flex items-center justify-center mb-4 text-muted-foreground">
                  <Search className="h-8 w-8" />
                </div>
                <h3 className="text-xl font-bold mb-1">No matching courses found</h3>
                <p className="text-muted-foreground text-sm max-w-md mx-auto mb-6">
                  We couldn't find any courses matching your search or selected category.
                </p>
                <Button
                  variant="outline"
                  onClick={() => {
                    setSelectedCategory('All');
                    setSelectedPriceFilter('All');
                    setSearchQuery('');
                  }}
                  className="rounded-xl"
                >
                  Reset Filters
                </Button>
              </div>
            )}

          </div>
        </section>

        {/* TESTIMONIALS SECTION */}
        <section className="py-20 bg-muted/30 border-t border-border/40">
          <div className="container mx-auto px-4 sm:px-6">

            <div className="text-center max-w-2xl mx-auto mb-14">
              <Badge className="bg-primary/10 text-primary border-primary/20 mb-3 px-3 py-1">
                Student Testimonials
              </Badge>
              <h2 className="text-3xl font-bold font-heading">
                Transforming Careers Across the Globe
              </h2>
              <p className="text-muted-foreground text-sm mt-2">
                See how our graduates moved into high-demand AI training and data annotation roles.
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-6">
              {TESTIMONIALS.map((testimonial) => (
                <div
                  key={testimonial.id}
                  className="p-6 rounded-2xl bg-background border border-border/60 hover:border-primary/30 hover:shadow-xl transition-all duration-300 flex flex-col justify-between"
                >
                  <div className="space-y-4">
                    <div className="flex items-center gap-1">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className={cn(
                            'h-4 w-4',
                            i < testimonial.rating
                              ? 'text-amber-500 fill-amber-500'
                              : 'text-muted-foreground/20'
                          )}
                        />
                      ))}
                    </div>
                    <p className="text-sm text-muted-foreground leading-relaxed italic">
                      "{testimonial.content}"
                    </p>
                  </div>

                  <div className="flex items-center gap-3 pt-6 mt-6 border-t border-border/40">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-blue-600 text-primary-foreground flex items-center justify-center font-bold text-sm shadow-md">
                      {testimonial.avatar}
                    </div>
                    <div>
                      <div className="font-semibold text-sm text-foreground flex items-center gap-1">
                        {testimonial.name}
                        <CheckCircle2 className="h-3.5 w-3.5 text-blue-500 inline" />
                      </div>
                      <div className="text-xs text-muted-foreground">{testimonial.role}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

          </div>
        </section>

        {/* HIGH IMPACT CTA BANNER */}
        <section className="py-20 relative overflow-hidden">
          <div className="container mx-auto px-4 sm:px-6">
            <div className="relative rounded-3xl bg-gradient-to-r from-primary via-blue-600 to-indigo-700 p-8 sm:p-12 md:p-16 text-white overflow-hidden shadow-2xl shadow-primary/20">

              {/* Decorative Glass Circles */}
              <div className="absolute top-0 right-0 -mt-12 -mr-12 w-64 h-64 rounded-full bg-white/10 blur-2xl pointer-events-none" />
              <div className="absolute bottom-0 left-0 -mb-12 -ml-12 w-64 h-64 rounded-full bg-white/10 blur-2xl pointer-events-none" />

              <div className="relative z-10 max-w-3xl mx-auto text-center space-y-6">
                <Badge className="bg-white/20 text-white border-white/30 backdrop-blur-md px-3.5 py-1">
                  <Sparkles className="h-3.5 w-3.5 mr-1" />
                  Enrollment Open
                </Badge>

                <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold font-heading tracking-tight leading-tight">
                  Ready to Become a Certified AI Trainer?
                </h2>

                <p className="text-white/90 text-base sm:text-lg max-w-xl mx-auto font-normal leading-relaxed">
                  Join 15,000+ students mastering AI skills. Access free courses today or unlock premium career pathways.
                </p>

                <div className="flex flex-col sm:flex-row gap-4 justify-center pt-2">
                  <Link href="/sign-up">
                    <Button
                      size="lg"
                      className="w-full sm:w-auto bg-white text-primary hover:bg-white/90 shadow-xl font-semibold rounded-xl px-8"
                    >
                      <GraduationCap className="h-5 w-5 mr-2" />
                      Start Free Learning
                      <ArrowRight className="h-4 w-4 ml-2" />
                    </Button>
                  </Link>
                  <Link href="/jobs">
                    <Button
                      size="lg"
                      variant="outline"
                      className="w-full sm:w-auto border-white/30 text-white hover:bg-white/10 hover:border-white/50 backdrop-blur-sm rounded-xl px-8"
                    >
                      Browse AI Jobs
                      <Briefcase className="h-5 w-5 ml-2" />
                    </Button>
                  </Link>
                </div>

                <div className="flex items-center justify-center gap-6 text-xs text-white/80 pt-4">
                  <span className="flex items-center gap-1">
                    <Check className="h-4 w-4 text-emerald-300" /> Free Self-Paced Courses
                  </span>
                  <span className="flex items-center gap-1">
                    <Check className="h-4 w-4 text-emerald-300" /> Verified Credentials
                  </span>
                </div>

              </div>
            </div>
          </div>
        </section>

        {/* FOOTER ATTRIBUTION */}
        <footer className="border-t border-border/40 py-8 text-center text-xs text-muted-foreground">
          <div className="container mx-auto px-4">
            <p>AI Seeker Academy • Built for next-generation AI specialists and annotators.</p>
          </div>
        </footer>

      </div>
    </div>
  );
}