# AttendX

AttendX is a local demonstration of a location-based student attendance management system for Academic City University.

## Technology

- React, Vite, JavaScript, Tailwind CSS, React Router, Axios, and Lucide React
- Node.js, Express.js, CORS, and dotenv
- In-memory JavaScript demonstration data (no database)

## Project structure

```text
frontend/  React frontend (built and run with Vite)
backend/   Node.js and Express REST API
```

Vite is used only as the React frontend development and build tool.

**Demo limitations:** backend data (new registrations, lecturer-created courses, course enrollments, attendance sessions, and submissions) resets whenever the backend restarts. Demo passwords are stored as plain text in memory, and the token-based login is not production authentication. Do not use real student credentials or data. Browser GPS and server-side distance calculation are demonstration-only and can be spoofed; AttendX does not continuously track students.

## Run locally

From the project root, install dependencies once:

```powershell
npm install
```

To run everything, type:

```powershell
npm run dev
```

This starts the frontend and backend together. Open http://localhost:5173; the API is available at http://localhost:5000/api/health. Press Ctrl+C to stop both.

The individual services can still be started separately when needed:

### Frontend only

```powershell
Set-Location frontend
npm install
npm run dev
```

### Backend only

```powershell
Set-Location backend
npm install
npm run dev
```

## Deploy to Render

The root `render.yaml` Blueprint creates a public API web service and a static frontend. To deploy:

1. Push this repository, including `render.yaml`, to GitHub.
2. In Render, choose **New → Blueprint**, connect the GitHub repository, and apply the Blueprint.
3. Wait for both `attendx-api` and `attendx-web` to finish deploying. Open the `attendx-web` URL to use the app.

The Blueprint connects the frontend to the API's public Render URL and configures the API to accept requests from `https://attendx-web-zpur.onrender.com`. If Render assigns a different frontend URL, update the API service's `CLIENT_URL` environment variable to that exact URL and redeploy the API.

This is a demo deployment, not production hosting: the backend uses in-memory data, so registrations, courses, attendance, and sessions reset whenever the API restarts. The free API service may spin down after inactivity, so its first request can take a little while to respond. Do not enter real student information or credentials.

## API configuration

- `frontend/.env`: `VITE_API_URL=http://localhost:5000/api`
- `backend/.env`: `PORT=5000` and `CLIENT_URL=http://localhost:5173`

Copy the included `.env.example` files to `.env` if local configuration needs to be restored.

## Demo sign-in accounts

| Role | Email | Password |
|---|---|---|
| Student | `ama.mensah@acity.edu.gh` | `Student1!` |
| Lecturer | `maya.asante@acity.edu.gh` | `Lecturer1!` |

These are fictional sample accounts. The student demo ID is numeric (`10022300186`), and student registration accepts digits only for student IDs. The demo student is enrolled in CSC 301 and CSC 305, but not CSC 303; only active sessions for enrolled courses are shown on the student home page. Open an enrolled course to check in when its lecturer has an active session. Registration and attendance data are held only in server memory.

## Courses and classrooms

Lecturers can add courses from **Courses → Add a course** by entering a unique course code and name. Newly created courses become available in students’ Courses tab, where students can add them to their own list.

When activating each attendance session, the lecturer selects the classroom (U1–U3, L1–L12, Computer Lab 1–2, or A1–A3), enters that meeting’s class time, and sets the present check-in window and class duration. Both timers begin at activation: check-ins in the first window are marked present, and check-ins after it are marked late until the class duration ends. Lecturers can edit these settings while a session is active; edits do not restart its timer or change the location point captured at activation. Classroom labels are available, but verified coordinates for each room have not been supplied. The browser requests a one-time location reading; that point becomes the session center, and students must be within the configured radius of it. This demonstrates a session-centered radius, not surveyed room-level geofencing.

Lecturer reports can be filtered by course and an inclusive start/end date range. Choose the same date for both fields to report one day; leaving them blank includes all dates. The CSV contains one row per enrolled student per course, with attended/total sessions, present/late/absent counts, and attendance percentage. Late check-ins count as attended.

