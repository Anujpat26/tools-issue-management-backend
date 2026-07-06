# Tools Issue Management - Backend

Node.js + Express + Prisma + PostgreSQL API for the Tools Issue Management System.

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Copy environment file and update values:
   ```bash
   cp .env.example .env
   ```

3. Update `DATABASE_URL` in `.env` with your PostgreSQL connection string.

4. Push database schema:
   ```bash
   npm run db:generate
   npm run db:push
   ```

5. Start the server:
   ```bash
   npm run dev
   ```

Server runs at `http://localhost:5000`

## Default Admin Credentials

- Email: `admin@tools.com`
- Password: `Admin@123`

(Set via `ADMIN_EMAIL` and `ADMIN_PASSWORD` in `.env`)

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Mechanic registration |
| POST | `/api/auth/login` | Mechanic login |
| POST | `/api/auth/admin/login` | Admin login |
| GET | `/api/tools` | List all tools |
| POST | `/api/tools` | Add tool (Admin) |
| GET | `/api/issues` | Issue register |
| POST | `/api/issues/issue` | Issue tool (Mechanic) |
| POST | `/api/issues/return/:id` | Return tool (Mechanic) |
