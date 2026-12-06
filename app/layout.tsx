import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { FitTrackProvider } from '@/context/FitTrackContext';
import { ThemeProvider } from '@/context/ThemeContext';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'FitTrack – Fitness Tracker',
  description: 'Track your workouts, goals and progress',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.className} antialiased`}>
        <ThemeProvider>
          <FitTrackProvider>{children}</FitTrackProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
