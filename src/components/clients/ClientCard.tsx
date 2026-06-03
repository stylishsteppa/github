'use client';

import Link from 'next/link';
import { Globe, Instagram, Facebook, Edit2, Trash2 } from 'lucide-react';
import { Client } from '@/types';
import { formatDate } from '@/lib/utils';

interface ClientCardProps {
  client: Client;
  onEdit: (client: Client) => void;
  onDelete: (id: string) => void;
}

export default function ClientCard({ client, onEdit, onDelete }: ClientCardProps) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">{client.business_name}</h3>
          {client.industry && (
            <span className="text-sm text-gray-500">{client.industry}</span>
          )}
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => onEdit(client)}
            className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
          >
            <Edit2 className="w-4 h-4" />
          </button>
          <button
            onClick={() => onDelete(client.id)}
            className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-3 mb-4">
        {client.website && (
          <a href={client.website} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-xs text-gray-500 hover:text-blue-600">
            <Globe className="w-3 h-3" />
            Website
          </a>
        )}
        {client.instagram_handle && (
          <span className="flex items-center gap-1 text-xs text-gray-500">
            <Instagram className="w-3 h-3" />
            {client.instagram_handle}
          </span>
        )}
        {client.facebook_page && (
          <span className="flex items-center gap-1 text-xs text-gray-500">
            <Facebook className="w-3 h-3" />
            {client.facebook_page}
          </span>
        )}
      </div>

      {client.monthly_goal && (
        <p className="text-xs text-gray-500 mb-4 line-clamp-2">
          <span className="font-medium">Goal:</span> {client.monthly_goal}
        </p>
      )}

      <div className="flex items-center justify-between pt-4 border-t border-gray-100">
        <span className="text-xs text-gray-400">Added {formatDate(client.created_at)}</span>
        <Link
          href={`/clients/${client.id}`}
          className="text-xs text-blue-600 font-medium hover:underline"
        >
          View details →
        </Link>
      </div>
    </div>
  );
}
