import type { Assessment, AssessmentResponse } from '@/types';

const API_BASE = '/api';

export async function fetchAssessment(jobId: string): Promise<Assessment | null> {
  const response = await fetch(`${API_BASE}/assessments/${jobId}`);
  if (!response.ok) throw new Error('Failed to fetch assessment');
  return response.json();
}

export async function saveAssessment(jobId: string, assessment: Partial<Assessment>): Promise<Assessment> {
  const response = await fetch(`${API_BASE}/assessments/${jobId}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(assessment),
  });
  if (!response.ok) throw new Error('Failed to save assessment');
  return response.json();
}

export async function submitAssessmentResponse(
  jobId: string,
  data: Omit<AssessmentResponse, 'id' | 'submittedAt'>
): Promise<AssessmentResponse> {
  const response = await fetch(`${API_BASE}/assessments/${jobId}/submit`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!response.ok) throw new Error('Failed to submit assessment');
  return response.json();
}

