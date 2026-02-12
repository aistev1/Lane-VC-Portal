# Lane VC Portal

Unified frontend (React + Vite) and backend (Express) project for Lane VC.

## Quick Start

1) Install dependencies
```bash
npm install
cd Lane-VC-Backend && npm install && cd ..
```

2) Configure environment (backend)
```bash
cp Lane-VC-Backend/.env.example Lane-VC-Backend/.env
# Edit Lane-VC-Backend/.env and set:
# SUPABASE_URL, SUPABASE_ANON_KEY (and optionally SUPABASE_SERVICE_ROLE_KEY)
```

3) Run both frontend and backend together
```bash
npm run dev
```

Access:
- Frontend: http://localhost:5173
- API:      http://localhost:5001

## Run Both with One Command (Exact Steps)

Use these exact commands on Linux/macOS terminals:

```bash
# 1) From the project root, install root deps
npm install

# 2) Install backend deps
cd Lane-VC-Backend
npm install

# 3) Create your backend .env from the template
cp .env.example .env
# Open .env and paste your real Supabase values for:
#   SUPABASE_URL
#   SUPABASE_ANON_KEY

# 4) Go back to the root and start both servers
cd ..

```

What happens:
- The backend starts with nodemon on `http://localhost:5001`
- The frontend starts with Vite on `http://localhost:5173`
## Scripts
- `npm start`: runs backend (nodemon) and frontend (Vite) concurrently
- `npm run dev`: runs frontend only (Vite)
- `cd Lane-VC-Backend && npm run dev`: runs backend only (nodemon)

## Tech Stack
- React, Vite, TailwindCSS
- Node.js, Express
- Supabase (Auth + Postgres)

## Contributors
- Steven Ssebuma
- Jonathan Aloya
- Owen Kasule
- Bruno Martin
- Erjok Deng
- Erjok Agot


