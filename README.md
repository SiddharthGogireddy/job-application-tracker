# Job Application Tracker

A MERN-stack app for keeping track of job applications: where you applied, what stage each one is at, and when to follow up.

**The problem:** when you apply to many roles at once, it's easy to lose track of which companies you've heard back from and to forget to follow up. Spreadsheets work, but they don't flag what needs attention today.

## Features

- Add, edit and delete applications (company, role, status, location, job link, applied date, follow-up date, notes)
- Change an application's status straight from the list: wishlist → applied → interview → offer / rejected
- Search by company, role or location, filter by status, and sort by date, company or follow-up date
- Summary bar with counts per status and the number of **follow-ups due**. Due applications are highlighted in the list.
- Validation on both client and server: required fields, allowed statuses, http(s) links, max lengths, and a follow-up date that can't be before the applied date
- Consistent JSON errors (400 for bad input or a bad id, 404 for missing records, 500 for unexpected errors), shown in the UI

## Tech stack

| Layer    | Technology                                |
| -------- | ----------------------------------------- |
| Frontend | React 18, Vite                            |
| Backend  | Node.js, Express 4                        |
| Database | MongoDB with Mongoose                     |
| Testing  | Jest, Supertest, mongodb-memory-server    |

## Architecture

```
React client (Vite, :5173)
   │  fetch /api/...   (Vite proxies to :5000 in development)
   ▼
Express API (:5000)
   routes/ → controllers/ → models/ (Mongoose)
   middleware/errorHandler turns errors into JSON
   ▼
MongoDB
```

```
job-application-tracker/
├── server/
│   ├── src/
│   │   ├── app.js                 # builds the Express app (used by server and tests)
│   │   ├── server.js              # connects to MongoDB and starts listening
│   │   ├── devMemoryServer.js     # starts the API with a temporary in-memory MongoDB
│   │   ├── models/Application.js  # schema and validation rules
│   │   ├── controllers/applicationController.js
│   │   ├── routes/applicationRoutes.js
│   │   └── middleware/errorHandler.js
│   ├── tests/applications.test.js
│   └── .env.example
└── client/
    └── src/
        ├── App.jsx                # page state, loading and saving
        ├── api.js                 # fetch wrapper with error handling
        └── components/            # ApplicationForm, ApplicationList, Filters, StatsBar
```

### API

| Method | Endpoint                      | Description                                      |
| ------ | ----------------------------- | ------------------------------------------------ |
| GET    | `/api/applications`           | List. Query: `status`, `search`, `sort` (`newest`, `oldest`, `company`, `followUp`) |
| GET    | `/api/applications/stats`     | Counts per status and follow-ups due             |
| GET    | `/api/applications/:id`       | Get one                                          |
| POST   | `/api/applications`           | Create                                           |
| PUT    | `/api/applications/:id`       | Update (partial updates allowed)                 |
| DELETE | `/api/applications/:id`       | Delete                                           |

## Setup

You need **Node.js 18+**. For MongoDB, pick one:

- **Option A, no install:** use `npm run dev:memory`, which starts a temporary in-memory database (data is lost on restart).
- **Option B, real database:** install MongoDB locally, or create a free cluster on MongoDB Atlas and use its connection string.

```bash
# 1. Server
cd server
npm install
cp .env.example .env        # Windows PowerShell: Copy-Item .env.example .env
# edit MONGODB_URI in .env if you use Option B

# 2. Client
cd ../client
npm install
```

## Running the app

Use two terminals.

```bash
# Terminal 1: API
cd server
npm run dev:memory     # Option A
# or
npm run dev            # Option B (uses MONGODB_URI from .env)

# Terminal 2: React client
cd client
npm run dev
```

Then open http://localhost:5173.

## Testing

```bash
cd server
npm test
```

The tests start their own in-memory MongoDB, so nothing else needs to be running. They cover create, list, filter, search, stats, update, delete, validation errors, invalid ids, 404s and invalid JSON.

## Screenshots

Main view: summary counts, the add form, search and filters, and applications with their statuses.

![Job Application Tracker main view](screenshots/app.png)

## AI development experience (Code0)

How I used the Code0 VS Code extension during development. For each task: what I asked, how Code0 helped, what I checked myself, and the outcome.

| # | Task | How Code0 helped | What I verified myself | Outcome |
|---|------|------------------|------------------------|---------|
| 1 | Check the app runs end to end | Found the project's config files, checked git status, started the server and client, and ran the tests and the build | Opened http://localhost:5173 and added, edited and changed the status of applications myself | App and API both running; 18 server tests passed; client build passed |
| 2 | Find out how many applications the tracker can handle | Explained there is no app-level limit, but the whole list loads at once with no pagination | Checked `list` in `applicationController.js`: it returns every matching record with no limit | Practical for hundreds of records; listed "no pagination" under Known limitations |
| 3 | Fix a bug I found while testing: typing "26" as the year saved dates in the year 0026 | Traced it to the date fields in the Mongoose model, added a year check (1000 or later) on the server and in the form, and added a test for the year-26 case | Entered year 26 in the form and saw it rejected; read the diff in Source Control; ran `npm test` myself | Bug fixed; 19 tests pass; client build passes |

**Task 1: checking the app runs**

![Code0 checking the app runs](screenshots/code0-run-check.png)

**Task 2: asking about capacity**

![Code0 answering how many applications the tracker can handle](screenshots/code0-capacity.png)

**Task 3: fixing the year-0026 date bug**

![Code0 fixing the date validation bug](screenshots/code0-date-fix.png)

## Known limitations

- No user accounts: everyone using the same server sees the same applications.
- No pagination. The list loads every application, which is fine for hundreds of records but not thousands.
- Follow-up dates are compared by calendar day in UTC on the client, so near midnight the "due" badge can differ by a day from your local time.
- `npm run dev:memory` does not save data between restarts.
