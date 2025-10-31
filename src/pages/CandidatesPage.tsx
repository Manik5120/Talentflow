import { useState, useRef } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useVirtualizer } from '@tanstack/react-virtual';
import { useSearchParams, Link } from 'react-router-dom';
import { Search, Filter, User, ArrowLeft } from 'lucide-react';
import { db } from '@/lib/db';
import { fetchCandidates } from '@/api/candidates';
import LoadingSpinner from '@/components/LoadingSpinner';
import ErrorMessage from '@/components/ErrorMessage';
import type { CandidateStage } from '@/types';
import clsx from 'clsx';

const stageColors: Record<CandidateStage, string> = {
  applied: 'badge-gray',
  screen: 'badge-primary',
  tech: 'bg-purple-100 text-purple-800',
  offer: 'bg-orange-100 text-orange-800',
  hired: 'badge-success',
  rejected: 'badge-danger',
};

export default function CandidatesPage() {
  const [clientSearch, setClientSearch] = useState('');
  const [stageFilter, setStageFilter] = useState<CandidateStage | ''>('');
  const parentRef = useRef<HTMLDivElement>(null);
  const [searchParams] = useSearchParams();
  const jobId = searchParams.get('jobId');

  // Fetch job if filtering by job
  const { data: job } = useQuery({
    queryKey: ['job', jobId],
    queryFn: () => db.jobs.get(jobId!),
    enabled: !!jobId,
  });

  // Fetch candidates - filtered by job if jobId provided
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['candidates', stageFilter, jobId],
    queryFn: async () => {
      // If jobId provided, use IndexedDB to filter by job
      if (jobId) {
        let allCandidates = await db.candidates.toArray();
        // Filter by jobId
        allCandidates = allCandidates.filter(c => c.jobId === jobId);
        // Filter by stage if specified
        if (stageFilter) {
          allCandidates = allCandidates.filter(c => c.stage === stageFilter);
        }
        return {
          data: allCandidates,
          total: allCandidates.length,
          page: 1,
          pageSize: allCandidates.length,
          totalPages: 1,
        };
      } else {
        // Original behavior - fetch all candidates
        return fetchCandidates({ stage: stageFilter, pageSize: 10000 });
      }
    },
  });

  // Client-side search
  const filteredCandidates = data?.data.filter(candidate => {
    if (!clientSearch) return true;
    const search = clientSearch.toLowerCase();
    return (
      candidate.name.toLowerCase().includes(search) ||
      candidate.email.toLowerCase().includes(search)
    );
  }) || [];

  // Virtualization
  const virtualizer = useVirtualizer({
    count: filteredCandidates.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 80,
    overscan: 10,
  });

  if (isLoading) {
    return <LoadingSpinner size="lg" className="py-20" />;
  }

  if (error) {
    return <ErrorMessage message="Failed to load candidates" onRetry={() => refetch()} />;
  }

  return (
    <div className="animate-fade-in">
      {jobId && (
        <Link
          to={`/jobs/${jobId}`}
          className="flex items-center text-gray-600 hover:text-gray-900 mb-6 transition-colors"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Job
        </Link>
      )}
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-gray-900 via-gray-800 to-gray-900 bg-clip-text text-transparent mb-2">
            {job ? `Candidates for ${job.title}` : 'Candidates'}
          </h1>
          {job ? (
            <p className="text-gray-500 text-sm">
              Viewing candidates who applied for this job
            </p>
          ) : (
            <p className="text-gray-500 text-sm">Browse and manage all candidates</p>
          )}
        </div>
        <div className="text-sm font-semibold text-gray-700 bg-white/80 px-4 py-2 rounded-xl shadow-sm">
          {filteredCandidates.length} of {data?.total || 0} candidates
        </div>
      </div>

      {/* Filters */}
      <div className="card p-6 mb-6 animate-slide-up">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search by name or email (client-side)..."
                value={clientSearch}
                onChange={(e) => setClientSearch(e.target.value)}
                className="input pl-10"
              />
            </div>
          </div>
          <div className="sm:w-48">
            <div className="relative">
              <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <select
                value={stageFilter}
                onChange={(e) => setStageFilter(e.target.value as any)}
                className="input pl-10 appearance-none"
              >
                <option value="">All Stages</option>
                <option value="applied">Applied</option>
                <option value="screen">Screen</option>
                <option value="tech">Tech</option>
                <option value="offer">Offer</option>
                <option value="hired">Hired</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Virtualized List */}
      {filteredCandidates.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-500">No candidates found</p>
        </div>
      ) : (
        <div
          ref={parentRef}
          className="h-[600px] overflow-auto border border-gray-200 rounded-lg bg-white"
        >
          <div
            style={{
              height: `${virtualizer.getTotalSize()}px`,
              width: '100%',
              position: 'relative',
            }}
          >
            {virtualizer.getVirtualItems().map((virtualItem) => {
              const candidate = filteredCandidates[virtualItem.index];
              return (
                <div
                  key={virtualItem.key}
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    width: '100%',
                    height: `${virtualItem.size}px`,
                    transform: `translateY(${virtualItem.start}px)`,
                  }}
                >
                  <Link
                    to={`/candidates/${candidate.id}`}
                    className="block p-4 hover:bg-gradient-to-r hover:from-primary-50/50 hover:to-indigo-50/30 border-b border-gray-200 transition-all rounded-lg mx-2 my-1 card-hover"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3 flex-1 min-w-0">
                        <div className="flex-shrink-0">
                          <div className="h-10 w-10 rounded-full bg-gradient-to-br from-primary-500 to-indigo-500 flex items-center justify-center shadow-md shadow-primary-500/20">
                            <User className="h-5 w-5 text-white" />
                          </div>
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-900 truncate">
                            {candidate.name}
                          </p>
                          <p className="text-sm text-gray-500 truncate">{candidate.email}</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-3">
                        <span className={clsx('badge', stageColors[candidate.stage])}>
                          {candidate.stage}
                        </span>
                        <span className="text-sm text-gray-500">
                          {new Date(candidate.appliedAt).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  </Link>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

