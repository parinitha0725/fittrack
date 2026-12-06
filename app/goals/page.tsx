'use client';
import React, { useState } from 'react';
import { AppShell } from '@/components/layout/AppShell';
import { useFitTrack } from '@/context/FitTrackContext';
import { GoalCard } from '@/components/goals/GoalCard';
import { GoalForm } from '@/components/goals/GoalForm';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { EmptyState } from '@/components/ui/EmptyState';
import { Card, CardBody } from '@/components/ui/Card';
import { Target, Plus, CheckCircle2 } from 'lucide-react';

export default function GoalsPage() {
  const { goals, addGoal } = useFitTrack();
  const [addOpen, setAddOpen] = useState(false);
  const [filter, setFilter] = useState<'all' | 'active' | 'completed'>('all');

  const filtered = goals.filter((g) => {
    if (filter === 'active') return !g.completed;
    if (filter === 'completed') return g.completed;
    return true;
  });

  const activeCount = goals.filter((g) => !g.completed).length;
  const completedCount = goals.filter((g) => g.completed).length;

  return (
    <AppShell title="Goals">
      <div className="max-w-3xl mx-auto space-y-5">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">Fitness Goals</h2>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {activeCount} active · {completedCount} completed
            </p>
          </div>
          <Button onClick={() => setAddOpen(true)}>
            <Plus size={16} />
            New Goal
          </Button>
        </div>

        {/* Summary cards */}
        <div className="grid grid-cols-2 gap-4">
          <Card>
            <CardBody className="flex items-center gap-3 py-3">
              <div className="p-2 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                <Target size={18} className="text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{activeCount}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">Active Goals</p>
              </div>
            </CardBody>
          </Card>
          <Card>
            <CardBody className="flex items-center gap-3 py-3">
              <div className="p-2 bg-green-50 dark:bg-green-900/20 rounded-lg">
                <CheckCircle2 size={18} className="text-green-600 dark:text-green-400" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{completedCount}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">Completed</p>
              </div>
            </CardBody>
          </Card>
        </div>

        {/* Filter tabs */}
        <div className="flex gap-1 bg-gray-100 dark:bg-gray-800 rounded-lg p-1 w-fit">
          {(['all', 'active', 'completed'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setFilter(tab)}
              className={`px-4 py-1.5 rounded-md text-sm font-medium capitalize transition-colors ${
                filter === tab
                  ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm'
                  : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Goal list */}
        {filtered.length > 0 ? (
          <div className="space-y-3">
            {filtered.map((g) => (
              <GoalCard key={g.id} goal={g} />
            ))}
          </div>
        ) : (
          <EmptyState
            icon={<Target size={48} />}
            title={goals.length === 0 ? "No goals yet" : "No goals in this category"}
            description={goals.length === 0 ? "Create a fitness goal to start tracking your progress toward it." : "Try switching to a different filter."}
            action={
              goals.length === 0 ? (
                <Button onClick={() => setAddOpen(true)}>
                  <Plus size={16} />
                  Create Your First Goal
                </Button>
              ) : undefined
            }
          />
        )}
      </div>

      <Modal isOpen={addOpen} onClose={() => setAddOpen(false)} title="Create New Goal">
        <GoalForm
          onSubmit={(data) => { addGoal(data); setAddOpen(false); }}
          onCancel={() => setAddOpen(false)}
        />
      </Modal>
    </AppShell>
  );
}
