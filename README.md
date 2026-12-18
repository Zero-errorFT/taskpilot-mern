# FocusBoard

FocusBoard is a full-stack task planner built for the Frigga Cloud technical assessment. It helps users capture, prioritize, filter, update, and complete personal tasks.

## Features

- Create tasks with title, description, priority, status, and due date
- Edit and delete existing tasks
- Filter tasks by status and priority
- Search by title or description
- View task counts and overdue items
- Responsive, accessible React interface
- REST API validation and consistent error responses
- MongoDB persistence with Mongoose

## Tech Stack

- MongoDB and Mongoose
- Express.js
- React.js and Vite
- Node.js
- Vitest and Supertest

## Architecture

```text
client/  -> React interface and API client
server/  -> Express routes, controllers, Mongoose models, middleware
```

## Setup

Requirements: Node.js 20+, npm, and MongoDB 7+.

```bash
npm install
cp .env.example .env
npm run dev
```

Start MongoDB locally, then open `http://localhost:5173`.

To serve the API only:

```bash
npm run start -w server
```

To run production build and tests:

```bash
npm run test
npm run build
```

Set `MONGODB_URI` to a MongoDB Atlas URI if you prefer a hosted database.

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

The API tests cover validation, CRUD operations, filtering, and not-found behavior. The UI tests cover the primary task form and filtering behavior.

## Known Limitations

- The app is a single-user demo and has no authentication.
- MongoDB must be available unless a test supplies an in-memory database.
- No recurring tasks or collaboration features are included.

## AI Development Experience

This project was developed with GitHub Copilot in VS Code. The requested Code0 extension was not available in the local VS Code extension registry, so I could not claim Code0-specific interaction. The README can be updated with four Code0 activities after installing and using the extension.

Specific assistance tasks:

1. Scaffolded the React and Express project structure, then independently inspected the final files and scripts.
2. Drafted the Mongoose task model and REST routes, then verified validation and status behavior with tests.
3. Built the responsive task UI and API client, then tested build output and major workflows.
4. Added README setup and known-limitations documentation, then independently checked commands against the local environment.
