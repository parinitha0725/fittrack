'use client';
import React, { useState } from 'react';
import { Goal, GoalType } from '@/types';
import { Input, Select } from '@/components/ui/FormFields';
import { Button } from '@/components/ui/Button';

const GOAL_TYPES: { value: GoalType; label: string }[] = [
  { value: 'workoutCount', label: 'Workout Count' },
  { value: 'durationMinutes', label: 'Exercise Duration (minutes)' },
  { value: 'caloriesBurned', label: 'Calories Burned' },
  { value: 'distanceKm', label: 'Distance (km)' },
];

const UNIT_MAP: Record<GoalType, string> = {
  workoutCount: 'workouts',
  durationMinutes: 'minutes',
  caloriesBurned: 'kcal',
  distanceKm: 'km',
};

interface GoalFormProps {
  initialData?: Partial<Goal>;
  onSubmit: (data: Omit<Goal, 'id' | 'createdAt' | 'updatedAt'>) => void;
  onCancel: () => void;
  submitLabel?: string;
}

interface FormErrors {
  title?: string;
  targetValue?: string;
  currentValue?: string;
}

export function GoalForm({ initialData, onSubmit, onCancel, submitLabel = 'Save Goal' }: GoalFormProps) {
  const [form, setForm] = useState({
    title: initialData?.title ?? '',
    type: (initialData?.type ?? 'workoutCount') as GoalType,
    targetValue: initialData?.targetValue?.toString() ?? '',
    currentValue: initialData?.currentValue?.toString() ?? '0',
    deadline: initialData?.deadline ?? '',
    completed: initialData?.completed ?? false,
  });
  const [errors, setErrors] = useState<FormErrors>({});

  const validate = (): boolean => {
    const errs: FormErrors = {};
    if (!form.title.trim()) errs.title = 'Goal title is required.';
    if (!form.targetValue || isNaN(Number(form.targetValue)) || Number(form.targetValue) <= 0) {
      errs.targetValue = 'Enter a valid target value (> 0).';
    }
    if (form.currentValue && (isNaN(Number(form.currentValue)) || Number(form.currentValue) < 0)) {
      errs.currentValue = 'Current value must be ≥ 0.';
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    onSubmit({
      title: form.title.trim(),
      type: form.type,
      targetValue: Number(form.targetValue),
      currentValue: Number(form.currentValue) || 0,
      unit: UNIT_MAP[form.type],
      deadline: form.deadline || null,
      completed: form.completed,
    });
  };

  const set = (field: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setForm((prev) => {
      const updated = { ...prev, [field]: e.target.value };
      // Auto-update unit when type changes
      return updated;
    });
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <Input
        label="Goal Title *"
        placeholder="e.g. Complete 5 workouts per week"
        value={form.title}
        onChange={set('title')}
        error={errors.title}
      />
      <Select
        label="Goal Type *"
        value={form.type}
        onChange={set('type')}
        options={GOAL_TYPES}
      />
      <div className="grid grid-cols-2 gap-3">
        <Input
          label={`Target (${UNIT_MAP[form.type]}) *`}
          type="number"
          min="1"
          placeholder="e.g. 5"
          value={form.targetValue}
          onChange={set('targetValue')}
          error={errors.targetValue}
        />
        <Input
          label={`Current (${UNIT_MAP[form.type]})`}
          type="number"
          min="0"
          placeholder="0"
          value={form.currentValue}
          onChange={set('currentValue')}
          error={errors.currentValue}
        />
      </div>
      <Input
        label="Deadline (optional)"
        type="date"
        value={form.deadline}
        onChange={set('deadline')}
      />
      <div className="flex items-center gap-2">
        <input
          id="goal-completed"
          type="checkbox"
          checked={form.completed}
          onChange={(e) => setForm((prev) => ({ ...prev, completed: e.target.checked }))}
          className="w-4 h-4 text-blue-600 rounded border-gray-300"
        />
        <label htmlFor="goal-completed" className="text-sm text-gray-700 dark:text-gray-300">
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
