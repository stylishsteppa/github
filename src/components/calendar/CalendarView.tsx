'use client';

import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { ContentItem } from '@/types';
import { getStatusColor, getPlatformColor } from '@/lib/utils';
import Link from 'next/link';
import {
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  format,
  isSameMonth,
  isToday,
  parseISO,
  isSameDay,
} from 'date-fns';

interface CalendarViewProps {
  content: ContentItem[];
}

export default function CalendarView({ content }: CalendarViewProps) {
  const [currentDate, setCurrentDate] = useState(new Date());

  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const calStart = startOfWeek(monthStart);
  const calEnd = endOfWeek(monthEnd);
  const days = eachDayOfInterval({ start: calStart, end: calEnd });

  const scheduledContent = content.filter((item) => item.scheduled_date && item.status === 'Scheduled');

  const getPostsForDay = (day: Date) => {
    return scheduledContent.filter((item) => {
      if (!item.scheduled_date) return false;
      return isSameDay(parseISO(item.scheduled_date), day);
    });
  };

  const prevMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1));
  const nextMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1));

  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200">
        <h2 className="text-lg font-semibold text-gray-900">
          {format(currentDate, 'MMMM yyyy')}
        </h2>
        <div className="flex gap-2">
          <button onClick={prevMonth} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-600">
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button onClick={nextMonth} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-600">
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Day names */}
      <div className="grid grid-cols-7 border-b border-gray-200">
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
          <div key={day} className="py-2 text-center text-xs font-medium text-gray-500">
            {day}
          </div>
        ))}
      </div>

      {/* Calendar grid */}
      <div className="grid grid-cols-7">
        {days.map((day, idx) => {
          const posts = getPostsForDay(day);
          const inMonth = isSameMonth(day, currentDate);
          const today = isToday(day);

          return (
            <div
              key={idx}
              className={`min-h-[100px] p-1.5 border-b border-r border-gray-100 ${!inMonth ? 'bg-gray-50' : ''}`}
            >
              <div className={`w-7 h-7 flex items-center justify-center rounded-full text-sm mb-1 ${
                today ? 'bg-blue-600 text-white font-bold' :
                inMonth ? 'text-gray-900' : 'text-gray-400'
              }`}>
                {format(day, 'd')}
              </div>
              <div className="space-y-0.5">
                {posts.slice(0, 3).map((post) => (
                  <Link key={post.id} href={`/content/${post.id}`}>
                    <div className={`text-xs px-1.5 py-0.5 rounded truncate cursor-pointer hover:opacity-80 ${
                      post.platform ? getPlatformColor(post.platform) : getStatusColor(post.status)
                    }`}>
                      {post.platform || post.status} · {(post.clients as { business_name?: string } | undefined)?.business_name || 'Post'}
                    </div>
                  </Link>
                ))}
                {posts.length > 3 && (
                  <div className="text-xs text-gray-500 px-1">+{posts.length - 3} more</div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
