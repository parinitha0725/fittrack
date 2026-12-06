'use client';
import React, { useState } from 'react';
import { AppShell } from '@/components/layout/AppShell';
import { useFitTrack } from '@/context/FitTrackContext';
import { useTheme } from '@/context/ThemeContext';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import { Input } from '@/components/ui/FormFields';
import { Select } from '@/components/ui/FormFields';
import { Button } from '@/components/ui/Button';
import { UserProfile, WorkoutType } from '@/types';
import { UserCircle, Settings, Trash2, CheckCircle2 } from 'lucide-react';

const WORKOUT_TYPE_OPTIONS: { value: WorkoutType; label: string }[] = [
  { value: 'Strength', label: 'Strength' },
  { value: 'Cardio', label: 'Cardio' },
  { value: 'Running', label: 'Running' },
  { value: 'Cycling', label: 'Cycling' },
  { value: 'Yoga', label: 'Yoga' },
  { value: 'Other', label: 'Other' },
];

export default function ProfilePage() {
  const { profile, updateProfile, workouts, goals } = useFitTrack();
  const { isDark, toggleTheme } = useTheme();
  const [form, setForm] = useState<UserProfile>({ ...profile });
  const [saved, setSaved] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<keyof UserProfile, string>>>({});

  const set = (field: keyof UserProfile) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    setForm((prev) => ({ ...prev, [field]: field === 'weeklyWorkoutTarget' ? Number(e.target.value) : e.target.value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
    setSaved(false);
  };

  const validate = () => {
    const errs: Partial<Record<keyof UserProfile, string>> = {};
    if (!form.name.trim()) errs.name = 'Name is required.';
    if (!form.email.trim() || !/\S+@\S+\.\S+/.test(form.email)) errs.email = 'Enter a valid email.';
    if (!form.weeklyWorkoutTarget || form.weeklyWorkoutTarget < 1) errs.weeklyWorkoutTarget = 'Must be at least 1.';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSave = () => {
    if (!validate()) return;
    updateProfile(form);
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const resetData = () => {
    if (confirm('Reset all app data to default? This will replace your workouts and goals with sample data.')) {
      localStorage.removeItem('fittrack_workouts');
      localStorage.removeItem('fittrack_goals');
      localStorage.removeItem('fittrack_profile');
      window.location.reload();
    }
  };

  return (
    <AppShell title="Profile">
      <div className="max-w-2xl mx-auto space-y-5">
        <div>
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">Profile & Settings</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400">Manage your account and app preferences</p>
        </div>

        {/* Profile card */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <UserCircle size={18} className="text-blue-500" />
              <h3 className="font-semibold text-gray-800 dark:text-gray-100">Personal Information</h3>
            </div>
          </CardHeader>
          <CardBody className="space-y-4">
            {/* Avatar */}
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center text-white text-2xl font-bold">
                {form.name.charAt(0)}
              </div>
              <div>
                <p className="font-semibold text-gray-900 dark:text-white">{profile.name}</p>
                <p className="text-sm text-gray-500 dark:text-gray-400">{profile.email}</p>
              </div>
            </div>

            <Input
              label="Full Name"
              value={form.name}
              onChange={set('name')}
              error={errors.name}
              placeholder="Your name"
            />
            <Input
              label="Email"
              type="email"
              value={form.email}
              onChange={set('email')}
              error={errors.email}
              placeholder="you@example.com"
            />
            <Input
              label="Fitness Goal"
              value={form.fitnessGoal}
              onChange={set('fitnessGoal')}
              placeholder="e.g. Build strength and improve endurance"
            />
            <div className="grid grid-cols-2 gap-3">
              <Select
                label="Preferred Workout Type"
                value={form.preferredWorkoutType}
                onChange={set('preferredWorkoutType')}
                options={WORKOUT_TYPE_OPTIONS}
              />
              <Input
                label="Weekly Workout Target"
                type="number"
                min="1"
                max="14"
                value={form.weeklyWorkoutTarget.toString()}
                onChange={set('weeklyWorkoutTarget')}
                error={errors.weeklyWorkoutTarget}
              />
            </div>

            <div className="flex items-center gap-3 pt-1">
              <Button onClick={handleSave}>Save Changes</Button>
              {saved && (
                <span className="flex items-center gap-1 text-sm text-green-600 dark:text-green-400">
                  <CheckCircle2 size={15} /> Saved!
                </span>
              )}
            </div>
          </CardBody>
        </Card>

        {/* App settings */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Settings size={18} className="text-blue-500" />
              <h3 className="font-semibold text-gray-800 dark:text-gray-100">App Settings</h3>
            </div>
          </CardHeader>
          <CardBody className="space-y-4">
            {/* Dark mode toggle */}
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-800 dark:text-gray-100">Dark Mode</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">Switch between light and dark themes</p>
              </div>
              <button
                onClick={toggleTheme}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-1 ${isDark ? 'bg-blue-600' : 'bg-gray-300'}`}
              >
                <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${isDark ? 'translate-x-6' : 'translate-x-1'}`} />
              </button>
            </div>

            {/* Stats */}
            <div className="border-t border-gray-100 dark:border-gray-700 pt-4">
              <p className="text-sm font-medium text-gray-800 dark:text-gray-100 mb-3">Your Data</p>
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-3">
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">{workouts.length}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Workouts logged</p>
                </div>
                <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-3">
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">{goals.length}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Goals created</p>
                </div>
              </div>
            </div>
          </CardBody>
        </Card>

        {/* Danger zone */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Trash2 size={18} className="text-red-500" />
              <h3 className="font-semibold text-gray-800 dark:text-gray-100">Data Management</h3>
            </div>
          </CardHeader>
          <CardBody>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-800 dark:text-gray-100">Reset App Data</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">Restore default sample data. Cannot be undone.</p>
              </div>
              <Button variant="danger" size="sm" onClick={resetData}>
                Reset Data
              </Button>
            </div>
          </CardBody>
        </Card>
      </div>
    </AppShell>
  );
}
