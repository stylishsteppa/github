import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { ContentStatus } from '@/types';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function getStatusColor(status: ContentStatus): string {
  const colors: Record<ContentStatus, string> = {
    Draft: 'bg-gray-100 text-gray-700',
    'Needs Edit': 'bg-yellow-100 text-yellow-700',
    Approved: 'bg-green-100 text-green-700',
    Scheduled: 'bg-blue-100 text-blue-700',
    Posted: 'bg-purple-100 text-purple-700',
  };
  return colors[status] || 'bg-gray-100 text-gray-700';
}

export function getPlatformColor(platform: string): string {
  const colors: Record<string, string> = {
    Instagram: 'bg-pink-100 text-pink-700',
    Facebook: 'bg-blue-100 text-blue-700',
    TikTok: 'bg-gray-900 text-white',
    LinkedIn: 'bg-cyan-100 text-cyan-700',
  };
  return colors[platform] || 'bg-gray-100 text-gray-700';
}

export function getMonthName(month: number): string {
  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ];
  return months[month - 1] || '';
}

export function formatDate(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function formatDateTime(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function truncate(str: string, length: number): string {
  if (str.length <= length) return str;
  return str.substring(0, length) + '...';
}
