import { createClient } from '@/lib/supabase/server';
import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { generateStudySchedule } from '@/lib/utils';
import { AIStudyPlan } from '@/types';

// ============================================================
// AI Study Planner API Route
// POST /api/ai/planner
// ============================================================

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || 'dummy_key_for_build');

interface PlannerRequest {
  examDate: string; // ISO date
  subjects: Array<{
    name: string;
    chapters: Array<{
      name: string;
      status: 'not_started' | 'in_progress' | 'completed';
      difficulty: 'easy' | 'medium' | 'hard';
    }>;
  }>;
  dailyHours: number;
  examName?: string;
}

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body: PlannerRequest = await request.json();
    const { examDate, subjects, dailyHours, examName = 'Upcoming Exam' } = body;

    if (!examDate || !subjects || !dailyHours) {
      return NextResponse.json(
        { error: 'examDate, subjects, and dailyHours are required' },
        { status: 400 }
      );
    }

    const examDateObj = new Date(examDate);
    if (isNaN(examDateObj.getTime())) {
      return NextResponse.json({ error: 'Invalid exam date' }, { status: 400 });
    }

    // Generate base schedule using algorithmic approach
    const baseSchedule = generateStudySchedule({
      subjects,
      examDate: examDateObj,
      dailyHours,
    });

    // Build a concise prompt for AI enhancement
    const pendingChapters = subjects.flatMap(s =>
      s.chapters
        .filter(c => c.status !== 'completed')
        .map(c => `${s.name}: ${c.name} (${c.difficulty})`)
    );

    const daysLeft = baseSchedule.daysLeft;
    const totalPending = pendingChapters.length;

    const prompt = `You are a study planner AI. Create a detailed study plan for an Indian student.

Exam: ${examName}
Exam Date: ${examDate}
Days Left: ${daysLeft}
Daily Study Hours: ${dailyHours}
Total Pending Chapters: ${totalPending}

Pending Chapters:
${pendingChapters.slice(0, 30).join('\n')}

Create a structured JSON study plan with:
1. dailySchedule: Array of {date (YYYY-MM-DD), sessions: [{subjectName, chapterName, duration (minutes), priority (high/medium/low)}]}
   - Cover the next ${Math.min(daysLeft, 14)} days
   - ${dailyHours} hours per day total
   - Alternate subjects to avoid fatigue
   - Hard chapters in morning, easy in evening
   
2. weeklyOverview: Array of {week (number), focus (array of subject names), targetHours (number)}
   - Cover all ${Math.ceil(daysLeft / 7)} weeks until exam
   
3. revisionTimetable: Array of {chapterName, subjectName, suggestedDates (array of YYYY-MM-DD)}
   - Use spaced repetition: review after 1 day, 3 days, 1 week
   - Focus on high-weightage/hard chapters

Return ONLY valid JSON, no markdown fences.`;

    const model = genAI.getGenerativeModel({
      model: 'gemini-2.5-flash',
      systemInstruction: 'You are a study planning expert. Always return valid JSON only.',
    });

    const completion = await model.generateContent({
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig: {
        responseMimeType: 'application/json',
        maxOutputTokens: 3000,
        temperature: 0.3,
      }
    });

    const rawContent = completion.response.text() || '{}';

    let aiPlan: AIStudyPlan;
    try {
      const parsed = JSON.parse(rawContent);
      aiPlan = {
        dailySchedule: parsed.dailySchedule || [],
        weeklyOverview: parsed.weeklyOverview || [],
        revisionTimetable: parsed.revisionTimetable || [],
      };
    } catch {
      // Fallback to algorithmic plan if AI fails
      aiPlan = buildFallbackPlan(baseSchedule, subjects, dailyHours);
    }

    return NextResponse.json({
      plan: aiPlan,
      meta: {
        daysLeft,
        totalChapters: totalPending,
        dailyHours,
        examName,
        examDate,
      },
    });
  } catch (error) {
    console.error('AI Planner error:', error);
    return NextResponse.json(
      { error: 'Failed to generate study plan. Please try again.' },
      { status: 500 }
    );
  }
}

function buildFallbackPlan(
  baseSchedule: ReturnType<typeof generateStudySchedule>,
  subjects: PlannerRequest['subjects'],
  dailyHours: number
): AIStudyPlan {
  const dailySchedule = baseSchedule.schedule.map(day => ({
    date: day.date,
    sessions: day.chapters.map(ch => ({
      subjectName: ch.subjectName,
      chapterName: ch.name,
      duration: Math.floor((dailyHours * 60) / Math.max(day.chapters.length, 1)),
      priority: ch.difficulty === 'hard' ? 'high' as const
        : ch.difficulty === 'medium' ? 'medium' as const
        : 'low' as const,
    })),
  }));

  const weeklyOverview = Array.from(
    { length: Math.ceil(baseSchedule.daysLeft / 7) },
    (_, i) => ({
      week: i + 1,
      focus: subjects.map(s => s.name),
      targetHours: dailyHours * 7,
    })
  );

  const revisionTimetable = subjects.flatMap(s =>
    s.chapters
      .filter(c => c.difficulty === 'hard')
      .slice(0, 3)
      .map(c => {
        const base = new Date();
        return {
          chapterName: c.name,
          subjectName: s.name,
          suggestedDates: [1, 4, 11].map(offset => {
            const d = new Date(base);
            d.setDate(d.getDate() + offset);
            return d.toISOString().split('T')[0];
          }),
        };
      })
  );

  return { dailySchedule, weeklyOverview, revisionTimetable };
}
