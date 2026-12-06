'use client';
import React from 'react';
import { AppShell } from '@/components/layout/AppShell';
import { useFitTrack } from '@/context/FitTrackContext';
import { StatCard } from '@/components/ui/StatCard';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import {
  getTotalStats, getWeeklyStats, getLast8WeeksStats,
  getWorkoutTypeDistribution, formatDuration,
} from '@/lib/stats';
import { Dumbbell, Clock, Flame, Target, CheckCircle2, TrendingUp } from 'lucide-react';
import { WeeklyStats } from '@/types';

const DONUT_COLORS = ['#3b82f6', '#f97316', '#22c55e', '#14b8a6', '#a855f7', '#6b7280'];

function buildSlices(data: Record<string, number>) {
  const entries = Object.entries(data).sort((a, b) => b[1] - a[1]);
  const total = entries.reduce((s, [, v]) => s + v, 0);
  let angle = -90;
  return {
    total,
    slices: entries.map(([name, value], i) => {
      const sweep = (value / total) * 360;
      const start = angle;
      angle = angle + sweep;
      return { name, value, startAngle: start, sweep, color: DONUT_COLORS[i % DONUT_COLORS.length] };
    }),
  };
}

function BarChart({ data, valueKey, label, color = '#3b82f6' }: {
  data: WeeklyStats[];
  valueKey: keyof WeeklyStats;
  label: string;
  color?: string;
}) {
  const max = Math.max(...data.map((d) => Number(d[valueKey])), 1);
  return (
    <div>
      <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">{label}</p>
      <div className="flex items-end gap-1.5 h-32">
        {data.map((d, i) => {
          const val = Number(d[valueKey as keyof WeeklyStats]);
          const height = Math.round((val / max) * 100);
          return (
            <div key={i} className="flex-1 flex flex-col items-center gap-1 group">
              <div className="relative w-full flex items-end" style={{ height: '100px' }}>
                <div
                  className="w-full rounded-t-sm transition-all duration-500 relative"
                  style={{ height: `${height}%`, backgroundColor: color, opacity: val === 0 ? 0.2 : 0.85 }}
                >
                  {val > 0 && (
                    <div className="absolute -top-6 left-1/2 -translate-x-1/2 bg-gray-800 text-white text-xs px-1.5 py-0.5 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10">
                      {val}
                    </div>
                  )}
                </div>
              </div>
              <span className="text-xs text-gray-400 dark:text-gray-500 truncate w-full text-center">{d.weekLabel}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = (angleDeg * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

function DonutChart({ data }: { data: Record<string, number> }) {
  const { total, slices } = buildSlices(data);

  return (
    <div className="flex items-center gap-6 flex-wrap">
      <svg width={120} height={120} viewBox="0 0 120 120">
        {total === 0 ? (
          <circle cx={60} cy={60} r={44} fill="none" stroke="#e5e7eb" strokeWidth={16} />
        ) : (
          slices.map((s, i) => {
            if (s.sweep === 0) return null;
            const r = 44;
            const start = polarToCartesian(60, 60, r, s.startAngle);
            const end = polarToCartesian(60, 60, r, s.startAngle + s.sweep);
            const large = s.sweep > 180 ? 1 : 0;
            const d = `M 60 60 L ${start.x} ${start.y} A ${r} ${r} 0 ${large} 1 ${end.x} ${end.y} Z`;
            return <path key={i} d={d} fill={s.color} opacity={0.85} />;
          })
        )}
        <circle cx={60} cy={60} r={28} fill="white" className="dark:hidden" />
        <circle cx={60} cy={60} r={28} fill="#1f2937" className="hidden dark:block" />
        <text x={60} y={64} textAnchor="middle" fontSize={14} fontWeight="bold" fill="currentColor" className="text-gray-800 dark:text-white">
          {total}
        </text>
      </svg>
      <div className="space-y-1.5">
        {slices.map((s) => (
          <div key={s.name} className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-sm shrink-0" style={{ backgroundColor: s.color }} />
            <span className="text-sm text-gray-700 dark:text-gray-300">{s.name}</span>
            <span className="text-sm font-medium text-gray-900 dark:text-white ml-auto pl-4">{s.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function ProgressPage() {
  const { workouts, goals } = useFitTrack();

  const total = getTotalStats(workouts);
  const weekly = getWeeklyStats(workouts);
  const last8Weeks = getLast8WeeksStats(workouts);
  const typeDistrib = getWorkoutTypeDistribution(workouts);
  const completedGoals = goals.filter((g) => g.completed).length;
  const activeGoals = goals.filter((g) => !g.completed).length;

  return (
    <AppShell title="Progress">
      <div className="max-w-5xl mx-auto space-y-6">
        <div>
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">Progress Analytics</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400">Your fitness journey at a glance</p>
        </div>

        {/* All-time stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard label="Total Workouts" value={total.completedWorkouts} subtext="completed" icon={<Dumbbell size={20} />} color="blue" />
          <StatCard label="Total Duration" value={formatDuration(total.totalMinutes)} subtext="all time" icon={<Clock size={20} />} color="orange" />
          <StatCard label="Calories Burned" value={total.totalCalories.toLocaleString()} subtext="kcal all time" icon={<Flame size={20} />} color="purple" />
          <StatCard label="Goals Completed" value={completedGoals} subtext={`${activeGoals} active`} icon={<Target size={20} />} color="green" />
        </div>

        {/* This week */}
        <Card>
          <CardHeader>
            <h3 className="font-semibold text-gray-800 dark:text-gray-100">This Week</h3>
          </CardHeader>
          <CardBody>
            <div className="grid grid-cols-3 gap-4">
              <div className="text-center">
                <p className="text-3xl font-bold text-blue-600 dark:text-blue-400">{weekly.workoutCount}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Workouts</p>
              </div>
              <div className="text-center">
                <p className="text-3xl font-bold text-orange-600 dark:text-orange-400">{weekly.totalMinutes}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Minutes</p>
              </div>
              <div className="text-center">
                <p className="text-3xl font-bold text-purple-600 dark:text-purple-400">{weekly.totalCalories}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Calories</p>
              </div>
            </div>
          </CardBody>
        </Card>

        {/* Charts row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <Card>
            <CardHeader>
              <h3 className="font-semibold text-gray-800 dark:text-gray-100 flex items-center gap-2">
                <TrendingUp size={16} className="text-blue-500" />
                Workouts Per Week
              </h3>
            </CardHeader>
            <CardBody>
              <BarChart
                data={last8Weeks}
                valueKey="workoutCount"
                label="Last 8 weeks"
                color="#3b82f6"
              />
            </CardBody>
          </Card>

          <Card>
            <CardHeader>
              <h3 className="font-semibold text-gray-800 dark:text-gray-100 flex items-center gap-2">
                <Flame size={16} className="text-orange-500" />
                Calories Per Week
              </h3>
            </CardHeader>
            <CardBody>
              <BarChart
                data={last8Weeks}
                valueKey="totalCalories"
                label="Last 8 weeks"
                color="#f97316"
              />
            </CardBody>
          </Card>
        </div>

        {/* Distribution + Goals */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <Card>
            <CardHeader>
              <h3 className="font-semibold text-gray-800 dark:text-gray-100">Workout Type Distribution</h3>
            </CardHeader>
            <CardBody>
              {Object.keys(typeDistrib).length > 0 ? (
                <DonutChart data={typeDistrib} />
              ) : (
                <p className="text-sm text-gray-500 dark:text-gray-400 text-center py-8">No workouts to display</p>
              )}
            </CardBody>
          </Card>

          <Card>
            <CardHeader>
              <h3 className="font-semibold text-gray-800 dark:text-gray-100">Goals Overview</h3>
            </CardHeader>
            <CardBody>
              {goals.length > 0 ? (
                <div className="space-y-3">
                  {goals.slice(0, 5).map((g) => (
                    <div key={g.id} className="flex items-center gap-3">
                      <CheckCircle2 size={16} className={g.completed ? 'text-green-500' : 'text-gray-300 dark:text-gray-600'} />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-gray-800 dark:text-gray-100 truncate">{g.title}</p>
                      </div>
                      <Badge color={g.completed ? 'green' : 'blue'}>
                        {g.completed ? 'Done' : `${Math.min(100, Math.round((g.currentValue / g.targetValue) * 100))}%`}
                      </Badge>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-gray-500 dark:text-gray-400 text-center py-8">No goals set yet</p>
              )}
            </CardBody>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}
