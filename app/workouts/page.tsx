'use client';
import React, { useState } from 'react';
import Link from 'next/link';
import { AppShell } from '@/components/layout/AppShell';
import { useFitTrack } from '@/context/FitTrackContext';
import { WorkoutCard } from '@/components/workouts/WorkoutCard';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { Select } from '@/components/ui/FormFields';
import { Dumbbell, Plus, Filter } from 'lucide-react';

const TYPE_OPTIONS = [
  { value: '', label: 'All Types' },
  { value: 'Strength', label: 'Strength' },
  { value: 'Cardio', label: 'Cardio' },
  { value: 'Running', label: 'Running' },
  { value: 'Cycling', label: 'Cycling' },
  { value: 'Yoga', label: 'Yoga' },
  { value: 'Other', label: 'Other' },
];

const STATUS_OPTIONS = [
  { value: '', label: 'All Status' },
  { value: 'completed', label: 'Completed' },
  { value: 'pending', label: 'Pending' },
];

export default function WorkoutsPage() {
  const { workouts } = useFitTrack();
  const [typeFilter, setTypeFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const filtered = workouts
    .filter((w) => !typeFilter || w.type === typeFilter)
    .filter((w) => {
      if (!statusFilter) return true;
      return statusFilter === 'completed' ? w.completed : !w.completed;
    })
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  return (
    <AppShell title="Workouts">
      <div className="max-w-4xl mx-auto space-y-5">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">My Workouts</h2>
            <p className="text-sm text-gray-500 dark:text-gray-400">{workouts.length} workouts logged</p>
          </div>
          <Link href="/workouts/new">
            <Button>
              <Plus size={16} />
              Add Workout
            </Button>
          </Link>
        </div>

        {/* Filters */}
        <div className="flex items-center gap-3 flex-wrap">
          <Filter size={16} className="text-gray-400 shrink-0" />
          <div className="w-40">
            <Select
              options={TYPE_OPTIONS}
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
            />
          </div>
          <div className="w-40">
            <Select
              options={STATUS_OPTIONS}
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            />
          </div>
          {(typeFilter || statusFilter) && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => { setTypeFilter(''); setStatusFilter(''); }}
            >
              Clear
            </Button>
          )}
        </div>

        {/* List */}
        {filtered.length > 0 ? (
          <div className="space-y-3">
            {filtered.map((w) => (
              <WorkoutCard key={w.id} workout={w} />
            ))}
          </div>
        ) : (
          <EmptyState
            icon={<Dumbbell size={48} />}
            title={workouts.length === 0 ? 'No workouts yet' : 'No workouts match your filters'}
            description={
              workouts.length === 0
                ? 'Add your first workout to start tracking your progress.'
                : 'Try adjusting your filters to see more workouts.'
            }
            action={
              workouts.length === 0 ? (
                <Link href="/workouts/new">
                  <Button>
                    <Plus size={16} />
                    Add Your First Workout
                  </Button>
                </Link>
              ) : (
                <Button variant="outline" onClick={() => { setTypeFilter(''); setStatusFilter(''); }}>
                  Clear Filters
                </Button>
              )
            }
          />
        )}
      </div>
    </AppShell>
  );
}
