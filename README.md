
# Sweety – Blood Glucose Tracker

A full-stack blood glucose tracking application built using React, Node.js, Express.js, and PostgreSQL.

## Features

### Authentication
- User registration and login
- Password hashing using bcrypt
- JWT-based authentication
- Protected API routes
- User-specific glucose readings

### Glucose Readings
- Add glucose readings
- View all readings
- Update existing readings
- Delete readings
- Four daily time slots:
  - Morning (Fasting)
  - After Breakfast
  - After Lunch
  - After Dinner

### Validation
- Required field validation
- Glucose values between 40 and 600 mg/dL
- Whole numbers only
- No future reading dates
- One reading per time slot per day
- Maximum four readings per day

### Reports
- Daily report
- Month-to-date report
- Previous monthly report
- Highest reading
- Lowest reading
- Average reading
- Total reading count
- Empty report handling

## Technology Stack

### Frontend
- React.js
- Axios
- React Router DOM

### Backend
- Node.js
- Express.js
- PostgreSQL
- JSON Web Token
- bcrypt

## Project Structure

```text
sweety/
├── client/
│   ├── public/
│   └── src/
│       ├── pages/
│       ├── services/
│       ├── App.js
│       └── index.js
│
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── routes/
│   ├── .env.example
│   ├── index.js
│   └── seed.js
│
├── .gitignore
└── README.md
```

## Installation and Setup

### 1. Clone Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd sweety
```

### 2. Database Setup

- Install PostgreSQL.
- Create a database named `sweety_db`.
- Run the required SQL table creation queries.

### 3. Backend Setup

```bash
cd server
npm install
```

Create a `.env` file using `.env.example`.

Configure your PostgreSQL credentials and JWT secret.

Start backend:

```bash
npm run dev
```

Backend runs at:

http://localhost:5000

### 4. Frontend Setup

Open another terminal:

```bash
cd client
npm install
npm start
```

Frontend runs at:

http://localhost:3000

### 5. Seed Demo Data

From the server directory:

```bash
npm run seed
```

### Demo Login

Email: `demo@sweety.com`

Password: `Sweety@123`

## API Endpoints

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | /api/auth/register | Register user |
| POST | /api/auth/login | Login user |
| GET | /api/auth/profile | Get protected profile |

### Readings

| Method | Endpoint | Description |
|---|---|---|
| POST | /api/readings | Add reading |
| GET | /api/readings | Get readings |
| PUT | /api/readings/:id | Update reading |
| DELETE | /api/readings/:id | Delete reading |

### Reports

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/reports/daily?date=YYYY-MM-DD | Daily report |
| GET | /api/reports/month-to-date?date=YYYY-MM-DD | Month-to-date report |
| GET | /api/reports/monthly?date=YYYY-MM-DD | Previous month report |

## Security

- Passwords are hashed using bcrypt.
- JWT authentication protects private routes.
- Users can access only their own readings.
- Environment variables are used for sensitive configuration.

## Notes

This project was developed as a Junior Full Stack Developer assessment project.

The application is intended for tracking glucose readings and is not a substitute for professional medical advice.
