# TaskPilot

TaskPilot is a full-stack MERN task planner built for the Frigga Cloud Labs Software Developer Intern technical assessment. It helps users capture, prioritize, filter, update, and complete personal tasks in one place.

## Problem Statement

Personal to-do lists often live in scattered notes with no priority, due date, or status. TaskPilot provides a single place to create tasks, rank them by priority, track their status, and identify overdue work quickly.

## Features

- Create tasks with title, description, priority, status, and due date
- Edit and delete existing tasks
- Filter tasks by status and priority
- Search by title or description with a short debounce
- View task counts and overdue items for the current filtered list
- Responsive, accessible React interface
- REST API validation and consistent error responses
- MongoDB persistence with Mongoose

## User Workflow

1. Open the app and review the task summary and task list.
2. Add a task with a title, description, priority, status, and optional due date.
3. Filter or search for tasks.
4. Update task status, edit details, or delete a task.

## Screenshots

Screenshots are not included yet. Add genuine captures of the running application under `docs/screenshots/` before submission.

## Tech Stack

- MongoDB and Mongoose
- Express.js
- React.js and Vite
- Node.js 20+
- Vitest and Supertest

## Architecture

```text
taskpilot-mern/
├── client/   React interface, API client, and tests
└── server/
    ├── controllers/  Task request handlers
    ├── middleware/   Central API error handler
    ├── models/       Mongoose task model
    ├── routes/       Express task routes
    └── test/         API tests
```

Request flow: React -> Express routes -> task controllers -> Mongoose model -> MongoDB. API errors are normalized by the central error handler.

## Setup

Requirements: Node.js 20.19+ (or 22.12+), npm, and MongoDB 7+ or a MongoDB Atlas URI.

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

The API tests cover task creation, request validation, CRUD operations, filtering, search, invalid IDs, malformed JSON, oversized bodies, and missing records. The UI tests cover initial rendering, required title validation, and task submission; the API client test verifies that field-level validation details are surfaced.

`mongodb-memory-server` downloads its MongoDB binary on the first test run, so that run requires internet access. Subsequent runs use its local cache.

The current suite contains 15 tests across the API, API client, and UI.

## Known Limitations

- The app is a single-user demo with no authentication.
- MongoDB must be available for normal API runs; tests use an in-memory MongoDB server.
- No recurring tasks or collaboration features are included.
- Screenshots and a screen recording have not been added yet.

## AI Development Experience: Code0

Code0 was required by the assessment. Although the extension is installed locally, no completed Code0-assisted development activity for this project has been verified, so no Code0 prompts, outcomes, or commits are claimed here. This requirement remains outstanding.

Early implementation scaffolding used GitHub Copilot. No AI-generated code is treated as final until it is understood and independently verified.

## Author

Srishti Sucklecha
