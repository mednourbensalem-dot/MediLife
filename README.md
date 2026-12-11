# MediLife — Healthcare Management Platform

<p align="center">
  <strong>Your Health, Organized. Your Care, Connected.</strong>
</p>

<p align="center">
  A full-stack healthcare management platform designed to simplify medical information management and improve coordination between patients, doctors, and administrators.
</p>

<p align="center">
  <a href="https://medilife-2mxi.onrender.com">
    <img src="https://img.shields.io/badge/Live%20Application-Launch%20MediLife-16A34A?style=for-the-badge" alt="Launch MediLife">
  </a>
  <a href="https://medilife-api.onrender.com/api/health">
    <img src="https://img.shields.io/badge/API-Health%20Check-2563EB?style=for-the-badge" alt="API Health Check">
  </a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Status-Active%20Development-success?style=flat-square" alt="Status">
  <img src="https://img.shields.io/badge/Frontend-HTML%20%7C%20CSS%20%7C%20JavaScript-orange?style=flat-square" alt="Frontend">
  <img src="https://img.shields.io/badge/Backend-Node.js%20%7C%20Express-green?style=flat-square" alt="Backend">
  <img src="https://img.shields.io/badge/Database-MongoDB%20Atlas-brightgreen?style=flat-square" alt="Database">
  <img src="https://img.shields.io/badge/Deployment-Render-purple?style=flat-square" alt="Deployment">
</p>

---

## Table of Contents

