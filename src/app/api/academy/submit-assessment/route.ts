// src/app/api/academy/submit-assessment/route.ts

import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { supabaseAdmin } from '@/lib/supabase/admin';

// =============================================
// SUBMIT ASSESSMENT
// =============================================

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
    const { attempt_id, answers, auto_submit = false } = body;

    if (!attempt_id) {
      return NextResponse.json(
        { error: 'Missing attempt_id' },
        { status: 400 }
      );
    }

    if (!answers || !Array.isArray(answers)) {
      return NextResponse.json(
        { error: 'Missing answers array' },
        { status: 400 }
      );
    }

    // =============================================
    // 1. Get attempt with exam details
    // =============================================

    const { data: attempt, error: attemptError } = await supabaseAdmin
      .from('academy_exam_attempts')
      .select(`
        *,
        academy_exams!inner (
          id,
          title,
          slug,
          passing_percentage,
          assessment_type,
          question_count,
          duration_minutes,
          course_id,
          academy_courses!left (
            title,
            slug
          )
        )
      `)
      .eq('id', attempt_id)
      .eq('user_id', user.id)
      .single();

    if (attemptError || !attempt) {
      return NextResponse.json(
        { error: 'Attempt not found' },
        { status: 404 }
      );
    }

    // Check if attempt is already submitted
    if (attempt.status === 'submitted' || attempt.status === 'graded') {
      return NextResponse.json(
        { error: `Attempt already ${attempt.status}` },
        { status: 400 }
      );
    }

    // Check if attempt is expired
    if (attempt.expires_at && new Date() > new Date(attempt.expires_at)) {
      await supabaseAdmin
        .from('academy_exam_attempts')
        .update({ status: 'expired' })
        .eq('id', attempt_id);

      return NextResponse.json(
        { error: 'Assessment has expired' },
        { status: 400 }
      );
    }

    // =============================================
    // 2. Get correct answers (UUIDs) AND options (Keys)
    // =============================================

    const questionIds = answers.map((a: any) => a.question_id);
    
    // Fetch the correct answer UUIDs
    const { data: correctAnswers, error: correctError } = await supabaseAdmin
      .from('academy_question_answers')
      .select('question_id, correct_option_id')
      .in('question_id', questionIds);

    if (correctError) {
      console.error('Error fetching correct answers:', correctError);
      return NextResponse.json(
        { error: 'Failed to grade assessment' },
        { status: 500 }
      );
    }

    const correctMap = new Map(
      correctAnswers?.map(c => [c.question_id, c.correct_option_id]) || []
    );

    // Fetch the options so we can match by ID or by Option Key (A, B, C, D)
    const { data: allOptions, error: optionsError } = await supabaseAdmin
      .from('academy_question_options')
      .select('id, question_id, option_key')
      .in('question_id', questionIds);

    if (optionsError) {
      console.error('Error fetching options:', optionsError);
      return NextResponse.json(
        { error: 'Failed to grade assessment' },
        { status: 500 }
      );
    }

    // Map: option_id -> { question_id, option_key }
    const optionDetailsMap = new Map(
      allOptions?.map(o => [o.id, { question_id: o.question_id, option_key: o.option_key }]) || []
    );

    // =============================================
    // 3. Calculate score
    // =============================================

    let totalPoints = 0;
    let earnedPoints = 0;
    let correctCount = 0;
    let incorrectCount = 0;
    let skippedCount = 0;

    const gradedAnswers = [];

    for (const answer of answers) {
      const correctOptionId = correctMap.get(answer.question_id);
      const submittedOptionId = answer.selected_option_id;

      let isCorrect = false;

      if (submittedOptionId) {
        // Check 1: Direct UUID match
        if (correctOptionId === submittedOptionId) {
          isCorrect = true;
        } else {
          // Check 2: Did the frontend send an option key (A, B, C) instead of UUID?
          const correctDetails = optionDetailsMap.get(correctOptionId);
          const submittedDetails = optionDetailsMap.get(submittedOptionId);

          // Compare by option_key if both exist
          if (correctDetails && submittedDetails && correctDetails.option_key === submittedDetails.option_key) {
            isCorrect = true;
          }
        }
      }

      // Get question points
      const { data: question } = await supabaseAdmin
        .from('academy_exam_questions')
        .select('points')
        .eq('id', answer.question_id)
        .maybeSingle();

      const points = question?.points || 1;
      totalPoints += points;

      if (isCorrect) {
        earnedPoints += points;
        correctCount++;
      } else if (submittedOptionId) {
        incorrectCount++;
      } else {
        skippedCount++;
      }

      gradedAnswers.push({
        attempt_id: attempt_id,
        question_id: answer.question_id,
        selected_option_id: submittedOptionId || null,
        is_correct: isCorrect,
        answered_at: new Date().toISOString(),
      });
    }

    // Calculate percentage
    const percentage = totalPoints > 0 
      ? Math.round((earnedPoints / totalPoints) * 100 * 100) / 100 
      : 0;

    const exam = attempt.academy_exams;
    const passed = percentage >= exam.passing_percentage;

    // Calculate time spent
    const startedAt = new Date(attempt.started_at);
    const submittedAt = new Date();
    const timeSpentSeconds = Math.floor((submittedAt.getTime() - startedAt.getTime()) / 1000);

    // =============================================
    // 4. Save answers
    // =============================================

    // Delete existing answers first (idempotency)
    await supabaseAdmin
      .from('academy_exam_answers')
      .delete()
      .eq('attempt_id', attempt_id);

    const { error: answersError } = await supabaseAdmin
      .from('academy_exam_answers')
      .insert(gradedAnswers);

    if (answersError) {
      console.error('Error saving answers:', answersError);
      return NextResponse.json(
        { error: 'Failed to save answers' },
        { status: 500 }
      );
    }

    // =============================================
    // 5. Update attempt status
    // =============================================

    await supabaseAdmin
      .from('academy_exam_attempts')
      .update({
        status: 'submitted',
        submitted_at: submittedAt.toISOString(),
      })
      .eq('id', attempt_id);

    // =============================================
    // 6. Create result
    // =============================================

    // Build skill scores from questions
    const skillScores: Record<string, number> = {};
    
    // Get skills associated with questions
    const { data: questionSkills } = await supabaseAdmin
      .from('academy_exam_questions')
      .select('id, skill_id')
      .in('id', questionIds);

    const skillMap = new Map(
      questionSkills?.map(q => [q.id, q.skill_id]) || []
    );

    // Calculate per-skill scores
    for (const answer of gradedAnswers) {
      const skillId = skillMap.get(answer.question_id);
      if (skillId) {
        if (!skillScores[skillId]) {
          skillScores[skillId] = 0;
        }
        if (answer.is_correct) {
          skillScores[skillId] += 1;
        }
      }
    }

    // Normalize skill scores to percentages
    for (const skillId of Object.keys(skillScores)) {
      const skillQuestions = questionIds.filter(
        qId => skillMap.get(qId) === skillId
      ).length;
      if (skillQuestions > 0) {
        skillScores[skillId] = Math.round((skillScores[skillId] / skillQuestions) * 100);
      }
    }

    const { data: result, error: resultError } = await supabaseAdmin
      .from('academy_assessment_results')
      .insert({
        attempt_id: attempt_id,
        user_id: user.id,
        exam_id: exam.id,
        total_questions: answers.length,
        correct_answers: correctCount,
        incorrect_answers: incorrectCount,
        skipped_answers: skippedCount,
        total_points: totalPoints,
        earned_points: earnedPoints,
        percentage: percentage,
        passed: passed,
        time_spent_seconds: timeSpentSeconds,
        skill_scores: skillScores,
      })
      .select()
      .single();

    if (resultError) {
      console.error('Error creating result:', resultError);
      return NextResponse.json(
        { error: 'Failed to save results' },
        { status: 500 }
      );
    }

    // =============================================
    // 7. Update attempt status to graded
    // =============================================

    await supabaseAdmin
      .from('academy_exam_attempts')
      .update({ status: 'graded' })
      .eq('id', attempt_id);

    // =============================================
    // 8. Update entitlement usage (if passed)
    // =============================================

    if (passed) {
      // Update user skills
      await updateUserSkills(user.id, exam.id, result.id, skillScores);

      // Update course progress if this is a course assessment
      if (exam.course_id) {
        await updateCourseProgress(user.id, exam.course_id);
      }
    }

    // =============================================
    // 9. Create credential if passed
    // =============================================

    let credentialId = null;
    if (passed) {
      const credential = await createCredential(user.id, exam.id, result.id);
      credentialId = credential?.id || null;
    }

    // =============================================
    // 10. Log grading
    // =============================================

    await supabaseAdmin
      .from('academy_grading_logs')
      .insert({
        attempt_id: attempt_id,
        graded_by: 'system',
        grading_version: '2.0',
        grading_status: 'success',
        total_questions: answers.length,
        earned_points: earnedPoints,
        percentage: percentage,
      });

    // =============================================
    // 11. Return response
    // =============================================

    return NextResponse.json({
      success: true,
      passed,
      percentage: percentage,
      correct_answers: correctCount,
      incorrect_answers: incorrectCount,
      skipped_answers: skippedCount,
      total_questions: answers.length,
      result_id: result.id,
      credential_id: credentialId,
      time_spent_seconds: timeSpentSeconds,
      auto_submit: auto_submit,
    });

  } catch (error: any) {
    console.error('Submit assessment error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to submit assessment' },
      { status: 500 }
    );
  }
}

