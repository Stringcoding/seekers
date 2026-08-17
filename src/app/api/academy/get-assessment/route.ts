// src/app/api/academy/get-assessment/route.ts

import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { supabaseAdmin } from '@/lib/supabase/admin';

// =============================================
// GET ASSESSMENT - Fetch assessment details
// =============================================

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { session } } = await supabase.auth.getSession();
    const user = session?.user;

    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Get assessment ID from URL
    const searchParams = request.nextUrl.searchParams;
    const assessmentId = searchParams.get('id');
    const slug = searchParams.get('slug');

    if (!assessmentId && !slug) {
      return NextResponse.json(
        { error: 'Missing assessment id or slug' },
        { status: 400 }
      );
    }

    // Build query
    let query = supabaseAdmin
      .from('academy_exams')
      .select(`
        *,
        academy_courses!course_id (
          id,
          title,
          slug,
          description
        ),
        academy_assessment_rules (
          id,
          difficulty,
          skill_id,
          topic,
          question_count,
          academy_skills!skill_id (
            id,
            name
          )
        ),
        academy_exam_attempts!left (
          id,
          user_id,
          status,
          attempt_number,
          started_at,
          expires_at,
          submitted_at,
          academy_assessment_results!left (
            id,
            percentage,
            passed,
            total_questions,
            correct_answers,
            incorrect_answers,
            skipped_answers,
            earned_points,
            total_points,
            created_at
          )
        )
      `)
      .eq('status', 'published');

    // Apply filter
    if (assessmentId) {
      query = query.eq('id', assessmentId);
    } else if (slug) {
      query = query.eq('slug', slug);
    }

    const { data, error } = await query.single();

    if (error || !data) {
      return NextResponse.json(
        { error: 'Assessment not found' },
        { status: 404 }
      );
    }

    // Filter attempts for the current user
    const userAttempts = data.academy_exam_attempts?.filter(
      (attempt: any) => attempt.user_id === user.id
    ) || [];

    // Get the best result
    const bestAttempt = userAttempts
      .filter((a: any) => a.academy_assessment_results)
      .sort((a: any, b: any) => 
        (b.academy_assessment_results?.percentage || 0) - 
        (a.academy_assessment_results?.percentage || 0)
      )[0];

    // Count attempts
    const attemptCount = userAttempts.length;
    const hasActiveAttempt = userAttempts.some((a: any) => a.status === 'in_progress');
    const activeAttempt = userAttempts.find((a: any) => a.status === 'in_progress');

    // Calculate stats
    const results = data.academy_exam_attempts
      ?.filter((a: any) => a.academy_assessment_results)
      .map((a: any) => a.academy_assessment_results) || [];

    const totalResults = results.length;
    const passedResults = results.filter((r: any) => r.passed).length;
    const avgScore = totalResults > 0 
      ? Math.round(results.reduce((sum: number, r: any) => sum + (r.percentage || 0), 0) / totalResults)
      : 0;

    // Format response
    const response = {
      ...data,
      course: data.academy_courses,
      rules: data.academy_assessment_rules?.map((rule: any) => ({
        ...rule,
        skill_name: rule.academy_skills?.name || null,
      })),
      user_attempts: {
        total: attemptCount,
        best_score: bestAttempt?.academy_assessment_results?.percentage || null,
        best_passed: bestAttempt?.academy_assessment_results?.passed || false,
        has_active: hasActiveAttempt,
        active_attempt_id: activeAttempt?.id || null,
        attempts: userAttempts.map((attempt: any) => ({
          id: attempt.id,
          attempt_number: attempt.attempt_number,
          status: attempt.status,
          started_at: attempt.started_at,
          submitted_at: attempt.submitted_at,
          expires_at: attempt.expires_at,
          result: attempt.academy_assessment_results || null,
        })),
      },
      stats: {
        total_attempts: data.academy_exam_attempts?.length || 0,
        total_results: totalResults,
        passed_count: passedResults,
        avg_score: avgScore,
      },
    };

    return NextResponse.json({
      success: true,
      assessment: response,
    });

  } catch (error: any) {
    console.error('Get assessment error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to fetch assessment' },
      { status: 500 }
    );
  }
}

// =============================================
// OPTIONS - CORS
// =============================================

export async function OPTIONS() {
  return new NextResponse(null, {
    status: 204,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    },
  });
}