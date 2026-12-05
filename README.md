# TrackMyJob AI 📋

TrackMyJob AI is a modern full-stack job application tracking platform that helps users organize, monitor, and manage their entire job search process in one centralized dashboard. It includes an **AI Job Fit Check** powered by the Claude API that scores how well a resume matches a job posting, with built-in verification so the AI's answers are checked before they're shown.

🔗 **Live Demo:** https://trackmyjob-wine.vercel.app

🔑 **Demo Login:** `demo@trackmyjob.com` / `Demo1234`

> The backend runs on a free Render instance, so the first request may take up to 50 seconds while the server wakes up.

---

# 📸 Screenshots

## Landing Page

![Landing Page](./frontend/public/screenshots/landind.png)

---

## Login Page

![Login Page](./frontend/public/screenshots/login.png)

---

## Dashboard Overview

![Dashboard Overview](./frontend/public/screenshots/dashboard-overview.png)

---

## Add Job Form

![Dashboard Form](./frontend/public/screenshots/dashboard-form.png)

---

## Analytics Dashboard

![Dashboard Analytics](./frontend/public/screenshots/dashboard-analytic.png)

---

## AI Job Fit Check

![AI Job Fit Check](./frontend/public/screenshots/ai-fit-check.png)

---

# 🤖 AI Job Fit Check

Paste a job description and your resume or skills, and the app returns:

- A **fit score** from 0 to 100
- **Matched skills** and **missing skills**
- **Red flags** such as no visa sponsorship, citizenship or clearance requirements, and export control
- A short plain-English summary

### How the AI output is verified

LLMs can be confidently wrong, so the backend never shows the model's answer as-is:

1. **Hallucinated skills are removed.** Every skill the AI marks as "matched" must actually appear in the resume text, or it is dropped and reported.
2. **Missed red flags are caught by rules.** A regex check scans the job description for sponsorship, citizenship, clearance, and export-control language, independent of the AI, and adds any flag the AI missed.
3. **Output is sanitized.** The JSON response is parsed safely and the score is clamped to 0 to 100.

The API key stays on the server and the endpoint requires a logged-in user.

---

# ✨ Features

- Secure JWT-based Authentication System
- User Registration and Login Functionality
- Protected Dashboard Routes
- Add, Edit, Delete Job Applications
- Real-Time Application Status Tracking
- Search and Filter Job Applications
- Interactive Analytics Dashboard using Recharts
- SaaS-style Responsive Landing Page
- REST API Integration with Axios
- PostgreSQL Database Connectivity
- Automatic Session Timeout & Auto Logout after Inactivity
- Error Handling and Loading States
- Fully Responsive UI Design
- AI Job Fit Check using the Claude API with output verification
- Cloud Deployment using Vercel, Render, and Neon

---

# 🛠️ Tech Stack

## Frontend

| Technology | Purpose |
|------------|---------|
| React.js | Frontend UI Development |
| JavaScript (ES6+) | Core Programming Language |
| CSS3 | Styling & Responsive Design |
| Axios | API Communication |
| Recharts | Analytics & Data Visualization |

---

## Backend

| Technology | Purpose |
|------------|---------|
| Node.js | Server Runtime Environment |
| Express.js | Backend API Framework |
| PostgreSQL (Neon) | Relational Database |
| JWT | Secure Authentication |
| bcrypt | Password Hashing & Security |
| Claude API (Anthropic) | AI Job Fit Analysis |

---

## Deployment & Tools

| Technology | Purpose |
|------------|---------|
| Git & GitHub | Version Control |
| Vercel | Frontend Deployment |
| Render | Backend Deployment |
| Neon | Managed PostgreSQL Hosting |
| Postman | API Testing |
| REST APIs | Client-Server Communication |
---

# 🚀 Getting Started

## Prerequisites

- Node.js v18+
- PostgreSQL
- npm

---

## Installation

### 1. Clone Repository

```bash
git clone https://github.com/meesalagit/Trackmyjob.git
cd Trackmyjob
```

---

## Backend Setup

```bash
cd backend
npm install
```

Create `.env` file inside backend:

```env
PORT=5001
DB_USER=your_db_user
DB_HOST=your_db_host
DB_NAME=your_db_name
DB_PASSWORD=your_db_password
DB_PORT=5432
DB_SSL=false
JWT_SECRET=your_long_random_secret
ANTHROPIC_API_KEY=your_anthropic_api_key
```

Set `DB_SSL=true` when using a hosted database such as Neon.

Create the database tables:

```sql
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE job_applications (
    id SERIAL PRIMARY KEY,
    company_name VARCHAR(255) NOT NULL,
    job_title VARCHAR(255) NOT NULL,
    location VARCHAR(255),
    job_type VARCHAR(100),
    status VARCHAR(100) NOT NULL DEFAULT 'Applied',
    applied_date DATE,
    job_link TEXT,
    notes TEXT,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

Run backend:

```bash
npm start
```

---

## Frontend Setup

```bash
cd frontend
npm install
```

Run frontend:

```bash
npm start
```

---

Open browser:

```bash
http://localhost:3000
```

---

# 📁 Project Structure

```bash
Trackmyjob/
│
├── backend/
│   ├── index.js          # Express API, auth, job routes
│   ├── jobFit.js         # Claude API call + AI output verification
│   ├── package.json
│
├── frontend/
│   ├── public/
│   │   └── screenshots/
│   │
│   ├── src/
│   │   ├── App.js
│   │   ├── App.css
│   │   ├── JobFitChecker.js   # AI Job Fit Check UI
│   │   ├── JobFitChecker.css
│   │
│   └── package.json
│
└── README.md
```

---

# 🔌 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/register` | Register new user |
| POST | `/login` | Login user |
| GET | `/job-applications` | Get the logged-in user's applications |
| GET | `/job-applications/:id` | Get one of the user's applications |
| POST | `/job-applications` | Add new application |
| PUT | `/job-applications/:id` | Update application |
| DELETE | `/job-applications/:id` | Delete application |
| POST | `/ai/job-fit` | AI job fit check (job description + resume text) |

All job and AI endpoints require a `Bearer` token, and users can only access their own data.

---

# 🎯 Technical Highlights

- Full-stack application using React, Node.js, Express.js, and PostgreSQL
- Secure JWT authentication with protected routes
- Real-time dashboard analytics and visual charts
- Full CRUD functionality for job application management
- Modern responsive SaaS-style UI
- RESTful API integration between frontend and backend
- LLM integration with the Claude API, with code-level verification of AI output
- Secrets (JWT secret, database credentials, API key) kept in environment variables
- Live cloud deployment using Vercel, Render, and Neon PostgreSQL

---

# 🔮 Future Enhancements

- Save AI fit results to each job application
- Resume upload (PDF) for the fit check
- Email Notifications
- Interview Reminder System
- Dark/Light Theme Toggle
- Advanced Analytics Dashboard

---

# 👨‍💻 Author

**Tulasi Surendranath Meesala**

- LinkedIn: https://www.linkedin.com/in/tulasi-surendranath-meesala-b20808214
- GitHub: https://github.com/meesalagit

---

# 📄 License

This project is open source and available under the MIT License.