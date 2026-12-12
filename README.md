# Job Application Tracker

A MERN stack web app that helps job seekers keep track of the jobs they have applied for, which stage each application is at, and what is still pending.

## Problem it solves

When you apply to many companies, it is easy to forget where you applied, what the current status is, and which applications need a follow up. This app keeps all of that in one place.

## Features

- Register and login with JWT authentication (passwords are hashed with bcrypt)
- Add, view, edit and delete job applications
- Status pipeline: Applied, Interview, Offer, Rejected
- Search by company or role and filter by status
- Sort applications by newest first, oldest first or company A-Z
- Dashboard showing the number of applications in each status and the most recent ones
- Each user can only see and change their own applications
- Automatic logout when the session token is invalid or expired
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
├── frontend/
│   └── src/
│       ├── api/           axios setup
│       ├── context/       auth state
│       ├── components/    Navbar, ProtectedRoute
│       └── pages/         Login, Register, Dashboard, Applications
└── screenshots/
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
| GET | /api/applications | List applications (supports `?status=`, `?search=` and `?sort=`) | Yes |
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

**Result: 17 tests, all passing.**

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
- Sorting by date or company together with search and status filters
- Repeated search parameters do not crash the API
- A missing or empty applied date is handled safely
- An unknown sort value falls back to the default order
- Update and delete an application
- A user cannot access another user's application
- Invalid id returns a 400 error
- Stats return the correct count per status

I also tested the screens manually in the browser: register, login, add, edit, delete, search, status filter, sorting, the dashboard counts, and the automatic logout when the token is invalid.

## Screenshots

**Login**

![Login](screenshots/login.png)

**Dashboard**

![Dashboard](screenshots/dashboard.png)

**Applications**

![Applications](screenshots/applications.png)

## AI development experience (Code0)

I used the Code0 (CodeZero) VS Code extension while working on this project, with a coding agent connected to it. For each task below I describe what I asked, what it produced, what I checked myself, and what ended up in the project.

### 1. Understanding the authentication flow

- **Task:** Understand how registration, login and JWT protection work before making changes.
- **How Code0 helped:** I asked it to explain the authentication flow and list the files involved. It traced a request from `Register.jsx` and `Login.jsx` through `AuthContext.jsx`, the axios `Authorization` header, `authRoutes.js`, `authController.js` and the auth middleware.
- **What I verified myself:** I opened `authController.js`, `middleware/auth.js` and `applicationRoutes.js` and compared them with the explanation. It was accurate, but it did not mention that all application routes are protected with `router.use(protect)`, and it did not point out that an expired token was not handled on the frontend.
- **Outcome:** I understood the full flow, and the missing token handling became task 2.

### 2. Handling invalid or expired tokens

- **Task:** Log the user out automatically when the API rejects the token.
- **How Code0 helped:** I asked it to add an axios response interceptor in `api.js` that clears the stored token and user and redirects to `/login` on a 401, except for the login and register requests. It added the interceptor (16 lines, one file).
- **What I verified myself:** I read the diff before allowing it. I tested a wrong password (the error message still shows and the page does not redirect) and an invalid token placed in localStorage (I was sent to the login page and the stored data was cleared).
- **Outcome:** Invalid or expired sessions now log the user out instead of leaving a broken page.

### 3. Sorting the applications list

- **Task:** Let users sort applications by newest first, oldest first or company A-Z.
- **How Code0 helped:** I asked it to plan and build this on a separate branch. It added a `sort` query parameter that is mapped to fixed database sort options (newest first by default), a sort dropdown on the applications page, and a new API test.
- **What I verified myself:** Code0's own test run failed because the MongoDB download timed out in its environment, so I ran `npm test` myself and all 14 tests passed. I also tried each sort option in the browser, together with the search box and the status filter.
- **Outcome:** Sorting works with the existing filters, and the change was merged into main.

### 4. Reviewing the controller and routes for edge cases

- **Task:** Review the application controller and routes for bugs and missing edge cases.
- **How Code0 helped:** I asked it to list issues without changing any files. It found four: repeated search parameters could cause a 500 error, a null date could pass validation, the sort lookup could match inherited object properties, and the create and update validation rules were repeated. After I decided which ones to fix, I asked it to apply the fixes and add a test for each.
- **What I verified myself:** I checked each point against the code. I reproduced the date problem in the browser, where saving an application with an empty date made the dashboard go blank. I accepted the first three findings as real edge cases and rejected the fourth, because the create and update rules intentionally differ and merging them was extra risk for little benefit. I read the diff before allowing it and re-ran the tests.
- **Outcome:** The three edge cases are fixed, the frontend no longer crashes on a missing date, and the test suite grew from 14 to 17 passing tests.

## Known limitations

- No password reset or email verification
- The JWT is stored in `localStorage`, which is simple but not the most secure option
- No pagination on the applications list
- Search is a simple text match on company and role
- No reminders or notifications for follow ups
- No automated tests for the React frontend (the frontend was tested manually)

## Author

Harshitha D