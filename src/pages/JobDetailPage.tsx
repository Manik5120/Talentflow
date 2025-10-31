import { Link, useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, FileText, Users } from 'lucide-react';
import { db } from '@/lib/db';
import LoadingSpinner from '@/components/LoadingSpinner';
import ErrorMessage from '@/components/ErrorMessage';

export default function JobDetailPage() {
  const { jobId } = useParams<{ jobId: string }>();
  const navigate = useNavigate();

  const { data: job, isLoading, error } = useQuery({
    queryKey: ['job', jobId],
    queryFn: () => db.jobs.get(jobId!),
  });

  const { data: candidates } = useQuery({
    queryKey: ['job-candidates', jobId],
    queryFn: () => db.candidates.where('jobId').equals(jobId!).toArray(),
  });

  const { data: assessment } = useQuery({
    queryKey: ['assessment', jobId],
    queryFn: () => db.assessments.where('jobId').equals(jobId!).first(),
  });

  if (isLoading) {
    return <LoadingSpinner size="lg" className="py-20" />;
  }

  if (error || !job) {
    return <ErrorMessage message="Failed to load job details" onRetry={() => navigate('/jobs')} />;
  }

  return (
    <div>
      <button
        onClick={() => navigate('/jobs')}
        className="flex items-center text-gray-600 hover:text-gray-900 mb-6"
      >
        <ArrowLeft className="h-4 w-4 mr-2" />
        Back to Jobs
      </button>

      <div className="card p-8 mb-6 animate-slide-up relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-primary-500/10 to-indigo-500/10 rounded-full blur-3xl"></div>
        <div className="relative z-10">
          <div className="flex justify-between items-start mb-4">
            <div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-gray-900 via-gray-800 to-gray-900 bg-clip-text text-transparent mb-2">
                {job.title}
              </h1>
              <p className="text-gray-500 font-mono">/{job.slug}</p>
            </div>
            <span className={`badge ${job.status === 'active' ? 'badge-success' : 'badge-gray'}`}>
              {job.status}
            </span>
          </div>

        {job.tags.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-4">
            {job.tags.map((tag) => (
              <span key={tag} className="badge badge-primary">
                {tag}
              </span>
            ))}
          </div>
        )}

          {job.description && (
            <div className="prose max-w-none">
              <p className="text-gray-700">{job.description}</p>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Link to={`/assessments/${jobId}`} className="card p-6 card-hover group relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-primary-500/5 to-indigo-500/5 opacity-0 group-hover:opacity-100 transition-opacity"></div>
          <div className="relative z-10">
            <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-primary-500 to-indigo-500 flex items-center justify-center mb-4 shadow-lg shadow-primary-500/30">
              <FileText className="h-6 w-6 text-white" />
            </div>
            <h3 className="text-lg font-bold text-gray-900 mb-2">Assessment</h3>
            <p className="text-gray-600 text-sm">
              {assessment
                ? `${assessment.sections.length} sections, ${assessment.sections.reduce((acc, s) => acc + s.questions.length, 0)} questions`
                : 'No assessment created yet'}
            </p>
          </div>
        </Link>

        <Link to={`/candidates?jobId=${jobId}`} className="card p-6 card-hover group relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-primary-500/5 to-indigo-500/5 opacity-0 group-hover:opacity-100 transition-opacity"></div>
          <div className="relative z-10">
            <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-primary-500 to-indigo-500 flex items-center justify-center mb-4 shadow-lg shadow-primary-500/30">
              <Users className="h-6 w-6 text-white" />
            </div>
            <h3 className="text-lg font-bold text-gray-900 mb-2">Candidates</h3>
            <p className="text-gray-600 text-sm">
              {candidates ? `${candidates.length} candidates` : '0 candidates'}
            </p>
          </div>
        </Link>

        <Link to={`/kanban?jobId=${jobId}`} className="card p-6 card-hover group relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-primary-500/5 to-indigo-500/5 opacity-0 group-hover:opacity-100 transition-opacity"></div>
          <div className="relative z-10">
            <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-primary-500 to-indigo-500 flex items-center justify-center mb-4 shadow-lg shadow-primary-500/30">
              <svg className="h-6 w-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17V7m0 10a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h2a2 2 0 012 2m0 10a2 2 0 002 2h2a2 2 0 002-2M9 7a2 2 0 012-2h2a2 2 0 012 2m0 10V7m0 10a2 2 0 002 2h2a2 2 0 002-2V7a2 2 0 00-2-2h-2a2 2 0 00-2 2" />
              </svg>
            </div>
            <h3 className="text-lg font-bold text-gray-900 mb-2">Pipeline</h3>
            <p className="text-gray-600 text-sm">
              View candidates by stage
            </p>
          </div>
        </Link>
      </div>
    </div>
  );
}

