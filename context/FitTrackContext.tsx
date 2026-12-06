'use client';
import React, { createContext, useContext, useCallback } from 'react';
import { Workout, Goal, UserProfile } from '@/types';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import { SEED_WORKOUTS, SEED_GOALS, DEFAULT_USER } from '@/lib/mockData';
import { generateId } from '@/lib/stats';

interface FitTrackContextValue {
  workouts: Workout[];
  goals: Goal[];
  profile: UserProfile;
  isLoaded: boolean;
  addWorkout: (w: Omit<Workout, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateWorkout: (id: string, updates: Partial<Workout>) => void;
  deleteWorkout: (id: string) => void;
  toggleWorkoutComplete: (id: string) => void;
  addGoal: (g: Omit<Goal, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateGoal: (id: string, updates: Partial<Goal>) => void;
  deleteGoal: (id: string) => void;
  toggleGoalComplete: (id: string) => void;
  updateProfile: (updates: Partial<UserProfile>) => void;
}

const FitTrackContext = createContext<FitTrackContextValue | null>(null);

export function FitTrackProvider({ children }: { children: React.ReactNode }) {
  const [workouts, setWorkouts, workoutsLoaded] = useLocalStorage<Workout[]>(
    'fittrack_workouts',
    SEED_WORKOUTS
  );
  const [goals, setGoals, goalsLoaded] = useLocalStorage<Goal[]>('fittrack_goals', SEED_GOALS);
  const [profile, setProfile, profileLoaded] = useLocalStorage<UserProfile>(
    'fittrack_profile',
    DEFAULT_USER
  );

  const isLoaded = workoutsLoaded && goalsLoaded && profileLoaded;

  const addWorkout = useCallback(
    (data: Omit<Workout, 'id' | 'createdAt' | 'updatedAt'>) => {
      const now = new Date().toISOString();
      const newWorkout: Workout = { ...data, id: generateId(), createdAt: now, updatedAt: now };
      setWorkouts((prev) => [newWorkout, ...prev]);
    },
    [setWorkouts]
  );

  const updateWorkout = useCallback(
    (id: string, updates: Partial<Workout>) => {
      setWorkouts((prev) =>
        prev.map((w) => (w.id === id ? { ...w, ...updates, updatedAt: new Date().toISOString() } : w))
      );
    },
    [setWorkouts]
  );

  const deleteWorkout = useCallback(
    (id: string) => {
      setWorkouts((prev) => prev.filter((w) => w.id !== id));
    },
    [setWorkouts]
  );

  const toggleWorkoutComplete = useCallback(
    (id: string) => {
      setWorkouts((prev) =>
        prev.map((w) =>
          w.id === id ? { ...w, completed: !w.completed, updatedAt: new Date().toISOString() } : w
        )
      );
    },
    [setWorkouts]
  );

  const addGoal = useCallback(
    (data: Omit<Goal, 'id' | 'createdAt' | 'updatedAt'>) => {
      const now = new Date().toISOString();
      const newGoal: Goal = { ...data, id: generateId(), createdAt: now, updatedAt: now };
      setGoals((prev) => [newGoal, ...prev]);
    },
    [setGoals]
  );

  const updateGoal = useCallback(
    (id: string, updates: Partial<Goal>) => {
      setGoals((prev) =>
        prev.map((g) => (g.id === id ? { ...g, ...updates, updatedAt: new Date().toISOString() } : g))
      );
    },
    [setGoals]
  );

  const deleteGoal = useCallback(
    (id: string) => {
      setGoals((prev) => prev.filter((g) => g.id !== id));
    },
    [setGoals]
  );

  const toggleGoalComplete = useCallback(
    (id: string) => {
      setGoals((prev) =>
        prev.map((g) =>
          g.id === id ? { ...g, completed: !g.completed, updatedAt: new Date().toISOString() } : g
        )
      );
    },
    [setGoals]
  );

  const updateProfile = useCallback(
    (updates: Partial<UserProfile>) => {
      setProfile((prev) => ({ ...prev, ...updates }));
    },
    [setProfile]
  );

  return (
    <FitTrackContext.Provider
      value={{
        workouts,
        goals,
        profile,
        isLoaded,
        addWorkout,
        updateWorkout,
        deleteWorkout,
        toggleWorkoutComplete,
        addGoal,
        updateGoal,
        deleteGoal,
        toggleGoalComplete,
        updateProfile,
      }}
    >
      {children}
    </FitTrackContext.Provider>
  );
}

export function useFitTrack() {
  const ctx = useContext(FitTrackContext);
  if (!ctx) throw new Error('useFitTrack must be used inside FitTrackProvider');
  return ctx;
}
