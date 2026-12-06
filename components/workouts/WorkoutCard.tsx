'use client';
import React, { useState } from 'react';
import { Workout } from '@/types';
import { Card, CardBody } from '@/components/ui/Card';
import { Badge, workoutTypeColor } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { WorkoutForm } from './WorkoutForm';
import { useFitTrack } from '@/context/FitTrackContext';
import {
  CheckCircle2, Circle, Edit2, Trash2, Clock, Flame,
  MoreVertical, Layers, RefreshCw,
} from 'lucide-react';
import { formatDate, formatDuration } from '@/lib/stats';

interface WorkoutCardProps {
  workout: Workout;
}

export function WorkoutCard({ workout: w }: WorkoutCardProps) {
  const { updateWorkout, deleteWorkout, toggleWorkoutComplete } = useFitTrack();
  const [editOpen, setEditOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const handleEdit = (data: Omit<Workout, 'id' | 'createdAt' | 'updatedAt'>) => {
    updateWorkout(w.id, data);
    setEditOpen(false);
  };

  const handleDelete = () => {
    deleteWorkout(w.id);
    setConfirmDelete(false);
  };

  return (
    <>
      <Card>
        <CardBody className="p-4">
          <div className="flex items-start gap-3">
            {/* Complete toggle */}
            <button
              onClick={() => toggleWorkoutComplete(w.id)}
              className="mt-0.5 shrink-0 text-gray-400 hover:text-green-500 transition-colors"
              aria-label={w.completed ? 'Mark incomplete' : 'Mark complete'}
            >
              {w.completed ? (
                <CheckCircle2 size={22} className="text-green-500" />
              ) : (
                <Circle size={22} />
              )}
            </button>

            {/* Main info */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className={`font-semibold text-gray-900 dark:text-white text-sm ${w.completed ? 'line-through text-gray-400 dark:text-gray-500' : ''}`}>
                  {w.name}
                </h3>
                <Badge color={workoutTypeColor[w.type]}>{w.type}</Badge>
                {w.completed && (
                  <Badge color="green">Done</Badge>
                )}
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{formatDate(w.date)}</p>
              <div className="flex items-center gap-4 mt-2 flex-wrap">
                <span className="flex items-center gap-1 text-xs text-gray-600 dark:text-gray-400">
                  <Clock size={12} /> {formatDuration(w.durationMinutes)}
                </span>
                <span className="flex items-center gap-1 text-xs text-gray-600 dark:text-gray-400">
                  <Flame size={12} /> {w.caloriesBurned} kcal
                </span>
                {w.sets && (
                  <span className="flex items-center gap-1 text-xs text-gray-600 dark:text-gray-400">
                    <Layers size={12} /> {w.sets} sets
                  </span>
                )}
                {w.reps && (
                  <span className="flex items-center gap-1 text-xs text-gray-600 dark:text-gray-400">
                    <RefreshCw size={12} /> {w.reps} reps
                  </span>
                )}
              </div>
              {w.notes && (
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1.5 italic truncate">{w.notes}</p>
              )}
            </div>

            {/* Actions */}
            <div className="relative shrink-0">
              <button
                onClick={() => setMenuOpen((o) => !o)}
                className="p-1.5 rounded-lg text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                aria-label="More options"
              >
                <MoreVertical size={16} />
              </button>
              {menuOpen && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setMenuOpen(false)} />
                  <div className="absolute right-0 mt-1 w-36 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 shadow-lg z-20 py-1">
                    <button
                      onClick={() => { setMenuOpen(false); setEditOpen(true); }}
                      className="w-full flex items-center gap-2 px-3 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                    >
                      <Edit2 size={14} /> Edit
                    </button>
                    <button
                      onClick={() => { setMenuOpen(false); toggleWorkoutComplete(w.id); }}
                      className="w-full flex items-center gap-2 px-3 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                    >
                      <CheckCircle2 size={14} /> {w.completed ? 'Mark Incomplete' : 'Mark Complete'}
                    </button>
                    <button
                      onClick={() => { setMenuOpen(false); setConfirmDelete(true); }}
                      className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20"
                    >
                      <Trash2 size={14} /> Delete
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </CardBody>
      </Card>

      {/* Edit Modal */}
      <Modal isOpen={editOpen} onClose={() => setEditOpen(false)} title="Edit Workout" size="lg">
        <WorkoutForm
          initialData={w}
          onSubmit={handleEdit}
          onCancel={() => setEditOpen(false)}
          submitLabel="Update Workout"
        />
      </Modal>

      {/* Delete Confirm */}
      <Modal isOpen={confirmDelete} onClose={() => setConfirmDelete(false)} title="Delete Workout" size="sm">
        <div className="space-y-4">
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Are you sure you want to delete <strong>&quot;{w.name}&quot;</strong>? This action cannot be undone.
          </p>
          <div className="flex gap-3">
            <Button variant="danger" onClick={handleDelete} className="flex-1">Delete</Button>
            <Button variant="outline" onClick={() => setConfirmDelete(false)} className="flex-1">Cancel</Button>
          </div>
        </div>
      </Modal>
    </>
  );
}
