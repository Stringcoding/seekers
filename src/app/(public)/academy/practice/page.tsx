'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { createClient } from '@/lib/supabase/client';
import { Brain, BookOpen } from 'lucide-react';
import { ComingSoonWrapper } from '@/components/shared/coming-soon';


async function PracticeSelectionPage() {
  const router = useRouter();
  const supabase = createClient();
  const [courses, setCourses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadCourses() {
      try {
        const { data } = await supabase
          .from('academy_courses')
          .select('id, title, slug, difficulty, is_free')
          .eq('status', 'published')
          .order('title');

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
    <div className="container mx-auto px-4 py-12">
      <div className="text-center mb-12">
        <div className="flex justify-center mb-4">
          <div className="p-4 rounded-2xl bg-primary/10">
            <Brain className="size-12 text-primary" />
          </div>
        </div>
        <h1 className="text-4xl font-bold">Practice Mode</h1>
        <p className="text-muted-foreground mt-2 max-w-md mx-auto">
          Select a course to start practicing with real questions
        </p>
      </div>

      {courses.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-muted-foreground">No practice courses available yet.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {courses.map((course) => (
            <Card
              key={course.id}
              className="p-6 cursor-pointer hover:shadow-lg transition-all hover:-translate-y-1 border-border/40"
              onClick={() => router.push(`/academy/practice/${course.slug}`)}
            >
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-semibold text-lg">{course.title}</h3>
                  <p className="text-sm text-muted-foreground mt-1 capitalize">
                    {course.difficulty} • {course.is_free ? 'Free' : 'Premium'}
                  </p>
                </div>
                <BookOpen className="size-5 text-primary" />
              </div>
              <Button className="mt-4 w-full" variant="outline">
                Start Practice
              </Button>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

export default function PracticesPage() {
  return (
    <ComingSoonWrapper pageKey="practice">
      <PracticeSelectionPage />
    </ComingSoonWrapper>
  );
}
