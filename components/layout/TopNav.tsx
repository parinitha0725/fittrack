'use client';
import React from 'react';
import { Menu, Moon, Sun, Bell } from 'lucide-react';
import { useTheme } from '@/context/ThemeContext';
import { useFitTrack } from '@/context/FitTrackContext';

interface TopNavProps {
  onMenuClick: () => void;
  title: string;
}

export function TopNav({ onMenuClick, title }: TopNavProps) {
  const { isDark, toggleTheme } = useTheme();
  const { profile } = useFitTrack();

  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

  return (
    <header className="sticky top-0 z-20 bg-white/95 dark:bg-gray-900/95 backdrop-blur border-b border-gray-200 dark:border-gray-700 px-4 sm:px-6 py-3">
      <div className="flex items-center justify-between gap-4">
        {/* Left */}
        <div className="flex items-center gap-3">
          <button
            onClick={onMenuClick}
            className="lg:hidden p-2 rounded-lg text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
            aria-label="Open menu"
          >
            <Menu size={20} />
          </button>
          <div>
            <h1 className="text-base font-semibold text-gray-900 dark:text-white leading-tight">{title}</h1>
            <p className="text-xs text-gray-500 dark:text-gray-400 hidden sm:block">{today}</p>
          </div>
        </div>

        {/* Right */}
        <div className="flex items-center gap-2">
          <button
            onClick={toggleTheme}
            className="p-2 rounded-lg text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 dark:text-gray-400 transition-colors"
            aria-label="Toggle theme"
          >
            {isDark ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          <button
            className="p-2 rounded-lg text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 dark:text-gray-400 transition-colors"
            aria-label="Notifications"
          >
            <Bell size={18} />
          </button>
          <div className="flex items-center gap-2 ml-1">
            <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-white text-sm font-bold">
              {profile.name.charAt(0)}
            </div>
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300 hidden sm:block">
              {profile.name.split(' ')[0]}
            </span>
          </div>
        </div>
      </div>
    </header>
  );
}
