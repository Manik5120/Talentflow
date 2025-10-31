import type { Candidate, CandidatesQueryParams, PaginatedResponse, TimelineEvent } from '@/types';

const API_BASE = '/api';

export async function fetchCandidates(params: CandidatesQueryParams = {}): Promise<PaginatedResponse<Candidate>> {
  const queryParams = new URLSearchParams();
  
  if (params.search) queryParams.append('search', params.search);
  if (params.stage) queryParams.append('stage', params.stage);
  if (params.page) queryParams.append('page', params.page.toString());
  if (params.pageSize) queryParams.append('pageSize', params.pageSize.toString());
  
  const response = await fetch(`${API_BASE}/candidates?${queryParams}`);
  if (!response.ok) throw new Error('Failed to fetch candidates');
  return response.json();
}

export async function updateCandidate(id: string, data: Partial<Candidate>): Promise<Candidate> {
  const response = await fetch(`${API_BASE}/candidates/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!response.ok) throw new Error('Failed to update candidate');
  return response.json();
}

export async function fetchCandidateTimeline(id: string): Promise<TimelineEvent[]> {
  const response = await fetch(`${API_BASE}/candidates/${id}/timeline`);
  if (!response.ok) throw new Error('Failed to fetch timeline');
  return response.json();
}

