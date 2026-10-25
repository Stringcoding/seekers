// src/app/api/academy/submit-assessment/route.ts

import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { supabaseAdmin } from '@/lib/supabase/admin';

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { session } } = await supabase.auth.getSession();
    const user = session?.user;

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { attempt_id, answers, auto_submit = false } = body;

    if (!attempt_id || !answers || !Array.isArray(answers)) {
      return NextResponse.json({ error: 'Invalid payload' }, { status: 400 });
    }

    const { data: attempt, error: attemptError } = await supabaseAdmin
      .from('academy_exam_attempts')
      .select(`
        *,
        academy_exams!inner (
          id, title, slug, passing_percentage, assessment_type,
          question_count, duration_minutes, course_id,
          academy_courses!left ( title, slug )
        )
      `)
      .eq('id', attempt_id)
      .eq('user_id', user.id)
      .single();

    if (attemptError || !attempt) {
      return NextResponse.json({ error: 'Attempt not found' }, { status: 404 });
    }

    if (attempt.status === 'submitted' || attempt.status === 'graded') {
      return NextResponse.json({ error: `Attempt already ${attempt.status}` }, { status: 400 });
    }

    const questionIds = answers.map((a: any) => a.question_id);
    
    // Fetch correct answers (UUIDs)
    const { data: correctAnswers } = await supabaseAdmin
      .from('academy_question_answers')
      .select('question_id, correct_option_id')
      .in('question_id', questionIds);

    const correctMap = new Map(
      correctAnswers?.map(c => [c.question_id, c.correct_option_id]) || []
    );

    // Fetch options (to check keys like A, B, C)
    const { data: allOptions } = await supabaseAdmin
      .from('academy_question_options')
      .select('id, question_id, option_key')
      .in('question_id', questionIds);

    const optionDetailsMap = new Map(
      allOptions?.map(o => [o.id, { question_id: o.question_id, option_key: o.option_key }]) || []
    );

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
          // Check 2: Match by option_key (e.g. "A", "B")
          const correctDetails = optionDetailsMap.get(correctOptionId);
          const submittedDetails = optionDetailsMap.get(submittedOptionId);

          if (correctDetails && submittedDetails && correctDetails.option_key === submittedDetails.option_key) {
            isCorrect = true;
          }
        }
      }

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

    const percentage = totalPoints > 0 ? Math.round((earnedPoints / totalPoints) * 100 * 100) / 100 : 0;
    const exam = attempt.academy_exams;
    const passed = percentage >= exam.passing_percentage;

    const startedAt = new Date(attempt.started_at);
    const submittedAt = new Date();
    const timeSpentSeconds = Math.floor((submittedAt.getTime() - startedAt.getTime()) / 1000);

    await supabaseAdmin.from('academy_exam_answers').delete().eq('attempt_id', attempt_id);
    
    const { error: answersError } = await supabaseAdmin.from('academy_exam_answers').insert(gradedAnswers);
    if (answersError) throw answersError;

    await supabaseAdmin.from('academy_exam_attempts').update({
      status: 'submitted',
      submitted_at: submittedAt.toISOString(),
    }).eq('id', attempt_id);

    const skillScores: Record<string, number> = {};
    const { data: questionSkills } = await supabaseAdmin
      .from('academy_exam_questions')
      .select('id, skill_id')
      .in('id', questionIds);

    const skillMap = new Map(questionSkills?.map(q => [q.id, q.skill_id]) || []);

    for (const answer of gradedAnswers) {
      const skillId = skillMap.get(answer.question_id);
      if (skillId) {
        if (!skillScores[skillId]) skillScores[skillId] = 0;
        if (answer.is_correct) skillScores[skillId] += 1;
      }
    }

    for (const skillId of Object.keys(skillScores)) {
      const skillQuestions = questionIds.filter(qId => skillMap.get(qId) === skillId).length;
      if (skillQuestions > 0) {
        skillScores[skillId] = Math.round((skillScores[skillId] / skillQuestions) * 100);
      }
    }

    const { data: result, error: resultError } = await supabaseAdmin
      .from('academy_assessment_results')
      .insert({
        attempt_id, user_id: user.id, exam_id: exam.id,
        total_questions: answers.length, correct_answers: correctCount,
        incorrect_answers: incorrectCount, skipped_answers: skippedCount,
        total_points: totalPoints, earned_points: earnedPoints,
        percentage, passed, time_spent_seconds: timeSpentSeconds,
        skill_scores: skillScores,
      }).select().single();

    if (resultError) throw resultError;

    await supabaseAdmin.from('academy_exam_attempts').update({ status: 'graded' }).eq('id', attempt_id);

    if (passed) {
      // Update skills and course progress
      for (const [skillId, score] of Object.entries(skillScores)) {
        if (score >= 70) {
          const level = score >= 90 ? 'expert' : score >= 75 ? 'advanced' : 'intermediate';
          await supabaseAdmin.from('academy_user_skills').upsert({
            user_id: user.id, skill_id: skillId, score, level,
            verification_status: 'verified', source_exam_id: exam.id,
            source_result_id: result.id, updated_at: new Date().toISOString(),
          }, { onConflict: 'user_id, skill_id' });
        }
      }
    }

    await supabaseAdmin.from('academy_grading_logs').insert({
      attempt_id, graded_by: 'system', grading_version: '2.0', grading_status: 'success',
      total_questions: answers.length, earned_points: earnedPoints, percentage,
    });

    return NextResponse.json({
      success: true, passed, percentage,
      correct_answers: correctCount, incorrect_answers: incorrectCount,
      skipped_answers: skippedCount, total_questions: answers.length,
      result_id: result.id, credential_id: passed ? 'new' : null,
      time_spent_seconds: timeSpentSeconds, auto_submit,
    });

  } catch (error: any) {
    console.error('Submit assessment error:', error);
    return NextResponse.json({ error: error.message || 'Failed to submit' }, { status: 500 });
  }
}

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';
