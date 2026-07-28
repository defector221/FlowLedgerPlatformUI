# FlowLedger Platform UI

Admin control-plane SPA for FlowLedger operators (organizations, subscriptions, demo seeding, audit, and health).

## Stack

- Vite + React 19 + TypeScript
- Tailwind CSS v4 (`@tailwindcss/vite`)
- TanStack Query
- React Router
- Axios

## Requirements

- Node.js **20.19+** (or 22.12+)

## Setup

```bash
npm install
```

Copy env defaults if needed:

```bash
cp .env.example .env
```

`VITE_API_URL` defaults to `http://localhost:7070/api/v1/ops`.

## Develop

```bash
npm run dev
```

App runs on **http://localhost:5174**.

## Build

```bash
npm run build
npm run preview
```

## Auth

Session is stored in `localStorage` under `platform.auth`. Login calls `POST /auth/login` on the ops API base URL. Protected routes redirect unauthenticated users to `/login`.
