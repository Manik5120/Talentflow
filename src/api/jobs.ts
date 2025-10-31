import type { Job, JobsQueryParams, PaginatedResponse } from '@/types';

const API_BASE = '/api';

export async function fetchJobs(params: JobsQueryParams = {}): Promise<PaginatedResponse<Job>> {
  const queryParams = new URLSearchParams();
  
  if (params.search) queryParams.append('search', params.search);
  if (params.status) queryParams.append('status', params.status);
  if (params.page) queryParams.append('page', params.page.toString());
  if (params.pageSize) queryParams.append('pageSize', params.pageSize.toString());
  if (params.sort) queryParams.append('sort', params.sort);
  
  const response = await fetch(`${API_BASE}/jobs?${queryParams}`);
  if (!response.ok) throw new Error('Failed to fetch jobs');
  return response.json();
}

export async function createJob(job: Partial<Job>): Promise<Job> {
  const response = await fetch(`${API_BASE}/jobs`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(job),
  });
  if (!response.ok) throw new Error('Failed to create job');
  return response.json();
}

export async function updateJob(id: string, job: Partial<Job>): Promise<Job> {
  const response = await fetch(`${API_BASE}/jobs/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(job),
  });
  if (!response.ok) throw new Error('Failed to update job');
  return response.json();
}

export async function reorderJob(id: string, fromOrder: number, toOrder: number): Promise<Job> {
  const response = await fetch(`${API_BASE}/jobs/${id}/reorder`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ fromOrder, toOrder }),
  });
  if (!response.ok) throw new Error('Failed to reorder job');
  return response.json();
}

