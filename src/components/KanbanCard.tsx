import { Link } from 'react-router-dom';
import { useDraggable } from '@dnd-kit/core';
import type { Candidate } from '@/types';
import { Mail, Calendar, ExternalLink, GripVertical } from 'lucide-react';

interface KanbanCardProps {
  candidate: Candidate;
}

export default function KanbanCard({ candidate }: KanbanCardProps) {
  if (!candidate || !candidate.id) {
    return null;
  }

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    isDragging,
  } = useDraggable({ 
    id: candidate.id,
    data: {
      type: 'candidate',
      candidate,
    },
  });

  const style = transform ? {
    transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
  } : undefined;

  const notes = candidate.notes || [];
  const candidateName = candidate.name || 'Unknown';
  const candidateEmail = candidate.email || '';
  const appliedAt = candidate.appliedAt || new Date().toISOString();

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`card p-4 card-hover group relative overflow-hidden ${
        isDragging ? 'opacity-50 scale-95' : ''
      }`}
    >
      <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-primary-500 to-indigo-500 opacity-0 group-hover:opacity-100 transition-opacity" />
      <div className="flex items-start gap-2 mb-2">
        <div
          {...attributes}
          {...listeners}
          className="cursor-grab active:cursor-grabbing text-gray-400 hover:text-gray-600 flex-shrink-0 mt-0.5"
        >
          <GripVertical className="h-4 w-4" />
        </div>
        <h4 className="font-medium text-gray-900 text-sm flex-1">{candidateName}</h4>
        <Link
          to={`/candidates/${candidate.id}`}
          className="text-gray-400 hover:text-primary-600 flex-shrink-0"
        >
          <ExternalLink className="h-4 w-4" />
        </Link>
      </div>

      <div className="space-y-1 ml-6">
        <div className="flex items-center text-xs text-gray-500">
          <Mail className="h-3 w-3 mr-1" />
          <span className="truncate">{candidateEmail}</span>
        </div>
        <div className="flex items-center text-xs text-gray-500">
          <Calendar className="h-3 w-3 mr-1" />
          {new Date(appliedAt).toLocaleDateString()}
        </div>
      </div>

      {notes.length > 0 && (
        <div className="mt-2 pt-2 border-t border-gray-100 ml-6">
          <p className="text-xs text-gray-500">{notes.length} note(s)</p>
        </div>
      )}
    </div>
  );
}


