import { useDroppable } from '@dnd-kit/core';
import KanbanCard from './KanbanCard';
import type { Candidate, CandidateStage } from '@/types';
import clsx from 'clsx';

interface KanbanColumnProps {
  id: CandidateStage;
  label: string;
  color: string;
  candidates: Candidate[];
}

export default function KanbanColumn({ id, label, color, candidates = [] }: KanbanColumnProps) {
  const { setNodeRef, isOver } = useDroppable({ 
    id,
    data: {
      type: 'column',
      stage: id,
    },
  });
  
  // Ensure candidates is always an array
  const safeCandidates = candidates || [];

  return (
    <div className="flex-shrink-0 w-80 animate-slide-up">
      <div className={clsx('rounded-2xl p-4 shadow-md border border-gray-200/50 backdrop-blur-sm', color)}>
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-bold text-gray-900 text-lg">{label}</h3>
          <span className="badge badge-gray font-bold">{safeCandidates.length}</span>
        </div>
      </div>

      {/* Make the ENTIRE column a drop zone - this is the key fix! */}
      <div
        ref={setNodeRef}
        className={clsx(
          'mt-3 min-h-[500px] rounded-2xl border-2 border-dashed transition-all duration-300 p-3 backdrop-blur-sm',
          isOver 
            ? 'border-primary-500 bg-gradient-to-br from-primary-50/80 to-indigo-50/50 shadow-lg shadow-primary-500/20 scale-[1.02]' 
            : 'border-gray-200 bg-gradient-to-br from-gray-50/50 to-white/50 hover:border-gray-300'
        )}
        style={{ pointerEvents: 'auto' }}
      >
        <div className="space-y-2">
          {safeCandidates
            .filter((c) => c && c.id) // Filter out invalid candidates
            .map((candidate) => (
              <KanbanCard key={candidate.id} candidate={candidate} />
            ))}
        </div>

        {safeCandidates.length === 0 && (
          <div className="flex items-center justify-center h-32 text-gray-400 text-sm">
            Drop candidates here
          </div>
        )}
      </div>
    </div>
  );
}

