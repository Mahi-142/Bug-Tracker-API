<<<<<<< HEAD
# Bug Tracker API 🐛

A production-style RESTful API for tracking bugs across software projects.
Built with Node.js, Express, PostgreSQL, and Socket.io.

## Features
- JWT authentication
- Real-time bug updates via Socket.io
- Automated email notifications (critical alerts, assignments, resolved)
- GitHub auto-issue creation for critical/high bugs
- Slack webhook notifications
- SLA deadline tracking with auto-escalation
- Full audit log of every bug change
- Automated test suite with Jest + Supertest

## Tech Stack
Node.js · Express · PostgreSQL · Socket.io · Nodemailer · JWT · Jest

## Setup
1. Clone the repo and run `npm install`
2. Create `.env` from `.env.example`
3. Run the SQL schema in pgAdmin
4. Run `npm run dev`

## API Endpoints
| Method | Route | Auth |
|--------|-------|------|
| POST | /auth/register | No |
| POST | /auth/login | No |
| GET | /projects | Yes |
| POST | /projects | Yes |
| DELETE | /projects/:id | Yes |
| GET | /projects/:id/bugs | Yes |
| POST | /projects/:id/bugs | Yes |
| PUT | /projects/:id/bugs/:bugId | Yes |
| DELETE | /projects/:id/bugs/:bugId | Yes |
| GET | /projects/:id/bugs/summary | Yes |
| GET | /projects/:id/bugs/sla-breached | Yes |
| GET | /projects/:id/bugs/:bugId/logs | Yes |
=======
# Bug-Tracker-API
>>>>>>> 9f0a6e801be57d3adf498f286ac41d3796635852
