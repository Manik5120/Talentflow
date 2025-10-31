export interface Job {
  id: string;
  title: string;
  slug: string;
  status: 'active' | 'archived';
  tags: string[];
  order: number;
  description?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Candidate {
  id: string;
  name: string;
  email: string;
  stage: CandidateStage;
  jobId: string;
  appliedAt: string;
  notes: Note[];
}

export type CandidateStage = 'applied' | 'screen' | 'tech' | 'offer' | 'hired' | 'rejected';

export interface Note {
  id: string;
  content: string;
  mentions: string[];
  createdAt: string;
  author: string;
}

export interface TimelineEvent {
  id: string;
  type: 'stage_change' | 'note_added' | 'applied';
  fromStage?: CandidateStage;
  toStage?: CandidateStage;
  note?: Note;
  timestamp: string;
}

export interface Assessment {
  id: string;
  jobId: string;
  title: string;
  sections: AssessmentSection[];
  createdAt: string;
  updatedAt: string;
}

export interface AssessmentSection {
  id: string;
  title: string;
  description?: string;
  questions: Question[];
}

export type QuestionType = 'single-choice' | 'multi-choice' | 'short-text' | 'long-text' | 'numeric' | 'file-upload';

export interface Question {
  id: string;
  type: QuestionType;
  text: string;
  required: boolean;
  options?: string[]; // for choice questions
  minValue?: number; // for numeric
  maxValue?: number; // for numeric
  maxLength?: number; // for text
  conditionalOn?: {
    questionId: string;
    expectedValue: string | string[];
  };
}

export interface AssessmentResponse {
  id: string;
  assessmentId: string;
  candidateId: string;
  jobId: string;
  answers: Record<string, Answer>;
  submittedAt: string;
}

export interface Answer {
  questionId: string;
  value: string | string[] | number | null;
}

export interface JobsQueryParams {
  search?: string;
  status?: 'active' | 'archived' | '';
  page?: number;
  pageSize?: number;
  sort?: 'title' | 'createdAt' | 'order';
}

export interface CandidatesQueryParams {
  search?: string;
  stage?: CandidateStage | '';
  page?: number;
  pageSize?: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

