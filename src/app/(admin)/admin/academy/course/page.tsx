// app/(admin)/admin/academy/courses/page.tsx

'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Link2,
  TrendingDown,
  BookOpen,
  Plus,
  Search,
  Filter,
  X,
  Edit,
  Trash2,
  Eye,
  Loader2,
  RefreshCw,
  ChevronDown,
  ChevronUp,
  MoreVertical,
  Calendar,
  Clock,
  DollarSign,
  TrendingUp,
  User,
  CheckCircle2,
  AlertCircle,
  Crown,
  ExternalLink,
  Copy,
  Check,
  BarChart3,
  FileText,
  Settings,
  Share2,
  Star,
  StarHalf,
  PlayCircle,
  FileCheck,
  AlertTriangle,
  GraduationCap,
  Users,
  Award,
  Sparkles,
  Zap,
  Shield,
  Layers,
  Grid3X3,
  List,
  ArrowUpDown,
  Filter as FilterIcon,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from '@/components/ui/dropdown-menu';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { cn } from '@/lib/utils/cn';
import { createClient } from '@/lib/supabase/client';
import { useToast } from '@/providers/toast-provider';
import { useAuth } from '@/providers/auth-provider';
import { formatDistanceToNow, formatCurrency, getInitials } from '@/lib/utils';

// =============================================
// TYPES - Full Supabase Schema Alignment
// =============================================

// ✅ AFTER - Added instructor_bio
interface Course {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  cover_image: string | null;
  level: string;
  category: string;
  price_type: 'free' | 'paid';
  price_amount: number;
  currency: string;
  duration: string;
  lessons_count: number;
  skills: string[];
  instructor: string;
  instructor_avatar: string | null;
  content: string | null;  // ✅ ADD THIS
  instructor_bio: string | null;  // ✅ ADD THIS
  is_published: boolean;
  is_featured: boolean;
  views: number;
  enrolled_count: number;
  rating: number;
  reviews_count: number;
  created_at: string;
  updated_at: string;
}

interface CourseStats {
  total: number;
  published: number;
  draft: number;
  featured: number;
  totalEnrollments: number;
  totalRevenue: number;
  avgRating: number;
  totalViews: number;
}

// =============================================
// CONSTANTS
// =============================================

const ITEMS_PER_PAGE = 10;
const LEVEL_COLORS: Record<string, string> = {
  beginner: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
  intermediate: 'bg-amber-500/10 text-amber-500 border-amber-500/20',
  advanced: 'bg-red-500/10 text-red-500 border-red-500/20',
};

const STATUS_OPTIONS = [
  { value: 'all', label: 'All Status', icon: Layers },
  { value: 'published', label: 'Published', icon: CheckCircle2 },
  { value: 'draft', label: 'Draft', icon: FileText },
  { value: 'featured', label: 'Featured', icon: Crown },
];

const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest First' },
  { value: 'oldest', label: 'Oldest First' },
  { value: 'popular', label: 'Most Popular' },
  { value: 'highest_rated', label: 'Highest Rated' },
  { value: 'most_viewed', label: 'Most Viewed' },
  { value: 'price_high', label: 'Price: High to Low' },
  { value: 'price_low', label: 'Price: Low to High' },
];

// =============================================
// SUB-COMPONENTS
// =============================================

interface StatsCardProps {
  label: string;
  value: string | number;
  icon: React.ReactNode;
  color: string;
  subValue?: string;
  trend?: number;
}

function StatsCard({ label, value, icon, color, subValue, trend }: StatsCardProps) {
  return (
    <Card className={cn(
      "p-4 bg-background/60 backdrop-blur-xl border border-border/50 transition-all",
      "hover:border-primary/20 hover:shadow-lg"
    )}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs text-muted-foreground font-medium">{label}</p>
          <p className="text-2xl font-bold mt-1">{value}</p>
          {subValue && <p className="text-xs text-muted-foreground mt-1">{subValue}</p>}
          {trend !== undefined && (
            <div className={cn(
              "flex items-center gap-0.5 text-xs mt-1",
              trend > 0 ? "text-emerald-500" : "text-rose-500"
            )}>
              {trend > 0 ? (
                <TrendingUp className="h-3 w-3" />
              ) : (
                <TrendingDown className="h-3 w-3" />
              )}
              <span>{Math.abs(trend)}%</span>
            </div>
          )}
        </div>
        <div className={cn(
          "h-10 w-10 rounded-full flex items-center justify-center flex-shrink-0",
          color
        )}>
          {icon}
        </div>
      </div>
    </Card>
  );
}

