# Job Application Tracker

A MERN stack web app that helps job seekers keep track of the jobs they have applied for, which stage each application is at, and what is still pending.

## Problem it solves

When you apply to many companies, it is easy to forget where you applied, what the current status is, and which applications need a follow up. This app keeps all of that in one place.

## Features

- Register and login with JWT authentication (passwords are hashed with bcrypt)
- Add, view, edit and delete job applications
- Status pipeline: Applied, Interview, Offer, Rejected
- Search by company or role and filter by status
- Dashboard showing the number of applications in each status and the most recent ones
- Each user can only see and change their own applications
- Input validation on the API and the forms, with clear error messages
- Central error handling with proper status codes (400, 401, 404, 409, 500)

## Technologies used

| Layer | Technology |
|---|---|
| Database | MongoDB with Mongoose |
| Backend | Node.js, Express.js |
| Frontend | React.js (Vite), React Router, Axios |
| Auth | JSON Web Tokens, bcryptjs |
| Validation | express-validator |
| Testing | Jest, Supertest, mongodb-memory-server |

## Application architecture

```
React (Vite)  --->  Express API (/api/...)  --->  Mongoose  --->  MongoDB
  pages, context      routes -> middleware        models
  axios + token       -> controllers
```

1. The React app sends requests to the API with the JWT in the `Authorization` header.
2. Routes run validation and the auth middleware, then call a controller.
3. Controllers use the Mongoose models to read and write MongoDB.
4. Errors go to one central error handler that sends a clean JSON message.

### Project structure

```
job-tracker/
├── backend/
│   ├── server.js
│   ├── .env.example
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

### Data models

**User:** name, email (unique), password (hashed), timestamps

**Application:** user (reference to User), company, role, jobLink, dateApplied, status (Applied / Interview / Offer / Rejected), notes, timestamps

### API endpoints

| Method | Endpoint | Description | Auth |
|---|---|---|---|
| POST | /api/auth/register | Create an account | No |
| POST | /api/auth/login | Login and get a token | No |
| GET | /api/auth/me | Get the current user | Yes |
| GET | /api/applications | List applications (supports `?status=` and `?search=`) | Yes |
| POST | /api/applications | Create an application | Yes |
| GET | /api/applications/:id | Get one application | Yes |
| PUT | /api/applications/:id | Update an application | Yes |
| DELETE | /api/applications/:id | Delete an application | Yes |
| GET | /api/applications/stats | Count of applications per status | Yes |
| GET | /api/health | Health check | No |

## Setup and installation

**Requirements**

- Node.js v18 or newer
- MongoDB running locally, or a MongoDB Atlas connection string
- Git

**1. Clone the repository**

```bash
git clone https://github.com/Harshithad9/job-tracker.git
cd job-tracker
```

**2. Backend setup**

```bash
cd backend
npm install
```

Create a `.env` file from the example (on Windows use `copy` instead of `cp`):

```bash
cp .env.example .env
```

Then edit `.env`:

```
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/job_tracker
JWT_SECRET=use_a_long_random_text_here
JWT_EXPIRES_IN=7d
```

**3. Frontend setup**

```bash
cd ../frontend
npm install
```

## Running the application

Start the backend (runs on port 5000):

```bash
cd backend
npm run dev
```

You should see `MongoDB connected` and `Server running on port 5000`.

Start the frontend in a second terminal (runs on port 5173):

```bash
cd frontend
npm run dev
```

Open http://localhost:5173 in your browser. Register an account and start adding applications.

The frontend forwards `/api` requests to `http://localhost:5000` through the Vite proxy, so no extra frontend configuration is needed.

## Testing

```bash
cd backend
npm test
```

The tests use an in-memory MongoDB, so your real database is not touched. The first run downloads a MongoDB binary, so it needs an internet connection.

**Result: 14 tests, all passing.**

Workflows covered:

- Register a new user
- Password is stored hashed, not as plain text
- Duplicate email is rejected
- Short password is rejected
- Login works with correct details and fails with a wrong password
- Protected routes reject requests without a token
- Create and list applications
- Validation of required fields and invalid status
- Filter by status and search by company
- Update and delete an application
- A user cannot access another user's application
- Invalid id returns a 400 error
- Stats return the correct count per status

I also tested the screens manually in the browser: register, login, add, edit, delete, search, status filter and the dashboard counts.

## Screenshots

<!-- Replace these with your own screenshots. Save the images in a screenshots/ folder. -->

**Login**

![Login](screenshots/login.png)

**Dashboard**

![Dashboard](screenshots/dashboard.png)

**Applications**

![Applications](screenshots/applications.png)

## AI development experience (Code0)

I used the Code0 (CodeZero) VS Code extension while working on this project, with a coding agent connected to it. For each task below I describe what I asked, what it produced, what I checked myself, and what ended up in the project.

### 1. Understanding the authentication flow

- **Task:** Understand how registration, login and JWT protection work before adding tests and changes.
- **How Code0 helped:** I asked it to explain the authentication flow and list the files involved. It traced a request from `Register.jsx` and `Login.jsx` through `AuthContext.jsx`, the axios `Authorization` header, `authRoutes.js`, `authController.js` and the auth middleware, and it listed the main files.
- **What I verified myself:** I opened `authController.js`, `middleware/auth.js`, `authRoutes.js` and `applicationRoutes.js` and checked each claim against the code. [Write what you confirmed, for example: bcrypt uses 10 rounds, and wrong email and wrong password return the same 401 message.] The explanation did not mention that all application routes are protected with `router.use(protect)`, and it did not point out that an expired token is not handled on the frontend. [Write what you found when you tested this.]
- **Outcome:** I understood the full flow and could explain it. [Write what you did with it, for example: added the expired token behaviour to the known limitations, or fixed it.]

### 2. [Task name]

- **Task:** [What you were trying to do]
- **How Code0 helped:** [What you asked and what it produced]
- **What I verified myself:** [What you read, tested, rejected or changed]
- **Outcome:** [What ended up in the project]

### 3. [Task name]

- **Task:** [What you were trying to do]
- **How Code0 helped:** [What you asked and what it produced]
- **What I verified myself:** [What you read, tested, rejected or changed]
- **Outcome:** [What ended up in the project]

## Known limitations

- No password reset or email verification
- The JWT is stored in `localStorage`, which is simple but not the most secure option
- An expired token is not detected on the frontend until an API call fails
- No pagination on the applications list
- Search is a simple text match on company and role
- No reminders or notifications for follow ups
- No automated tests for the React frontend (the frontend was tested manually)

## Author

Harshitha D
