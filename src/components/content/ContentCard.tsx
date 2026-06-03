'use client';

import Link from 'next/link';
import Image from 'next/image';
import { Calendar, Hash, Edit2, Trash2 } from 'lucide-react';
import { ContentItem } from '@/types';
import { getStatusColor, getPlatformColor, formatDate, truncate } from '@/lib/utils';

interface ContentCardProps {
  item: ContentItem;
  onDelete: (id: string) => void;
}

export default function ContentCard({ item, onDelete }: ContentCardProps) {
  const isImage = item.file_type?.startsWith('image/');

  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden hover:shadow-md transition-shadow">
      {/* Image/file preview */}
      {item.file_url && isImage ? (
        <div className="h-40 bg-gray-100 relative">
          <Image
            src={item.file_url}
            alt="Content"
            fill
            className="object-cover"
          />
        </div>
      ) : (
        <div className="h-40 bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center">
          <div className="text-4xl">
            {item.file_type?.startsWith('video/') ? '🎥' : '📄'}
          </div>
        </div>
      )}

      <div className="p-4">
        {/* Badges */}
        <div className="flex flex-wrap gap-2 mb-3">
          <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${getStatusColor(item.status)}`}>
            {item.status}
          </span>
          {item.platform && (
            <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${getPlatformColor(item.platform)}`}>
              {item.platform}
            </span>
          )}
        </div>

        {/* Caption */}
        {item.caption && (
          <p className="text-sm text-gray-700 mb-3 line-clamp-3">{item.caption}</p>
        )}
        {!item.caption && item.notes && (
          <p className="text-sm text-gray-500 italic mb-3 line-clamp-2">{truncate(item.notes, 120)}</p>
        )}

        {/* Hashtags */}
        {item.hashtags && (
          <div className="flex items-center gap-1 text-xs text-blue-500 mb-3">
            <Hash className="w-3 h-3 flex-shrink-0" />
            <span className="truncate">{truncate(item.hashtags, 60)}</span>
          </div>
        )}

        {/* Scheduled date */}
        {item.scheduled_date && (
          <div className="flex items-center gap-1 text-xs text-gray-400 mb-3">
            <Calendar className="w-3 h-3" />
            {formatDate(item.scheduled_date)}
          </div>
        )}

        {/* Actions */}
        <div className="flex items-center justify-between pt-3 border-t border-gray-100">
          <span className="text-xs text-gray-400">{formatDate(item.created_at)}</span>
          <div className="flex gap-2">
            <Link
              href={`/content/${item.id}`}
              className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
            >
              <Edit2 className="w-4 h-4" />
            </Link>
            <button
              onClick={() => onDelete(item.id)}
              className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
