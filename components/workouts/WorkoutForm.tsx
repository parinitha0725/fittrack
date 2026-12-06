'use client';
import React, { useState } from 'react';
import { Workout, WorkoutType } from '@/types';
import { Input, Textarea, Select } from '@/components/ui/FormFields';
import { Button } from '@/components/ui/Button';

const WORKOUT_TYPES: { value: WorkoutType; label: string }[] = [
  { value: 'Strength', label: 'Strength' },
  { value: 'Cardio', label: 'Cardio' },
  { value: 'Running', label: 'Running' },
  { value: 'Cycling', label: 'Cycling' },
  { value: 'Yoga', label: 'Yoga' },
  { value: 'Other', label: 'Other' },
];

interface WorkoutFormProps {
  initialData?: Partial<Workout>;
  onSubmit: (data: Omit<Workout, 'id' | 'createdAt' | 'updatedAt'>) => void;
  onCancel: () => void;
  submitLabel?: string;
}

interface FormErrors {
  name?: string;
  durationMinutes?: string;
  caloriesBurned?: string;
  date?: string;
  sets?: string;
  reps?: string;
}

export function WorkoutForm({ initialData, onSubmit, onCancel, submitLabel = 'Save Workout' }: WorkoutFormProps) {
  const today = new Date().toISOString().split('T')[0];

  const [form, setForm] = useState({
    name: initialData?.name ?? '',
    type: (initialData?.type ?? 'Strength') as WorkoutType,
    date: initialData?.date ?? today,
    durationMinutes: initialData?.durationMinutes?.toString() ?? '',
    sets: initialData?.sets?.toString() ?? '',
    reps: initialData?.reps?.toString() ?? '',
    caloriesBurned: initialData?.caloriesBurned?.toString() ?? '',
    notes: initialData?.notes ?? '',
    completed: initialData?.completed ?? false,
  });

  const [errors, setErrors] = useState<FormErrors>({});

  const validate = (): boolean => {
    const newErrors: FormErrors = {};
    if (!form.name.trim()) newErrors.name = 'Workout name is required.';
    if (!form.durationMinutes || isNaN(Number(form.durationMinutes)) || Number(form.durationMinutes) <= 0) {
      newErrors.durationMinutes = 'Enter a valid duration in minutes (> 0).';
    }
    if (!form.caloriesBurned || isNaN(Number(form.caloriesBurned)) || Number(form.caloriesBurned) < 0) {
      newErrors.caloriesBurned = 'Enter a valid calorie count (≥ 0).';
    }
    if (!form.date) newErrors.date = 'Date is required.';
    if (form.sets && (isNaN(Number(form.sets)) || Number(form.sets) < 0)) {
      newErrors.sets = 'Sets must be a non-negative number.';
    }
    if (form.reps && (isNaN(Number(form.reps)) || Number(form.reps) < 0)) {
      newErrors.reps = 'Reps must be a non-negative number.';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    onSubmit({
      name: form.name.trim(),
      type: form.type,
      date: form.date,
      durationMinutes: Number(form.durationMinutes),
      sets: form.sets ? Number(form.sets) : null,
      reps: form.reps ? Number(form.reps) : null,
      caloriesBurned: Number(form.caloriesBurned),
      notes: form.notes.trim(),
      completed: form.completed,
    });
  };

  const set = (field: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <Input
        label="Workout Name *"
        placeholder="e.g. Morning Run, Upper Body..."
        value={form.name}
        onChange={set('name')}
        error={errors.name}
      />
      <div className="grid grid-cols-2 gap-3">
        <Select
          label="Workout Type *"
          value={form.type}
          onChange={set('type')}
          options={WORKOUT_TYPES}
        />
        <Input
          label="Date *"
          type="date"
          value={form.date}
          onChange={set('date')}
          max={today}
          error={errors.date}
        />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Input
          label="Duration (minutes) *"
          type="number"
          min="1"
          max="999"
          placeholder="e.g. 45"
          value={form.durationMinutes}
          onChange={set('durationMinutes')}
          error={errors.durationMinutes}
        />
        <Input
          label="Calories Burned *"
          type="number"
          min="0"
          placeholder="e.g. 300"
          value={form.caloriesBurned}
          onChange={set('caloriesBurned')}
          error={errors.caloriesBurned}
        />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Input
          label="Sets (optional)"
          type="number"
          min="0"
          placeholder="e.g. 3"
          value={form.sets}
          onChange={set('sets')}
          error={errors.sets}
        />
        <Input
          label="Reps per Set (optional)"
          type="number"
          min="0"
          placeholder="e.g. 12"
          value={form.reps}
          onChange={set('reps')}
          error={errors.reps}
        />
      </div>
      <Textarea
        label="Notes (optional)"
        placeholder="How did it feel? Any personal records?"
        value={form.notes}
        onChange={set('notes')}
        rows={2}
      />
      <div className="flex items-center gap-2">
        <input
          id="completed"
          type="checkbox"
          checked={form.completed}
          onChange={(e) => setForm((prev) => ({ ...prev, completed: e.target.checked }))}
          className="w-4 h-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
        />
        <label htmlFor="completed" className="text-sm text-gray-700 dark:text-gray-300">
          Mark as completed
        </label>
      </div>
      <div className="flex gap-3 pt-2">
        <Button type="submit" className="flex-1">{submitLabel}</Button>
        <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
      </div>
    </form>
  );
}
