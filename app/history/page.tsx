'use client';
import React, { useState } from 'react';
import { AppShell } from '@/components/layout/AppShell';
import { useFitTrack } from '@/context/FitTrackContext';
import { Badge, workoutTypeColor } from '@/components/ui/Badge';
import { Input, Select } from '@/components/ui/FormFields';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { Card, CardBody } from '@/components/ui/Card';
import { Modal } from '@/components/ui/Modal';
import { WorkoutForm } from '@/components/workouts/WorkoutForm';
import {
  Search, CheckCircle2, Circle, Clock, Flame, Edit2, Trash2, History,
} from 'lucide-react';
import { formatDate, formatDuration } from '@/lib/stats';
import { Workout } from '@/types';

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

function WorkoutRow({ workout: w }: { workout: Workout }) {
  const { updateWorkout, deleteWorkout, toggleWorkoutComplete } = useFitTrack();
  const [editOpen, setEditOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  return (
    <>
      <tr className="hover:bg-gray-50 dark:hover:bg-gray-700/40 transition-colors">
        <td className="px-4 py-3">
          <div className="flex items-center gap-2">
            <button onClick={() => toggleWorkoutComplete(w.id)} className="shrink-0 text-gray-400 hover:text-green-500 transition-colors">
              {w.completed ? <CheckCircle2 size={16} className="text-green-500" /> : <Circle size={16} />}
            </button>
            <div className="min-w-0">
              <p className={`text-sm font-medium truncate max-w-[180px] ${w.completed ? 'line-through text-gray-400' : 'text-gray-900 dark:text-white'}`}>{w.name}</p>
              {w.notes && <p className="text-xs text-gray-400 truncate max-w-[180px]">{w.notes}</p>}
            </div>
          </div>
        </td>
        <td className="px-4 py-3 hidden sm:table-cell">
          <Badge color={workoutTypeColor[w.type]}>{w.type}</Badge>
        </td>
        <td className="px-4 py-3 hidden md:table-cell">
          <span className="text-sm text-gray-600 dark:text-gray-400">{formatDate(w.date)}</span>
        </td>
        <td className="px-4 py-3 hidden lg:table-cell">
          <span className="flex items-center gap-1 text-sm text-gray-600 dark:text-gray-400">
            <Clock size={12} /> {formatDuration(w.durationMinutes)}
          </span>
        </td>
        <td className="px-4 py-3 hidden lg:table-cell">
          <span className="flex items-center gap-1 text-sm text-gray-600 dark:text-gray-400">
            <Flame size={12} /> {w.caloriesBurned}
          </span>
        </td>
        <td className="px-4 py-3">
          <div className="flex items-center gap-1">
            <button
              onClick={() => setEditOpen(true)}
              className="p-1.5 rounded text-gray-400 hover:text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors"
              aria-label="Edit"
            >
              <Edit2 size={14} />
            </button>
            <button
              onClick={() => setConfirmDelete(true)}
              className="p-1.5 rounded text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
              aria-label="Delete"
            >
              <Trash2 size={14} />
            </button>
          </div>
        </td>
      </tr>

      <Modal isOpen={editOpen} onClose={() => setEditOpen(false)} title="Edit Workout" size="lg">
        <WorkoutForm
          initialData={w}
          onSubmit={(data) => { updateWorkout(w.id, data); setEditOpen(false); }}
          onCancel={() => setEditOpen(false)}
          submitLabel="Update Workout"
        />
      </Modal>

      <Modal isOpen={confirmDelete} onClose={() => setConfirmDelete(false)} title="Delete Workout" size="sm">
        <div className="space-y-4">
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Delete <strong>&quot;{w.name}&quot;</strong>? This cannot be undone.
          </p>
          <div className="flex gap-3">
            <Button variant="danger" onClick={() => { deleteWorkout(w.id); setConfirmDelete(false); }} className="flex-1">Delete</Button>
            <Button variant="outline" onClick={() => setConfirmDelete(false)} className="flex-1">Cancel</Button>
          </div>
        </div>
      </Modal>
    </>
  );
}

export default function HistoryPage() {
  const { workouts } = useFitTrack();
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  const filtered = workouts
    .filter((w) => !search || w.name.toLowerCase().includes(search.toLowerCase()) || w.notes.toLowerCase().includes(search.toLowerCase()))
    .filter((w) => !typeFilter || w.type === typeFilter)
    .filter((w) => {
      if (!statusFilter) return true;
      return statusFilter === 'completed' ? w.completed : !w.completed;
    })
    .filter((w) => !dateFrom || w.date >= dateFrom)
    .filter((w) => !dateTo || w.date <= dateTo)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const hasFilters = search || typeFilter || statusFilter || dateFrom || dateTo;

  const clearFilters = () => {
    setSearch(''); setTypeFilter(''); setStatusFilter(''); setDateFrom(''); setDateTo('');
  };

  return (
    <AppShell title="Workout History">
      <div className="max-w-5xl mx-auto space-y-5">
        <div>
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">Workout History</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400">{workouts.length} total workouts</p>
        </div>

        {/* Filters */}
        <Card>
          <CardBody className="py-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end">
              <div className="sm:col-span-2 lg:col-span-1">
                <div className="relative">
                  <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search workouts..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="w-full pl-8 pr-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
              <Select options={TYPE_OPTIONS} value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} />
              <Select options={STATUS_OPTIONS} value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} />
              <Input type="date" label="" placeholder="From" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} />
              <div className="flex gap-2">
                <Input type="date" label="" placeholder="To" value={dateTo} onChange={(e) => setDateTo(e.target.value)} className="flex-1" />
                {hasFilters && (
                  <Button variant="ghost" size="sm" onClick={clearFilters} className="shrink-0">
                    Clear
                  </Button>
                )}
              </div>
            </div>
          </CardBody>
        </Card>

        {/* Table */}
        {filtered.length > 0 ? (
          <Card>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200 dark:border-gray-700">
                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Workout</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider hidden sm:table-cell">Type</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider hidden md:table-cell">Date</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider hidden lg:table-cell">Duration</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider hidden lg:table-cell">Calories</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                  {filtered.map((w) => (
                    <WorkoutRow key={w.id} workout={w} />
                  ))}
                </tbody>
              </table>
            </div>
            <div className="px-4 py-3 border-t border-gray-100 dark:border-gray-700 text-xs text-gray-500 dark:text-gray-400">
              Showing {filtered.length} of {workouts.length} workouts
            </div>
          </Card>
        ) : (
          <EmptyState
            icon={<History size={48} />}
            title={hasFilters ? 'No workouts match your search' : 'No workout history yet'}
            description={hasFilters ? 'Try adjusting your search or filters.' : 'Your completed workouts will appear here.'}
            action={hasFilters ? <Button variant="outline" onClick={clearFilters}>Clear Filters</Button> : undefined}
          />
        )}
      </div>
    </AppShell>
  );
}
