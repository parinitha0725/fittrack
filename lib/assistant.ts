import { Workout, Goal } from '@/types';

function thisWeekWorkouts(workouts: Workout[]): Workout[] {
  const now = new Date();
  const weekStart = new Date(now);
  weekStart.setDate(weekStart.getDate() - weekStart.getDay());
  weekStart.setHours(0, 0, 0, 0);
  return workouts.filter((w) => new Date(w.date) >= weekStart);
}

function recentWorkouts(workouts: Workout[], n = 3): Workout[] {
  return [...workouts]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, n);
}

export function buildSystemPrompt(workouts: Workout[], goals: Goal[]): string {
  const week = thisWeekWorkouts(workouts);
  const recent = recentWorkouts(workouts);

  const weekSummary = `This week: ${week.length} workouts, ${week.reduce((s, w) => s + w.durationMinutes, 0)} minutes, ${week.reduce((s, w) => s + w.caloriesBurned, 0)} kcal burned.`;

  const recentList = recent
    .map((w) => `- ${w.name} (${w.type}) on ${w.date}: ${w.durationMinutes} min, ${w.caloriesBurned} kcal${w.completed ? ' ✓' : ''}`)
    .join('\n');

  const goalList = goals
    .map((g) => `- ${g.title}: ${g.currentValue}/${g.targetValue} ${g.unit} (${Math.round((g.currentValue / g.targetValue) * 100)}%)${g.completed ? ' [COMPLETED]' : ''}`)
    .join('\n');

  return `You are a helpful fitness assistant for the FitTrack app. Use only the data below to answer questions.

USER FITNESS DATA:
${weekSummary}
Total workouts ever logged: ${workouts.length}
Total calories burned ever: ${workouts.reduce((s, w) => s + w.caloriesBurned, 0)} kcal

RECENT WORKOUTS:
${recentList || 'None yet'}

GOALS:
${goalList || 'No goals set yet'}

Instructions:
- Answer concisely and encouragingly.
- If data is insufficient, offer a practical fitness tip.
- Keep responses to 2-4 sentences.`;
}

export function mockAssistantReply(message: string, workouts: Workout[], goals: Goal[]): string {
  const msg = message.toLowerCase();
  const week = thisWeekWorkouts(workouts);
  const recent = recentWorkouts(workouts);
  const totalCals = workouts.reduce((s, w) => s + w.caloriesBurned, 0);
  const weekCals = week.reduce((s, w) => s + w.caloriesBurned, 0);
  const weekMins = week.reduce((s, w) => s + w.durationMinutes, 0);
  const activeGoals = goals.filter((g) => !g.completed);

  if (msg.includes('how many workout') || msg.includes('workouts this week') || msg.includes('workouts did i')) {
    return `You completed ${week.length} workout${week.length !== 1 ? 's' : ''} this week, burning ${weekCals} kcal and exercising for ${weekMins} minutes. ${week.length >= 3 ? "That's great consistency — keep it up! 💪" : "Try to fit in a few more sessions to hit your weekly target!"}`;
  }

  if (msg.includes('calorie') || msg.includes('burned')) {
    return `This week you've burned ${weekCals} kcal across ${week.length} workouts. In total you've burned ${totalCals.toLocaleString()} kcal since you started tracking with FitTrack. ${weekCals > 1500 ? 'Excellent calorie burn this week! 🔥' : 'Adding one more session this week would really boost that number!'}`;
  }

  if (msg.includes('recent workout') || msg.includes('did i do') || msg.includes('last workout')) {
    if (recent.length === 0) return "You haven't logged any workouts yet. Add your first workout to get started!";
    const list = recent.map((w) => `${w.name} (${w.type}, ${w.durationMinutes} min)`).join(', ');
    return `Your most recent workouts were: ${list}. Keep that momentum going! 🏃`;
  }

  if (msg.includes('goal') || msg.includes('progress') || msg.includes('on track')) {
    if (activeGoals.length === 0) return "You have no active goals right now. Head to the Goals page to set one — it's a great way to stay motivated!";
    const g = activeGoals[0];
    const pct = Math.round((g.currentValue / g.targetValue) * 100);
    return `For your goal "${g.title}" you're at ${g.currentValue}/${g.targetValue} ${g.unit} (${pct}%). ${pct >= 80 ? "You're almost there! One more push! 🎯" : pct >= 50 ? "Solid progress — keep going! 💪" : "You're building momentum — every workout counts!"}`;
  }

  if (msg.includes('suggest') || msg.includes('what should i do') || msg.includes('today') || msg.includes('focus')) {
    const types = workouts.map((w) => w.type);
    const hasStrength = types.includes('Strength');
    const hasCardio = types.includes('Cardio') || types.includes('Running');
    if (!hasStrength) return "I'd suggest a Strength session today — focus on compound movements like squats, deadlifts, and bench press. Aim for 3-4 sets of 8-12 reps. 💪";
    if (!hasCardio) return "You could benefit from some Cardio today — a 30-minute run or cycling session would boost your cardiovascular fitness and burn extra calories. 🏃";
    return "You've got a good mix of workouts! Consider a 30-minute yoga or stretching session today for recovery. Active recovery is just as important as training. 🧘";
  }

  if (msg.includes('time') || msg.includes('duration') || msg.includes('minutes') || msg.includes('hour')) {
    return `This week you've exercised for a total of ${weekMins} minutes. Over your full tracking history you've logged ${workouts.reduce((s, w) => s + w.durationMinutes, 0)} minutes of exercise. ${weekMins >= 150 ? 'You hit the recommended 150 min/week — fantastic! ✅' : `You need ${150 - weekMins} more minutes this week to hit the 150-minute recommendation.`}`;
  }

  // Default
  const greetings = ['hi', 'hello', 'hey', 'good morning', 'good evening'];
  if (greetings.some((g) => msg.includes(g))) {
    return `Hi there! 👋 I'm your FitTrack AI assistant. You've logged ${workouts.length} workouts and burned ${totalCals.toLocaleString()} kcal in total. Ask me about your workouts, goals, calories, or get a workout suggestion!`;
  }

  return `I'm here to help with your fitness data! You've logged ${workouts.length} workouts in total with ${totalCals.toLocaleString()} kcal burned. Try asking me: "How many workouts did I do this week?", "How are my goals progressing?", or "What should I do today?"`;
}
