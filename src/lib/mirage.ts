import { createServer, Model, Response } from 'miragejs';
import type { Job, Candidate, Assessment, AssessmentResponse } from '@/types';
import { db } from './db';
import { generateJobs, generateCandidates, generateAssessments } from './seedData';

// Artificial delay and error rate
const delay = () => Math.random() * 1000 + 200; // 200-1200ms
const shouldFail = () => Math.random() < 0.08; // 8% error rate (within 5-10%)

export async function syncFromIndexedDB() {
  const jobs = await db.jobs.toArray();
  const candidates = await db.candidates.toArray();
  const assessments = await db.assessments.toArray();
  
  return { jobs, candidates, assessments };
}

export async function seedIndexedDB() {
  const existingJobs = await db.jobs.count();
  
  if (existingJobs === 0) {
    console.log('Seeding IndexedDB with initial data...');
    
    const jobs = generateJobs(25);
    const candidates = generateCandidates(1000, jobs.map(j => j.id));
    const assessments = generateAssessments(jobs.map(j => j.id));
    
    await db.jobs.bulkAdd(jobs);
    await db.candidates.bulkAdd(candidates);
    await db.assessments.bulkAdd(assessments);
    
    console.log('Seeding complete!');
  }
}

export function makeServer() {
  return createServer({
    models: {
      job: Model.extend<Partial<Job>>({}),
      candidate: Model.extend<Partial<Candidate>>({}),
      assessment: Model.extend<Partial<Assessment>>({}),
      assessmentResponse: Model.extend<Partial<AssessmentResponse>>({}),
    },

    routes() {
      this.namespace = 'api';
      this.timing = delay();

      // GET /jobs with pagination, filtering, sorting
      this.get('/jobs', async (_schema, request) => {
        await new Promise(resolve => setTimeout(resolve, delay()));
        
        const { search = '', status = '', page = '1', pageSize = '10', sort = 'order' } = request.queryParams as any;
        
        let jobs = await db.jobs.toArray();
        
        // Filter by status
        if (status) {
          jobs = jobs.filter(job => job.status === status);
        }
        
        // Filter by search
        if (search) {
          const searchLower = search.toLowerCase();
          jobs = jobs.filter(job => 
            job.title.toLowerCase().includes(searchLower) ||
            job.tags.some(tag => tag.toLowerCase().includes(searchLower))
          );
        }
        
        // Sort
        jobs.sort((a, b) => {
          if (sort === 'title') return a.title.localeCompare(b.title);
          if (sort === 'createdAt') return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
          return a.order - b.order;
        });
        
        const pageNum = parseInt(page);
        const pageSizeNum = parseInt(pageSize);
        const total = jobs.length;
        const totalPages = Math.ceil(total / pageSizeNum);
        const start = (pageNum - 1) * pageSizeNum;
        const paginatedJobs = jobs.slice(start, start + pageSizeNum);
        
        return {
          data: paginatedJobs,
          total,
          page: pageNum,
          pageSize: pageSizeNum,
          totalPages,
        };
      });

      // POST /jobs
      this.post('/jobs', async (_schema, request) => {
        await new Promise(resolve => setTimeout(resolve, delay()));
        
        if (shouldFail()) {
          return new Response(500, {}, { error: 'Failed to create job' });
        }
        
        const attrs = JSON.parse(request.requestBody);
        const job: Job = {
          id: `job-${Date.now()}`,
          ...attrs,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        
        await db.jobs.add(job);
        return job;
      });

      // PATCH /jobs/:id
      this.patch('/jobs/:id', async (_schema, request) => {
        await new Promise(resolve => setTimeout(resolve, delay()));
        
        if (shouldFail()) {
          return new Response(500, {}, { error: 'Failed to update job' });
        }
        
        const id = request.params.id;
        const attrs = JSON.parse(request.requestBody);
        
        await db.jobs.update(id, {
          ...attrs,
          updatedAt: new Date().toISOString(),
        });
        
        const updated = await db.jobs.get(id);
        return updated;
      });

      // PATCH /jobs/:id/reorder
      this.patch('/jobs/:id/reorder', async (_schema, request) => {
        await new Promise(resolve => setTimeout(resolve, delay()));
        
        if (shouldFail()) {
          return new Response(500, {}, { error: 'Failed to reorder job' });
        }
        
        const id = request.params.id;
        const { fromOrder, toOrder } = JSON.parse(request.requestBody);
        
        const jobs = await db.jobs.orderBy('order').toArray();
        const job = jobs.find(j => j.id === id);
        
        if (!job) {
          return new Response(404, {}, { error: 'Job not found' });
        }
        
        // Reorder logic
        if (fromOrder < toOrder) {
          // Moving down
          for (const j of jobs) {
            if (j.order > fromOrder && j.order <= toOrder) {
              await db.jobs.update(j.id, { order: j.order - 1 });
            }
          }
        } else {
          // Moving up
          for (const j of jobs) {
            if (j.order >= toOrder && j.order < fromOrder) {
              await db.jobs.update(j.id, { order: j.order + 1 });
            }
          }
        }
        
        await db.jobs.update(id, { order: toOrder });
        const updated = await db.jobs.get(id);
        return updated;
      });

      // GET /candidates with pagination, search, filtering
      this.get('/candidates', async (_schema, request) => {
        await new Promise(resolve => setTimeout(resolve, delay()));
        
        const { search = '', stage = '', page = '1', pageSize = '50' } = request.queryParams as any;
        
        let candidates = await db.candidates.toArray();
        
        // Server-side filter by stage
        if (stage) {
          candidates = candidates.filter(c => c.stage === stage);
        }
        
        // Client-side search (name/email) - but we'll apply it server-side for consistency
        if (search) {
          const searchLower = search.toLowerCase();
          candidates = candidates.filter(c =>
            c.name.toLowerCase().includes(searchLower) ||
            c.email.toLowerCase().includes(searchLower)
          );
        }
        
        const pageNum = parseInt(page);
        const pageSizeNum = parseInt(pageSize);
        const total = candidates.length;
        const totalPages = Math.ceil(total / pageSizeNum);
        const start = (pageNum - 1) * pageSizeNum;
        const paginatedCandidates = candidates.slice(start, start + pageSizeNum);
        
        return {
          data: paginatedCandidates,
          total,
          page: pageNum,
          pageSize: pageSizeNum,
          totalPages,
        };
      });

      // POST /candidates
      this.post('/candidates', async (_schema, request) => {
        await new Promise(resolve => setTimeout(resolve, delay()));
        
        if (shouldFail()) {
          return new Response(500, {}, { error: 'Failed to create candidate' });
        }
        
        const attrs = JSON.parse(request.requestBody);
        const candidate: Candidate = {
          id: `candidate-${Date.now()}`,
          notes: [],
          appliedAt: new Date().toISOString(),
          ...attrs,
        };
        
        await db.candidates.add(candidate);
        return candidate;
      });

      // PATCH /candidates/:id
      this.patch('/candidates/:id', async (_schema, request) => {
        await new Promise(resolve => setTimeout(resolve, delay()));
        
        if (shouldFail()) {
          return new Response(500, {}, { error: 'Failed to update candidate' });
        }
        
        const id = request.params.id;
        const attrs = JSON.parse(request.requestBody);
        
        await db.candidates.update(id, attrs);
        const updated = await db.candidates.get(id);
        return updated;
      });

      // GET /candidates/:id/timeline
      this.get('/candidates/:id/timeline', async (_schema, request) => {
        await new Promise(resolve => setTimeout(resolve, delay()));
        
        const id = request.params.id;
        const candidate = await db.candidates.get(id);
        
        if (!candidate) {
          return new Response(404, {}, { error: 'Candidate not found' });
        }
        
        // Generate mock timeline
        const timeline = [
          {
            id: '1',
            type: 'applied',
            timestamp: candidate.appliedAt,
          },
          ...candidate.notes.map((note, idx) => ({
            id: `note-${idx}`,
            type: 'note_added',
            note,
            timestamp: note.createdAt,
          })),
        ];
        
        return timeline.sort((a, b) => 
          new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
        );
      });

      // GET /assessments/:jobId
      this.get('/assessments/:jobId', async (_schema, request) => {
        await new Promise(resolve => setTimeout(resolve, delay()));
        
        const jobId = request.params.jobId;
        const assessment = await db.assessments.where('jobId').equals(jobId).first();
        
        if (!assessment) {
          return null;
        }
        
        return assessment;
      });

      // PUT /assessments/:jobId
      this.put('/assessments/:jobId', async (_schema, request) => {
        await new Promise(resolve => setTimeout(resolve, delay()));
        
        if (shouldFail()) {
          return new Response(500, {}, { error: 'Failed to save assessment' });
        }
        
        const jobId = request.params.jobId;
        const attrs = JSON.parse(request.requestBody);
        
        const existing = await db.assessments.where('jobId').equals(jobId).first();
        
        if (existing) {
          await db.assessments.update(existing.id, {
            ...attrs,
            updatedAt: new Date().toISOString(),
          });
          return await db.assessments.get(existing.id);
        } else {
          const assessment: Assessment = {
            id: `assessment-${Date.now()}`,
            jobId,
            ...attrs,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          };
          await db.assessments.add(assessment);
          return assessment;
        }
      });

      // POST /assessments/:jobId/submit
      this.post('/assessments/:jobId/submit', async (_schema, request) => {
        await new Promise(resolve => setTimeout(resolve, delay()));
        
        if (shouldFail()) {
          return new Response(500, {}, { error: 'Failed to submit assessment' });
        }
        
        const attrs = JSON.parse(request.requestBody);
        const response: AssessmentResponse = {
          id: `response-${Date.now()}`,
          submittedAt: new Date().toISOString(),
          ...attrs,
        };
        
        await db.assessmentResponses.add(response);
        return response;
      });

      this.passthrough('https://fonts.googleapis.com/**');
    },
  });
}

