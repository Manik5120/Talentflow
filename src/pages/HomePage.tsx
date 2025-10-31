import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { 
  Briefcase, 
  Users, 
  Trello, 
  ArrowRight, 
  CheckCircle, 
  Plus, 
  Search,
  TrendingUp,
  Clock,
  Sparkles
} from 'lucide-react';
import { db } from '@/lib/db';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function HomePage() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');

  const { data: jobs } = useQuery({
    queryKey: ['jobs-count'],
    queryFn: () => db.jobs.toArray(),
  });

  const { data: candidates } = useQuery({
    queryKey: ['candidates-count'],
    queryFn: () => db.candidates.toArray(),
  });

  const activeJobs = jobs?.filter(j => j.status === 'active').length || 0;
  const totalCandidates = candidates?.length || 0;
  const hiredCandidates = candidates?.filter(c => c.stage === 'hired').length || 0;
  const inPipeline = candidates?.filter(c => ['applied', 'screen', 'tech', 'offer'].includes(c.stage)).length || 0;
  const recentJobs = jobs?.filter(j => j.status === 'active').slice(0, 6) || [];

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/jobs?search=${encodeURIComponent(searchQuery.trim())}`);
    } else {
      navigate('/jobs');
    }
  };

  const stats = [
    {
      label: 'Active Positions',
      value: activeJobs,
      icon: Briefcase,
      color: 'text-primary-600',
      bgColor: 'bg-primary-50',
      borderColor: 'border-primary-100',
      trend: '+12%',
    },
    {
      label: 'Candidates',
      value: totalCandidates,
      icon: Users,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
      borderColor: 'border-blue-100',
      trend: '+24%',
    },
    {
      label: 'In Pipeline',
      value: inPipeline,
      icon: TrendingUp,
      color: 'text-purple-600',
      bgColor: 'bg-purple-50',
      borderColor: 'border-purple-100',
      trend: '+8%',
    },
    {
      label: 'Placed',
      value: hiredCandidates,
      icon: CheckCircle,
      color: 'text-green-600',
      bgColor: 'bg-green-50',
      borderColor: 'border-green-100',
      trend: null,
    },
  ];

  return (
    <div className="animate-fade-in">
      {/* Hero Section - Enhanced Design */}
      <section className="relative overflow-hidden bg-gradient-to-br from-white via-primary-50/40 to-indigo-50/30 py-24 mb-20 rounded-3xl border border-primary-100/50">
        {/* Decorative Background Elements */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-br from-primary-400/20 to-indigo-400/20 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-gradient-to-tr from-purple-400/20 to-pink-400/20 rounded-full blur-3xl"></div>
        
        <div className="relative z-10 max-w-6xl mx-auto px-6">
          <div className="text-center mb-12">
            {/* Logo/Brand Icon */}
            <div className="flex justify-center mb-6">
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-r from-primary-500 to-indigo-500 rounded-2xl blur-xl opacity-50 animate-pulse-slow"></div>
                <div className="relative bg-gradient-to-r from-primary-500 to-indigo-500 p-4 rounded-2xl shadow-xl shadow-primary-500/30">
                  <Sparkles className="h-10 w-10 text-white" />
                </div>
              </div>
            </div>

            <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold text-gray-900 mb-6 leading-tight">
              Find the Right Talent,
              <span className="block text-transparent bg-clip-text bg-gradient-to-r from-primary-600 to-indigo-600 mt-3">
                Faster & Smarter
              </span>
            </h1>
            
            <p className="text-lg md:text-xl text-gray-700 max-w-3xl mx-auto mb-10 leading-relaxed">
              Streamline your entire hiring process from posting jobs to placing candidates—all in one powerful, intuitive platform.
            </p>
            
            {/* Enhanced Search Bar */}
            <form onSubmit={handleSearch} className="max-w-3xl mx-auto mb-10">
              <div className="flex gap-0 bg-white rounded-2xl shadow-xl shadow-primary-500/10 border-2 border-gray-200 overflow-hidden hover:border-primary-300 transition-all">
                <div className="flex-1 flex items-center px-6 py-4">
                  <Search className="h-6 w-6 text-gray-400 mr-4 flex-shrink-0" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search jobs, candidates, or skills..."
                    className="flex-1 border-0 focus:ring-0 text-gray-900 placeholder-gray-400 text-lg bg-transparent"
                  />
                </div>
                <button
                  type="submit"
                  className="btn btn-primary px-10 py-4 rounded-none font-semibold text-lg shadow-none"
                >
                  Search
                </button>
              </div>
            </form>

            {/* Enhanced Quick Actions */}
            <div className="flex flex-wrap justify-center gap-4">
              <Link
                to="/jobs"
                className="inline-flex items-center gap-2 px-8 py-4 bg-white border-2 border-gray-200 rounded-xl font-semibold text-gray-700 hover:border-primary-500 hover:text-primary-600 hover:shadow-lg transition-all"
              >
                <Briefcase className="h-5 w-5" />
                View All Jobs
              </Link>
              <Link
                to="/jobs"
                className="inline-flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-primary-600 to-indigo-600 text-white rounded-xl font-semibold hover:from-primary-700 hover:to-indigo-700 transition-all shadow-lg shadow-primary-500/30 hover:shadow-xl hover:scale-105"
              >
                <Plus className="h-5 w-5" />
                Post a Job
              </Link>
              <Link
                to="/kanban"
                className="inline-flex items-center gap-2 px-8 py-4 bg-white border-2 border-gray-200 rounded-xl font-semibold text-gray-700 hover:border-primary-500 hover:text-primary-600 hover:shadow-lg transition-all"
              >
                <Trello className="h-5 w-5" />
                View Pipeline
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Dashboard - Enhanced Cards */}
      <section className="mb-20">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat, idx) => (
            <div
              key={stat.label}
              className="group bg-white rounded-2xl p-6 border-2 border-gray-100 shadow-sm hover:shadow-xl hover:border-primary-200 transition-all duration-300 animate-slide-up transform hover:-translate-y-1"
              style={{ animationDelay: `${idx * 50}ms` }}
            >
              <div className="flex items-center justify-between mb-5">
                <div className={`p-3.5 rounded-xl ${stat.bgColor} border-2 ${stat.borderColor} group-hover:scale-110 transition-transform`}>
                  <stat.icon className={`h-6 w-6 ${stat.color}`} />
                </div>
                {stat.trend && (
                  <span className="text-xs font-bold text-green-600 bg-green-50 px-3 py-1.5 rounded-full border border-green-200">
                    {stat.trend}
                  </span>
                )}
              </div>
              <div className="text-4xl md:text-5xl font-bold text-gray-900 mb-2">{stat.value}</div>
              <div className="text-sm font-semibold text-gray-600 uppercase tracking-wide">{stat.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Main Content Grid - Better Alignment */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-16">
        {/* Featured Jobs - Left Column (8 columns) */}
        <div className="lg:col-span-8">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-3xl font-bold text-gray-900 mb-2">Open Positions</h2>
              <p className="text-gray-600">Discover and manage your active job postings</p>
            </div>
            <Link
              to="/jobs"
              className="text-primary-600 hover:text-primary-700 font-semibold text-sm flex items-center gap-2 px-4 py-2 rounded-lg hover:bg-primary-50 transition-all"
            >
              View all
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {recentJobs.length > 0 ? (
            <div className="space-y-4">
              {recentJobs.map((job, idx) => (
                <Link
                  key={job.id}
                  to={`/jobs/${job.id}`}
                  className="group block bg-white rounded-2xl p-6 border-2 border-gray-200 hover:border-primary-300 hover:shadow-xl transition-all duration-300 animate-slide-up transform hover:-translate-y-1"
                  style={{ animationDelay: `${idx * 50}ms` }}
                >
                  <div className="flex items-start justify-between gap-6">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 mb-3 flex-wrap">
                        <h3 className="text-xl font-bold text-gray-900 group-hover:text-primary-600 transition-colors">
                          {job.title}
                        </h3>
                        <span className={`badge ${job.status === 'active' ? 'badge-success' : 'badge-gray'} flex-shrink-0`}>
                          {job.status}
                        </span>
                      </div>
                      {job.description && (
                        <p className="text-gray-600 text-sm mb-4 line-clamp-2 leading-relaxed">
                          {job.description}
                        </p>
                      )}
                      <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500">
                        <div className="flex items-center gap-2">
                          <Clock className="h-4 w-4 flex-shrink-0" />
                          <span>Posted {new Date(job.createdAt).toLocaleDateString()}</span>
                        </div>
                        {job.tags.length > 0 && (
                          <div className="flex items-center gap-2 flex-wrap">
                            {job.tags.slice(0, 3).map((tag) => (
                              <span key={tag} className="badge badge-primary text-xs">
                                {tag}
                              </span>
                            ))}
                            {job.tags.length > 3 && (
                              <span className="text-xs text-gray-400 font-medium">+{job.tags.length - 3} more</span>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                    <ArrowRight className="h-6 w-6 text-gray-400 group-hover:text-primary-600 group-hover:translate-x-1 transition-all flex-shrink-0 mt-1" />
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-2xl p-16 border-2 border-gray-200 text-center">
              <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gray-100 mb-6">
                <Briefcase className="h-10 w-10 text-gray-400" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">No active job postings yet</h3>
              <p className="text-gray-600 mb-8">Get started by creating your first job posting</p>
              <Link
                to="/jobs"
                className="btn btn-primary inline-flex items-center gap-2 shadow-lg shadow-primary-500/30"
              >
                <Plus className="h-5 w-5" />
                Create Your First Job
              </Link>
            </div>
          )}
        </div>

        {/* Quick Stats & Actions - Right Column (4 columns) */}
        <div className="lg:col-span-4 space-y-6">
          {/* Quick Actions Card - Enhanced */}
          <div className="bg-gradient-to-br from-primary-600 via-primary-700 to-indigo-600 rounded-2xl p-6 text-white shadow-xl shadow-primary-500/30 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl"></div>
            <div className="relative z-10">
              <div className="flex items-center gap-2 mb-6">
                <div className="p-2 bg-white/20 rounded-lg">
                  <Sparkles className="h-5 w-5" />
                </div>
                <h3 className="text-xl font-bold">Quick Actions</h3>
              </div>
              <div className="space-y-3">
                <Link
                  to="/jobs"
                  className="flex items-center gap-3 p-4 bg-white/10 backdrop-blur-sm rounded-xl hover:bg-white/20 transition-all group border border-white/20"
                >
                  <div className="p-2.5 bg-white/20 rounded-lg group-hover:bg-white/30 group-hover:scale-110 transition-all">
                    <Plus className="h-5 w-5" />
                  </div>
                  <span className="font-semibold flex-1">Post a New Job</span>
                  <ArrowRight className="h-4 w-4 opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
                </Link>
                <Link
                  to="/candidates"
                  className="flex items-center gap-3 p-4 bg-white/10 backdrop-blur-sm rounded-xl hover:bg-white/20 transition-all group border border-white/20"
                >
                  <div className="p-2.5 bg-white/20 rounded-lg group-hover:bg-white/30 group-hover:scale-110 transition-all">
                    <Users className="h-5 w-5" />
                  </div>
                  <span className="font-semibold flex-1">Browse Candidates</span>
                  <ArrowRight className="h-4 w-4 opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
                </Link>
                <Link
                  to="/kanban"
                  className="flex items-center gap-3 p-4 bg-white/10 backdrop-blur-sm rounded-xl hover:bg-white/20 transition-all group border border-white/20"
                >
                  <div className="p-2.5 bg-white/20 rounded-lg group-hover:bg-white/30 group-hover:scale-110 transition-all">
                    <Trello className="h-5 w-5" />
                  </div>
                  <span className="font-semibold flex-1">Manage Pipeline</span>
                  <ArrowRight className="h-4 w-4 opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
                </Link>
              </div>
            </div>
          </div>

          {/* Pipeline Summary Card - Enhanced */}
          <div className="bg-white rounded-2xl p-6 border-2 border-gray-200 shadow-sm hover:shadow-md transition-all">
            <div className="flex items-center gap-2 mb-6">
              <div className="p-2 bg-primary-50 rounded-lg">
                <Trello className="h-5 w-5 text-primary-600" />
              </div>
              <h3 className="text-lg font-bold text-gray-900">Pipeline Overview</h3>
            </div>
            <div className="space-y-3 mb-6">
              {[
                { stage: 'Applied', count: candidates?.filter(c => c.stage === 'applied').length || 0, color: 'bg-blue-500', bgColor: 'bg-blue-50' },
                { stage: 'Screening', count: candidates?.filter(c => c.stage === 'screen').length || 0, color: 'bg-yellow-500', bgColor: 'bg-yellow-50' },
                { stage: 'Tech Interview', count: candidates?.filter(c => c.stage === 'tech').length || 0, color: 'bg-purple-500', bgColor: 'bg-purple-50' },
                { stage: 'Offer', count: candidates?.filter(c => c.stage === 'offer').length || 0, color: 'bg-orange-500', bgColor: 'bg-orange-50' },
                { stage: 'Hired', count: candidates?.filter(c => c.stage === 'hired').length || 0, color: 'bg-green-500', bgColor: 'bg-green-50' },
              ].map((item) => (
                <Link
                  key={item.stage}
                  to={`/kanban`}
                  className="flex items-center justify-between p-3.5 rounded-xl hover:bg-gray-50 transition-all group border border-transparent hover:border-gray-200"
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-3 h-3 rounded-full ${item.color} shadow-sm`}></div>
                    <span className="text-sm font-medium text-gray-700 group-hover:text-primary-600 transition-colors">
                      {item.stage}
                    </span>
                  </div>
                  <span className="text-sm font-bold text-gray-900 px-2.5 py-1 rounded-lg bg-gray-50 group-hover:bg-primary-50 transition-colors">
                    {item.count}
                  </span>
                </Link>
              ))}
            </div>
            <Link
              to="/kanban"
              className="w-full btn btn-secondary text-center flex items-center justify-center gap-2 hover:bg-primary-50 hover:border-primary-300 transition-all"
            >
              View Full Pipeline
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {/* Activity Card - Enhanced */}
          <div className="bg-white rounded-2xl p-6 border-2 border-gray-200 shadow-sm hover:shadow-md transition-all">
            <div className="flex items-center gap-2 mb-6">
              <div className="p-2 bg-indigo-50 rounded-lg">
                <Clock className="h-5 w-5 text-indigo-600" />
              </div>
              <h3 className="text-lg font-bold text-gray-900">Recent Activity</h3>
            </div>
            <div className="space-y-4 text-sm">
              <div className="flex items-start gap-4 p-3 rounded-xl hover:bg-gray-50 transition-colors">
                <div className="p-2.5 bg-primary-50 rounded-xl flex-shrink-0">
                  <Users className="h-4 w-4 text-primary-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-gray-900 font-semibold mb-1">
                    {totalCandidates > 0 ? `${totalCandidates} candidates` : 'No candidates yet'}
                  </p>
                  <p className="text-gray-500 text-xs leading-relaxed">
                    {activeJobs > 0 ? `Across ${activeJobs} active job${activeJobs !== 1 ? 's' : ''}` : 'No active jobs yet'}
                  </p>
                </div>
              </div>
              {hiredCandidates > 0 && (
                <div className="flex items-start gap-4 p-3 rounded-xl hover:bg-gray-50 transition-colors">
                  <div className="p-2.5 bg-green-50 rounded-xl flex-shrink-0">
                    <CheckCircle className="h-4 w-4 text-green-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-gray-900 font-semibold mb-1">
                      {hiredCandidates} candidate{hiredCandidates !== 1 ? 's' : ''} successfully placed
                    </p>
                    <p className="text-gray-500 text-xs leading-relaxed">Great progress!</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
