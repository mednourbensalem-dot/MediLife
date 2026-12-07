# MediLife

**Your Health, Organized. Your Care, Connected.**

MediLife is a healthcare management platform designed to simplify the relationship between patients, doctors, and healthcare services. It centralizes medical records, appointments, medications, and notifications in one organized digital environment.

## Features

### Patient Management
- Patient account registration and authentication
- Role-based access control
- Personal medical records
- Appointment management

### Doctor Management
- Doctor profiles and management
- Appointment handling
- Medical record creation and consultation

### Appointment Management
- Appointment booking and cancellation
- Scheduling conflict prevention
- Appointment ownership and access control

### Medical Records
- Digital medical records
- Diagnosis, symptoms, treatment, and notes
- Secure patient and doctor access

### Medication Management
- Medication management
- Medication reminders
- Automatic reminder notifications
- Missed reminder tracking

### Notifications
- Personal notification center
- Notification status management
- Automated medication reminder notifications

## Technologies

**Frontend**
- HTML5
- CSS3
- JavaScript

**Backend**
- Node.js
- Express.js
- MongoDB Atlas
- MongoDB Native Driver
- JSON Web Tokens (JWT)
- bcryptjs

**Security**
- Helmet
- CORS
- Express Rate Limit
- Role-based authorization

## Project Structure

```text
MediLife/
│
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── scripts/
│   ├── services/
│   ├── server.js
│   ├── package.json
│   └── .gitignore
│
├── index.html
├── css/
├── js/
└── README.md
```

*The frontend structure above is illustrative; adjust it to match the actual repository folders.*

## Getting Started

### Prerequisites
- Node.js
- npm
- MongoDB Atlas account

### 1. Clone the repository

```bash
git clone https://github.com/mednourbensalem-dot/MediLife.git
cd MediLife
```

### 2. Install backend dependencies

```bash
cd server
npm install
```

### 3. Configure environment variables

Create a `.env` file inside the `server` directory and configure the variables required by the backend.

**Important:** Never commit `.env` or expose database credentials, JWT secrets, or other sensitive values.

### 4. Start the backend

```bash
npm start
```

The API will run locally at:

```text
http://localhost:5000
```

### 5. Verify the API

Open:

```text
http://localhost:5000/api/health
```

Expected response:

```json
{
  "status": "OK",
  "message": "MediLife API is healthy"
}
```

## API Routes

| Endpoint | Description |
|---|---|
| `/api/auth` | Authentication |
| `/api/users` | User management |
| `/api/doctors` | Doctor management |
| `/api/appointments` | Appointment management |
| `/api/medical-records` | Medical records |
| `/api/medications` | Medication management |
| `/api/medication-reminders` | Medication reminders |
| `/api/notifications` | Notifications |
| `/api/health` | API health check |

Protected endpoints require a valid JWT authentication token.

## Deployment

The backend is prepared for deployment using:
- GitHub for source code management
- MongoDB Atlas for database hosting
- Render for backend hosting

Production environment variables must be configured securely through the hosting provider.

## Project Status

**Development in progress.**

The backend API, authentication, database integration, appointment management, medical records, medications, reminders, and notifications have been implemented and locally tested.

Frontend integration and production deployment are the next stages.

## Author

**Med Nour Ben Salem**


---

*MediLife — Making healthcare management simpler and more connected.*