# AttendX

AttendX is a location-based student attendance management system designed for Academic City University. The application aims to make attendance management easier for both students and lecturers by replacing traditional attendance methods with a digital solution.

Lecturers can create courses, manage attendance sessions, monitor student attendance and export attendance reports. Students can enrol in courses, check in to active classes using their device's location and view their attendance history.

## Live Application

AttendX is hosted on Render and can be accessed directly through the link below without installing any software or running the project locally.

[Launch AttendX](https://attendx-web-zpur.onrender.com)

The application may take a little longer to load initially because the backend is hosted on Render's free service.

## Key Features

### Student Features

- Register and sign in to a student account.
- View and enrol in available courses.
- View active attendance sessions.
- Check in using device location.
- Receive feedback on attendance status.
- View personal attendance history.

### Lecturer Features

- Create and manage courses.
- Create, activate and close attendance sessions.
- Set classroom locations, attendance windows and class duration.
- Configure the permitted check-in radius.
- Monitor student attendance.
- Track present, late and absent students.
- Filter and export attendance reports in CSV format.

## Demo Accounts

The following accounts are available for testing the application:

| Role | Email | Password |
|---|---|---|
| Student | ama.mensah@acity.edu.gh | Student1! |
| Lecturer | maya.asante@acity.edu.gh | Lecturer1! |

The sample student is already enrolled in CSC 301 and CSC 305. To test the attendance process, sign in as a lecturer and activate a session for one of these courses before signing in as the student.

All demonstration accounts are fictional.

## How AttendX Works

1. A lecturer signs in and selects or creates a course.
2. The lecturer creates an attendance session by selecting a classroom, setting the class duration, attendance window and permitted check-in radius.
3. When the session is activated, the lecturer's device location is captured as the attendance reference point.
4. Students enrolled in the course can view the active session and check in.
5. The system compares the student's location with the session's reference point.
6. If the student is within the permitted radius, their attendance is recorded based on the time of submission.
7. The lecturer can monitor attendance and export records when needed.

## Attendance Classification

| Status | Description |
|---|---|
| Present | The student checks in within the specified attendance window. |
| Late | The student checks in after the attendance window but before the class duration ends. |
| Absent | The student does not successfully check in before the session ends. |

Late check-ins are counted as attended sessions when calculating attendance percentages.

## Location Verification

AttendX uses the browser's Geolocation API to obtain the student's location when they attempt to check in.

The backend uses the Haversine formula to calculate the distance between the student's location and the lecturer's recorded session location. Attendance is accepted only when the student is within the permitted radius and meets the other attendance requirements.

The system also checks location accuracy and provides feedback when a location reading is unreliable.

AttendX does not continuously track students. Location permission is requested when it is needed for attendance verification.

## Technologies Used

### Frontend

- React
- Vite
- JavaScript
- Tailwind CSS
- React Router
- Axios
- Lucide React

### Backend

- Node.js
- Express.js
- CORS
- dotenv

### Data Storage

- In-memory JavaScript storage

### Hosting and Version Control

- Render
- Git
- GitHub

## Project Structure

AttendX/
├── frontend/       # User interface
├── backend/        # REST API and application logic
├── render.yaml     # Render deployment configuration
├── package.json    # Project-level configuration
└── README.md       # Project documentation
```

The frontend handles user interaction, while the backend manages authentication, attendance sessions, location verification and attendance records.

## Running the Project Locally

Although AttendX is available online, developers can also run the application locally.

### Prerequisites

- Node.js
- npm
- Git

### Installation

Clone the repository and open the project folder in your preferred code editor.

From the main project directory, install the required dependencies:

```bash
npm install
```

Start the frontend and backend together:

```bash
npm run dev
```

Once both services are running, they can be accessed at:

- Frontend: http://localhost:5173
- Backend health endpoint: http://localhost:5000/api/health

Press `Ctrl+C` to stop both services.

### Running the Frontend Separately

```bash
cd frontend
npm install
npm run dev
```

### Running the Backend Separately

```bash
cd backend
npm install
npm run dev
```

## Environment Configuration

The project includes example environment files that can be used to restore the local configuration.

Frontend configuration:

```env
VITE_API_URL=http://localhost:5000/api
```

Backend configuration:

```env
PORT=5000
CLIENT_URL=http://localhost:5173
```

Copy the `.env.example` files into their respective `.env` files when necessary.

## Deployment

AttendX is deployed on Render using two services:

- **attendx-web:** Hosts the React frontend.
- **attendx-api:** Runs the Node.js and Express backend.

The `render.yaml` file contains the configuration required to deploy both services.

To deploy another instance of AttendX:

1. Upload the project to a GitHub repository.
2. Sign in to Render.
3. Create a new Blueprint and connect the repository.
4. Apply the configuration and wait for both services to deploy.
5. Open the frontend's public URL.

If the frontend URL changes, update the backend's `CLIENT_URL` environment variable to match the new address.

## Human-Computer Interaction

AttendX was developed as part of a Human-Computer Interaction (HCI) project, with particular attention to usability, accessibility and the overall user experience.

The interface was designed around the following principles:

- **Consistency:** Similar colours, buttons and layouts are used throughout the application.
- **Visibility:** Important information, such as active sessions and attendance status, is clearly displayed.
- **Feedback:** Users receive confirmation and error messages after performing actions.
- **Error prevention:** The system prevents duplicate submissions, unauthorised check-ins and attendance submissions outside the permitted radius.
- **Simplicity:** Students and lecturers have separate interfaces designed around their respective tasks.
- **User control:** Lecturers can manage active sessions, while students can retry unsuccessful location verification attempts.

## Usability Evaluation

The usability evaluation focuses on how easily students and lecturers can complete their main tasks within AttendX.

### Student Tasks

- Sign in to the application.
- Find an active attendance session.
- Complete an attendance check-in.
- Recover from location permission or accuracy errors.
- View attendance history.

### Lecturer Tasks

- Sign in to the application.
- Create a course.
- Create and activate an attendance session.
- Monitor student attendance.
- Close an attendance session.
- Export attendance records.

The evaluation considers task completion, ease of navigation, error recovery, efficiency and user satisfaction.

### Usability Improvements

Several improvements have been introduced to make the application easier to use:

- Clearer feedback when location accuracy is poor.
- An option to refresh available attendance sessions.
- Improved error messages and retry instructions.
- Clear attendance status indicators.
- Separate dashboards for students and lecturers.

## Testing

To run the backend API tests:

```bash
cd backend
npm test
```

To verify that the frontend builds successfully:

```bash
cd frontend
npm run build
```

## Current Limitations

AttendX is an academic prototype intended for demonstration and usability evaluation rather than production use.

- The application currently uses in-memory storage instead of a permanent database.
- Newly registered accounts, courses and attendance records are reset whenever the backend restarts.
- Render's free backend service may become inactive when the application is not being used.
- Authentication is designed for demonstration purposes and does not provide production-level security.
- Location verification depends on the accuracy of the user's device and browser.
- Browser location readings can be manipulated.
- Classroom coordinates have not been independently verified.
- Google sign-in is not currently available.

Users should not enter real student information, personal credentials or confidential academic records.

## Future Improvements

Future versions of AttendX could include:

- Permanent database storage.
- Secure authentication and password encryption through appropriate password hashing.
- Google sign-in using university email accounts.
- Verified classroom coordinates.
- Improved location verification and spoofing prevention.
- Integration with existing university management systems.
- More detailed attendance analytics and reporting.

## About the Project

AttendX was developed as an academic Human-Computer Interaction project at Academic City University.

The project demonstrates how location-based technology and user-centred design can be combined to improve the traditional student attendance process.

**AttendX — Making attendance simpler, smarter and more accessible.**
