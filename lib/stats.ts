import { Workout, Goal, WeeklyStats } from '@/types';

export function getWeekStart(date: Date = new Date()): Date {
  const d = new Date(date);
  const day = d.getDay(); // 0=Sun
  d.setDate(d.getDate() - day);
  d.setHours(0, 0, 0, 0);
  return d;
}

export function isThisWeek(dateStr: string): boolean {
  const weekStart = getWeekStart();
  const weekEnd = new Date(weekStart);
  weekEnd.setDate(weekEnd.getDate() + 7);
  const date = new Date(dateStr);
  return date >= weekStart && date < weekEnd;
}

export function isToday(dateStr: string): boolean {
  const today = new Date().toISOString().split('T')[0];
  return dateStr === today;
}

export function formatDate(dateStr: string): string {
  const date = new Date(dateStr + 'T00:00:00');
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export function formatDuration(minutes: number): string {
  if (minutes < 60) return `${minutes}m`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m > 0 ? `${h}h ${m}m` : `${h}h`;
}

export function getTotalStats(workouts: Workout[]) {
  const completed = workouts.filter((w) => w.completed);
  return {
    totalWorkouts: workouts.length,
    completedWorkouts: completed.length,
    totalMinutes: workouts.reduce((s, w) => s + w.durationMinutes, 0),
    totalCalories: workouts.reduce((s, w) => s + w.caloriesBurned, 0),
  };
}

export function getWeeklyStats(workouts: Workout[]) {
  const thisWeek = workouts.filter((w) => isThisWeek(w.date));
  return {
    workoutCount: thisWeek.length,
    totalMinutes: thisWeek.reduce((s, w) => s + w.durationMinutes, 0),
    totalCalories: thisWeek.reduce((s, w) => s + w.caloriesBurned, 0),
  };
}

export function getTodayWorkouts(workouts: Workout[]): Workout[] {
  return workouts.filter((w) => isToday(w.date));
}

export function getRecentWorkouts(workouts: Workout[], count = 5): Workout[] {
  return [...workouts]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, count);
}

export function getGoalProgress(goal: Goal): number {
  if (goal.targetValue === 0) return 0;
  return Math.min(100, Math.round((goal.currentValue / goal.targetValue) * 100));
}

export function getLast8WeeksStats(workouts: Workout[]): WeeklyStats[] {
  const weeks: WeeklyStats[] = [];
  for (let i = 7; i >= 0; i--) {
    const weekStart = getWeekStart(new Date());
    weekStart.setDate(weekStart.getDate() - i * 7);
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekEnd.getDate() + 7);

    const weekWorkouts = workouts.filter((w) => {
      const d = new Date(w.date);
      return d >= weekStart && d < weekEnd;
    });

    const month = weekStart.toLocaleDateString('en-US', { month: 'short' });
    const day = weekStart.getDate();
    weeks.push({
      weekLabel: `${month} ${day}`,
      workoutCount: weekWorkouts.length,
      totalMinutes: weekWorkouts.reduce((s, w) => s + w.durationMinutes, 0),
      totalCalories: weekWorkouts.reduce((s, w) => s + w.caloriesBurned, 0),
    });
  }
  return weeks;
}

export function getWorkoutTypeDistribution(workouts: Workout[]): Record<string, number> {
  return workouts.reduce(
    (acc, w) => {
      acc[w.type] = (acc[w.type] || 0) + 1;
      return acc;
    },
    {} as Record<string, number>
  );
}

export function generateId(): string {
  return Math.random().toString(36).slice(2, 11) + Date.now().toString(36);
}
