import Dexie, { Table } from 'dexie';
import type { Job, Candidate, Assessment, AssessmentResponse } from '@/types';

export class TalentFlowDB extends Dexie {
  jobs!: Table<Job, string>;
  candidates!: Table<Candidate, string>;
  assessments!: Table<Assessment, string>;
  assessmentResponses!: Table<AssessmentResponse, string>;

  constructor() {
    super('TalentFlowDB');
    
    this.version(1).stores({
      jobs: 'id, slug, status, order, createdAt',
      candidates: 'id, email, stage, jobId, appliedAt',
      assessments: 'id, jobId, createdAt',
      assessmentResponses: 'id, assessmentId, candidateId, jobId, submittedAt',
    });
  }
}

export const db = new TalentFlowDB();

