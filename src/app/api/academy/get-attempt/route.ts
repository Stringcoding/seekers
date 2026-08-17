// src/app/api/academy/get-attempt/route.ts

import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { supabaseAdmin } from '@/lib/supabase/admin';

// =============================================
// GET ATTEMPT - Fetch attempt details with questions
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

    // Get attempt ID from URL
    const searchParams = request.nextUrl.searchParams;
    const attemptId = searchParams.get('id');

    if (!attemptId) {
      return NextResponse.json(
        { error: 'Missing attempt id' },
        { status: 400 }
      );
    }

    // 1. Fetch attempt with exam details
    const { data: attempt, error: attemptError } = await supabaseAdmin
      .from('academy_exam_attempts')
      .select(`
        *,
        academy_exams!exam_id (
          id,
          title,
          slug,
          description,
          assessment_type,
          question_count,
          duration_minutes,
          passing_percentage,
          max_attempts,
          randomize_questions,
          randomize_options,
          show_results,
          show_correct_answers,
          allow_review,
          allow_resume,
          course_id,
          academy_courses!course_id (
            id,
            title,
            slug
          )
        ),
        academy_assessment_results!left (
          id,
          percentage,
          passed,
          total_questions,
          correct_answers,
          incorrect_answers,
          skipped_answers,
          total_points,
          earned_points,
          created_at
        )
      `)
      .eq('id', attemptId)
      .single();

    if (attemptError || !attempt) {
      return NextResponse.json(
        { error: 'Attempt not found' },
        { status: 404 }
      );
    }

    // Verify user owns this attempt
    if (attempt.user_id !== user.id) {
      // Check if user is admin
      const { data: profile } = await supabaseAdmin
        .from('profiles')
        .select('role, is_admin')
        .eq('id', user.id)
        .single();

      const isAdmin = profile?.role === 'admin' || profile?.is_admin === true;

      if (!isAdmin) {
        return NextResponse.json(
          { error: 'Access denied' },
          { status: 403 }
        );
      }
    }

    // 2. Fetch frozen questions for this attempt
    const { data: attemptQuestions, error: questionsError } = await supabaseAdmin
      .from('academy_attempt_questions')
      .select(`
        id,
        question_id,
        display_order,
        points,
        academy_exam_questions!question_id (
          id,
          question_text,
          question_type,
          difficulty,
          points,
          explanation,
          image_url,
          video_url,
          academy_question_options (
            id,
            option_key,
            option_text,
            display_order
          )
        )
      `)
      .eq('attempt_id', attemptId)
      .order('display_order', { ascending: true });

    if (questionsError) {
      console.error('Error fetching attempt questions:', questionsError);
      return NextResponse.json(
        { error: 'Failed to fetch questions' },
        { status: 500 }
      );
    }

    // 3. Fetch answers for this attempt
    const { data: answers, error: answersError } = await supabaseAdmin
      .from('academy_exam_answers')
      .select(`
        id,
        question_id,
        selected_option_id,
        is_correct,
        answered_at
      `)
      .eq('attempt_id', attemptId);

    if (answersError) {
      console.error('Error fetching answers:', answersError);
      // Don't fail, just continue without answers
    }

    // 4. Format questions with answers
    const formattedQuestions = attemptQuestions?.map((aq: any) => {
      const question = aq.academy_exam_questions;
      const answer = answers?.find((a: any) => a.question_id === question.id);

      return {
        id: question.id,
        question_text: question.question_text,
        question_type: question.question_type,
        difficulty: question.difficulty,
        points: aq.points,
        display_order: aq.display_order,
        explanation: question.explanation,
        image_url: question.image_url,
        video_url: question.video_url,
        options: question.academy_question_options || [],
        selected_option_id: answer?.selected_option_id || null,
        is_correct: answer?.is_correct || null,
        answered_at: answer?.answered_at || null,
      };
    }) || [];

    // 5. Build response
    const response = {
      id: attempt.id,
      user_id: attempt.user_id,
      exam_id: attempt.exam_id,
      attempt_number: attempt.attempt_number,
      started_at: attempt.started_at,
      expires_at: attempt.expires_at,
      submitted_at: attempt.submitted_at,
      status: attempt.status,
      created_at: attempt.created_at,
      exam: {
        ...attempt.academy_exams,
        course: attempt.academy_exams?.academy_courses || null,
      },
      result: attempt.academy_assessment_results || null,
      questions: formattedQuestions,
      total_questions: formattedQuestions.length,
      answered_count: formattedQuestions.filter((q: any) => q.selected_option_id).length,
      is_complete: formattedQuestions.every((q: any) => q.selected_option_id),
      can_resume: attempt.status === 'in_progress' && 
                   new Date(attempt.expires_at) > new Date(),
    };

    return NextResponse.json({
      success: true,
      attempt: response,
    });

  } catch (error: any) {
    console.error('Get attempt error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to fetch attempt' },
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