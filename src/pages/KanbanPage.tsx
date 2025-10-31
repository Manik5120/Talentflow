import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useSearchParams, Link } from 'react-router-dom';
import { DndContext, DragEndEvent, DragOverlay, DragStartEvent, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import { ArrowLeft } from 'lucide-react';
import { toast } from 'react-toastify';
import { db } from '@/lib/db';
import { updateCandidate } from '@/api/candidates';
import LoadingSpinner from '@/components/LoadingSpinner';
import ErrorMessage from '@/components/ErrorMessage';
import KanbanColumn from '@/components/KanbanColumn';
import KanbanCard from '@/components/KanbanCard';
import type { Candidate, CandidateStage } from '@/types';

const stages: { id: CandidateStage; label: string; color: string }[] = [
  { id: 'applied', label: 'Applied', color: 'bg-gray-100' },
  { id: 'screen', label: 'Screening', color: 'bg-blue-100' },
  { id: 'tech', label: 'Technical', color: 'bg-purple-100' },
  { id: 'offer', label: 'Offer', color: 'bg-orange-100' },
  { id: 'hired', label: 'Hired', color: 'bg-green-100' },
  { id: 'rejected', label: 'Rejected', color: 'bg-red-100' },
];

export default function KanbanPage() {
  const [activeId, setActiveId] = useState<string | null>(null);
  const queryClient = useQueryClient();
  const [searchParams] = useSearchParams();
  const jobId = searchParams.get('jobId');

  const { data: job } = useQuery({
    queryKey: ['job', jobId],
    queryFn: () => db.jobs.get(jobId!),
    enabled: !!jobId,
  });

  const { data: candidates, isLoading, error } = useQuery({
    queryKey: ['all-candidates', jobId],
    queryFn: async () => {
      if (jobId) {
        return await db.candidates.where('jobId').equals(jobId).toArray();
      }
      return await db.candidates.toArray();
    },
  });

  const updateStageMutation = useMutation({
    mutationFn: async ({ candidateId, newStage }: { candidateId: string; newStage: CandidateStage }) => {
      await db.candidates.update(candidateId, { stage: newStage });
      return updateCandidate(candidateId, { stage: newStage });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['all-candidates', jobId] });
      toast.success('Candidate moved successfully');
    },
    onError: () => {
      toast.error('Failed to move candidate. Please try again.');
      queryClient.invalidateQueries({ queryKey: ['all-candidates', jobId] });
    },
  });

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  );

  const candidatesByStage = stages.reduce((acc, stage) => {
    if (!candidates) {
      acc[stage.id] = [];
    } else {
      acc[stage.id] = candidates.filter(c => c.stage === stage.id);
    }
    return acc;
  }, {} as Record<CandidateStage, Candidate[]>);

  const activeCandidate = activeId
    ? candidates?.find(c => c.id === activeId)
    : null;

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as string);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveId(null);

    if (!over) return;

    const candidateId = active.id as string;
    const candidate = candidates?.find(c => c.id === candidateId);
    
    if (!candidate) return;

    let newStage: CandidateStage | undefined;
    
    if (over.data?.current?.type === 'column') {
      newStage = over.data.current.stage as CandidateStage;
    } else {
      const stageIds: CandidateStage[] = ['applied', 'screen', 'tech', 'offer', 'hired', 'rejected'];
      if (stageIds.includes(over.id as CandidateStage)) {
        newStage = over.id as CandidateStage;
      } else {
        const targetCandidate = candidates?.find(c => c.id === over.id);
        if (targetCandidate) {
          newStage = targetCandidate.stage;
        }
      }
    }
    
    if (!newStage || candidate.stage === newStage) return;

    updateStageMutation.mutate({ candidateId, newStage });
  };

  if (isLoading) {
    return (
      <div>
        <div className="mb-6">
          {jobId && (
            <Link
              to={`/jobs/${jobId}`}
              className="flex items-center text-gray-600 hover:text-gray-900 mb-4"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Job
            </Link>
          )}
          <h1 className="text-3xl font-bold text-gray-900">
            {job ? `Pipeline: ${job.title}` : 'Candidate Pipeline'}
          </h1>
          <p className="text-gray-600 mt-1">
            {job ? `Candidates for ${job.title}` : 'Drag and drop candidates between stages'}
          </p>
        </div>
        <LoadingSpinner size="lg" className="py-20" />
      </div>
    );
  }

  if (error) {
    return (
      <div>
        <div className="mb-6">
          {jobId && (
            <Link
              to={`/jobs/${jobId}`}
              className="flex items-center text-gray-600 hover:text-gray-900 mb-4"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Job
            </Link>
          )}
          <h1 className="text-3xl font-bold text-gray-900">
            {job ? `Pipeline: ${job.title}` : 'Candidate Pipeline'}
          </h1>
          <p className="text-gray-600 mt-1">
            {job ? `Candidates for ${job.title}` : 'Drag and drop candidates between stages'}
          </p>
        </div>
        <ErrorMessage message="Failed to load candidates" onRetry={() => queryClient.invalidateQueries({ queryKey: ['all-candidates', jobId] })} />
      </div>
    );
  }

  if (!candidates || candidates.length === 0) {
    return (
      <div>
        <div className="mb-6">
          {jobId && (
            <Link
              to={`/jobs/${jobId}`}
              className="flex items-center text-gray-600 hover:text-gray-900 mb-4"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Job
            </Link>
          )}
          <h1 className="text-3xl font-bold text-gray-900">
            {job ? `Pipeline: ${job.title}` : 'Candidate Pipeline'}
          </h1>
          <p className="text-gray-600 mt-1">
            {job ? `No candidates found for ${job.title}` : 'No candidates found'}
          </p>
        </div>
        <div className="text-center py-20 text-gray-500">
          <p>
            {job 
              ? `No candidates have applied for this job yet.`
              : 'No candidates available. Please add some candidates first.'}
          </p>
          {job && (
            <Link
              to={`/candidates?jobId=${jobId}`}
              className="mt-4 inline-block btn btn-primary"
            >
              View All Candidates for This Job
            </Link>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="animate-fade-in">
      <div className="mb-8">
        {jobId && (
          <Link
            to={`/jobs/${jobId}`}
            className="flex items-center text-gray-600 hover:text-gray-900 mb-6 transition-colors"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Job
          </Link>
        )}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-gray-900 via-gray-800 to-gray-900 bg-clip-text text-transparent mb-2">
              {job ? `Pipeline: ${job.title}` : 'Candidate Pipeline'}
            </h1>
            <p className="text-gray-500 text-sm">
              {job 
                ? `${candidates.length} candidates for ${job.title} - Drag and drop between stages`
                : 'Drag and drop candidates between stages'}
            </p>
          </div>
          {job && (
            <span className="badge badge-primary text-sm font-bold px-4 py-2">
              {candidates.length} candidates
            </span>
          )}
        </div>
      </div>

      <DndContext
        sensors={sensors}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        <div className="flex gap-4 overflow-x-auto pb-4">
          {stages.map((stage) => (
            <KanbanColumn
              key={stage.id}
              id={stage.id}
              label={stage.label}
              color={stage.color}
              candidates={candidatesByStage[stage.id]}
            />
          ))}
        </div>

        <DragOverlay>
          {activeCandidate ? (
            <div className="rotate-3 opacity-90">
              <KanbanCard candidate={activeCandidate} />
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>
    </div>
  );
}



