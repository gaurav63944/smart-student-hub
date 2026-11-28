# Smart Student Hub

A platform where students record achievements, faculty verify them, and institutions analyse verified outcomes.

## Structure
```
backend/   Express + Mongoose API
frontend/  React + Vite + Tailwind app
docs/      Design and API notes
```

## Run locally
Requirements: Node 18+, a MongoDB instance (local or Atlas).

```bash
# 1. Backend
cd backend
cp .env.example .env        # then edit MONGODB_URI and secrets
npm install
npm run dev                 # http://localhost:5000/api/health

# 2. Frontend (new terminal)
cd frontend
cp .env.example .env
npm install
npm run dev                 # http://localhost:5173
```

## First administrator
Public sign-up only creates **student** accounts. Create the first admin from the command line, then use the Users page to create faculty, admin and management accounts:
```bash
cd backend
ADMIN_EMAIL=you@college.edu ADMIN_PASSWORD='StrongPass123' ADMIN_NAME='Your Name' npm run seed:admin
```
Set `JWT_SECRET` in `backend/.env` first (16+ random characters; the server refuses to start auth without it).

## Tests
```bash
cd backend  && MONGODB_URI=mongodb://127.0.0.1:27017/ssh_test npm test
cd frontend && npm test
```
Backend tests use a real MongoDB database (use a separate test database name).

See `PROJECT_STATUS.md` for what is built and what is next.
