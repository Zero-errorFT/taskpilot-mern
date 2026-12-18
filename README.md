# TaskPilot

TaskPilot is a full-stack MERN task planner built for the Frigga Cloud Labs Software Developer Intern technical assessment. It helps users capture, prioritize, filter, update, and complete personal tasks in one place.

## Problem Statement

Personal to-do lists often live in scattered notes with no priority, due date, or status. TaskPilot provides a single place to create tasks, rank them by priority, track their status, and identify overdue work quickly.

## Features

- Create tasks with title, description, priority, status, and due date
- Edit and delete existing tasks
- Filter tasks by status and priority
- Search by title or description
- View task counts and overdue items
- Responsive, accessible React interface
- REST API validation and consistent error responses
- MongoDB persistence with Mongoose

## User Workflow

1. Open the app and review the task summary and task list.
2. Add a task with a title, description, priority, status, and optional due date.
3. Filter or search for tasks.
4. Update task status, edit details, or delete a task.

## Screenshots

Add 2-3 screenshots to `docs/screenshots/`:

- Task list and summary counts
- Create or edit task form
- Status, priority, and search filters

Example:

```markdown
![Task list](docs/screenshots/task-list.png)
```

## Tech Stack

- MongoDB and Mongoose
- Express.js
- React.js and Vite
- Node.js 20+
- Vitest and Supertest

## Architecture

```text
taskpilot-mern/
├── client/   React interface and API client
└── server/   Express routes, Mongoose models, and middleware
```

Request flow: React -> Express API routes -> Mongoose model -> MongoDB. API errors are returned as consistent JSON responses.

## Setup

Requirements: Node.js 20+, npm, and MongoDB 7+ or a MongoDB Atlas URI.

```bash
git clone https://github.com/Zero-errorFT/taskpilot-mern.git
cd taskpilot-mern
npm install
cp .env.example .env
```

Set `MONGODB_URI` in `.env`. To use a local MongoDB instance, the default configuration is `mongodb://127.0.0.1:27017/taskpilot`.

## Running the Application

Start the frontend and backend together:

```bash
npm run dev
```

Open `http://localhost:5173`.

Start the API only:

```bash
npm run start -w server
```

Run tests and create a production frontend build:

```bash
npm run test
npm run build
```

## API

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | `/api/tasks` | List tasks; supports `status`, `priority`, and `search` |
| GET | `/api/tasks/:id` | Get one task |
| POST | `/api/tasks` | Create a task |
| PATCH | `/api/tasks/:id` | Update a task |
| DELETE | `/api/tasks/:id` | Delete a task |
| GET | `/api/health` | Health check |

## Testing

```bash
npm run test
npm run build
```

The API tests cover task creation, validation, CRUD operations, filtering, search, and invalid IDs. The UI tests cover initial rendering, required title validation, and task submission.

All 8 tests pass and the Vite production build completes successfully.

## Known Limitations

- The app is a single-user demo with no authentication.
- MongoDB must be available for normal API runs; tests use an in-memory MongoDB server.
- No recurring tasks or collaboration features are included.
- No screenshots or screen recording are present until images are added to `docs/screenshots/`.

## AI Development Experience: Code0

Code0 was required by the assessment for assistance during development. The extension is installed locally, but this README intentionally does not claim specific Code0 prompts or outcomes until real Code0 sessions are recorded accurately.

Replace this section with 3-5 real entries after completing work in Code0. Each entry should include:

1. The prompt or development task given to Code0.
2. How the response helped.
3. What was verified independently through code review, tests, API calls, or browser use.
4. The final outcome and associated commit.

Early implementation scaffolding used GitHub Copilot. No AI-generated code is treated as final until it is understood and independently verified.

## Author

Srishti Sucklecha
