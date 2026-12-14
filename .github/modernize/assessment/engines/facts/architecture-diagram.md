# Architecture Diagram

AttendX is a browser-based attendance demonstration with a React client and an Express REST API. Application records are stored in backend process memory; there is no database or third-party service integration.

## Application Architecture

<!-- mermaid-checked: no \n, no em-dash/en-dash, no {} in labels, subgraphs are id["label"], arrows are -->|"label"|, all subgraphs closed by end, ids unique -->
```mermaid
flowchart TD
    subgraph ClientLayer["Client Layer"]
        Browser["Web browser"]
        ReactApp["React application"]
        Axios["Axios API client"]
        BrowserGPS["Browser geolocation"]
    end
    subgraph ApiLayer["API Layer - Express"]
        Express["Express JSON API"]
        AuthRoutes["Authentication routes"]
        CourseRoutes["Course routes"]
        AttendanceRoutes["Attendance routes"]
        AuthMiddleware["Bearer auth and role checks"]
    end
    subgraph BusinessLayer["Business Logic - Node.js"]
        AuthService["Authentication service"]
        CourseService["Course service"]
        AttendanceService["Attendance service"]
        LocationService["Coordinate and distance checks"]
    end
    subgraph MemoryLayer["In-memory data"]
        UsersData[("Users")]
        CoursesData[("Courses and enrollments")]
        AttendanceData[("Sessions and submissions")]
        TokenData[("Login token map")]
    end

    Browser -->|"renders"| ReactApp
    ReactApp -->|"API requests"| Axios
    BrowserGPS -->|"one-time coordinates"| ReactApp
    Axios -->|"HTTP JSON with bearer token"| Express
    Express -->|"dispatches"| AuthRoutes
    Express -->|"dispatches"| CourseRoutes
    Express -->|"dispatches"| AttendanceRoutes
    AuthRoutes -->|"login and profile operations"| AuthService
    CourseRoutes -->|"course operations"| CourseService
    AttendanceRoutes -->|"attendance operations"| AttendanceService
    AttendanceRoutes -->|"verify coordinates"| LocationService
    AttendanceService -->|"distance validation"| LocationService
    AuthMiddleware -->|"resolves identity"| AuthService
    AuthService -->|"reads and updates"| UsersData
    AuthService -->|"stores and revokes"| TokenData
    CourseService -->|"reads and updates"| CoursesData
    AttendanceService -->|"reads and updates"| CoursesData
    AttendanceService -->|"reads and updates"| AttendanceData
```

### Technology Stack Summary

| Layer | Technology | Version | Purpose |
|---|---|---|---|
| Client | React | 19.3.1 | Role-based student and lecturer screens |
| Client routing | React Router | 7.18.7 | URL-based page navigation |
| Client HTTP | Axios | 1.22.0 | JSON requests and bearer token header |
| Client build | Vite | 8.4.0 | Development server and production build |
| API | Node.js | Not pinned in manifest | JavaScript runtime |
| API framework | Express | 5.3.0 | REST endpoints, middleware, and JSON responses |
| API middleware | cors, dotenv | 2.8.6, 18.0.10 | Cross-origin policy and environment configuration |
| Persistence | JavaScript in-memory arrays and maps | N/A | Demo users, courses, attendance, and login sessions |

### Data Storage & External Services

There is no database, cache, message broker, or external API configured. The backend stores users, courses and enrollments, attendance sessions and submissions in JavaScript arrays; login tokens are stored in a `Map`. Data disappears when the backend process restarts. The browser's geolocation API provides a one-time location reading on session creation and student check-in; the backend validates coordinates and calculates Haversine distance. The server uses `CLIENT_URL` and `PORT` environment settings, and the client can use `VITE_API_URL`.

### Key Architectural Decisions

- The frontend and backend are separate applications communicating through JSON REST endpoints.
- Authentication is a demo bearer-token session held in backend memory; the frontend persists the token in browser `localStorage`.
- Attendance is authorized and location-checked in backend services; the session's center coordinates are omitted from public session responses.

## Component Relationships

