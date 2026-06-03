'use client';

import { useContent } from '@/hooks/useContent';
import { useAuth } from '@/hooks/useAuth';
import TopBar from '@/components/layout/TopBar';
import CalendarView from '@/components/calendar/CalendarView';
import LoadingSpinner from '@/components/ui/LoadingSpinner';

export default function CalendarPage() {
  const { profile } = useAuth();
  const { content, loading } = useContent();

  return (
    <div>
      <TopBar title="Content Calendar" profile={profile} />
      <div className="p-6">
        <p className="text-gray-500 text-sm mb-6">
          Showing all scheduled content. Click any post to edit it.
        </p>
        {loading ? (
          <div className="flex items-center justify-center h-64">
            <LoadingSpinner size="lg" />
          </div>
        ) : (
          <CalendarView content={content} />
        )}
      </div>
    </div>
  );
}
