import type { Job, Candidate, Assessment, CandidateStage } from '@/types';

const jobTitles = [
  'Senior Frontend Developer',
  'Backend Engineer',
  'Full Stack Developer',
  'DevOps Engineer',
  'Product Manager',
  'UX/UI Designer',
  'Data Scientist',
  'Machine Learning Engineer',
  'QA Engineer',
  'Technical Writer',
  'Security Engineer',
  'Mobile Developer',
  'Cloud Architect',
  'Scrum Master',
  'Business Analyst',
  'Solutions Architect',
  'Site Reliability Engineer',
  'Growth Hacker',
  'Content Strategist',
  'Customer Success Manager',
  'Sales Engineer',
  'Marketing Manager',
  'HR Manager',
  'Finance Manager',
  'Operations Manager',
];

const tags = [
  'Remote', 'Full-time', 'Part-time', 'Contract', 'Urgent', 'Senior', 
  'Junior', 'Mid-level', 'Tech', 'Management', 'Design', 'Marketing'
];

const firstNames = [
  'Emma', 'Liam', 'Olivia', 'Noah', 'Ava', 'Ethan', 'Sophia', 'Mason', 'Isabella', 'William',
  'Mia', 'James', 'Charlotte', 'Benjamin', 'Amelia', 'Lucas', 'Harper', 'Henry', 'Evelyn', 'Alexander',
  'Abigail', 'Michael', 'Emily', 'Daniel', 'Elizabeth', 'Matthew', 'Sofia', 'Jackson', 'Avery', 'Sebastian',
  'Ella', 'David', 'Scarlett', 'Joseph', 'Grace', 'Samuel', 'Chloe', 'John', 'Victoria', 'Owen',
  'Riley', 'Jack', 'Aria', 'Luke', 'Lily', 'Jayden', 'Aubrey', 'Dylan', 'Zoey', 'Grayson'
];

const lastNames = [
  'Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis', 'Rodriguez', 'Martinez',
  'Hernandez', 'Lopez', 'Gonzalez', 'Wilson', 'Anderson', 'Thomas', 'Taylor', 'Moore', 'Jackson', 'Martin',
  'Lee', 'Perez', 'Thompson', 'White', 'Harris', 'Sanchez', 'Clark', 'Ramirez', 'Lewis', 'Robinson',
  'Walker', 'Young', 'Allen', 'King', 'Wright', 'Scott', 'Torres', 'Nguyen', 'Hill', 'Flores',
  'Green', 'Adams', 'Nelson', 'Baker', 'Hall', 'Rivera', 'Campbell', 'Mitchell', 'Carter', 'Roberts'
];

const stages: CandidateStage[] = ['applied', 'screen', 'tech', 'offer', 'hired', 'rejected'];

