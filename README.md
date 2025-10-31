# TalentFlow - Hiring Platform

A React-based hiring platform for managing jobs, candidates, and assessments. Built as a frontend-only application with local persistence using IndexedDB.

🌐 **Live Demo:** [https://talentflow-topaz-seven.vercel.app/](https://talentflow-topaz-seven.vercel.app/)

## Features

### Jobs Management
- Create, edit, archive, and restore jobs
- Server-like pagination and filtering (title, status, tags)
- Drag-and-drop reordering with optimistic updates and rollback
- Unique slug validation
- Deep linking via `/jobs/:jobId`

### Candidates Management
- Virtualized list for 1,000+ candidates
- Client-side search (name/email) and server-like filtering by stage
- Candidate profile pages with timeline of status changes
- Notes with @mentions support
- Kanban board for drag-and-drop stage management

### Assessments
- Assessment builder with multiple question types:
  - Single choice, multiple choice
  - Short text, long text
  - Numeric with range validation
  - File upload (UI stub)
- Live preview pane
- Conditional questions (show/hide based on previous answers)
- Local persistence of builder state and candidate responses
- Form validation (required, numeric range, max length)

## Tech Stack

- React 18 + TypeScript
- Vite
- React Router v6
- TanStack Query (data fetching & caching)
- Zustand (state management)
- Tailwind CSS
- MirageJS (API mocking)
- IndexedDB via Dexie (local persistence)
- @dnd-kit (drag-and-drop)
- @tanstack/react-virtual (virtualization)
- React Hook Form

## Architecture

```
React UI → TanStack Query → MirageJS → IndexedDB
```

MirageJS simulates a REST API with artificial latency (200-1200ms) and error rates (5-10% on write operations). All data is persisted to IndexedDB, so state survives page refreshes.

## Installation

```bash
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

## Build

```bash
npm run build
npm run preview
```

## Seed Data

The app automatically seeds with:
- 25 jobs (active/archived mix)
- 1,000 candidates (randomly assigned to jobs and stages)
- 3+ assessments (10+ questions each)

## API Endpoints (Simulated)

- `GET /jobs?search=&status=&page=&pageSize=&sort=`
- `POST /jobs`
- `PATCH /jobs/:id`
- `PATCH /jobs/:id/reorder`
- `GET /candidates?search=&stage=&page=`
- `POST /candidates`
- `PATCH /candidates/:id`
- `GET /candidates/:id/timeline`
- `GET /assessments/:jobId`
- `PUT /assessments/:jobId`
- `POST /assessments/:jobId/submit`

## Project Structure

```
src/
├── api/              # API client functions
├── components/       # Reusable UI components
├── pages/            # Route components
├── lib/              # Core utilities (db, mirage, seedData)
└── types/            # TypeScript definitions
```

## Key Features

- **Optimistic Updates**: UI updates immediately with rollback on errors
- **Virtualization**: Efficient rendering of large candidate lists
- **Error Handling**: Simulated errors test robust error handling
- **Local Persistence**: All data stored in IndexedDB
- **Responsive Design**: Mobile-friendly interface

## Technical Decisions

Here are some key technical choices I made during development:

**MirageJS + IndexedDB combo**: I went with MirageJS to simulate API calls because it lets me test error handling and loading states realistically. But since there's no real backend, I needed persistence - that's where IndexedDB comes in. All data writes through to IndexedDB, so your work survives page refreshes. This setup makes it easy to swap MirageJS for a real API later.

**TanStack Query for state**: Instead of managing loading/error states manually everywhere, TanStack Query handles caching, refetching, and state management out of the box. The optimistic update patterns work really well with it too.

**Virtualization for candidates**: With 1000+ candidates, rendering them all at once would be slow. `@tanstack/react-virtual` only renders what's visible, keeping the UI smooth even with huge lists.

**Optimistic updates**: When you drag a job or move a candidate, the UI updates immediately. If the API call fails (which happens ~8% of the time by design), it rolls back automatically. Makes the app feel way more responsive.

**Local-first approach**: Everything persists locally first, then syncs with the "API". This gives instant feedback and works offline. When you refresh, data loads from IndexedDB first, then MirageJS can update it.

## Known Issues & Limitations

A few things to be aware of:

- File upload is just a UI stub - it doesn't actually upload files
- No authentication system (single-user only)
- Assessment responses are saved locally but there's no submission flow to a backend
- The error simulation is random, so sometimes operations fail unpredictably (this is intentional for testing)
- Drag-and-drop can be a bit finicky on mobile devices - works best on desktop