// =============================================
// HELPER FUNCTIONS
// =============================================

async function updateUserSkills(
  userId: string,
  examId: string,
  resultId: string,
  skillScores: Record<string, number>
) {
  const supabase = supabaseAdmin;

  for (const [skillId, score] of Object.entries(skillScores)) {
    if (score >= 70) {
      const level = score >= 90 ? 'expert' : score >= 75 ? 'advanced' : 'intermediate';

      const { error } = await supabase
        .from('academy_user_skills')
        .upsert({
          user_id: userId,
          skill_id: skillId,
          score: score,
          level: level,
          verification_status: 'verified',
          source_exam_id: examId,
          source_result_id: resultId,
          updated_at: new Date().toISOString(),
        }, {
          onConflict: 'user_id, skill_id',
        });

      if (error) {
        console.error(`Error upserting skill ${skillId}:`, error);
      }

      // Add to history
      const { error: historyError } = await supabase
        .from('academy_user_skill_history')
        .insert({
          user_id: userId,
          skill_id: skillId,
          score: score,
          level: level,
          source_exam_id: examId,
          source_result_id: resultId,
          recorded_at: new Date().toISOString(),
        });

      if (historyError) {
        console.error(`Error adding skill history for ${skillId}:`, historyError);
      }
    }
  }
}