- [Overview](#overview)
- [Live Application](#live-application)
- [Architecture](#architecture)
- [Features](#features)
- [Technology Stack](#technology-stack)
- [Backend Capabilities](#backend-capabilities)
- [Security](#security)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [API Reference](#api-reference)
- [Deployment](#deployment)
- [Development Workflow](#development-workflow)
- [Current Development Status](#current-development-status)
- [Future Improvements](#future-improvements)
- [Author](#author)

---

## Overview

MediLife is a healthcare management platform developed to centralize essential healthcare workflows in one digital environment.

The platform is designed around three main user roles:

- **Patients:** Access personal healthcare information and manage appointments.
- **Doctors:** Manage appointments and handle authorized medical information.
- **Administrators:** Manage platform access and oversee administrative operations.

MediLife combines a responsive web interface, a RESTful backend API, and a cloud-hosted MongoDB database.

The project follows a modular architecture, separating frontend presentation, backend business logic, authentication, and data persistence.

## Live Application

| Component | URL |
|---|---|
| MediLife Frontend | [https://medilife-2mxi.onrender.com](https://medilife-2mxi.onrender.com) |
| Backend API | [https://medilife-api.onrender.com](https://medilife-api.onrender.com) |
| API Health Check | [Check API Status](https://medilife-api.onrender.com/api/health) |
| GitHub Repository | [MediLife](https://github.com/mednourbensalem-dot/MediLife) |

**Try the application:** Visit the live frontend to explore the MediLife interface.

*Note: The free Render backend instance may take some time to wake up after inactivity.*

## Architecture

MediLife follows a client-server architecture in which the frontend communicates with the backend through HTTP REST API requests.

```text
                    USERS
                      |
                      v
          +-------------------------+
          |     MediLife Frontend   |
          |      HTML / CSS / JS    |
          |       Render Static     |
          +-------------------------+
                      |
                HTTPS / REST
                      |
                      v
          +-------------------------+
          |      MediLife API       |
          |     Node.js / Express   |
          |       Render Service    |
          +-------------------------+
                      |
                MongoDB Driver
                      |
                      v
          +-------------------------+
          |       MongoDB Atlas     |
          |      Cloud Database     |
          +-------------------------+
```

### Deployment Architecture

| Layer | Technology | Platform |
|---|---|---|
| Frontend | HTML, CSS, JavaScript | Render Static Site |
| Backend | Node.js, Express.js | Render Web Service |
| Database | MongoDB | MongoDB Atlas |
| Version Control | Git | GitHub |

The frontend and backend are deployed independently while sharing the same source repository.

## Features

### Patient Workspace

- Patient account registration and authentication.
- Personal dashboard.
- Appointment booking and management.
- Access to medical records.
- Medication information.
- Medication reminder tracking.
- Notification management.

### Doctor Workspace

- Doctor profiles and specializations.
- Appointment management.
- Access to authorized patient information.
- Medical record creation and management.
- Medication prescription workflows.

### Administrator Workspace

- Protected administrator access.
- User listing through the administrative API.
- Role-based authorization.
- Administrative user management capabilities supported by the backend.

*Implementation note: Some clinical frontend screens currently rely on sample data stored in browser storage. These screens are not yet fully integrated with the production API and database.*

## Technology Stack

### Frontend

- HTML5
- CSS3
- JavaScript
- Responsive user interface
- Browser storage for prototype data

### Backend

- Node.js
- Express.js
- MongoDB Node.js Driver
- JSON Web Tokens (JWT)
- bcryptjs
- Helmet
- CORS
- Express Rate Limit

### Database

- MongoDB Atlas
- Database indexes
- Unique constraints
- Appointment conflict prevention

### Development and Deployment

- Git
- GitHub
- Render
- npm
- PowerShell
- Python HTTP server for local frontend development

## Backend Capabilities

The backend is organized into independent modules to support maintainability and separation of responsibilities.

| Module | Main Responsibilities |
|---|---|
| Authentication | Registration, login, JWT generation |
| Users | User profiles and administrative access |
| Doctors | Doctor profiles and availability |
| Appointments | Booking, cancellation, retrieval and conflict validation |
| Medical Records | Medical record creation and retrieval |
| Medications | Medication management |
| Medication Reminders | Reminder scheduling and status tracking |
| Notifications | Notification retrieval and read status |

### Appointment Management

The appointment module includes:

- 30-minute appointment slots.
- Appointment overlap validation.
- Prevention of conflicting bookings.
- Protection against concurrent booking conflicts.
- Appointment cancellation and retrieval.
- Appointment-related notifications.

### Medication Management

The medication module supports:

- Medication creation and management.
- Prescription workflows.
- Medication reminder scheduling.
- Reminder status tracking.
- Notification generation for medication reminders.

## Security

Security is an important part of the MediLife backend architecture.

Implemented security mechanisms include:

- JWT-based authentication.
- Role-based authorization for patient, doctor, and administrator roles.
- Password hashing using bcryptjs.
- Protected API routes.
- Resource ownership checks.
- Request validation.
- Security headers through Helmet.
- CORS configuration.
- Rate limiting for authentication-related endpoints.

Passwords are stored as hashes rather than plaintext.

Sensitive configuration values, including database credentials and JWT secrets, must be stored in environment variables and excluded from version control.

## Project Structure

```text
MediLife/
│
├── index.html
│
├── css/
│   └── style.css
│
├── js/
│   ├── app.js
│   └── data.js
│
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── scripts/
│   ├── services/
│   │
│   ├── .env.example
│   ├── package.json
│   └── server.js
│
├── .gitignore
│
└── README.md
```

## Getting Started

### Prerequisites

Before running MediLife locally, install:

- [Node.js](https://nodejs.org/)
- [Git](https://git-scm.com/)
- [Python](https://www.python.org/)
- [MongoDB Atlas](https://www.mongodb.com/atlas)

### 1. Clone the Repository

```bash
git clone https://github.com/mednourbensalem-dot/MediLife.git

cd MediLife
```

### 2. Configure the Backend

Navigate to the backend directory:

```bash
cd server
```

Install dependencies:

```bash
npm install
```

Create a local environment file:

```powershell
Copy-Item .env.example .env
```

Configure the environment variables in `server/.env`:

```env
MONGODB_URI=your_mongodb_atlas_connection_string
PORT=5000
JWT_SECRET=your_long_random_secret
JWT_EXPIRES_IN=8h
```

Replace the example values with your own configuration.

**Important:** Never upload `.env` or expose database credentials, JWT secrets, or passwords in public repositories.

### 3. Start the Backend

For development:

```bash
npm run dev
```

For a standard local start:

```bash
npm start
```

The backend runs at:

```text
http://localhost:5000
```

Verify the API:

```text
http://localhost:5000/api/health
```

### 4. Start the Frontend

Open a second terminal from the project root:

```powershell
cd "C:\Users\Med Nour\Downloads\MediLife"
```

Start the frontend:

```powershell
python -m http.server 5500
```

Open:

```text
http://localhost:5500
```

The frontend API configuration must point to the appropriate backend origin when running locally or in production.

## API Reference

The backend exposes REST endpoints under the `/api` prefix.

### Main Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | API health check |
| POST | `/api/auth/register` | Register a patient |
| POST | `/api/auth/login` | Authenticate a user |
| GET | `/api/users/me` | Retrieve authenticated user |
| GET | `/api/users` | Administrative user listing |
| GET | `/api/doctors` | Retrieve doctor profiles |
| POST | `/api/appointments` | Book an appointment |
| GET | `/api/appointments/my` | Retrieve patient appointments |
| GET | `/api/medical-records/my` | Retrieve patient medical records |
| GET | `/api/medications/my` | Retrieve patient medications |
| GET | `/api/medication-reminders/my` | Retrieve medication reminders |
| GET | `/api/notifications` | Retrieve notifications |

Additional endpoints support doctor appointment management, appointment cancellation, medical records, medication management, reminders, and notification updates.

### Authentication

Protected endpoints require a valid JWT access token.

Example request header:

```http
Authorization: Bearer YOUR_JWT_TOKEN
```

Example health check response:

```json
{
  "status": "OK",
  "message": "MediLife API is healthy"
}
```

## Deployment

MediLife is deployed using Render and MongoDB Atlas.

The frontend and backend are separate Render services connected to the same GitHub repository.

### Backend Deployment — Render Web Service

| Setting | Value |
|---|---|
| Repository | `mednourbensalem-dot/MediLife` |
| Branch | `backend` |
| Root Directory | `server` |
| Build Command | `npm install` |
| Start Command | `npm start` |
| Health Check Path | `/api/health` |

Configure the following environment variables in Render:

| Variable | Description |
|---|---|
| `NODE_ENV` | Production environment |
| `MONGODB_URI` | MongoDB Atlas connection string |
| `JWT_SECRET` | Strong secret used for JWT signing |
| `JWT_EXPIRES_IN` | Token expiration duration |
| `PORT` | Provided by Render |

Do not commit production environment variables to GitHub.

### Frontend Deployment — Render Static Site

| Setting | Value |
|---|---|
| Repository | `mednourbensalem-dot/MediLife` |
| Branch | `backend` |
| Root Directory | Empty (repository root) |
| Build Command | Empty |
| Publish Directory | `.` |

The frontend is published as static HTML, CSS, and JavaScript files.

Its API configuration must use the deployed backend origin:

```text
https://medilife-api.onrender.com
```

### MongoDB Atlas Configuration

MediLife uses MongoDB Atlas for cloud database hosting.

Production configuration includes:

- A dedicated MongoDB database user.
- A secure database password.
- Appropriate network access rules.
- A database named `medilife`.
- Connection through the `MONGODB_URI` environment variable.

Regular database backups are recommended.

## Development Workflow

The project uses Git and GitHub for version control.

### Get the Latest Changes

```bash
git checkout backend
git pull origin backend
```

### Commit and Push Changes

After modifying the application:

```bash
git add .
git commit -m "Describe your changes"
git push origin backend
```

### Automatic Deployment

When automatic deployment is enabled, Render detects new commits pushed to the connected branch.

Both services may deploy after a push because they share the same repository and branch.

Deployment filters can be configured to avoid unnecessary deployments:

- Frontend changes: `index.html`, `css/`, and `js/`.
- Backend changes: `server/`.

This keeps frontend and backend deployments independent while preserving a shared repository.

## Current Development Status

| Component | Status |
|---|---|
| Frontend interface | Implemented |
| Backend REST API | Implemented |
| MongoDB Atlas integration | Implemented |
| JWT authentication | Implemented |
| Role-based authorization | Implemented |
| Doctor management API | Implemented |
| Appointment management API | Implemented |
| Medical records API | Implemented |
| Medication management API | Implemented |
| Medication reminders | Implemented |
| Notification system | Implemented |
| Backend deployment | Deployed |
| Frontend deployment | Deployed |
| Complete clinical frontend/API integration | In progress |

## Future Improvements

- Complete integration of clinical frontend screens with the REST API.
- Expand automated integration and security testing.
- Improve administrative workflows.
- Add production monitoring and operational logging.
- Improve deployment automation.
- Expand application documentation.

## Author

**Med Nour Ben Salem**

Software Development | Backend Development | Application Security

- GitHub: [@mednourbensalem-dot](https://github.com/mednourbensalem-dot)

---

<p align="center">
  <strong>MediLife</strong>
  <br>
  Your Health, Organized. Your Care, Connected.
</p>
