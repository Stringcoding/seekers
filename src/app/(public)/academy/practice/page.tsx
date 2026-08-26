'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { createClient } from '@/lib/supabase/client';
import { Brain, BookOpen, ChevronRight } from 'lucide-react';

export default function PracticeSelectionPage() {
  const router = useRouter();
  const supabase = createClient();
  const [courses, setCourses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadCourses() {
      try {
        const { data, error } = await supabase
          .from('academy_courses')
          .select('id, title, slug, difficulty, is_free, short_description, enrolled_count, rating')
          .eq('status', 'published')
          .order('title');

        if (error) throw error;
        setCourses(data || []);
      } catch (error) {
        console.error('Failed to load courses:', error);
      } finally {
        setLoading(false);
      }
    }
    loadCourses();
  }, [supabase]);

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <Skeleton key={i} className="h-48 rounded-2xl" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-border/40 bg-gradient-to-br from-primary/[0.08] via-background to-background">
        <div className="container mx-auto max-w-7xl px-4 py-12 text-center">
          <div className="flex justify-center mb-4">
            <div className="p-4 rounded-2xl bg-primary/10">
              <Brain className="size-12 text-primary" />
            </div>
          </div>
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
            Practice Mode
          </h1>
          <p className="mt-3 max-w-2xl mx-auto text-muted-foreground">
            Select a course to start practicing with real questions and test your knowledge.
          </p>
        </div>
      </section>

      {/* Course Grid */}
      <section className="container mx-auto max-w-7xl px-4 py-12">
        {courses.length === 0 ? (
          <div className="text-center py-16">
            <BookOpen className="size-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold">No Practice Courses Available</h3>
            <p className="text-muted-foreground mt-1">Check back later for new courses.</p>
            <Button 
              variant="outline" 
              className="mt-6 rounded-xl"
              onClick={() => router.push('/academy/courses')}
            >
              Browse All Courses
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {courses.map((course) => (
              <Card
                key={course.id}
                className="group p-6 cursor-pointer hover:shadow-lg transition-all hover:-translate-y-1 border-border/40"
                onClick={() => router.push(`/academy/practice/${course.slug}`)}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h3 className="font-semibold text-lg line-clamp-1">{course.title}</h3>
                    <p className="text-sm text-muted-foreground mt-1 capitalize">
                      {course.difficulty} • {course.is_free ? 'Free' : 'Premium'}
                    </p>
                    {course.short_description && (
                      <p className="text-sm text-muted-foreground/80 mt-2 line-clamp-2">
                        {course.short_description}
                      </p>
                    )}
                  </div>
                  <BookOpen className="size-5 text-primary shrink-0 ml-4" />
                </div>
                
                <div className="mt-4 flex items-center justify-between">
                  <div className="flex items-center gap-4 text-xs text-muted-foreground">
                    <span>👥 {course.enrolled_count || 0} students</span>
                    {course.rating > 0 && (
                      <span>⭐ {course.rating.toFixed(1)}</span>
                    )}
                  </div>
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    className="gap-1 text-primary group-hover:gap-2 transition-all"
                    onClick={(e) => {
                      e.stopPropagation();
                      router.push(`/academy/practice/${course.slug}`);
                    }}
                  >
                    Start <ChevronRight className="size-4" />
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}