async function updateCourseProgress(userId: string, courseId: string) {
  const supabase = supabaseAdmin;

  // Check if user is enrolled
  const { data: enrollment, error: enrollmentError } = await supabase
    .from('academy_course_enrollments')
    .select('id, progress, status')
    .eq('user_id', userId)
    .eq('course_id', courseId)
    .maybeSingle();

  if (enrollmentError || !enrollment) {
    console.error('Enrollment not found:', enrollmentError);
    return;
  }

  // Get all lessons for this course via modules
  const { data: modules } = await supabase
    .from('academy_modules')
    .select('id')
    .eq('course_id', courseId);

  if (!modules || modules.length === 0) return;

  const moduleIds = modules.map(m => m.id);

  const { data: lessons } = await supabase
    .from('academy_lessons')
    .select('id')
    .in('module_id', moduleIds);

  if (!lessons || lessons.length === 0) return;

  const lessonIds = lessons.map(l => l.id);

  // Get completed lessons
  const { data: completed } = await supabase
    .from('academy_lesson_progress')
    .select('lesson_id')
    .eq('user_id', userId)
    .in('lesson_id', lessonIds)
    .eq('is_completed', true);

  const totalLessons = lessonIds.length;
  const completedLessons = completed?.length || 0;
  const progress = Math.round((completedLessons / totalLessons) * 100);

  // Check if all lessons are complete (course completed)
  const isComplete = completedLessons === totalLessons;

  await supabase
    .from('academy_course_enrollments')
    .update({
      progress: progress,
      status: isComplete ? 'completed' : enrollment.status,
      completed_at: isComplete ? new Date().toISOString() : null,
      updated_at: new Date().toISOString(),
    })
    .eq('id', enrollment.id);
}

async function createCredential(
  userId: string,
  examId: string,
  resultId: string
) {
  const supabase = supabaseAdmin;

  // Get exam details
  const { data: exam, error: examError } = await supabase
    .from('academy_exams')
    .select('title, assessment_type')
    .eq('id', examId)
    .maybeSingle();

  if (examError || !exam) {
    console.error('Exam not found:', examError);
    return null;
  }

  // Check if credential already exists
  const { data: existingCredential } = await supabase
    .from('academy_credentials')
    .select('id')
    .eq('user_id', userId)
    .eq('exam_id', examId)
    .eq('status', 'active')
    .maybeSingle();

  if (existingCredential) {
    return existingCredential;
  }

  // Generate credential number
  const credentialNumber = generateCredentialNumber();

  const { data: credential, error } = await supabase
    .from('academy_credentials')
    .insert({
      user_id: userId,
      exam_id: examId,
      result_id: resultId,
      credential_number: credentialNumber,
      credential_type: 
        exam.assessment_type === 'certification' ? 'certification' :
        exam.assessment_type === 'course' ? 'course' :
        'professional',
      title: exam.title,
      description: `Successfully passed ${exam.title}`,
      issued_at: new Date().toISOString(),
      status: 'active',
      verification_token: Math.random().toString(36).substring(2, 15),
    })
    .select()
    .single();

  if (error) {
    console.error('Error creating credential:', error);
    return null;
  }

  return credential;
}

function generateCredentialNumber(): string {
  const prefix = 'AIS';
  const year = new Date().getFullYear();
  const random = Math.random().toString(36).substring(2, 10).toUpperCase();
  return `${prefix}-${year}-${random}`;
}

// =============================================
// ROUTE CONFIG
// =============================================

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';
