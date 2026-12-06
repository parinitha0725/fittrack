'use client';
import React, { useState } from 'react';
import { Goal } from '@/types';
import { Card, CardBody } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { GoalForm } from './GoalForm';
import { useFitTrack } from '@/context/FitTrackContext';
import { CheckCircle2, Edit2, Trash2, Calendar } from 'lucide-react';
import { getGoalProgress, formatDate } from '@/lib/stats';

interface GoalCardProps {
  goal: Goal;
}

const GOAL_TYPE_LABELS: Record<string, string> = {
  workoutCount: 'Workout Count',
  durationMinutes: 'Duration',
  caloriesBurned: 'Calories',
  distanceKm: 'Distance',
};

export function GoalCard({ goal: g }: GoalCardProps) {
  const { updateGoal, deleteGoal, toggleGoalComplete } = useFitTrack();
  const [editOpen, setEditOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const progress = getGoalProgress(g);
  const isOverdue = g.deadline && !g.completed && new Date(g.deadline) < new Date();

  return (
    <>
      <Card>
        <CardBody className="p-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap mb-1">
                <h3 className={`font-semibold text-sm ${g.completed ? 'line-through text-gray-400' : 'text-gray-900 dark:text-white'}`}>
                  {g.title}
                </h3>
                <Badge color={g.completed ? 'green' : isOverdue ? 'red' : 'blue'}>
                  {g.completed ? 'Completed' : isOverdue ? 'Overdue' : 'Active'}
                </Badge>
                <Badge color="gray">{GOAL_TYPE_LABELS[g.type]}</Badge>
              </div>

              <div className="mt-3">
                <ProgressBar
                  value={progress}
                  color={g.completed ? 'green' : progress >= 80 ? 'green' : progress >= 50 ? 'orange' : 'blue'}
                  size="md"
                  showLabel
                  label={`${g.currentValue} / ${g.targetValue} ${g.unit}`}
                />
              </div>

              {g.deadline && (
                <p className={`flex items-center gap-1 text-xs mt-2 ${isOverdue ? 'text-red-500' : 'text-gray-500 dark:text-gray-400'}`}>
                  <Calendar size={11} />
                  {isOverdue ? 'Overdue · ' : 'Due: '}
                  {formatDate(g.deadline)}
                </p>
              )}
            </div>

            {/* Actions */}
            <div className="flex items-center gap-1 shrink-0">
              <button
                onClick={() => toggleGoalComplete(g.id)}
                className={`p-1.5 rounded-lg transition-colors ${g.completed ? 'text-green-500 hover:bg-green-50 dark:hover:bg-green-900/20' : 'text-gray-400 hover:text-green-500 hover:bg-green-50 dark:hover:bg-green-900/20'}`}
                aria-label="Toggle complete"
                title={g.completed ? 'Mark incomplete' : 'Mark complete'}
              >
                <CheckCircle2 size={18} />
              </button>
              <button
                onClick={() => setEditOpen(true)}
                className="p-1.5 rounded-lg text-gray-400 hover:text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors"
                aria-label="Edit goal"
              >
                <Edit2 size={16} />
              </button>
              <button
                onClick={() => setConfirmDelete(true)}
                className="p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                aria-label="Delete goal"
              >
                <Trash2 size={16} />
              </button>
            </div>
          </div>
        </CardBody>
      </Card>

      <Modal isOpen={editOpen} onClose={() => setEditOpen(false)} title="Edit Goal">
        <GoalForm
          initialData={g}
          onSubmit={(data) => { updateGoal(g.id, data); setEditOpen(false); }}
          onCancel={() => setEditOpen(false)}
          submitLabel="Update Goal"
        />
      </Modal>

      <Modal isOpen={confirmDelete} onClose={() => setConfirmDelete(false)} title="Delete Goal" size="sm">
        <div className="space-y-4">
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Delete <strong>&quot;{g.title}&quot;</strong>? This cannot be undone.
          </p>
          <div className="flex gap-3">
            <Button variant="danger" onClick={() => { deleteGoal(g.id); setConfirmDelete(false); }} className="flex-1">Delete</Button>
            <Button variant="outline" onClick={() => setConfirmDelete(false)} className="flex-1">Cancel</Button>
          </div>
        </div>
      </Modal>
    </>
  );
}
