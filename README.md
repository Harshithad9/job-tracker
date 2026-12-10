# Job Application Tracker

A MERN stack web app that helps job seekers keep track of the jobs they have applied for, which stage each application is at, and what is still pending.

## Problem it solves

When you apply to many companies, it is easy to forget where you applied, what the status is, and which ones need a follow up. This app keeps everything in one place.

## Features

- Register and login (JWT authentication, passwords hashed with bcrypt)
- Add, view, edit and delete job applications
- Status pipeline: Applied, Interview, Offer, Rejected
- Search by company or role and filter by status
- Dashboard with the number of applications in each status
- Each user can only see and change their own applications
- Input validation and proper error messages

## Technologies used

- MongoDB with Mongoose
- Express.js
- React.js (Vite, React Router, Axios)
- Node.js
- JWT, bcryptjs, express-validator
- Jest and Supertest for testing

## Project structure

```
job-tracker/
├── backend/
│   ├── server.js
│   ├── src/
│   │   ├── app.js
│   │   ├── config/        database connection
│   │   ├── models/        User, Application
│   │   ├── controllers/   request logic
│   │   ├── routes/        API routes and validation rules
│   │   └── middleware/    auth, validation, error handling
│   └── tests/             API tests
└── frontend/
    └── src/
        ├── api/           axios setup
        ├── context/       auth state
        ├── components/    Navbar, ProtectedRoute
        └── pages/         Login, Register, Dashboard, Applications
```

The React app talks to the Express API (`/api/...`), and the API reads and writes to MongoDB through Mongoose models.

## API endpoints

| Method | Endpoint | Description | Auth |
|---|---|---|---|
| POST | /api/auth/register | Create an account | No |
| POST | /api/auth/login | Login and get a token | No |
| GET | /api/auth/me | Current user | Yes |
| GET | /api/applications | List applications (`?status=` and `?search=`) | Yes |
| POST | /api/applications | Create an application | Yes |
| GET | /api/applications/:id | Get one application | Yes |
| PUT | /api/applications/:id | Update an application | Yes |
| DELETE | /api/applications/:id | Delete an application | Yes |
| GET | /api/applications/stats | Count per status | Yes |

## Setup and installation

You need Node.js (v18 or newer) and MongoDB running locally (or a MongoDB Atlas connection string).

```bash
git clone <your-repo-link>
cd job-tracker
```

**Backend**

```bash
cd backend
npm install
cp .env.example .env     # then edit the values in .env
```

**Frontend**

```bash
cd frontend
npm install
```

## Running the application

Start the backend (port 5000):

```bash
cd backend
npm run dev
```

Start the frontend (port 5173) in another terminal:

```bash
cd frontend
npm run dev
```

Open http://localhost:5173 in the browser.

## Running the tests

```bash
cd backend
npm test
```

The tests use an in-memory MongoDB, so your real database is not touched. The first run downloads a MongoDB binary, so it needs internet.

Workflows covered: register, duplicate email, short password, login, protected routes, create, list, validation errors, filter and search, update, delete, access to another user's data, invalid id, and stats.

## Screenshots

<!-- Add your own screenshots here, for example: -->
<!-- ![Login](screenshots/login.png) -->
<!-- ![Dashboard](screenshots/dashboard.png) -->
<!-- ![Applications](screenshots/applications.png) -->

## AI development experience (Code0)

<!--
Fill this section yourself with 3 to 5 real tasks where you used the Code0 extension.
For each one write:
  - Task: what you were doing
  - How Code0 helped: what you asked and what it gave you
  - What I verified myself: what you checked, tested or changed
  - Outcome: what ended up in the project
-->

### 1. Task name
- **Task:**
- **How Code0 helped:**
- **What I verified myself:**
- **Outcome:**

### 2. Task name
- **Task:**
- **How Code0 helped:**
- **What I verified myself:**
- **Outcome:**

### 3. Task name
- **Task:**
- **How Code0 helped:**
- **What I verified myself:**
- **Outcome:**

## Known limitations

- No password reset or email verification
- JWT is stored in localStorage (simple, but not the most secure option)
- No pagination on the applications list
- Search is a simple text match on company and role
- No reminders or notifications for follow ups
