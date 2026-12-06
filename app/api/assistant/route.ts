import { NextRequest, NextResponse } from 'next/server';
import { mockAssistantReply } from '@/lib/assistant';
import { Workout, Goal } from '@/types';

export async function POST(req: NextRequest) {
  try {
    const { message, workouts, goals } = (await req.json()) as {
      message: string;
      workouts: Workout[];
      goals: Goal[];
    };

    if (!message || typeof message !== 'string') {
      return NextResponse.json({ error: 'Message is required.' }, { status: 400 });
    }

    // Use mock assistant (no API key required)
    const reply = mockAssistantReply(message, workouts ?? [], goals ?? []);
    return NextResponse.json({ reply });
  } catch {
    return NextResponse.json({ error: 'Something went wrong. Please try again.' }, { status: 500 });
  }
}
