import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { X } from 'lucide-react';
import { toast } from 'react-toastify';
import { createJob, updateJob } from '@/api/jobs';
import type { Job } from '@/types';

interface JobModalProps {
  isOpen: boolean;
  onClose: () => void;
  job: Job | null;
}

interface JobFormData {
  title: string;
  slug: string;
  description: string;
  status: 'active' | 'archived';
  tags: string;
}

export default function JobModal({ isOpen, onClose, job }: JobModalProps) {
  const queryClient = useQueryClient();
  const { register, handleSubmit, formState: { errors }, reset, setValue, watch } = useForm<JobFormData>();

  const title = watch('title');

  useEffect(() => {
    if (job) {
      reset({
        title: job.title,
        slug: job.slug,
        description: job.description || '',
        status: job.status,
        tags: job.tags.join(', '),
      });
    } else {
      reset({
        title: '',
        slug: '',
        description: '',
        status: 'active',
        tags: '',
      });
    }
  }, [job, reset]);

  // Auto-generate slug from title
  useEffect(() => {
    if (!job && title) {
      const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
      setValue('slug', slug);
    }
  }, [title, job, setValue]);

  const createMutation = useMutation({
    mutationFn: createJob,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['jobs'] });
      toast.success('Job created successfully');
      onClose();
    },
    onError: () => {
      toast.error('Failed to create job. Please try again.');
    },
  });

  const updateMutation = useMutation({
    mutationFn: (data: Partial<Job>) => updateJob(job!.id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['jobs'] });
      toast.success('Job updated successfully');
      onClose();
    },
    onError: () => {
      toast.error('Failed to update job. Please try again.');
    },
  });

  const onSubmit = (data: JobFormData) => {
    const jobData = {
      title: data.title,
      slug: data.slug,
      description: data.description,
      status: data.status,
      tags: data.tags.split(',').map(t => t.trim()).filter(Boolean),
      order: job?.order || 0,
    };

    if (job) {
      updateMutation.mutate(jobData);
    } else {
      createMutation.mutate(jobData);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in">
      <div className="bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto animate-scale-in border border-gray-100">
        <div className="flex justify-between items-center p-6 border-b border-gray-200 bg-gradient-to-r from-primary-500/5 to-indigo-500/5">
          <h2 className="text-2xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
            {job ? 'Edit Job' : 'Create Job'}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg p-1 transition-all hover:scale-110"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Title <span className="text-red-500">*</span>
            </label>
            <input
              {...register('title', { required: 'Title is required' })}
              className="input"
              placeholder="e.g., Senior Frontend Developer"
            />
            {errors.title && (
              <p className="text-red-500 text-sm mt-1">{errors.title.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Slug <span className="text-red-500">*</span>
            </label>
            <input
              {...register('slug', {
                required: 'Slug is required',
                pattern: {
                  value: /^[a-z0-9-]+$/,
                  message: 'Slug must contain only lowercase letters, numbers, and hyphens',
                },
              })}
              className="input"
              placeholder="e.g., senior-frontend-developer"
            />
            {errors.slug && (
              <p className="text-red-500 text-sm mt-1">{errors.slug.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Description
            </label>
            <textarea
              {...register('description')}
              className="input"
              rows={4}
              placeholder="Job description..."
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Status
            </label>
            <select {...register('status')} className="input">
              <option value="active">Active</option>
              <option value="archived">Archived</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Tags
            </label>
            <input
              {...register('tags')}
              className="input"
              placeholder="e.g., Remote, Full-time, Senior"
            />
            <p className="text-sm text-gray-500 mt-1">Separate tags with commas</p>
          </div>

          <div className="flex justify-end space-x-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="btn btn-secondary"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={createMutation.isPending || updateMutation.isPending}
            >
              {createMutation.isPending || updateMutation.isPending ? 'Saving...' : 'Save'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

