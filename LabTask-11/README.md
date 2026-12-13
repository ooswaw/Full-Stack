# Ecommerce Project

This repository contains both applications:

- `frontend/` — React + Vite application
- `backend/` — NestJS API and PostgreSQL integration

## Run the backend

1. Open a terminal in `backend/`.
2. Install dependencies: `npm install`
3. Copy `.env.example` to `.env` and set your PostgreSQL connection details and JWT secret.
4. Run database setup/migrations using the scripts documented in `backend/README.md`.
5. Start the API using the command documented in `backend/README.md`.

## Run the frontend

1. Open a second terminal in `frontend/`.
2. Install dependencies: `npm install`
3. Configure the backend API URL in the frontend environment file if required.
4. Start the Vite development server with `npm run dev`.

The frontend and backend are in one project folder, but they run as two separate processes. PostgreSQL runs separately as the database service.
