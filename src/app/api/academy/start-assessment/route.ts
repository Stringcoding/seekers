
// src/app/api/academy/start-assessment/route.ts

import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { supabaseAdmin } from '@/lib/supabase/admin';

// ============================================================
// HELPERS
// ============================================================

function shuffle<T>(items: T[]): T[] {
  const array = [...items];

  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));

    [array[i], array[j]] = [array[j], array[i]];
  }

  return array;
}

// ============================================================
// POST
// ============================================================

export async function POST(request: NextRequest) {
  try {
    // ========================================================
    // AUTHENTICATION
    // ========================================================

    const supabase = await createClient();

    const {
      data: { session },
      error: sessionError,
    } = await supabase.auth.getSession();

    if (sessionError) {
      console.error('Start assessment session error:', sessionError);

      return NextResponse.json(
        {
          success: false,
          error: 'Unable to verify your session.',
        },
        { status: 401 }
      );
    }

    const user = session?.user;

    if (!user) {
      return NextResponse.json(
        {
          success: false,
          error: 'Unauthorized',
        },
        { status: 401 }
      );
    }

    // ========================================================
    // REQUEST BODY
    // ========================================================

    let body: {
      exam_id?: string;
    };

    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        {
          success: false,
          error: 'Invalid request body.',
        },
        { status: 400 }
      );
    }

    const examId = body.exam_id?.trim();

    if (!examId) {
      return NextResponse.json(
        {
          success: false,
          error: 'Missing exam_id.',
        },
        { status: 400 }
      );
    }

    // ========================================================
    // GET EXAM
    // ========================================================

    const { data: exam, error: examError } = await supabaseAdmin
      .from('academy_exams')
      .select(`
        id,
        title,
        slug,
        description,
        question_count,
        duration_minutes,
        passing_percentage,
        max_attempts,
        randomize_questions,
        randomize_options,
        assessment_type,
        status,
        is_paid,
        price
      `)
      .eq('id', examId)
      .eq('status', 'published')
      .maybeSingle();

    if (examError) {
      console.error('Error fetching exam:', examError);

      return NextResponse.json(
        {
          success: false,
          error: 'Failed to load assessment.',
        },
        { status: 500 }
      );
    }

    if (!exam) {
      return NextResponse.json(
        {
          success: false,
          error: 'Exam not found or not published.',
        },
        { status: 404 }
      );
    }

    // ========================================================
    // DETERMINE WHETHER ASSESSMENT IS FREE
    // ========================================================

    const price = Number(exam.price ?? 0);

    const isFreeAssessment =
      exam.is_paid !== true || price <= 0;

    const isPaidAssessment = !isFreeAssessment;

    console.log('[START ASSESSMENT]', {
      examId,
      userId: user.id,
      title: exam.title,
      isPaid: exam.is_paid,
      price,
      isFreeAssessment,
      isPaidAssessment,
    });

    // ========================================================
    // CHECK ENTITLEMENT
    //
    // IMPORTANT:
    // FREE assessments DO NOT require an entitlement.
    // PAID assessments MUST have an active entitlement.
    // ========================================================

    let entitlement: {
      id: string;
      user_id: string;
      resource_type: string;
      resource_id: string;
      is_active: boolean;
      included_attempts: number | null;
      used_attempts: number | null;
      expires_at: string | null;
    } | null = null;

    if (isPaidAssessment) {
      const {
        data: paidEntitlement,
        error: entitlementError,
      } = await supabaseAdmin
        .from('academy_entitlements')
        .select(`
          id,
          user_id,
          resource_type,
          resource_id,
          is_active,
          included_attempts,
          used_attempts,
          expires_at
        `)
        .eq('user_id', user.id)
        .eq('resource_type', 'exam')
        .eq('resource_id', examId)
        .eq('is_active', true)
        .maybeSingle();

      if (entitlementError) {
        console.error(
          'Error fetching entitlement:',
          entitlementError
        );

        return NextResponse.json(
          {
            success: false,
            error: 'Unable to verify assessment access.',
          },
          { status: 500 }
        );
      }

      entitlement = paidEntitlement;

      // ------------------------------------------------------
      // PAID ASSESSMENT REQUIRES ENTITLEMENT
      // ------------------------------------------------------

      if (!entitlement) {
        return NextResponse.json(
          {
            success: false,
            error: 'You do not have access to this assessment.',
          },
          { status: 403 }
        );
      }

      // ------------------------------------------------------
      // ENTITLEMENT EXPIRATION
      // ------------------------------------------------------

      if (
        entitlement.expires_at &&
        new Date(entitlement.expires_at).getTime() <= Date.now()
      ) {
        return NextResponse.json(
          {
            success: false,
            error:
              'Your access to this assessment has expired.',
          },
          { status: 403 }
        );
      }

      // ------------------------------------------------------
      // ENTITLEMENT ATTEMPT LIMIT
      // ------------------------------------------------------

      const includedAttempts = Number(
        entitlement.included_attempts ?? 0
      );

      const usedAttempts = Number(
        entitlement.used_attempts ?? 0
      );

      if (
        includedAttempts > 0 &&
        usedAttempts >= includedAttempts
      ) {
        return NextResponse.json(
          {
            success: false,
            error:
              'You have used all attempts for this assessment.',
          },
          { status: 403 }
        );
      }
    }

    // ========================================================
    // GET EXISTING ATTEMPTS
    // ========================================================

    const {
      data: existingAttempts,
      error: attemptsError,
    } = await supabaseAdmin
      .from('academy_exam_attempts')
      .select(`
        id,
        attempt_number,
        status,
        started_at,
        expires_at,
        submitted_at
      `)
      .eq('user_id', user.id)
      .eq('exam_id', examId)
      .order('attempt_number', {
        ascending: false,
      });

    if (attemptsError) {
      console.error(
        'Error fetching existing attempts:',
        attemptsError
      );

      return NextResponse.json(
        {
          success: false,
          error:
            'Unable to check your existing attempts.',
        },
        { status: 500 }
      );
    }

    // ========================================================
    // HANDLE ACTIVE ATTEMPT
    // ========================================================

    const activeAttempt = existingAttempts?.find(
      (item) => item.status === 'in_progress'
    );

    if (activeAttempt) {
      const expiresAt = new Date(
        activeAttempt.expires_at
      );

      // ------------------------------------------------------
      // ACTIVE AND STILL VALID → RESUME
      // ------------------------------------------------------

      if (expiresAt.getTime() > Date.now()) {
        return NextResponse.json({
          success: true,
          attempt_id: activeAttempt.id,
          expires_at: activeAttempt.expires_at,
          duration_minutes: exam.duration_minutes,
          total_questions: exam.question_count ?? 0,
          is_resume: true,
        });
      }

      // ------------------------------------------------------
      // ACTIVE BUT EXPIRED → MARK EXPIRED
      // ------------------------------------------------------

      await supabaseAdmin
        .from('academy_exam_attempts')
        .update({
          status: 'expired',
        })
        .eq('id', activeAttempt.id)
        .eq('status', 'in_progress');
    }

    // ========================================================
    // CHECK EXAM MAX ATTEMPTS
    // ========================================================

    const completedAttemptCount = (
      existingAttempts || []
    ).filter(
      (attempt) =>
        attempt.status === 'submitted' ||
        attempt.status === 'graded' ||
        attempt.status === 'expired'
    ).length;

    if (
      exam.max_attempts > 0 &&
      completedAttemptCount >= exam.max_attempts
    ) {
      return NextResponse.json(
        {
          success: false,
          error:
            'You have reached the maximum number of attempts for this assessment.',
        },
        { status: 403 }
      );
    }

    // ========================================================
    // GET QUESTIONS FOR THIS EXAM
    // ========================================================

    const requestedQuestionCount =
      Number(exam.question_count) || 10;

    const {
      data: questionBank,
      error: questionsError,
    } = await supabaseAdmin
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
      .eq('exam_id', examId)
      .eq('status', 'published');

    if (questionsError) {
      console.error(
        'Error fetching exam questions:',
        questionsError
      );

      return NextResponse.json(
        {
          success: false,
          error:
            'Failed to load assessment questions.',
        },
        { status: 500 }
      );
    }

    if (
      !questionBank ||
      questionBank.length === 0
    ) {
      return NextResponse.json(
        {
          success: false,
          error:
            'No published questions are available for this assessment.',
        },
        { status: 404 }
      );
    }

    // ========================================================
    // RANDOMIZE / SELECT QUESTIONS
    // ========================================================

    let selectedQuestions = [...questionBank];

    if (exam.randomize_questions) {
      selectedQuestions = shuffle(
        selectedQuestions
      );
    }

    selectedQuestions = selectedQuestions.slice(
      0,
      Math.min(
        requestedQuestionCount,
        selectedQuestions.length
      )
    );

    if (selectedQuestions.length === 0) {
      return NextResponse.json(
        {
          success: false,
          error:
            'Unable to select questions for this assessment.',
        },
        { status: 404 }
      );
    }

    // ========================================================
    // RANDOMIZE OPTIONS
    // ========================================================

    const questionsForAttempt =
      selectedQuestions.map((question: any) => {
        let options = [
          ...(question.academy_question_options || []),
        ];

        if (exam.randomize_options) {
          options = shuffle(options);
        }

        return {
          ...question,
          academy_question_options: options,
        };
      });

    // ========================================================
    // DETERMINE ATTEMPT NUMBER
    // ========================================================

    const highestAttemptNumber = (
      existingAttempts || []
    ).reduce(
      (highest, attempt) =>
        Math.max(
          highest,
          Number(attempt.attempt_number || 0)
        ),
      0
    );

    const attemptNumber =
      highestAttemptNumber + 1;

    // ========================================================
    // CREATE ATTEMPT
    // ========================================================

    const durationMinutes =
      Number(exam.duration_minutes) || 60;

    const startedAt = new Date();

    const expiresAt = new Date(
      startedAt.getTime() +
        durationMinutes * 60 * 1000
    );

    const {
      data: attempt,
      error: attemptError,
    } = await supabaseAdmin
      .from('academy_exam_attempts')
      .insert({
        user_id: user.id,
        exam_id: examId,
        attempt_number: attemptNumber,
        started_at: startedAt.toISOString(),
        expires_at: expiresAt.toISOString(),
        status: 'in_progress',
      })
      .select(`
        id,
        user_id,
        exam_id,
        attempt_number,
        started_at,
        expires_at,
        submitted_at,
        status
      `)
      .single();

    if (attemptError || !attempt) {
      console.error(
        'Error creating attempt:',
        attemptError
      );

      return NextResponse.json(
        {
          success: false,
          error:
            'Failed to create assessment attempt.',
        },
        { status: 500 }
      );
    }

    // ========================================================
    // SAVE ATTEMPT QUESTIONS
    // ========================================================

    const attemptQuestions =
      questionsForAttempt.map(
        (question: any, index: number) => ({
          attempt_id: attempt.id,
          question_id: question.id,
          display_order: index + 1,
          points: question.points ?? 1,
        })
      );

    const {
      error: insertQuestionsError,
    } = await supabaseAdmin
      .from('academy_attempt_questions')
      .insert(attemptQuestions);

    if (insertQuestionsError) {
      console.error(
        'Error saving attempt questions:',
        insertQuestionsError
      );

      // Cleanup orphaned attempt.
      await supabaseAdmin
        .from('academy_exam_attempts')
        .delete()
        .eq('id', attempt.id);

      return NextResponse.json(
        {
          success: false,
          error:
            'Failed to prepare assessment questions.',
        },
        { status: 500 }
      );
    }

    // ========================================================
    // UPDATE ENTITLEMENT USAGE
    //
    // IMPORTANT:
    // FREE ASSESSMENTS HAVE NO ENTITLEMENT.
    // Therefore we only update entitlement usage
    // for PAID assessments.
    // ========================================================

    if (
      isPaidAssessment &&
      entitlement
    ) {
      const {
        data: latestEntitlement,
        error: latestEntitlementError,
      } = await supabaseAdmin
        .from('academy_entitlements')
        .select(
          'id, used_attempts, included_attempts'
        )
        .eq('id', entitlement.id)
        .maybeSingle();

      if (latestEntitlementError) {
        console.error(
          'Error refreshing entitlement:',
          latestEntitlementError
        );
      }

      if (!latestEntitlement) {
        // Entitlement disappeared between the
        // initial access check and attempt creation.
        await supabaseAdmin
          .from('academy_attempt_questions')
          .delete()
          .eq('attempt_id', attempt.id);

        await supabaseAdmin
          .from('academy_exam_attempts')
          .delete()
          .eq('id', attempt.id);

        return NextResponse.json(
          {
            success: false,
            error:
              'Your assessment access could not be verified.',
          },
          { status: 403 }
        );
      }

      const latestUsedAttempts =
        Number(
          latestEntitlement.used_attempts ?? 0
        );

      const latestIncludedAttempts =
        Number(
          latestEntitlement.included_attempts ?? 0
        );

      // ------------------------------------------------------
      // CONCURRENT ATTEMPT PROTECTION
      // ------------------------------------------------------

      if (
        latestIncludedAttempts > 0 &&
        latestUsedAttempts >=
          latestIncludedAttempts
      ) {
        await supabaseAdmin
          .from('academy_attempt_questions')
          .delete()
          .eq('attempt_id', attempt.id);

        await supabaseAdmin
          .from('academy_exam_attempts')
          .delete()
          .eq('id', attempt.id);

        return NextResponse.json(
          {
            success: false,
            error:
              'You have used all attempts for this assessment.',
          },
          { status: 403 }
        );
      }

      // ------------------------------------------------------
      // RESERVE ENTITLEMENT ATTEMPT
      // ------------------------------------------------------

      const {
        data: updatedEntitlement,
        error:
          updateEntitlementError,
      } = await supabaseAdmin
        .from('academy_entitlements')
        .update({
          used_attempts:
            latestUsedAttempts + 1,
          updated_at:
            new Date().toISOString(),
        })
        .eq('id', entitlement.id)
        .eq(
          'used_attempts',
          latestUsedAttempts
        )
        .select('id')
        .maybeSingle();

      if (
        updateEntitlementError ||
        !updatedEntitlement
      ) {
        console.error(
          'Error updating entitlement usage:',
          updateEntitlementError
        );

        // Roll back the attempt.
        await supabaseAdmin
          .from('academy_attempt_questions')
          .delete()
          .eq('attempt_id', attempt.id);

        await supabaseAdmin
          .from('academy_exam_attempts')
          .delete()
          .eq('id', attempt.id);

        return NextResponse.json(
          {
            success: false,
            error:
              'Failed to reserve your assessment attempt. Please try again.',
          },
          { status: 500 }
        );
      }
    }

    // ========================================================
    // FORMAT RESPONSE
    // ========================================================

    const formattedQuestions =
      questionsForAttempt.map(
        (question: any) => ({
          id: question.id,
          question_text:
            question.question_text,
          question_type:
            question.question_type,
          difficulty:
            question.difficulty,
          points: question.points,
          explanation:
            question.explanation,
          image_url:
            question.image_url,
          video_url:
            question.video_url,
          options:
            question.academy_question_options ||
            [],
        })
      );

    // ========================================================
    // RESPONSE
    // ========================================================

    return NextResponse.json({
      success: true,
      attempt_id: attempt.id,
      expires_at: attempt.expires_at,
      started_at: attempt.started_at,
      duration_minutes: durationMinutes,
      total_questions:
        formattedQuestions.length,
      questions: formattedQuestions,
      is_resume: false,
      is_free: isFreeAssessment,
    });
  } catch (error: unknown) {
    console.error(
      'Start assessment error:',
      error
    );

    const message =
      error instanceof Error
        ? error.message
        : 'Failed to start assessment.';

    return NextResponse.json(
      {
        success: false,
        error: message,
      },
      { status: 500 }
    );
  }
}

