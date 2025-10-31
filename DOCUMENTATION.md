# TalentFlow - Complete Documentation

A comprehensive guide to the TalentFlow hiring platform, covering features, architecture, technical decisions, and development workflows.

## Table of Contents

1. [What's This About?](#whats-this-about)
2. [Quick Start](#quick-start)
3. [Features Deep Dive](#features-deep-dive)
4. [Architecture & Data Flow](#architecture--data-flow)
5. [Project Structure](#project-structure)
6. [API Reference](#api-reference)
7. [Technical Decisions](#technical-decisions)
8. [Development Guide](#development-guide)
9. [Known Issues](#known-issues)

## What's This About?

TalentFlow is a modern hiring platform built with React that lets HR teams manage the entire recruitment process - from posting jobs to tracking candidates through the pipeline. Everything runs in the browser with local persistence, so you can work offline and your data sticks around.

I built this as a frontend-only application to demonstrate modern React patterns and best practices. It's a fully functional hiring platform that you can run locally without any backend setup. The app simulates a real API using MirageJS, stores everything in IndexedDB for persistence, and includes all the features you'd expect from a modern hiring tool.

The best part? Everything survives page refreshes, works offline, and handles errors gracefully. It's the kind of app that feels fast and responsive because it updates optimistically and rolls back on errors automatically.

## Quick Start

Get up and running in seconds:

```bash
# Install dependencies
npm install

# Start the dev server
npm run dev

# Open http://localhost:5173 in your browser
```

That's it! The app will automatically seed itself with 25 jobs, 1,000 candidates, and a few assessments so you can start exploring immediately.

For production builds:

```bash
npm run build
npm run preview
```

## Features Deep Dive

### Jobs Management

**Post and Manage Job Listings**

Create new job postings with titles, descriptions, and tags. The app auto-generates SEO-friendly slugs for each job. You can:

- **Search & Filter**: Find jobs by title or tags, filter by active/archived status
- **Organize**: Drag and drop jobs to reorder them. The UI updates instantly, and if the API call fails (happens ~8% of the time for testing), it automatically rolls back
- **Archive**: Move inactive jobs to archived status without deleting them
- **Deep Links**: Share direct links to specific jobs via `/jobs/:jobId`

The job board supports server-like pagination, so even with hundreds of jobs, everything stays snappy.

### Candidates Management

**Track Applicants Through the Pipeline**

The candidates page is built to handle scale. With 1,000+ candidates in the seed data, I used virtualization to only render what's visible. You can:

- **Search**: Real-time search by candidate name or email (client-side, instant results)
- **Filter**: Filter by hiring stage (applied, screening, technical interview, offer, hired, rejected)
- **View Profiles**: Click any candidate to see their full profile with a timeline of status changes
- **Add Notes**: Leave notes with @mentions support (the mentions UI is there, fully functional)
- **Kanban Board**: Visual pipeline management - drag candidates between stages

The virtualization means scrolling through thousands of candidates stays smooth at 60fps. Only what's on screen gets rendered.

### Assessment Builder

**Create Custom Quizzes and Forms**

For each job, you can build custom assessments with different question types:

- **Single Choice**: Radio buttons for one answer
- **Multiple Choice**: Checkboxes for multiple selections
- **Short Text**: Input fields with max length validation
- **Long Text**: Textareas with character counts
- **Numeric**: Number inputs with min/max range validation
- **File Upload**: UI stub (doesn't actually upload, but the interface is there)

**Smart Features:**

- **Live Preview**: See how the assessment will look as you build it
- **Conditional Logic**: Questions can show/hide based on previous answers (e.g., "Do you have experience?" → Yes → Shows follow-up questions)
- **Validation**: Required fields, numeric ranges, text length limits - all enforced
- **Auto-Save**: Assessment state and candidate responses are saved locally

The assessment form runtime handles all validation, shows progress, and saves answers automatically so candidates don't lose their work.

### Kanban Board

**Visual Pipeline Management**

The Kanban board is where the magic happens. See all your candidates organized by stage:

- **Six Stages**: Applied → Screening → Technical → Offer → Hired/Rejected
- **Drag & Drop**: Move candidates between stages by dragging cards
- **Optimistic Updates**: Cards move instantly, rollback on API failure
- **Job Filtering**: View candidates for a specific job or see everything

Each column shows the count, and cards display candidate name, email, and application date. Click the link icon to jump to their full profile.

## Architecture & Data Flow

### Architecture Overview

```
┌──────────────┐
│  React UI    │  ← Components, pages, routing
└──────┬───────┘
       │
       ▼
┌──────────────────┐
│ TanStack Query   │  ← Data fetching, caching, optimistic updates
└──────┬───────────┘
       │
       ▼
┌──────────────────┐
│   MirageJS       │  ← Simulates REST API (200-1200ms latency, 5-10% errors)
└──────┬───────────┘
       │
       ▼
┌──────────────────┐
│   IndexedDB      │  ← Local persistence (survives page refresh)
│   (via Dexie)    │
└──────────────────┘
```

**The Flow:**

1. User interacts with UI (creates job, moves candidate, etc.)
2. React component calls API client function
3. TanStack Query intercepts and manages the request
4. MirageJS simulates API call with artificial delay and potential failure
5. On success, data writes through to IndexedDB
6. UI updates optimistically (or rolls back on error)

### Data Flow Deep Dive

**Reading Data:**

When a component needs data, it uses TanStack Query's `useQuery` hook. The query key determines caching - same key = cached data. Query functions can read directly from IndexedDB for instant results, or hit the MirageJS API for server-like behavior.

**Writing Data:**

Mutations use `useMutation` with optimistic update patterns. The UI updates immediately, then the API call happens in the background. If it fails, TanStack Query automatically rolls back to the previous state. This makes the app feel instant while still handling errors gracefully.

**Persistence:**

Every write operation goes through MirageJS first (for API simulation), then writes to IndexedDB. On page load, the app reads from IndexedDB first, giving you instant data while MirageJS sets up.

### Key Features Explained

**Optimistic Updates**

When you drag a job to reorder or move a candidate to a new stage, the UI updates immediately. The API call happens in the background. If it fails, TanStack Query automatically rolls back the UI to the previous state. This makes the app feel instant while still being resilient to errors.

**How it works:**

```typescript
onMutate: async ({ id, fromOrder, toOrder }) => {
  // Cancel any outgoing refetches
  await queryClient.cancelQueries({ queryKey: ['jobs'] });
  
  // Snapshot the previous value
  const previousData = queryClient.getQueryData(['jobs']);
  
  // Optimistically update to the new value
  queryClient.setQueryData(['jobs'], (old) => {
    // Update the local cache immediately
  });
  
  return { previousData }; // Return for rollback
},
onError: (err, variables, context) => {
  // Rollback on error
  queryClient.setQueryData(['jobs'], context.previousData);
}
```

**Virtualization**

The candidates list uses `@tanstack/react-virtual` to only render visible items. Instead of rendering 1,000 candidate cards (slow!), it renders maybe 20-30 that are actually on screen. As you scroll, it calculates what should be visible and renders that.

**Performance benefit:** Scrolling through 1,000 candidates feels as smooth as scrolling through 10.

**Error Handling**

The app intentionally simulates errors (5-10% on write operations) to test error handling. You'll see:
- Toast notifications on errors
- Automatic UI rollback on optimistic update failures
- Retry mechanisms where appropriate
- Loading states during API calls

This makes the app production-ready for handling real API failures.

**Local Persistence**

All data is stored in IndexedDB via Dexie. This means:
- Data survives page refreshes
- Works offline (once loaded)
- Fast reads (no network delay)
- Can sync with a real backend later

The app seeds itself on first load with sample data, but all your changes persist.

## Project Structure

Here's how the code is organized:

```
src/
├── api/                    # API client functions
│   ├── jobs.ts            # Job CRUD operations
│   ├── candidates.ts      # Candidate operations + timeline
│   └── assessments.ts     # Assessment builder & submissions
│
├── components/            # Reusable UI components
│   ├── Layout.tsx         # Main app layout with navigation
│   ├── JobModal.tsx       # Create/edit job modal
│   ├── SortableJobCard.tsx # Draggable job card
│   ├── KanbanCard.tsx     # Candidate card for Kanban
│   ├── KanbanColumn.tsx   # Kanban stage column
│   ├── QuestionEditor.tsx # Question builder component
│   ├── QuestionField.tsx  # Dynamic question renderer
│   ├── AssessmentPreview.tsx # Live preview pane
│   ├── LoadingSpinner.tsx # Loading indicator
│   └── ErrorMessage.tsx   # Error state component
│
├── pages/                 # Route components
│   ├── HomePage.tsx       # Dashboard/homepage
│   ├── JobsPage.tsx       # Jobs list with filters
│   ├── JobDetailPage.tsx  # Individual job view
│   ├── CandidatesPage.tsx # Candidates list (virtualized)
│   ├── CandidateDetailPage.tsx # Candidate profile + timeline
│   ├── KanbanPage.tsx     # Pipeline Kanban board
│   ├── AssessmentBuilderPage.tsx # Assessment editor
│   └── AssessmentFormPage.tsx   # Candidate-facing form
│
├── lib/                   # Core utilities
│   ├── db.ts              # Dexie database setup
│   ├── mirage.ts          # MirageJS server configuration
│   └── seedData.ts        # Data generation functions
│
├── types/                  # TypeScript type definitions
│   └── index.ts           # All interfaces and types
│
├── App.tsx                 # Root component (routing, providers)
├── main.tsx                # App entry point
└── index.css               # Global styles + Tailwind
```

## API Reference

All endpoints are simulated via MirageJS. Here's the full list:

### Jobs
- `GET /api/jobs?search=&status=&page=&pageSize=&sort=` - List jobs with pagination and filtering
- `POST /api/jobs` - Create new job
- `PATCH /api/jobs/:id` - Update job
- `PATCH /api/jobs/:id/reorder` - Reorder job (accepts `{ fromOrder, toOrder }`)

### Candidates
- `GET /api/candidates?search=&stage=&page=` - List candidates with pagination
- `POST /api/candidates` - Create candidate
- `PATCH /api/candidates/:id` - Update candidate (stage changes, notes, etc.)
- `GET /api/candidates/:id/timeline` - Get candidate activity timeline

### Assessments
- `GET /api/assessments/:jobId` - Get assessment for a job
- `PUT /api/assessments/:jobId` - Save/update assessment
- `POST /api/assessments/:jobId/submit` - Submit candidate response

All write operations (POST, PATCH, PUT) have:
- **Artificial latency**: 200-1200ms random delay
- **Error simulation**: 5-10% chance of returning a 500 error
- **IndexedDB persistence**: Data is saved to local database

## Technical Decisions

### Why MirageJS?

I needed to simulate API behavior (latency, errors) without setting up a real backend. MirageJS intercepts fetch calls and returns mock data with configurable delays. It's perfect for frontend-only apps that need to feel like they're talking to a real API.

### Why IndexedDB?

localStorage has size limits (5-10MB). IndexedDB can store hundreds of MBs, supports complex queries, and has better performance. Dexie makes IndexedDB actually usable with a nice API.

### Why TanStack Query?

Managing async state manually is error-prone and repetitive. TanStack Query handles:
- Caching (no duplicate requests)
- Background refetching
- Optimistic updates
- Error retry logic
- Loading states

All automatically. It's like having a data fetching framework built-in.

### Why Virtualization?

Rendering performance degrades with DOM size. Virtualization keeps the DOM small by only rendering visible items. For lists with 100+ items, virtualization is essential for smooth scrolling.

### Why Optimistic Updates?

Users expect instant feedback. Optimistic updates make the UI feel fast by updating immediately, then syncing in the background. If something fails, rollback is automatic. Users love responsive UIs.

### Why Local-First?

Everything works offline. Data persists locally first, then syncs. This gives instant feedback and a better UX than traditional request-response patterns.

## Development Guide

### Running Locally

```bash
npm install      # Install dependencies
npm run dev      # Start dev server (http://localhost:5173)
```

The dev server has hot module replacement, so changes appear instantly.

### Building for Production

```bash
npm run build    # Create production bundle
npm run preview  # Preview production build locally
```

Builds are optimized and minified. The output goes to `dist/`.

### Code Quality

```bash
npm run lint     # Run ESLint
```

TypeScript catches type errors, ESLint catches style issues. The project is configured with strict TypeScript settings.

### Seed Data

On first load, the app automatically generates:

- **25 jobs**: Mix of active and archived jobs with various titles, descriptions, and tags
- **1,000 candidates**: Randomly assigned to jobs and distributed across all hiring stages
- **3+ assessments**: Each with 10+ questions of various types

This gives you enough data to test all features immediately. You can create more jobs, add candidates, and build assessments - everything persists.

## Known Issues

Here's the honest truth about what's missing or limited:

**File Upload**: The UI is there, but it doesn't actually upload files. It's a stub for demonstration purposes.

**Authentication**: No user system - it's single-user only. Adding auth would require a backend.

**Real Backend**: MirageJS is great for development, but you'd need to swap it out for a real API in production.

**Mobile Drag-and-Drop**: Works on desktop, but drag-and-drop on mobile can be finicky. Touch events need special handling.

**Error Simulation**: The random error rate means sometimes operations fail unpredictably. This is intentional for testing, but can be annoying.

**Assessment Submissions**: Responses save locally, but there's no backend to submit them to. The endpoint exists and works, but it just stores in IndexedDB.

These limitations are mostly by design since this is a frontend-only demonstration project. They're all solvable with a real backend.

## What I Learned Building This

This project was a great way to practice several advanced patterns:

**Optimistic Updates**: Learning when to update optimistically vs waiting for confirmation. The rollback patterns are crucial.

**Virtualization**: Understanding how to efficiently render large lists. The performance improvement is dramatic.

**Error Handling**: Building resilient UIs that gracefully handle failures. Users don't care about errors - they care that the app keeps working.

**Local-First Architecture**: Designing apps that work offline and sync later. It's a different mental model than request-response.

**TypeScript**: Leveraging types for better DX and fewer runtime errors. The type system catches bugs before they happen.

**State Management**: When to use TanStack Query (server state) vs Zustand (client state) vs React state. Each has its place.

## Future Improvements

If I were to continue developing this, I'd add:

- Real backend API integration
- User authentication and multi-tenancy
- Email notifications for candidate status changes
- Calendar integration for interview scheduling
- Analytics dashboard (time-to-hire, source tracking, etc.)
- Export functionality (PDF resumes, CSV exports)
- Bulk operations (bulk move candidates, bulk archive jobs)
- Saved filters and search presets
- Dark mode
- Mobile app (React Native)

But for a frontend-only demo, I think it covers the requirements pretty well.

---

Built with ❤️ using React, TypeScript, and modern web technologies.

