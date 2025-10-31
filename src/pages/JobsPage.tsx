import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useSearchParams } from 'react-router-dom';
import { Plus, Search, Filter } from 'lucide-react';
import { toast } from 'react-toastify';
import { DndContext, closestCenter, DragEndEvent, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { fetchJobs, updateJob, reorderJob } from '@/api/jobs';
import LoadingSpinner from '@/components/LoadingSpinner';
import ErrorMessage from '@/components/ErrorMessage';
import JobModal from '@/components/JobModal';
import SortableJobCard from '@/components/SortableJobCard';
import type { Job } from '@/types';

export default function JobsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const urlSearch = searchParams.get('search') || '';
  
  const [search, setSearch] = useState(urlSearch);
  const [statusFilter, setStatusFilter] = useState<'active' | 'archived' | ''>('');
  const [page, setPage] = useState(1);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingJob, setEditingJob] = useState<Job | null>(null);

  useEffect(() => {
    if (urlSearch !== search) {
      setSearch(urlSearch);
      setPage(1);
    }
  }, [urlSearch]);
  
  const queryClient = useQueryClient();

  const { data, isLoading, error, refetch, isFetching } = useQuery({
    queryKey: ['jobs', search, statusFilter, page],
    queryFn: () => fetchJobs({ search, status: statusFilter, page, pageSize: 10, sort: 'order' }),
    placeholderData: (previousData) => previousData,
  });

  const archiveMutation = useMutation({
    mutationFn: (job: Job) => updateJob(job.id, { status: job.status === 'active' ? 'archived' : 'active' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['jobs'] });
      toast.success('Job updated successfully');
    },
    onError: (error) => {
      toast.error('Failed to update job. Please try again.');
      console.error(error);
    },
  });

  const reorderMutation = useMutation({
    mutationFn: ({ id, fromOrder, toOrder }: { id: string; fromOrder: number; toOrder: number }) =>
      reorderJob(id, fromOrder, toOrder),
    onMutate: async ({ id, fromOrder, toOrder }) => {
      await queryClient.cancelQueries({ queryKey: ['jobs'] });
      const previousData = queryClient.getQueryData(['jobs', search, statusFilter, page]);
      
      queryClient.setQueryData(['jobs', search, statusFilter, page], (old: any) => {
        if (!old) return old;
        const jobs = [...old.data];
        const movingJob = jobs.find(j => j.id === id);
        if (!movingJob) return old;
        
        jobs.splice(fromOrder, 1);
        jobs.splice(toOrder, 0, movingJob);
        
        return { ...old, data: jobs };
      });
      
      return { previousData };
    },
    onError: (_error, _variables, context) => {
      if (context?.previousData) {
        queryClient.setQueryData(['jobs', search, statusFilter, page], context.previousData);
      }
      toast.error('Failed to reorder job. Please try again.');
      console.error(error);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['jobs'] });
      toast.success('Job reordered successfully');
    },
  });

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    
    if (!over || active.id === over.id) return;
    
    const jobs = data?.data || [];
    const oldIndex = jobs.findIndex(job => job.id === active.id);
    const newIndex = jobs.findIndex(job => job.id === over.id);
    
    if (oldIndex === -1 || newIndex === -1) return;
    
    reorderMutation.mutate({
      id: active.id as string,
      fromOrder: jobs[oldIndex].order,
      toOrder: jobs[newIndex].order,
    });
  };

  const handleEdit = (job: Job) => {
    setEditingJob(job);
    setIsModalOpen(true);
  };

  const handleCreate = () => {
    setEditingJob(null);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingJob(null);
  };

  // Show error only if we have no data at all
  if (error && !data) {
    return <ErrorMessage message="Failed to load jobs" onRetry={() => refetch()} />;
  }

  return (
    <div className="animate-fade-in">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-gray-900 via-gray-800 to-gray-900 bg-clip-text text-transparent mb-2">
            Jobs
          </h1>
          <p className="text-gray-500 text-sm">Manage your job postings and opportunities</p>
        </div>
        <button onClick={handleCreate} className="btn btn-primary flex items-center shadow-lg shadow-primary-500/30">
          <Plus className="h-5 w-5 mr-2" />
          Create Job
        </button>
      </div>

      {/* Filters */}
      <div className="card p-6 mb-6 relative animate-slide-up">
        {isFetching && (
          <div className="absolute top-2 right-2">
            <LoadingSpinner size="sm" />
          </div>
        )}
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search by title or tags..."
                value={search}
                onChange={(e) => {
                  const value = e.target.value;
                  setSearch(value);
                  setPage(1);
                  // Update URL param
                  const params = new URLSearchParams(searchParams);
                  if (value) {
                    params.set('search', value);
                  } else {
                    params.delete('search');
                  }
                  setSearchParams(params);
                }}
                className="input pl-10"
              />
            </div>
          </div>
          <div className="sm:w-48">
            <div className="relative">
              <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value as any);
                  setPage(1);
                }}
                className="input pl-10 appearance-none"
              >
                <option value="">All Status</option>
                <option value="active">Active</option>
                <option value="archived">Archived</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Jobs List */}
      {isLoading && !data ? (
        <LoadingSpinner size="lg" className="py-20" />
      ) : data?.data.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-500">No jobs found</p>
        </div>
      ) : (
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <SortableContext items={data?.data.map(j => j.id) || []} strategy={verticalListSortingStrategy}>
            <div className="space-y-3">
              {data?.data.map((job) => (
                <SortableJobCard
                  key={job.id}
                  job={job}
                  onEdit={handleEdit}
                  onArchive={() => archiveMutation.mutate(job)}
                />
              ))}
            </div>
          </SortableContext>
        </DndContext>
      )}

      {/* Pagination */}
      {data && data.totalPages > 1 && (
        <div className="mt-6 flex justify-center items-center space-x-2">
          <button
            onClick={() => setPage(p => Math.max(1, p - 1))}
            disabled={page === 1}
            className="btn btn-secondary disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Previous
          </button>
          <span className="text-sm text-gray-600">
            Page {page} of {data.totalPages}
          </span>
          <button
            onClick={() => setPage(p => Math.min(data.totalPages, p + 1))}
            disabled={page === data.totalPages}
            className="btn btn-secondary disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Next
          </button>
        </div>
      )}

      {/* Job Modal */}
      <JobModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        job={editingJob}
      />
    </div>
  );
}