interface CourseCardProps {
  course: Course;
  onTogglePublish: (course: Course) => void;
  onToggleFeature: (course: Course) => void;
  onDelete: (course: Course) => void;
  onDuplicate: (course: Course) => void;
  onCopyLink: (slug: string) => void;
  copiedId: string | null;
}

function CourseCard({
  course,
  onTogglePublish,
  onToggleFeature,
  onDelete,
  onDuplicate,
  onCopyLink,
  copiedId,
}: CourseCardProps) {
  const getLevelBadge = (level: string) => {
    const className = LEVEL_COLORS[level.toLowerCase()] || 'bg-muted/10 text-muted-foreground border-border/20';
    return (
      <Badge className={className}>
        {level.charAt(0).toUpperCase() + level.slice(1)}
      </Badge>
    );
  };

  const getPriceDisplay = () => {
    if (course.price_type === 'free' || course.price_amount === 0) {
      return <span className="font-semibold text-emerald-600 dark:text-emerald-400">Free</span>;
    }
    return (
      <span className="font-semibold text-emerald-600 dark:text-emerald-400">
        {formatCurrency(course.price_amount, course.currency || 'USD')}
      </span>
    );
  };

  const renderRating = () => {
    const rating = course.rating || 0;
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 >= 0.5;
    const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);

    return (
      <div className="flex items-center gap-0.5">
        {[...Array(fullStars)].map((_, i) => (
          <Star key={`full-${i}`} className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
        ))}
        {hasHalfStar && <StarHalf className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />}
        {[...Array(emptyStars)].map((_, i) => (
          <Star key={`empty-${i}`} className="h-3.5 w-3.5 text-muted-foreground/30" />
        ))}
        <span className="ml-1 text-xs text-muted-foreground">({rating.toFixed(1)})</span>
      </div>
    );
  };

  return (
    <Card className={cn(
      "overflow-hidden bg-background/60 backdrop-blur-xl border border-border/50",
      "hover:border-primary/20 hover:shadow-lg transition-all group"
    )}>
      {/* Cover Image */}
      <div className="relative aspect-video bg-muted/20">
        {course.cover_image ? (
          <img
            src={course.cover_image}
            alt={course.title}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-primary/10 to-primary/5 flex items-center justify-center">
            <BookOpen className="h-12 w-12 text-muted-foreground/30" />
          </div>
        )}

        {/* Badges */}
        <div className="absolute top-2 left-2 flex flex-wrap gap-1">
          {course.is_featured && (
            <Badge className="bg-amber-500/90 text-white border-0">
              <Crown className="h-3 w-3 mr-1" />
              Featured
            </Badge>
          )}
          {!course.is_published && (
            <Badge variant="secondary" className="bg-black/50 text-white border-0">
              <Clock className="h-3 w-3 mr-1" />
              Draft
            </Badge>
          )}
        </div>

        {/* Level Badge */}
        <div className="absolute bottom-2 left-2">
          {getLevelBadge(course.level)}
        </div>

        {/* Actions Overlay */}
        <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Link href={`/academy/${course.slug}`} target="_blank">
                  <Button
                    variant="secondary"
                    size="icon"
                    className="h-8 w-8 bg-black/50 hover:bg-black/70 text-white border-0"
                  >
                    <ExternalLink className="h-4 w-4" />
                  </Button>
                </Link>
              </TooltipTrigger>
              <TooltipContent>View on site</TooltipContent>
            </Tooltip>
          </TooltipProvider>

          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Link href={`/admin/academy/${course.id}/edit`}>
                  <Button
                    variant="secondary"
                    size="icon"
                    className="h-8 w-8 bg-black/50 hover:bg-black/70 text-white border-0"
                  >
                    <Edit className="h-4 w-4" />
                  </Button>
                </Link>
              </TooltipTrigger>
              <TooltipContent>Edit course</TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
      </div>

      {/* Content */}
      <div className="p-4">
        <Link href={`/admin/academy/${course.id}/edit`}>
          <h3 className="font-semibold hover:text-primary transition-colors line-clamp-1">
            {course.title}
          </h3>
        </Link>

        <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
          {course.description || 'No description available'}
        </p>

        {/* Skills */}
        {course.skills && course.skills.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-2">
            {course.skills.slice(0, 3).map((skill) => (
              <Badge key={skill} variant="outline" className="text-[10px]">
                {skill}
              </Badge>
            ))}
            {course.skills.length > 3 && (
              <Badge variant="outline" className="text-[10px]">
                +{course.skills.length - 3}
              </Badge>
            )}
          </div>
        )}

        <Separator className="my-3" />

        {/* Stats */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1">
              <Users className="h-3.5 w-3.5 text-muted-foreground" />
              <span className="text-xs font-medium">{course.enrolled_count || 0}</span>
            </div>
            <div className="flex items-center gap-1">
              <Eye className="h-3.5 w-3.5 text-muted-foreground" />
              <span className="text-xs font-medium">{course.views || 0}</span>
            </div>
            <div className="flex items-center gap-1">
              <FileText className="h-3.5 w-3.5 text-muted-foreground" />
              <span className="text-xs font-medium">{course.lessons_count || 0}</span>
            </div>
          </div>
          <div className="flex items-center gap-1">
            {renderRating()}
          </div>
        </div>

        <Separator className="my-3" />

        {/* Footer */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {course.instructor && (
              <div className="flex items-center gap-1.5">
                <div className="h-5 w-5 rounded-full bg-primary/10 flex items-center justify-center text-primary text-[8px] font-medium">
                  {getInitials(course.instructor)}
                </div>
                <span className="text-xs text-muted-foreground line-clamp-1 max-w-[80px]">
                  {course.instructor}
                </span>
              </div>
            )}
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold">
              {getPriceDisplay()}
            </span>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-8 w-8">
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <DropdownMenuLabel>Actions</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => onTogglePublish(course)} className="gap-2">
                  {course.is_published ? (
                    <>
                      <Clock className="h-3.5 w-3.5 text-amber-500" />
                      Unpublish
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                      Publish
                    </>
                  )}
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => onToggleFeature(course)} className="gap-2">
                  {course.is_featured ? (
                    <>
                      <X className="h-3.5 w-3.5 text-muted-foreground" />
                      Remove Featured
                    </>
                  ) : (
                    <>
                      <Crown className="h-3.5 w-3.5 text-amber-500" />
                      Feature
                    </>
                  )}
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => onDuplicate(course)} className="gap-2">
                  <Copy className="h-3.5 w-3.5" />
                  Duplicate
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => onCopyLink(course.slug)} className="gap-2">
                  {copiedId === course.slug ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-500" />
                      Copied!
                    </>
                  ) : (
                    <>
                      <Link2 className="h-3.5 w-3.5" />
                      Copy Link
                    </>
                  )}
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={() => onDelete(course)}
                  className="gap-2 text-destructive focus:text-destructive"
                  disabled={course.enrolled_count > 0}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>
    </Card>
  );
}

