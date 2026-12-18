# HireIQ Frontend

HireIQ is an AI-powered interview and hiring platform. This repository holds the
web frontend, built with React, Vite and Tailwind CSS, which talks to the HireIQ
backend over REST APIs.

## Features

- **Role-based portals**: separate experiences for master admins, super admins,
  admins and candidates, with route guards and permission checks.
- **Job and interview management**: create jobs, schedule interviews, and
  generate candidate invitation links.
- **AI tools**: generate interview questions, evaluate interviews and analyse
  documents.
- **Candidate interview portal**: candidates join through a secure,
  token-based session link with no account needed.
- **Live monitoring and proctoring**: interview events are tracked in real time
  and admins can watch sessions as they happen.
- **Interview recording**: videos upload straight to cloud storage through
  pre-signed URLs, so no storage keys are ever exposed in the browser.
- **Results and reports**: results pages, candidate details, dashboards and
  charts.
- **Billing and usage**: plans, subscriptions, payments, credits, invoices and
  AI usage tracking.
- **Notifications and audit logs**: in-app notifications, reminders and an
  activity trail.

## Tech Stack

- React 18, Vite, Tailwind CSS
- React Router, TanStack Query, TanStack Table
- React Hook Form + Zod
- Axios, Recharts, Headless UI, Lucide icons
- Vitest, Testing Library, MSW, ESLint, Prettier

## Getting Started

    cp .env.example .env
    npm install
    npm run dev

Set `VITE_API_BASE_URL` in `.env` to point at your backend.

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` | Production build |
| `npm run preview` | Preview the production build |
| `npm run lint` | Run ESLint |
| `npm run format` | Format code with Prettier |
| `npm test` | Run tests with Vitest |

## Project Structure

    src/app/         routes, providers, layouts, guards
    src/api/         axios client and per-area API modules
    src/components/  shared UI kit, data table, charts, feedback
    src/features/    auth, master, super-admin, admin, candidate
    src/hooks/       reusable hooks
    src/utils/       enums and formatters
    src/mocks/       MSW handlers