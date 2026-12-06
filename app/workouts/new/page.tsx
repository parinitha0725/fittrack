'use client';
import React from 'react';
import { useRouter } from 'next/navigation';
import { AppShell } from '@/components/layout/AppShell';
import { WorkoutForm } from '@/components/workouts/WorkoutForm';
import { useFitTrack } from '@/context/FitTrackContext';
import { Card, CardBody } from '@/components/ui/Card';
import { Workout } from '@/types';

export default function NewWorkoutPage() {
  const router = useRouter();
  const { addWorkout } = useFitTrack();

  const handleSubmit = (data: Omit<Workout, 'id' | 'createdAt' | 'updatedAt'>) => {
    addWorkout(data);
    router.push('/workouts');
  };

  return (
    <AppShell title="Add Workout">
      <div className="max-w-xl mx-auto">
        <div className="mb-5">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">Log a New Workout</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Record the details of your workout session.
          </p>
        </div>
        <Card>
          <CardBody>
            <WorkoutForm
              onSubmit={handleSubmit}
              onCancel={() => router.push('/workouts')}
              submitLabel="Save Workout"
            />
          </CardBody>
        </Card>
      </div>
    </AppShell>
  );
}
