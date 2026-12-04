# HireIQ Frontend

React (JavaScript) + Tailwind CSS + REST APIs. Built on Vite.

## Setup
    cp .env.example .env
    npm install
    npm run dev

## Structure
    src/app/        routes, providers, layouts, guards
    src/api/        axios client and per-area API modules
    src/components/ shared ui kit, data-table, charts, feedback
    src/features/   auth, master, super-admin, admin, results (shared), candidate
    src/hooks/      usePermissions, useAsyncStatus, usePagination
    src/utils/      status enums, formatters
    src/mocks/      MSW handlers

## Ownership
    Dev 1: auth, shell, shared kit, master (companies, users, ...), super-admin dashboard/admins
    Dev 2: billing (plans, subscriptions, payments, credits), super-admin billing/usage
    Dev 3: admin module, shared results, candidate portal
