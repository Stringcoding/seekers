// src/app/api/academy/start-assessment/route.ts

import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { supabaseAdmin } from '@/lib/supabase/admin';

export async function POST(request: NextRequest) {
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

    const body = await request.json();
    const { exam_id } = body;

    if (!exam_id) {
      return NextResponse.json(
        { error: 'Missing exam_id' },
        { status: 400 }
      );
    }

    // Check if user has an active entitlement for this exam
    const { data: entitlement, error: entitlementError } = await supabaseAdmin
      .from('academy_entitlements')
      .select('*')
      .eq('user_id', user.id)
      .eq('resource_type', 'exam')
      .eq('resource_id', exam_id)
      .eq('is_active', true)
      .maybeSingle();

    if (entitlementError || !entitlement) {
      return NextResponse.json(
        { error: 'You do not have access to this assessment' },
        { status: 403 }
      );
    }

    // Check if user has used all attempts
    if (entitlement.included_attempts > 0 && 
        entitlement.used_attempts >= entitlement.included_attempts) {
      return NextResponse.json(
        { error: 'You have used all attempts for this assessment' },
        { status: 403 }
      );
    }

    // Get exam details
    const { data: exam, error: examError } = await supabaseAdmin
      .from('academy_exams')
      .select('*')
      .eq('id', exam_id)
      .eq('status', 'published')
      .single();

    if (examError || !exam) {
      return NextResponse.json(
        { error: 'Exam not found or not published' },
        { status: 404 }
      );
    }

    // Check existing attempts
    const { data: existingAttempts } = await supabaseAdmin
      .from('academy_exam_attempts')
      .select('id, status')
      .eq('user_id', user.id)
      .eq('exam_id', exam_id);

    const activeAttempt = existingAttempts?.find(a => a.status === 'in_progress');
    if (activeAttempt) {
      return NextResponse.json({
        success: true,
        attempt_id: activeAttempt.id,
        is_resume: true,
      });
    }

    // Get questions
    const questionCount = exam.question_count || 10;
    const { data: questions, error: questionsError } = await supabaseAdmin
      .from('academy_exam_questions')
      .select('id')
      .eq('status', 'published')
      .limit(questionCount);

    if (questionsError || !questions || questions.length === 0) {
      return NextResponse.json(
        { error: 'No questions available for this exam' },
        { status: 404 }
      );
    }

    // Create attempt
    const attemptNumber = (existingAttempts?.length || 0) + 1;
    const expiresAt = new Date(Date.now() + (exam.duration_minutes || 60) * 60 * 1000);

    const { data: attempt, error: attemptError } = await supabaseAdmin
      .from('academy_exam_attempts')
      .insert({
        user_id: user.id,
        exam_id: exam_id,
        attempt_number: attemptNumber,
        expires_at: expiresAt.toISOString(),
        status: 'in_progress',
      })
      .select()
      .single();

    if (attemptError) {
      console.error('Error creating attempt:', attemptError);
      return NextResponse.json(
        { error: 'Failed to create attempt' },
        { status: 500 }
      );
    }

    // Save attempt questions
    const attemptQuestions = questions.map((q, index) => ({
      attempt_id: attempt.id,
      question_id: q.id,
      display_order: index + 1,
      points: 1,
    }));

    const { error: insertQuestionsError } = await supabaseAdmin
      .from('academy_attempt_questions')
      .insert(attemptQuestions);

    if (insertQuestionsError) {
      console.error('Error saving attempt questions:', insertQuestionsError);
      // Don't fail, just log the error
    }

    // Get question details with options
    const { data: questionDetails, error: questionDetailsError } = await supabaseAdmin
      .from('academy_exam_questions')
      .select(`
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
      `)
      .in('id', questions.map(q => q.id))
      .eq('status', 'published')
      .order('id');

    if (questionDetailsError) {
      console.error('Error fetching question details:', questionDetailsError);
    }

    // Update entitlement usage
    await supabaseAdmin
      .from('academy_entitlements')
      .update({
        used_attempts: entitlement.used_attempts + 1,
        updated_at: new Date().toISOString(),
      })
      .eq('id', entitlement.id);

    // Format questions for response
    const formattedQuestions = questionDetails?.map((q: any) => ({
      id: q.id,
      question_text: q.question_text,
      question_type: q.question_type,
      difficulty: q.difficulty,
      points: q.points,
      explanation: q.explanation,
      image_url: q.image_url,
      video_url: q.video_url,
      options: q.academy_question_options || [],
    })) || [];

    return NextResponse.json({
      success: true,
      attempt_id: attempt.id,
      expires_at: expiresAt.toISOString(),
      duration_minutes: exam.duration_minutes,
      total_questions: questions.length,
      questions: formattedQuestions,
      is_resume: false,
    });

  } catch (error: any) {
    console.error('Start assessment error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to start assessment' },
      { status: 500 }
    );
  }
}