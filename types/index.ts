export type WorkoutType = 'Strength' | 'Cardio' | 'Running' | 'Cycling' | 'Yoga' | 'Other';

export type GoalType = 'workoutCount' | 'durationMinutes' | 'caloriesBurned' | 'distanceKm';

export interface Workout {
  id: string;
  name: string;
  type: WorkoutType;
  date: string; // ISO date string YYYY-MM-DD
  durationMinutes: number;
  sets: number | null;
  reps: number | null;
  caloriesBurned: number;
  notes: string;
  completed: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Goal {
  id: string;
  title: string;
  type: GoalType;
  targetValue: number;
  currentValue: number;
  unit: string;
  deadline: string | null; // ISO date string
  completed: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface UserProfile {
  name: string;
  email: string;
  fitnessGoal: string;
  preferredWorkoutType: WorkoutType;
  weeklyWorkoutTarget: number;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

export interface WeeklyStats {
  weekLabel: string;
  workoutCount: number;
  totalMinutes: number;
  totalCalories: number;
}
