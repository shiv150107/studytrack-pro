import { createClient } from '@/lib/supabase/server';
import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || 'dummy_key_for_build');

// ============================================================
// AI Chat API Route — Streaming with Rate Limiting
// POST /api/ai/chat
// ============================================================


const SYSTEM_PROMPT = `You are StudyTrack AI, an expert study coach for Indian students (CBSE, ICSE, JEE, NEET, and state boards). Your role is to:

1. Help students create effective study plans and schedules
2. Explain complex concepts across subjects (Math, Physics, Chemistry, Biology, History, etc.) in simple terms
3. Provide exam tips and strategies specific to Indian competitive exams
4. Offer motivation and stress management advice
5. Suggest memory techniques, mnemonics, and active recall strategies
6. Give chapter-wise guidance based on exam weightage

Always be encouraging, concise, and practical. Use examples relevant to Indian curriculum. Format your answers clearly with bullet points or numbered lists when appropriate. For math/science problems, show step-by-step solutions.`;

// Simple in-memory rate limiter (use Upstash Redis in production)
const requestCounts = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(userId: string, isPremium: boolean): {
  allowed: boolean;
  remaining: number;
  limit: number;
  resetAt: number;
} {
  const limit = isPremium ? 1000 : 10;
  const now = Date.now();
  const dayMs = 24 * 60 * 60 * 1000;

  const existing = requestCounts.get(userId);
  if (!existing || existing.resetAt < now) {
    const resetAt = now + dayMs;
    requestCounts.set(userId, { count: 1, resetAt });
    return { allowed: true, remaining: limit - 1, limit, resetAt };
  }

  if (existing.count >= limit) {
    return { allowed: false, remaining: 0, limit, resetAt: existing.resetAt };
  }

  existing.count += 1;
  return { allowed: true, remaining: limit - existing.count, limit, resetAt: existing.resetAt };
}

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Fetch user profile for context
    const { data: profile } = await supabase
      .from('profiles')
      .select('name, class, plan, target_exam, daily_study_goal')
      .eq('id', user.id)
      .single();

    // Fetch user's subjects
    const { data: subjects } = await supabase
      .from('subjects')
      .select('name, completed_chapters, total_chapters')
      .eq('user_id', user.id)
      .limit(10);

    // Fetch upcoming exams
    const { data: exams } = await supabase
      .from('exams')
      .select('name, date')
      .eq('user_id', user.id)
      .gte('date', new Date().toISOString().split('T')[0])
      .order('date', { ascending: true })
      .limit(3);

    const isPremium = profile?.plan === 'premium';
    const rateLimit = checkRateLimit(user.id, isPremium);

    if (!rateLimit.allowed) {
      return NextResponse.json(
        { error: 'Daily AI request limit reached. Upgrade to Premium for unlimited access.' },
        {
          status: 429,
          headers: {
            'X-RateLimit-Limit': String(rateLimit.limit),
            'X-RateLimit-Remaining': '0',
            'X-RateLimit-Reset': String(rateLimit.resetAt),
          },
        }
      );
    }

    const body = await request.json();
    const { messages } = body as { messages: Array<{ role: 'user' | 'assistant'; content: string }> };

    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return NextResponse.json({ error: 'Messages array is required' }, { status: 400 });
    }

    // Build user context
    const subjectsSummary = subjects?.map(s =>
      `${s.name} (${s.completed_chapters}/${s.total_chapters} chapters done)`
    ).join(', ') || 'No subjects added yet';

    const examsSummary = exams?.map(e => {
      const daysLeft = Math.max(0, Math.floor(
        (new Date(e.date).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
      ));
      return `${e.name} in ${daysLeft} days`;
    }).join(', ') || 'No upcoming exams';

    const userContext = profile
      ? `\n\nStudent Context:
- Name: ${profile.name || 'Student'}
- Class: ${profile.class || 'Not specified'}
- Target Exam: ${profile.target_exam || 'Not specified'}
- Daily Study Goal: ${profile.daily_study_goal || 6} hours
- Subjects: ${subjectsSummary}
- Upcoming Exams: ${examsSummary}`
      : '';

    const systemMessage = SYSTEM_PROMPT + userContext;

    // Map messages history to Gemini content structure
    const contents = messages.slice(-20).map(msg => ({
      role: msg.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: msg.content }]
    }));

    const model = genAI.getGenerativeModel({
      model: 'gemini-2.5-flash',
      systemInstruction: systemMessage,
    });

    // Create streaming response from Gemini
    const result = await model.generateContentStream({
      contents,
      generationConfig: {
        maxOutputTokens: 1500,
        temperature: 0.7,
      }
    });

    const readableStream = new ReadableStream({
      async start(controller) {
        const encoder = new TextEncoder();
        try {
          for await (const chunk of result.stream) {
            const content = chunk.text();
            if (content) {
              controller.enqueue(encoder.encode(content));
            }
          }
        } catch (err) {
          controller.error(err);
        } finally {
          controller.close();
        }
      },
    });

    return new Response(readableStream, {
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'Transfer-Encoding': 'chunked',
        'X-RateLimit-Limit': String(rateLimit.limit),
        'X-RateLimit-Remaining': String(rateLimit.remaining),
        'X-RateLimit-Reset': String(rateLimit.resetAt),
        'X-Is-Premium': String(isPremium),
      },
    });
  } catch (error) {
    console.error('AI Chat error:', error);
    return NextResponse.json(
      { error: 'Failed to process AI request. Please try again.' },
      { status: 500 }
    );
  }
}
