import { useState } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Mail, Calendar, MessageSquare, Send } from 'lucide-react';
import { toast } from 'react-toastify';
import { db } from '@/lib/db';
import { fetchCandidateTimeline, updateCandidate } from '@/api/candidates';
import LoadingSpinner from '@/components/LoadingSpinner';
import ErrorMessage from '@/components/ErrorMessage';
import type { CandidateStage, Note } from '@/types';
import clsx from 'clsx';

const stageColors: Record<CandidateStage, string> = {
  applied: 'badge-gray',
  screen: 'badge-primary',
  tech: 'bg-purple-100 text-purple-800',
  offer: 'bg-orange-100 text-orange-800',
  hired: 'badge-success',
  rejected: 'badge-danger',
};

export default function CandidateDetailPage() {
  const { candidateId } = useParams<{ candidateId: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [noteText, setNoteText] = useState('');

  const { data: candidate, isLoading, error } = useQuery({
    queryKey: ['candidate', candidateId],
    queryFn: () => db.candidates.get(candidateId!),
  });

  const { data: timeline } = useQuery({
    queryKey: ['candidate-timeline', candidateId],
    queryFn: () => fetchCandidateTimeline(candidateId!),
    enabled: !!candidate,
  });

  const { data: job } = useQuery({
    queryKey: ['job', candidate?.jobId],
    queryFn: () => db.jobs.get(candidate!.jobId),
    enabled: !!candidate,
  });

  const addNoteMutation = useMutation({
    mutationFn: async (note: Note) => {
      const updated = await db.candidates.get(candidateId!);
      if (!updated) throw new Error('Candidate not found');
      
      const newNotes = [...updated.notes, note];
      await db.candidates.update(candidateId!, { notes: newNotes });
      return updateCandidate(candidateId!, { notes: newNotes });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['candidate', candidateId] });
      queryClient.invalidateQueries({ queryKey: ['candidate-timeline', candidateId] });
      setNoteText('');
      toast.success('Note added successfully');
    },
    onError: () => {
      toast.error('Failed to add note');
    },
  });

  const handleAddNote = () => {
    if (!noteText.trim()) return;

    const mentions = noteText.match(/@\w+/g) || [];
    const note: Note = {
      id: `note-${Date.now()}`,
      content: noteText,
      mentions: mentions.map(m => m.slice(1)),
      createdAt: new Date().toISOString(),
      author: 'HR Team',
    };

    addNoteMutation.mutate(note);
  };

  if (isLoading) {
    return <LoadingSpinner size="lg" className="py-20" />;
  }

  if (error || !candidate) {
    return <ErrorMessage message="Failed to load candidate details" onRetry={() => navigate('/candidates')} />;
  }

  return (
    <div>
      <button
        onClick={() => navigate('/candidates')}
        className="flex items-center text-gray-600 hover:text-gray-900 mb-6"
      >
        <ArrowLeft className="h-4 w-4 mr-2" />
        Back to Candidates
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fade-in">
        {/* Left column - Candidate info */}
        <div className="lg:col-span-1">
          <div className="card p-6 card-hover relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-primary-500/10 to-indigo-500/10 rounded-full blur-2xl"></div>
            <div className="relative z-10">
              <div className="flex items-center justify-center mb-4">
                <div className="h-24 w-24 rounded-full bg-gradient-to-br from-primary-500 to-indigo-500 flex items-center justify-center shadow-lg shadow-primary-500/30">
                  <span className="text-3xl font-bold text-white">
                    {candidate.name.split(' ').map(n => n[0]).join('')}
                  </span>
                </div>
              </div>

              <h2 className="text-2xl font-bold text-gray-900 text-center mb-1">
                {candidate.name}
              </h2>

              <div className="flex justify-center mb-4">
                <span className={clsx('badge', stageColors[candidate.stage])}>
                  {candidate.stage}
                </span>
              </div>

              <div className="space-y-3">
                <div className="flex items-center text-gray-600">
                  <Mail className="h-5 w-5 mr-2" />
                  <a href={`mailto:${candidate.email}`} className="hover:text-primary-600">
                    {candidate.email}
                  </a>
                </div>
                <div className="flex items-center text-gray-600">
                  <Calendar className="h-5 w-5 mr-2" />
                  Applied {new Date(candidate.appliedAt).toLocaleDateString()}
                </div>
              </div>

              {job && (
                <div className="mt-6 pt-6 border-t">
                  <p className="text-sm text-gray-500 mb-1">Applied for</p>
                  <Link
                    to={`/jobs/${job.id}`}
                    className="text-primary-600 hover:text-primary-700 font-medium"
                  >
                    {job.title}
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right column - Timeline & Notes */}
        <div className="lg:col-span-2 space-y-6">
          {/* Add Note */}
          <div className="card p-6 animate-slide-up">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <MessageSquare className="h-5 w-5 mr-2" />
              Add Note
            </h3>
            <div className="flex gap-2">
              <input
                type="text"
                value={noteText}
                onChange={(e) => setNoteText(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleAddNote()}
                placeholder="Add a note (use @mentions)..."
                className="input flex-1"
              />
              <button
                onClick={handleAddNote}
                disabled={!noteText.trim() || addNoteMutation.isPending}
                className="btn btn-primary"
              >
                <Send className="h-4 w-4" />
              </button>
            </div>
            <p className="text-xs text-gray-500 mt-2">
              Tip: Use @name to mention someone
            </p>
          </div>

          {/* Timeline */}
          <div className="card p-6 animate-slide-up">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Timeline</h3>
            {timeline && timeline.length > 0 ? (
              <div className="space-y-4">
                {timeline.map((event) => (
                  <div key={event.id} className="flex">
                    <div className="flex-shrink-0 mr-4">
                      <div className="h-8 w-8 rounded-full bg-primary-100 flex items-center justify-center">
                        <div className="h-2 w-2 rounded-full bg-primary-600" />
                      </div>
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-1">
                        <p className="text-sm font-medium text-gray-900">
                          {event.type === 'applied' && 'Applied for position'}
                          {event.type === 'stage_change' && `Moved to ${event.toStage}`}
                          {event.type === 'note_added' && 'Note added'}
                        </p>
                        <p className="text-xs text-gray-500">
                          {new Date(event.timestamp).toLocaleDateString()}
                        </p>
                      </div>
                      {event.note && (
                        <div className="bg-gray-50 rounded p-3 mt-2">
                          <p className="text-sm text-gray-700">{event.note.content}</p>
                          {event.note.mentions.length > 0 && (
                            <div className="mt-2 flex flex-wrap gap-1">
                              {event.note.mentions.map((mention) => (
                                <span key={mention} className="text-xs text-primary-600">
                                  @{mention}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-sm">No timeline events yet</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

