import { Link } from 'react-router-dom';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical, Edit, Archive, ArchiveRestore, ExternalLink } from 'lucide-react';
import type { Job } from '@/types';
import clsx from 'clsx';

interface SortableJobCardProps {
  job: Job;
  onEdit: (job: Job) => void;
  onArchive: (job: Job) => void;
}

export default function SortableJobCard({ job, onEdit, onArchive }: SortableJobCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: job.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={clsx(
        'card p-6 card-hover group relative overflow-hidden',
        isDragging && 'opacity-50 scale-95'
      )}
    >
      {/* Gradient accent on left */}
      <div className={clsx(
        'absolute left-0 top-0 bottom-0 w-1 transition-all duration-300',
        job.status === 'active' 
          ? 'bg-gradient-to-b from-primary-500 to-indigo-500' 
          : 'bg-gradient-to-b from-gray-400 to-gray-500'
      )} />
      
      <div className="flex items-center">
        <button
          className="cursor-grab active:cursor-grabbing mr-4 text-gray-400 hover:text-primary-600 transition-colors"
          {...attributes}
          {...listeners}
        >
          <GripVertical className="h-5 w-5" />
        </button>
        
        <div className="flex-1 min-w-0">
          <div className="flex items-center space-x-3 mb-3">
            <Link
              to={`/jobs/${job.id}`}
              className="text-xl font-bold text-gray-900 hover:text-primary-600 flex items-center group-hover:text-primary-600 transition-colors"
            >
              {job.title}
              <ExternalLink className="h-4 w-4 ml-2 opacity-0 group-hover:opacity-100 transition-opacity" />
            </Link>
            <span className={clsx(
              'badge',
              job.status === 'active' ? 'badge-success' : 'badge-gray'
            )}>
              {job.status}
            </span>
          </div>
          
          <p className="text-sm text-gray-600 mb-3 line-clamp-1">{job.description}</p>
          
          {job.tags.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {job.tags.map((tag) => (
                <span key={tag} className="badge badge-primary">
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>
        
        <div className="flex items-center space-x-2 ml-4">
          <button
            onClick={() => onEdit(job)}
            className="p-2.5 text-gray-400 hover:text-primary-600 hover:bg-primary-50 rounded-xl transition-all hover:scale-110"
            title="Edit"
          >
            <Edit className="h-5 w-5" />
          </button>
          <button
            onClick={() => onArchive(job)}
            className="p-2.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-xl transition-all hover:scale-110"
            title={job.status === 'active' ? 'Archive' : 'Unarchive'}
          >
            {job.status === 'active' ? (
              <Archive className="h-5 w-5" />
            ) : (
              <ArchiveRestore className="h-5 w-5" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

