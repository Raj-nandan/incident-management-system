# Mission-Critical Incident Management System (IMS) 🛡️

A highly resilient, event-driven Incident Management System designed to monitor complex distributed stacks (APIs, Cache, RDBMS). The system intelligently ingests high volumes of failure signals, processes them asynchronously, alerts responders, and provides a workflow-driven UI to track incidents to a "CLOSED" state with a mandatory Root Cause Analysis (RCA).

---

## 🌟 Core Features

- **High-Throughput Ingestion**: Exposes a `POST /signals` endpoint capable of handling massive spikes in error signals (up to 10k/sec) using Redis Streams as an async message queue.
- **Debouncing & Deduplication**: Aggregates signals occurring within a short time window (e.g., 10 seconds) for the same component to prevent incident flooding.
- **Incident Lifecycle State Machine**: Enforces a strict state progression: `OPEN` ➡️ `INVESTIGATING` ➡️ `RESOLVED` ➡️ `CLOSED`.
- **Mandatory RCA**: Incidents cannot be transitioned to the `CLOSED` state without submitting a structured Root Cause Analysis with prevention steps.
- **Real-Time Dashboard**: A React SPA that consumes Server-Sent Events (SSE) to update active incidents in real-time.
- **Polyglot Persistence**:
  - **Redis**: Hot-path queue processing and caching.
  - **PostgreSQL**: Source of truth for relational data (Incidents, RCA records).
  - **MongoDB**: Audit log for raw, unstructured incoming signal payloads.

---

##  Architecture Stack

### Backend
- **Framework**: NestJS (TypeScript)
- **Message Broker**: Redis (Redis Streams for Pub/Sub & Debouncing)
- **Relational DB**: PostgreSQL + Prisma ORM
- **NoSQL DB**: MongoDB + Mongoose (Raw signal logs)

### Frontend
- **Framework**: React 18 + Vite (TypeScript)
- **Styling**: Vanilla CSS (CSS Variables, Dark Theme, Animations)
- **Real-Time**: Server-Sent Events (SSE)

### Infrastructure
- **Containerization**: Docker & Docker Compose for backing services (PostgreSQL, MongoDB, Redis).

---

## 📂 Project Structure

```text
incident-management-system/
├── backend/
│   └── ims-backend/          # NestJS Application
│       ├── prisma/           # PostgreSQL Schema & Migrations
│       ├── src/
│       │   ├── health/       # Health checks and system metrics
│       │   ├── incident/     # Incident lifecycle, API, SSE, and State Machine
│       │   ├── ingestion/    # High-throughput Signal API and Redis Publisher
│       │   ├── processor/    # Redis Consumer (debouncing, deduplication)
│       │   ├── rca/          # Root Cause Analysis Logic & AI Suggestions
│       │   └── shared/       # Shared DB/Redis modules
│       └── Dockerfile        # Backend multi-stage docker build
│
├── frontend/                 # React Vite Application
│   ├── src/
│   │   ├── api/              # Strongly-typed API client
│   │   ├── components/       # Reusable UI components (Cards, Forms, Tables)
│   │   ├── hooks/            # Custom React hooks (SSE, data fetching)
│   │   ├── pages/            # Dashboard and Incident Detail Views
│   │   └── App.tsx           # Main application routing
│   ├── index.css             # Design System tokens and styling
│   └── Dockerfile            # Frontend Nginx docker build
│
├── scripts/
│   └── simulate-failure.js   # Script to fire synthetic P0-P3 load tests
│
└── docker-compose.yml        # Orchestrates Postgres, Mongo, and Redis
```

---

## 🚀 Getting Started

### Prerequisites
- Node.js (v18+)
- Docker & Docker Compose

### 1. Start Infrastructure Services

The system relies on PostgreSQL, MongoDB, and Redis. Spin them up using Docker Compose:

```bash
docker compose up -d
```
*(Note: Mapped ports are Postgres `5433`, Mongo `27017`, Redis `6380` to avoid local conflicts).*

### 2. Setup & Run the Backend

Open a new terminal and navigate to the backend directory:

```bash
cd backend/ims-backend

# Install dependencies
npm install

# Run database migrations and generate Prisma Client
npx prisma migrate dev --name init

# Start the NestJS backend
npm run start:dev
```
*The backend will run on `http://localhost:3000`.*

### 3. Setup & Run the Frontend

Open another terminal and navigate to the frontend directory:

```bash
cd frontend

# Install dependencies
npm install

# Start the Vite development server
npm run dev
```
*The frontend dashboard will be available at `http://localhost:5173`.*

---

## 🧪 Simulating Failures & Testing

To see the system in action, use the provided simulation script to trigger a high volume of cascading failure signals across your "infrastructure" (RDBMS Outage, Cache Failure, MCP Cascade).

Open a terminal at the root directory and run:

```bash
node scripts/simulate-failure.js
```

1. **Watch the logs** in your Backend terminal to see the `ProcessorService` debouncing incoming signals.
2. **Open the Frontend Dashboard** (`http://localhost:5173`) to see the new incidents appear in real-time.
3. **Interact**: Click on an incident, change its state, and submit an RCA!

---

## 📖 API Reference (Key Endpoints)

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/signals` | Ingest a new failure signal (rate-limited, queued) |
| `GET` | `/incident` | List all tracked incidents |
| `GET` | `/incident/stream`| Server-Sent Events (SSE) feed of live incidents |
| `POST` | `/incident/:id/transition` | Move an incident to a new state (`INVESTIGATING`, `RESOLVED`, `CLOSED`) |
| `POST` | `/incident/:id/rca` | Submit the mandatory Root Cause Analysis |
| `GET` | `/health` | Polyglot healthcheck for Postgres, Mongo, and Redis |
| `GET` | `/incident/metrics` | System throughput and active incident counts |