## Google sign-in

Google sign-in for `acity.edu.gh` accounts is possible, but it requires an OAuth client configured for the application’s local and production origins and verified server-side ID tokens. No OAuth credentials or Google project were provided, so password sign-in remains in place and Google authentication is not enabled.

## Verify

```powershell
# Backend API tests
Set-Location backend
npm test

# Frontend production build
Set-Location ..\frontend
npm run build
```

Students grant geolocation permission only when tapping the attendance check-in button. The backend rejects students who are not enrolled in the session’s course, and rejects student coordinates outside the lecturer-set session radius. A browser’s location can be spoofed, so this is not secure geofencing.

## HCI evaluation and usability testing

### How data and location are handled

- **Authentication data:** React stores the demo bearer token in `localStorage` under `attendx-token`. Axios adds the token to API requests through the request interceptor in `frontend/src/services/api.js`. Demo passwords are held only in backend memory and are not stored for use as a production authentication mechanism.
- **Attendance input:** The student selects an active session and taps the check-in button. The browser requests `navigator.geolocation` only at that moment, using high accuracy, a 15-second timeout, and no cached position.
- **Location shape:** The browser supplies latitude, longitude, and `coords.accuracy`. The frontend sends the reading to `/attendance/sessions/:sessionId/verify-location` and then to `/attendance/sessions/:sessionId/submit`.
- **Server validation:** The backend validates latitude and longitude ranges, compares the reading with the session point using the Haversine formula, and accepts it only when the rounded great-circle distance is within the configured radius. Lecturer-created sessions also capture a one-time session point; the student never receives that point in active-session responses.
- **Attendance status:** A submission within the session’s present window is `present`; later submissions are `late` until the configured class duration expires. The backend rejects duplicates and users who are not enrolled in the course.
- **Data persistence:** All users, courses, sessions, submissions, and location results are demonstration data in backend memory. Restarting the backend resets the data.

### Improvements

1. **Location-quality feedback:** Browser readings now include accuracy, and the backend rejects readings with accuracy worse than 500 metres with an actionable retry message. This prevents students from submitting an obviously unreliable indoor/device reading without explaining why.
2. **Session refresh recovery:** Students can refresh the active-session list directly instead of leaving or reloading the page. This reduces the chance of starting check-in with stale session information.
3. **Runnable usability-test documentation:** The test plan below records task completion, time, error recovery, and subjective confidence for real users instead of relying on implementation assumptions. The application remains in the process of being updated with evidence from actual participants.

### Usability testing with actual users

Status: **Participants and results have not been added yet.** Recruit representative students and lecturers and run the following tasks using the demo accounts or newly registered accounts.

| Participant | Role | Task completed | Time | Location error | Confidence 1–5 | Critical finding / change |
|---|---|---|---:|---|---:|---|
| Add participant ID | Student | Pending | Pending | Pending | Pending | Pending |
| Add participant ID | Lecturer | Pending | Pending | Pending | Pending | Pending |

**Student tasks**

1. Sign in and open an active course session.
2. Read the radius information and start a check-in.
3. Allow location access and complete a successful check-in.
4. Deny location permission once, understand the error, then recover by enabling permission and retrying.
5. Find the submitted attendance status in history.

**Lecturer tasks**

1. Sign in and create a session for an assigned course.
2. Set the classroom, class time, present window, duration, and radius.
3. Observe submissions and edit or close the session.
4. Export/report attendance for the test date.

**Metrics**

- Task completion: count of participants who complete a task without facilitator help.
- Efficiency: median time to complete check-in and session creation.
- Error recovery: whether a participant can recover from permission denial or poor location accuracy.
- Satisfaction: median confidence rating from 1 (very difficult) to 5 (very easy).
- Qualitative result: observed confusion, wording, navigation, and the two strongest evidence-based improvements.
