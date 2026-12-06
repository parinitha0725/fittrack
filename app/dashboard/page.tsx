'use client';
import React from 'react';
import Link from 'next/link';
import { AppShell } from '@/components/layout/AppShell';
import { useFitTrack } from '@/context/FitTrackContext';
import { StatCard } from '@/components/ui/StatCard';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import { Badge, workoutTypeColor } from '@/components/ui/Badge';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import {
  Dumbbell, Flame, Clock, Target, Plus, TrendingUp,
  Bot, CheckCircle2, Circle, Calendar,
} from 'lucide-react';
import {
  getTotalStats, getWeeklyStats, getRecentWorkouts,
  getTodayWorkouts, getGoalProgress, formatDuration, formatDate,
} from '@/lib/stats';

export default function DashboardPage() {
  const { workouts, goals, profile, isLoaded } = useFitTrack();

  if (!isLoaded) {
    return (
      <AppShell title="Dashboard">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
        </div>
      </AppShell>
    );
  }

  const total = getTotalStats(workouts);
  const weekly = getWeeklyStats(workouts);
  const recent = getRecentWorkouts(workouts, 5);
  const todayWorkouts = getTodayWorkouts(workouts);
  const activeGoals = goals.filter((g) => !g.completed);
  const primaryGoal = activeGoals[0];

  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'long', month: 'long', day: 'numeric',
  });

  return (
    <AppShell title="Dashboard">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Welcome */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
              Welcome back, {profile.name.split(' ')[0]}! 👋
            </h2>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">{today}</p>
          </div>
          <Link href="/workouts/new">
            <Button size="md">
              <Plus size={16} />
              Log Workout
            </Button>
          </Link>
        </div>

        {/* Stats grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            label="Total Workouts"
            value={total.completedWorkouts}
            subtext={`${total.totalWorkouts} logged`}
            icon={<Dumbbell size={20} />}
            color="blue"
          />
          <StatCard
            label="This Week"
            value={weekly.workoutCount}
            subtext={`of ${profile.weeklyWorkoutTarget} goal`}
            icon={<Calendar size={20} />}
            color="green"
          />
          <StatCard
            label="Total Duration"
            value={formatDuration(total.totalMinutes)}
            subtext="all time"
            icon={<Clock size={20} />}
            color="orange"
          />
          <StatCard
            label="Calories Burned"
            value={total.totalCalories.toLocaleString()}
            subtext="kcal all time"
            icon={<Flame size={20} />}
            color="purple"
          />
        </div>

        {/* Middle row */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Weekly progress */}
          <Card>
            <CardHeader>
              <h3 className="font-semibold text-gray-800 dark:text-gray-100">Weekly Progress</h3>
            </CardHeader>
            <CardBody className="space-y-4">
              <ProgressBar
                value={Math.min(100, (weekly.workoutCount / profile.weeklyWorkoutTarget) * 100)}
                color="blue"
                size="lg"
                showLabel
                label={`Workouts (${weekly.workoutCount}/${profile.weeklyWorkoutTarget})`}
              />
              <ProgressBar
                value={Math.min(100, (weekly.totalMinutes / 150) * 100)}
                color="green"
                size="lg"
                showLabel
                label={`Duration (${weekly.totalMinutes}/150 min)`}
              />
              <ProgressBar
                value={Math.min(100, (weekly.totalCalories / 2000) * 100)}
                color="orange"
                size="lg"
                showLabel
                label={`Calories (${weekly.totalCalories}/2000 kcal)`}
              />
            </CardBody>
          </Card>

          {/* Primary Goal */}
          <Card>
            <CardHeader>
              <h3 className="font-semibold text-gray-800 dark:text-gray-100 flex items-center gap-2">
                <Target size={16} className="text-blue-500" />
                Active Goal
              </h3>
            </CardHeader>
            <CardBody>
              {primaryGoal ? (
                <div className="space-y-3">
                  <p className="font-medium text-gray-800 dark:text-gray-100">{primaryGoal.title}</p>
                  <ProgressBar
                    value={getGoalProgress(primaryGoal)}
                    color="blue"
                    size="md"
                    showLabel
                    label={`${primaryGoal.currentValue} / ${primaryGoal.targetValue} ${primaryGoal.unit}`}
                  />
                  {primaryGoal.deadline && (
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      Due: {formatDate(primaryGoal.deadline)}
                    </p>
                  )}
                  <Link href="/goals">
                    <Button variant="outline" size="sm" className="w-full mt-2">
                      View All Goals
                    </Button>
                  </Link>
                </div>
              ) : (
                <div className="text-center py-4">
                  <Target size={32} className="mx-auto text-gray-300 dark:text-gray-600 mb-2" />
                  <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">No active goals</p>
                  <Link href="/goals">
                    <Button size="sm">Create a Goal</Button>
                  </Link>
                </div>
              )}
            </CardBody>
          </Card>

          {/* Today's workouts */}
          <Card>
            <CardHeader>
              <h3 className="font-semibold text-gray-800 dark:text-gray-100">Today&apos;s Activity</h3>
            </CardHeader>
            <CardBody>
              {todayWorkouts.length > 0 ? (
                <div className="space-y-2">
                  {todayWorkouts.map((w) => (
                    <div key={w.id} className="flex items-center gap-3 p-2 rounded-lg bg-gray-50 dark:bg-gray-700/50">
                      {w.completed ? (
                        <CheckCircle2 size={18} className="text-green-500 shrink-0" />
                      ) : (
                        <Circle size={18} className="text-gray-400 shrink-0" />
                      )}
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-gray-800 dark:text-gray-100 truncate">{w.name}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">{w.durationMinutes} min · {w.caloriesBurned} kcal</p>
                      </div>
                      <Badge color={workoutTypeColor[w.type]}>{w.type}</Badge>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-4">
                  <Dumbbell size={32} className="mx-auto text-gray-300 dark:text-gray-600 mb-2" />
                  <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">No workouts today</p>
                  <Link href="/workouts/new">
                    <Button size="sm">Add Workout</Button>
                  </Link>
                </div>
              )}
            </CardBody>
          </Card>
        </div>

        {/* Recent workouts */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-gray-800 dark:text-gray-100">Recent Workouts</h3>
              <Link href="/history" className="text-sm text-blue-600 dark:text-blue-400 hover:underline">
                View all
              </Link>
            </div>
          </CardHeader>
          <CardBody className="p-0">
            {recent.length > 0 ? (
              <div className="divide-y divide-gray-100 dark:divide-gray-700">
                {recent.map((w) => (
                  <div key={w.id} className="flex items-center gap-4 px-5 py-3">
                    <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                      w.completed ? 'bg-green-100 dark:bg-green-900/30 text-green-600' : 'bg-gray-100 dark:bg-gray-700 text-gray-500'
                    }`}>
                      {w.completed ? <CheckCircle2 size={18} /> : <Circle size={18} />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 dark:text-white truncate">{w.name}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">{formatDate(w.date)} · {formatDuration(w.durationMinutes)}</p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-sm text-gray-600 dark:text-gray-400 hidden sm:block">{w.caloriesBurned} kcal</span>
                      <Badge color={workoutTypeColor[w.type]}>{w.type}</Badge>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <EmptyState
                icon={<Dumbbell size={40} />}
                title="No workouts yet"
                description="Add your first workout to start tracking your progress."
                action={<Link href="/workouts/new"><Button>Add Workout</Button></Link>}
              />
            )}
          </CardBody>
        </Card>

        {/* Quick actions */}
        <Card>
          <CardBody>
            <h3 className="font-semibold text-gray-800 dark:text-gray-100 mb-3">Quick Actions</h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <Link href="/workouts/new">
                <Button variant="secondary" className="w-full flex-col h-16 gap-1">
                  <Plus size={20} />
                  <span className="text-xs">Log Workout</span>
                </Button>
              </Link>
              <Link href="/goals">
                <Button variant="secondary" className="w-full flex-col h-16 gap-1">
                  <Target size={20} />
                  <span className="text-xs">Create Goal</span>
                </Button>
              </Link>
              <Link href="/progress">
                <Button variant="secondary" className="w-full flex-col h-16 gap-1">
                  <TrendingUp size={20} />
                  <span className="text-xs">View Progress</span>
                </Button>
              </Link>
              <Link href="/assistant">
                <Button variant="secondary" className="w-full flex-col h-16 gap-1">
                  <Bot size={20} />
                  <span className="text-xs">AI Assistant</span>
                </Button>
              </Link>
            </div>
          </CardBody>
        </Card>
      </div>
    </AppShell>
  );
}
