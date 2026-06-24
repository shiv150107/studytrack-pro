import { createClient } from '@/lib/supabase/server';
import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';

// ============================================================
// AI Doubt Solver API Route
// POST /api/ai/doubt
// ============================================================

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || 'dummy_key_for_build');

interface DoubtRequest {
  question: string;
  subject: string;
  class?: string;
  context?: string; // Additional context e.g., chapter name
}

interface DoubtResponse {
  explanation: string;
  steps: string[];
  keyPoints: string[];
  relatedConcepts: string[];
  difficulty: 'easy' | 'medium' | 'hard';
  estimatedTime: string;
}

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body: DoubtRequest = await request.json();
    const { question, subject, class: studentClass = '10th', context = '' } = body;

    if (!question || !subject) {
      return NextResponse.json(
        { error: 'question and subject are required' },
        { status: 400 }
      );
    }

    if (question.trim().length < 5) {
      return NextResponse.json(
        { error: 'Question is too short. Please provide more details.' },
        { status: 400 }
      );
    }

    const systemPrompt = `You are an expert tutor for Indian students (CBSE/ICSE curriculum). You excel at explaining concepts clearly with step-by-step solutions. 

When solving doubts:
1. Give a clear, concise main explanation first
2. Break down solutions into numbered steps
3. Highlight key concepts and formulas
4. Relate to the Indian curriculum and exam patterns
5. Use simple language appropriate for the student's class level

Always return a valid JSON object with this exact structure:
{
  "explanation": "Main explanation paragraph",
  "steps": ["Step 1: ...", "Step 2: ...", "Step 3: ..."],
  "keyPoints": ["Key point 1", "Key point 2"],
  "relatedConcepts": ["Related concept 1", "Related concept 2"],
  "difficulty": "easy|medium|hard",
  "estimatedTime": "X minutes to understand"
}`;

    const userPrompt = `Subject: ${subject}
Class: ${studentClass}
${context ? `Chapter/Topic: ${context}` : ''}

Student's Doubt: ${question}

Please solve this doubt thoroughly with step-by-step explanation.`;

    const model = genAI.getGenerativeModel({
      model: 'gemini-2.5-flash',
      systemInstruction: systemPrompt,
    });

    const completion = await model.generateContent({
      contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
      generationConfig: {
        responseMimeType: 'application/json',
        maxOutputTokens: 1500,
        temperature: 0.4,
      }
    });

    const rawContent = completion.response.text() || '{}';

    let doubtResponse: DoubtResponse;
    try {
      const parsed = JSON.parse(rawContent);
      doubtResponse = {
        explanation: parsed.explanation || 'Could not generate explanation.',
        steps: parsed.steps || [],
        keyPoints: parsed.keyPoints || [],
        relatedConcepts: parsed.relatedConcepts || [],
        difficulty: parsed.difficulty || 'medium',
        estimatedTime: parsed.estimatedTime || '5-10 minutes',
      };
    } catch {
      doubtResponse = {
        explanation: rawContent,
        steps: [],
        keyPoints: [],
        relatedConcepts: [],
        difficulty: 'medium',
        estimatedTime: '5-10 minutes',
      };
    }

    // Log the doubt for analytics (optional)
    try {
      await supabase.from('ai_doubt_logs').insert({
        user_id: user.id,
        subject,
        question: question.substring(0, 500),
        class: studentClass,
        created_at: new Date().toISOString(),
      });
    } catch {
      // Silently fail if table doesn't exist or insert fails
    }

    return NextResponse.json({
      success: true,
      data: doubtResponse,
      meta: {
        subject,
        class: studentClass,
        question,
        solvedAt: new Date().toISOString(),
      },
    });
  } catch (error) {
    console.error('AI Doubt Solver error:', error);
    return NextResponse.json(
      { error: 'Failed to solve doubt. Please try again.' },
      { status: 500 }
    );
  }
}