function generateSlug(title: string): string {
  return title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

export function generateJobs(count: number = 25): Job[] {
  const jobs: Job[] = [];
  const now = Date.now();
  
  for (let i = 0; i < count; i++) {
    const title = jobTitles[i % jobTitles.length];
    const status = Math.random() > 0.6 ? 'active' : 'archived';
    const jobTags = Array.from(
      { length: Math.floor(Math.random() * 3) + 1 },
      () => tags[Math.floor(Math.random() * tags.length)]
    );
    
    jobs.push({
      id: `job-${i + 1}`,
      title: i >= jobTitles.length ? `${title} ${Math.floor(i / jobTitles.length) + 1}` : title,
      slug: generateSlug(title) + (i >= jobTitles.length ? `-${Math.floor(i / jobTitles.length) + 1}` : ''),
      status,
      tags: [...new Set(jobTags)],
      order: i,
      description: `We are looking for an experienced ${title} to join our team. This is a great opportunity to work on challenging projects.`,
      createdAt: new Date(now - Math.random() * 90 * 24 * 60 * 60 * 1000).toISOString(),
      updatedAt: new Date(now - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString(),
    });
  }
  
  return jobs;
}

export function generateCandidates(count: number = 1000, jobIds: string[]): Candidate[] {
  const candidates: Candidate[] = [];
  const now = Date.now();
  
  for (let i = 0; i < count; i++) {
    const firstName = firstNames[Math.floor(Math.random() * firstNames.length)];
    const lastName = lastNames[Math.floor(Math.random() * lastNames.length)];
    const email = `${firstName.toLowerCase()}.${lastName.toLowerCase()}${i}@example.com`;
    const stage = stages[Math.floor(Math.random() * stages.length)];
    const jobId = jobIds[Math.floor(Math.random() * jobIds.length)];
    
    candidates.push({
      id: `candidate-${i + 1}`,
      name: `${firstName} ${lastName}`,
      email,
      stage,
      jobId,
      appliedAt: new Date(now - Math.random() * 60 * 24 * 60 * 60 * 1000).toISOString(),
      notes: [],
    });
  }
  
  return candidates;
}

export function generateAssessments(jobIds: string[]): Assessment[] {
  const assessments: Assessment[] = [];
  const now = Date.now();
  
  // Create at least 3 assessments
  const selectedJobs = jobIds.slice(0, Math.max(3, Math.floor(jobIds.length / 3)));
  
  selectedJobs.forEach((jobId, index) => {
    assessments.push({
      id: `assessment-${index + 1}`,
      jobId,
      title: `Assessment for ${jobId}`,
      sections: [
        {
          id: `section-${index}-1`,
          title: 'Technical Skills',
          description: 'Please answer the following questions about your technical background.',
          questions: [
            {
              id: `q-${index}-1`,
              type: 'single-choice',
              text: 'How many years of experience do you have?',
              required: true,
              options: ['0-2 years', '2-5 years', '5-10 years', '10+ years'],
            },
            {
              id: `q-${index}-2`,
              type: 'multi-choice',
              text: 'Which programming languages are you proficient in?',
              required: true,
              options: ['JavaScript', 'TypeScript', 'Python', 'Java', 'Go', 'Rust', 'C++'],
            },
            {
              id: `q-${index}-3`,
              type: 'single-choice',
              text: 'Are you open to relocation?',
              required: true,
              options: ['Yes', 'No'],
            },
            {
              id: `q-${index}-4`,
              type: 'short-text',
              text: 'If yes, which cities are you considering?',
              required: false,
              maxLength: 100,
              conditionalOn: {
                questionId: `q-${index}-3`,
                expectedValue: 'Yes',
              },
            },
          ],
        },
        {
          id: `section-${index}-2`,
          title: 'Experience & Background',
          questions: [
            {
              id: `q-${index}-5`,
              type: 'long-text',
              text: 'Describe your most challenging project and how you overcame obstacles.',
              required: true,
              maxLength: 1000,
            },
            {
              id: `q-${index}-6`,
              type: 'short-text',
              text: 'What is your GitHub username?',
              required: false,
              maxLength: 50,
            },
            {
              id: `q-${index}-7`,
              type: 'numeric',
              text: 'What is your expected salary (in thousands USD)?',
              required: true,
              minValue: 30,
              maxValue: 500,
            },
          ],
        },
        {
          id: `section-${index}-3`,
          title: 'Additional Information',
          questions: [
            {
              id: `q-${index}-8`,
              type: 'file-upload',
              text: 'Upload your resume (PDF)',
              required: true,
            },
            {
              id: `q-${index}-9`,
              type: 'file-upload',
              text: 'Upload your portfolio (optional)',
              required: false,
            },
            {
              id: `q-${index}-10`,
              type: 'long-text',
              text: 'Why do you want to work with us?',
              required: true,
              maxLength: 500,
            },
            {
              id: `q-${index}-11`,
              type: 'single-choice',
              text: 'How did you hear about this position?',
              required: true,
              options: ['LinkedIn', 'Company Website', 'Job Board', 'Referral', 'Other'],
            },
          ],
        },
      ],
      createdAt: new Date(now - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString(),
      updatedAt: new Date(now - Math.random() * 7 * 24 * 60 * 60 * 1000).toISOString(),
    });
  });
  
  return assessments;
}