<!-- mermaid-checked: no \n, no em-dash/en-dash, no {} in labels, subgraphs are id["label"], arrows are -->|"label"|, all subgraphs closed by end, ids unique -->
```mermaid
flowchart LR
    subgraph cPresentation["Presentation"]
        cStudentPages["Student pages"]
        cLecturerPages["Lecturer pages"]
        cSharedUI["Shared UI components"]
        cRoutes["App routes and guards"]
    end
    subgraph cClientInfra["Client Infrastructure"]
        cApiClient["Axios API client"]
        cBrowserLocation["Browser geolocation"]
    end
    subgraph cApiLayer["API Layer"]
        cExpress["Express app"]
        cAuthRoutes["Auth routes and controller"]
        cCourseRoutes["Course routes and controller"]
        cAttendanceRoutes["Attendance routes and controller"]
        cAuthMiddleware["Authentication middleware"]
    end
    subgraph cBusinessLayer["Business Logic"]
        cAuthService["Authentication service"]
        cCourseService["Course service"]
        cAttendanceService["Attendance service"]
        cLocationService["Location service"]
    end
    subgraph cDataLayer["Data Access"]
        cUserData["User data"]
        cCourseData["Course data"]
        cAttendanceData["Attendance data"]
        cTokenMap["Token map"]
    end

    cStudentPages -->|"renders through"| cSharedUI
    cLecturerPages -->|"renders through"| cSharedUI
    cRoutes -->|"selects and protects"| cStudentPages
    cRoutes -->|"selects and protects"| cLecturerPages
    cStudentPages -->|"API calls"| cApiClient
    cLecturerPages -->|"API calls"| cApiClient
    cBrowserLocation -->|"coordinates"| cStudentPages
    cBrowserLocation -->|"coordinates"| cLecturerPages
    cApiClient -->|"HTTP JSON"| cExpress
    cExpress -->|"routes requests"| cAuthRoutes
    cExpress -->|"routes requests"| cCourseRoutes
    cExpress -->|"routes requests"| cAttendanceRoutes
    cAuthMiddleware -.->|"protects API routes"| cExpress
    cAuthMiddleware -->|"resolves token"| cAuthService
    cAuthRoutes -->|"authentication operations"| cAuthService
    cCourseRoutes -->|"course operations"| cCourseService
    cAttendanceRoutes -->|"attendance operations"| cAttendanceService
    cAttendanceRoutes -->|"location verification"| cLocationService
    cAttendanceService -->|"distance calculations"| cLocationService
    cAuthService -->|"reads and updates"| cUserData
    cAuthService -->|"stores sessions"| cTokenMap
    cCourseService -->|"reads and updates"| cCourseData
    cAttendanceService -->|"reads course enrollment"| cCourseData
    cAttendanceService -->|"reads and updates"| cAttendanceData
```

### Component Inventory

| Component | Layer | Type | Responsibility |
|---|---|---|---|
| Student pages | Presentation | React pages | Course discovery, check-in, attendance history, and profile |
| Lecturer pages | Presentation | React pages | Course management, session setup, monitoring, and reports |
| Shared UI components | Presentation | React components | Layouts, forms, loading/error states, and protected routes |
| App routes and guards | Presentation | React Router | Maps paths to role-specific pages and gates protected views |
| Axios API client | Client infrastructure | Axios instance | Sends API calls and attaches the local bearer token |
| Browser geolocation | Client infrastructure | Browser API | Captures one-time coordinates for creating sessions and check-in |
| Express app | API | Express application | Configures JSON, CORS, API route mounts, health check, and errors |
| Auth routes and controller | API | Routes and controller | Handles registration, login, logout, and profile operations |
| Course routes and controller | API | Routes and controller | Handles course listing, creation, enrollment, and details |
| Attendance routes and controller | API | Routes and controller | Handles sessions, location verification, check-ins, history, and reports |
| Authentication middleware | API | Middleware | Resolves bearer tokens and enforces role requirements |
| Authentication service | Business logic | Service | Validates demo accounts, manages tokens, and updates profiles |
| Course service | Business logic | Service | Manages course access, creation, and enrollment |
| Attendance service | Business logic | Service | Manages sessions, check-ins, history, and attendance reports |
| Location service | Business logic | Service | Validates coordinates and calculates radius distance |
| User data | Data access | In-memory array | Stores demo users and registration data |
| Course data | Data access | In-memory array | Stores courses and enrollment relationships |
| Attendance data | Data access | In-memory arrays | Stores sessions and attendance submissions |
| Token map | Data access | In-memory map | Associates active demo login tokens with users |