// =============================================
// MAIN COMPONENT
// =============================================

export default function AdminCoursesPage() {
  const router = useRouter();
  const { user, isAdmin, loading: authLoading } = useAuth();
  const { addError, addSuccess } = useToast();
  const supabase = createClient();

  const [courses, setCourses] = useState<Course[]>([]);
  const [stats, setStats] = useState<CourseStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [levelFilter, setLevelFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [sortBy, setSortBy] = useState('newest');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [courseToDelete, setCourseToDelete] = useState<Course | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [categories, setCategories] = useState<string[]>([]);

  // Check admin access
  useEffect(() => {
    if (!authLoading && !isAdmin) {
      router.push('/');
      addError('Access denied. Admin privileges required.');
    }
  }, [user, authLoading, isAdmin, router, addError]);

  // ============================================
  // FETCH COURSES
  // ============================================

  const fetchCourses = useCallback(async () => {
    if (!isAdmin) return;

    setIsLoading(true);

    try {
      let query = supabase
        .from('academy_courses')
        .select('*', { count: 'exact' });

      // Search
      if (searchQuery) {
        query = query.or(
          `title.ilike.%${searchQuery}%,` +
          `description.ilike.%${searchQuery}%,` +
          `category.ilike.%${searchQuery}%,` +
          `instructor.ilike.%${searchQuery}%,` +
          `skills.cs.{${searchQuery}}`
        );
      }

      // Status filter
      if (statusFilter === 'published') {
        query = query.eq('is_published', true);
      } else if (statusFilter === 'draft') {
        query = query.eq('is_published', false);
      } else if (statusFilter === 'featured') {
        query = query.eq('is_featured', true);
      }

      // Level filter
      if (levelFilter !== 'all') {
        query = query.eq('level', levelFilter);
      }

      // Category filter
      if (categoryFilter !== 'all') {
        query = query.eq('category', categoryFilter);
      }

      // Sorting
      switch (sortBy) {
        case 'newest':
          query = query.order('created_at', { ascending: false });
          break;
        case 'oldest':
          query = query.order('created_at', { ascending: true });
          break;
        case 'popular':
          query = query.order('enrolled_count', { ascending: false });
          break;
        case 'highest_rated':
          query = query.order('rating', { ascending: false });
          break;
        case 'most_viewed':
          query = query.order('views', { ascending: false });
          break;
        case 'price_high':
          query = query.order('price_amount', { ascending: false });
          break;
        case 'price_low':
          query = query.order('price_amount', { ascending: true });
          break;
        default:
          query = query.order('created_at', { ascending: false });
      }

      // Pagination
      const from = (currentPage - 1) * ITEMS_PER_PAGE;
      const to = from + ITEMS_PER_PAGE - 1;
      query = query.range(from, to);

      const { data, error, count } = await query;

      if (error) throw error;

      setCourses(data || []);
      setTotalCount(count || 0);

      // Extract unique categories
      if (data) {
        const uniqueCategories = [...new Set(data.map(c => c.category).filter(Boolean))];
        setCategories(uniqueCategories);
      }

    } catch (error: any) {
      console.error('Error fetching courses:', error);
      addError('Failed to load courses');
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [isAdmin, supabase, addError, searchQuery, statusFilter, levelFilter, categoryFilter, sortBy, currentPage]);

  const fetchStats = useCallback(async () => {
    if (!isAdmin) return;

    try {
      const { data, error } = await supabase
        .from('academy_courses')
        .select('is_published, is_featured, enrolled_count, rating, views, price_amount, price_type');

      if (error) throw error;

      const total = data.length;
      const published = data.filter(c => c.is_published).length;
      const draft = data.filter(c => !c.is_published).length;
      const featured = data.filter(c => c.is_featured).length;
      const totalEnrollments = data.reduce((sum, c) => sum + (c.enrolled_count || 0), 0);
      const totalViews = data.reduce((sum, c) => sum + (c.views || 0), 0);
      const avgRating = data
        .filter(c => c.rating > 0)
        .reduce((sum, c) => sum + c.rating, 0) / (data.filter(c => c.rating > 0).length || 1);

      // Calculate revenue (only for paid courses)
      const totalRevenue = data
        .filter(c => c.price_type === 'paid' && c.enrolled_count > 0)
        .reduce((sum, c) => sum + (c.price_amount * c.enrolled_count), 0);

      setStats({
        total,
        published,
        draft,
        featured,
        totalEnrollments,
        totalRevenue,
        avgRating: avgRating || 0,
        totalViews,
      });

    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  }, [isAdmin, supabase]);

  useEffect(() => {
    if (isAdmin) {
      fetchCourses();
      fetchStats();
    }
  }, [isAdmin, fetchCourses, fetchStats]);

  // Reset page on filter change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, statusFilter, levelFilter, categoryFilter, sortBy]);

  // ============================================
  // COURSE OPERATIONS
  // ============================================

  const togglePublish = async (course: Course) => {
    try {
      const newStatus = !course.is_published;
      const { error } = await supabase
        .from('academy_courses')
        .update({
          is_published: newStatus,
          updated_at: new Date().toISOString(),
        })
        .eq('id', course.id);

      if (error) throw error;

      addSuccess(`Course ${newStatus ? 'published' : 'unpublished'} successfully`);
      fetchCourses();
      fetchStats();

    } catch (error: any) {
      console.error('Error toggling publish status:', error);
      addError('Failed to update course status');
    }
  };

  const toggleFeature = async (course: Course) => {
    try {
      const newStatus = !course.is_featured;
      const { error } = await supabase
        .from('academy_courses')
        .update({
          is_featured: newStatus,
          updated_at: new Date().toISOString(),
        })
        .eq('id', course.id);

      if (error) throw error;

      addSuccess(`Course ${newStatus ? 'featured' : 'unfeatured'} successfully`);
      fetchCourses();
      fetchStats();

    } catch (error: any) {
      console.error('Error toggling featured status:', error);
      addError('Failed to update course status');
    }
  };

  const duplicateCourse = async (course: Course) => {
    try {
      const { data, error } = await supabase
        .from('academy_courses')
        .insert({
          title: `${course.title} (Copy)`,
          slug: `${course.slug}-copy-${Date.now()}`,
          description: course.description,
          content: course.content,
          cover_image: course.cover_image,
          level: course.level,
          category: course.category,
          price_type: course.price_type,
          price_amount: course.price_amount,
          currency: course.currency,
          duration: course.duration,
          lessons_count: course.lessons_count,
          skills: course.skills,
          instructor: course.instructor,
          instructor_avatar: course.instructor_avatar,
          instructor_bio: course.instructor_bio,
          is_published: false,
          is_featured: false,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        })
        .select()
        .single();

      if (error) throw error;

      addSuccess(`Course duplicated successfully`);
      fetchCourses();
      fetchStats();

      router.push(`/admin/academy/${data.id}/edit`);

    } catch (error: any) {
      console.error('Error duplicating course:', error);
      addError('Failed to duplicate course');
    }
  };

  const handleDeleteCourse = async () => {
    if (!courseToDelete) return;

    setIsDeleting(true);

    try {
      const { error } = await supabase
        .from('academy_courses')
        .delete()
        .eq('id', courseToDelete.id);

      if (error) throw error;

      addSuccess(`Course "${courseToDelete.title}" deleted successfully`);
      setDeleteDialogOpen(false);
      setCourseToDelete(null);
      fetchCourses();
      fetchStats();

    } catch (error: any) {
      console.error('Error deleting course:', error);
      addError('Failed to delete course');
    } finally {
      setIsDeleting(false);
    }
  };

  const copyCourseLink = async (slug: string) => {
    const url = `${window.location.origin}/academy/${slug}`;
    await navigator.clipboard.writeText(url);
    setCopiedId(slug);
    addSuccess('Course link copied to clipboard');
    setTimeout(() => setCopiedId(null), 3000);
  };

  // ============================================
  // EXPORT DATA
  // ============================================

  const exportData = () => {
    const headers = ['Title', 'Category', 'Level', 'Price', 'Status', 'Enrollments', 'Rating', 'Views', 'Created'];
    const rows = courses.map(c => [
      c.title,
      c.category,
      c.level,
      c.price_type === 'free' ? 'Free' : formatCurrency(c.price_amount, c.currency),
      c.is_published ? 'Published' : 'Draft',
      c.enrolled_count || 0,
      c.rating || 0,
      c.views || 0,
      new Date(c.created_at).toLocaleDateString(),
    ]);

    const csv = [headers.join(','), ...rows.map(row => row.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `courses-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    addSuccess('Courses exported successfully');
  };

  // ============================================
  // LOADING STATE
  // ============================================

  if (isLoading || authLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <Skeleton className="h-8 w-48" />
            <Skeleton className="h-4 w-64" />
          </div>
          <div className="flex gap-2">
            <Skeleton className="h-10 w-32" />
            <Skeleton className="h-10 w-32" />
          </div>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-24 w-full" />
          ))}
        </div>
        <Skeleton className="h-12 w-full" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => (
            <Skeleton key={i} className="h-64 w-full" />
          ))}
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return null;
  }

  // ============================================
  // MAIN RENDER
  // ============================================

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
              Courses
            </h1>
            <p className="text-muted-foreground text-sm mt-1">
              Manage all academy courses • {totalCount} total courses
            </p>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setIsRefreshing(true);
                fetchCourses();
                fetchStats();
                addSuccess('Courses refreshed');
              }}
              disabled={isRefreshing}
              className="gap-2"
            >
              {isRefreshing ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <RefreshCw className="h-4 w-4" />
              )}
              Refresh
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={exportData}
              className="gap-2"
            >
              <FileText className="h-4 w-4" />
              Export CSV
            </Button>
            <Link href="/admin/academy/new">
              <Button className="gap-2 shadow-lg shadow-primary/20">
                <Plus className="h-4 w-4" />
                New Course
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
          <StatsCard
            label="Total Courses"
            value={stats.total}
            icon={<BookOpen className="h-5 w-5 text-blue-500" />}
            color="bg-blue-500/10"
          />
          <StatsCard
            label="Published"
            value={stats.published}
            icon={<CheckCircle2 className="h-5 w-5 text-emerald-500" />}
            color="bg-emerald-500/10"
            subValue={`${stats.draft} drafts`}
          />
          <StatsCard
            label="Featured"
            value={stats.featured}
            icon={<Crown className="h-5 w-5 text-amber-500" />}
            color="bg-amber-500/10"
          />
          <StatsCard
            label="Enrollments"
            value={stats.totalEnrollments}
            icon={<Users className="h-5 w-5 text-purple-500" />}
            color="bg-purple-500/10"
          />
          <StatsCard
            label="Revenue"
            value={formatCurrency(stats.totalRevenue, 'USD')}
            icon={<DollarSign className="h-5 w-5 text-emerald-500" />}
            color="bg-emerald-500/10"
          />
          <StatsCard
            label="Avg Rating"
            value={stats.avgRating.toFixed(1)}
            icon={<Star className="h-5 w-5 text-amber-500" />}
            color="bg-amber-500/10"
          />
          <StatsCard
            label="Views"
            value={stats.totalViews}
            icon={<Eye className="h-5 w-5 text-cyan-500" />}
            color="bg-cyan-500/10"
          />
        </div>
      )}

      {/* Filters */}
      <Card className="p-4 bg-background/60 backdrop-blur-xl border border-border/50">
        <div className="flex flex-col gap-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search courses by title, description, category, or instructor..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 h-10 bg-background/50 border-border/60 rounded-xl focus:ring-2 focus:ring-primary/20"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            <div className="flex gap-2 flex-wrap">
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="h-10 w-[140px] rounded-xl border-border/60 bg-background/50">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  {STATUS_OPTIONS.map((option) => {
                    const Icon = option.icon;
                    return (
                      <SelectItem key={option.value} value={option.value}>
                        <span className="flex items-center gap-2">
                          <Icon className="h-3.5 w-3.5" />
                          {option.label}
                        </span>
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>

              <Select value={levelFilter} onValueChange={setLevelFilter}>
                <SelectTrigger className="h-10 w-[140px] rounded-xl border-border/60 bg-background/50">
                  <SelectValue placeholder="Level" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Levels</SelectItem>
                  <SelectItem value="Beginner">Beginner</SelectItem>
                  <SelectItem value="Intermediate">Intermediate</SelectItem>
                  <SelectItem value="Advanced">Advanced</SelectItem>
                </SelectContent>
              </Select>

              <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                <SelectTrigger className="h-10 w-[140px] rounded-xl border-border/60 bg-background/50">
                  <SelectValue placeholder="Category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  {categories.map((category) => (
                    <SelectItem key={category} value={category}>
                      {category}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="h-10 w-[150px] rounded-xl border-border/60 bg-background/50">
                  <SelectValue placeholder="Sort by" />
                </SelectTrigger>
                <SelectContent>
                  {SORT_OPTIONS.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <div className="flex gap-1">
                <Button
                  variant={viewMode === 'grid' ? 'default' : 'ghost'}
                  size="icon"
                  className="h-10 w-10 rounded-xl"
                  onClick={() => setViewMode('grid')}
                >
                  <Grid3X3 className="h-4 w-4" />
                </Button>
                <Button
                  variant={viewMode === 'list' ? 'default' : 'ghost'}
                  size="icon"
                  className="h-10 w-10 rounded-xl"
                  onClick={() => setViewMode('list')}
                >
                  <List className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>

          {/* Active Filters */}
          {(statusFilter !== 'all' || levelFilter !== 'all' || categoryFilter !== 'all' || searchQuery) && (
            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-border/30">
              <span className="text-xs text-muted-foreground">Active filters:</span>
              {statusFilter !== 'all' && (
                <Badge variant="secondary" className="text-xs gap-1">
                  Status: {STATUS_OPTIONS.find(s => s.value === statusFilter)?.label}
                  <button onClick={() => setStatusFilter('all')}>
                    <X className="h-3 w-3 ml-1 hover:text-destructive" />
                  </button>
                </Badge>
              )}
              {levelFilter !== 'all' && (
                <Badge variant="secondary" className="text-xs gap-1">
                  Level: {levelFilter}
                  <button onClick={() => setLevelFilter('all')}>
                    <X className="h-3 w-3 ml-1 hover:text-destructive" />
                  </button>
                </Badge>
              )}
              {categoryFilter !== 'all' && (
                <Badge variant="secondary" className="text-xs gap-1">
                  Category: {categoryFilter}
                  <button onClick={() => setCategoryFilter('all')}>
                    <X className="h-3 w-3 ml-1 hover:text-destructive" />
                  </button>
                </Badge>
              )}
              {searchQuery && (
                <Badge variant="secondary" className="text-xs gap-1">
                  Search: {searchQuery}
                  <button onClick={() => setSearchQuery('')}>
                    <X className="h-3 w-3 ml-1 hover:text-destructive" />
                  </button>
                </Badge>
              )}
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setStatusFilter('all');
                  setLevelFilter('all');
                  setCategoryFilter('all');
                  setSearchQuery('');
                  setSortBy('newest');
                }}
                className="h-6 text-xs text-muted-foreground hover:text-foreground"
              >
                Clear all
              </Button>
            </div>
          )}
        </div>
      </Card>

      {/* Courses Grid/List View */}
      {courses.length > 0 ? (
        viewMode === 'grid' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {courses.map((course) => (
              <CourseCard
                key={course.id}
                course={course}
                onTogglePublish={togglePublish}
                onToggleFeature={toggleFeature}
                onDelete={(c) => {
                  setCourseToDelete(c);
                  setDeleteDialogOpen(true);
                }}
                onDuplicate={duplicateCourse}
                onCopyLink={copyCourseLink}
                copiedId={copiedId}
              />
            ))}
          </div>
        ) : (
          <Card className="overflow-hidden bg-background/60 backdrop-blur-xl border border-border/50">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border/50 bg-muted/20">
                    <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                      Course
                    </th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                      Level
                    </th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                      Price
                    </th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                      Enrollments
                    </th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                      Rating
                    </th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                      Status
                    </th>
                    <th className="text-right px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {courses.map((course) => (
                    <tr
                      key={course.id}
                      className="border-b border-border/30 hover:bg-muted/20 transition-colors"
                    >
                      <td className="px-4 py-3">
                        <div>
                          <div className="flex items-center gap-2">
                            <Link
                              href={`/admin/academy/${course.id}/edit`}
                              className="font-medium hover:text-primary transition-colors"
                            >
                              {course.title}
                            </Link>
                            {course.is_featured && (
                              <Crown className="h-3.5 w-3.5 text-amber-500" />
                            )}
                          </div>
                          <div className="text-xs text-muted-foreground line-clamp-1">
                            {course.category} • {course.duration} • {course.lessons_count} lessons
                          </div>
                          {course.instructor && (
                            <div className="text-xs text-muted-foreground/60 mt-0.5">
                              By {course.instructor}
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        {(() => {
                          const className = LEVEL_COLORS[course.level.toLowerCase()] || 'bg-muted/10 text-muted-foreground border-border/20';
                          return (
                            <Badge className={className}>
                              {course.level.charAt(0).toUpperCase() + course.level.slice(1)}
                            </Badge>
                          );
                        })()}
                      </td>
                      <td className="px-4 py-3">
                        {course.price_type === 'free' || course.price_amount === 0 ? (
                          <span className="font-semibold text-emerald-600 dark:text-emerald-400">Free</span>
                        ) : (
                          <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                            {formatCurrency(course.price_amount, course.currency || 'USD')}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1">
                          <Users className="h-3.5 w-3.5 text-muted-foreground" />
                          <span className="text-sm font-medium">{course.enrolled_count || 0}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-0.5">
                          {[...Array(5)].map((_, i) => (
                            <Star
                              key={i}
                              className={cn(
                                "h-3.5 w-3.5",
                                i < Math.floor(course.rating || 0)
                                  ? "fill-amber-500 text-amber-500"
                                  : "text-muted-foreground/30"
                              )}
                            />
                          ))}
                          <span className="ml-1 text-xs text-muted-foreground">
                            ({course.rating?.toFixed(1) || '0.0'})
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        {course.is_published ? (
                          <Badge className="bg-emerald-500/10 text-emerald-500 border-emerald-500/20">
                            <CheckCircle2 className="h-3 w-3 mr-1" />
                            Published
                          </Badge>
                        ) : (
                          <Badge variant="secondary" className="bg-muted/10 text-muted-foreground border-border/20">
                            <Clock className="h-3 w-3 mr-1" />
                            Draft
                          </Badge>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <TooltipProvider>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Link href={`/academy/${course.slug}`} target="_blank">
                                  <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-primary">
                                    <ExternalLink className="h-4 w-4" />
                                  </Button>
                                </Link>
                              </TooltipTrigger>
                              <TooltipContent>View on site</TooltipContent>
                            </Tooltip>
                          </TooltipProvider>

                          <Link href={`/admin/academy/${course.id}/edit`}>
                            <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-primary">
                              <Edit className="h-4 w-4" />
                            </Button>
                          </Link>

                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon" className="h-8 w-8">
                                <MoreVertical className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onClick={() => togglePublish(course)}>
                                {course.is_published ? (
                                  <>
                                    <Clock className="h-4 w-4 mr-2 text-amber-500" />
                                    Unpublish
                                  </>
                                ) : (
                                  <>
                                    <CheckCircle2 className="h-4 w-4 mr-2 text-emerald-500" />
                                    Publish
                                  </>
                                )}
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => toggleFeature(course)}>
                                {course.is_featured ? (
                                  <>
                                    <X className="h-4 w-4 mr-2 text-muted-foreground" />
                                    Remove Featured
                                  </>
                                ) : (
                                  <>
                                    <Crown className="h-4 w-4 mr-2 text-amber-500" />
                                    Feature
                                  </>
                                )}
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => duplicateCourse(course)}>
                                <Copy className="h-4 w-4 mr-2" />
                                Duplicate
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => copyCourseLink(course.slug)}>
                                {copiedId === course.slug ? (
                                  <>
                                    <Check className="h-4 w-4 mr-2 text-emerald-500" />
                                    Copied!
                                  </>
                                ) : (
                                  <>
                                    <Link2 className="h-4 w-4 mr-2" />
                                    Copy Link
                                  </>
                                )}
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={() => {
                                  setCourseToDelete(course);
                                  setDeleteDialogOpen(true);
                                }}
                                className="text-destructive focus:text-destructive"
                                disabled={course.enrolled_count > 0}
                              >
                                <Trash2 className="h-4 w-4 mr-2" />
                                Delete
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        )
      ) : (
        <div className="text-center py-16">
          <div className="flex flex-col items-center gap-3">
            <div className="h-16 w-16 rounded-full bg-muted/20 flex items-center justify-center">
              <BookOpen className="h-8 w-8 text-muted-foreground/60" />
            </div>
            <h3 className="text-xl font-semibold">No courses found</h3>
            <p className="text-sm text-muted-foreground max-w-md">
              {searchQuery || statusFilter !== 'all' || levelFilter !== 'all' || categoryFilter !== 'all'
                ? 'Try adjusting your filters to see more results'
                : 'Get started by creating your first course'}
            </p>
            {(searchQuery || statusFilter !== 'all' || levelFilter !== 'all' || categoryFilter !== 'all') && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setStatusFilter('all');
                  setLevelFilter('all');
                  setCategoryFilter('all');
                  setSearchQuery('');
                }}
                className="mt-2"
              >
                Clear filters
              </Button>
            )}
            {!searchQuery && statusFilter === 'all' && (
              <Link href="/admin/academy/new">
                <Button className="mt-2 gap-2">
                  <Plus className="h-4 w-4" />
                  Create Course
                </Button>
              </Link>
            )}
          </div>
        </div>
      )}

      {/* Pagination */}
      {totalCount > ITEMS_PER_PAGE && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-sm text-muted-foreground">
            Showing {(currentPage - 1) * ITEMS_PER_PAGE + 1} to{' '}
            {Math.min(currentPage * ITEMS_PER_PAGE, totalCount)} of {totalCount} courses
          </p>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="gap-1"
            >
              <ChevronUp className="h-3 w-3" />
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage(p => p + 1)}
              disabled={currentPage * ITEMS_PER_PAGE >= totalCount}
              className="gap-1"
            >
              Next
              <ChevronDown className="h-3 w-3" />
            </Button>
          </div>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-destructive" />
              Delete Course
            </AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete "{courseToDelete?.title}"?
              <br />
              {courseToDelete?.enrolled_count && courseToDelete.enrolled_count > 0 ? (
                <span className="text-destructive block mt-2">
                  ⚠️ This course has {courseToDelete.enrolled_count} enrollment(s).
                  You must delete all enrollments first.
                </span>
              ) : (
                <span className="text-muted-foreground text-sm">
                  This action cannot be undone. All course data will be permanently removed.
                </span>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteCourse}
              disabled={isDeleting || (courseToDelete?.enrolled_count || 0) > 0}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {isDeleting ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Deleting...
                </>
              ) : (
                <>
                  <Trash2 className="h-4 w-4 mr-2" />
                  Delete Course
                </>
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}