# CareerIQ AI — AI Recruitment & Career Intelligence Platform

> An AI-powered career intelligence platform that helps candidates analyze PDF resumes, discover relevant jobs, build personalized career roadmaps, and prepare for interviews.

<p align="center">
  <a href="https://careeriq-backend-production.up.railway.app">
    <img src="https://img.shields.io/badge/Live%20Demo-Railway-blueviolet?style=for-the-badge&logo=railway" alt="Live Demo"/>
  </a>
  <a href="https://github.com/tusharambastha/careeriq-ai">
    <img src="https://img.shields.io/badge/GitHub-Repository-black?style=for-the-badge&logo=github" alt="GitHub Repository"/>
  </a>
</p>

---

## 🌐 Live Demo

**Live Application:**  
https://careeriq-backend-production.up.railway.app

CareerIQ is deployed on Railway and serves both the React frontend and the Java Spring Boot backend from one unified application URL.

---

## 🚀 Overview

CareerIQ AI is a full-stack recruitment and career intelligence platform designed to streamline career development and job readiness through real backend persistence and AI-powered insights.

The platform combines a responsive React frontend, a Java Spring Boot REST API, PostgreSQL database persistence, and Google Gemini AI integration to help users evaluate resume quality, match skills against job openings, manage career milestones, and practice technical and behavioral interviews.

---

## ✨ Key Features

### 1. AI Resume Analysis
- Upload text-based PDF resumes (`<= 5 MB`) for automated text extraction via Apache PDFBox.
- Analyze resume content (with optional target job descriptions) using Google Gemini AI.
- Receive structured ATS compatibility scores, score explanations, strengths, weaknesses, concrete fixes, and detected skills.
- Persist resume analysis reports in PostgreSQL and review analysis history.

### 2. Intelligent Job Matching
- Evaluate candidate skills and profile summaries against PostgreSQL job postings using Google Gemini AI (with deterministic skill-overlap scoring fallback if AI is unavailable).
- Inspect compatibility scores, matched/missing skill breakdowns, and match reasoning.
- Save interesting roles and track job applications directly in PostgreSQL.

### 3. Personalized Career Roadmap
- Configure current/target roles, compensation benchmarks, and target timeframes.
- Create starter milestones or add, update, and delete custom milestones and tasks.
- Track overall readiness, milestone completion percentages, and detected skill gaps backed by PostgreSQL.

### 4. AI Interview Preparation
- Practice curated interview questions across 6 categories (`Java`, `Spring Boot`, `SQL & Databases`, `React & Frontend`, `System Design`, and `Behavioral`).
- Time practice sessions and submit answers for structured Google Gemini AI evaluation (scores, ratings, strengths, and improvement suggestions, with static practice fallback if AI is unconfigured).
- Review and manage persisted interview submission history.

### 5. Secure Authentication
- User registration and login (`CANDIDATE` and `RECRUITER` roles) with BCrypt password hashing.
- Stateless HS256 JWT authentication via `Authorization: Bearer <token>`.
- Spring Security-protected `/api/**` endpoints with validation and structured JSON error responses.

### 6. Unified Workspace Dashboard
- Centralized candidate workspace connecting resume insights, matched jobs, career roadmaps, and interview preparation.
- Supports Light, Dark, and Default themes, plus an offline sample Demo Preview mode prior to sign-in.

---

## 🛠️ Technology Stack

### Frontend
- React 18 (`react-router-dom` v6)
- JavaScript (ES Modules)
- Vite 6
- Tailwind CSS
- Recharts & Lucide React

### Backend
- Java 17
- Spring Boot 4.2 (`Spring Web MVC`, `Spring Security`, `Spring Data JPA`, `Validation`)
- Apache PDFBox 3 (PDF text extraction)
- RESTful APIs

### Database
- PostgreSQL

### Artificial Intelligence
- Google Gemini API (`generateContent` REST integration)

### Authentication & Security
- JSON Web Tokens (`jjwt`, HS256)
- Spring Security + BCrypt Password Encoding

### Tools & Deployment
- Maven (`mvnw`)
- npm
- Docker (multi-stage build)
- Git & GitHub
- Railway

---

## 🏗️ Architecture

In production, Railway builds a multi-stage Docker image that compiles the Vite React bundle into Spring Boot's `classpath:/static/` resources and configures SPA route fallback (`SpaWebConfig`) alongside `/api/**` controllers under a single origin:

```text
                 ┌──────────────────────────────────────────┐
                 │  Single Railway Origin (Port $PORT/8080) │
                 │                                          │
                 │   ┌──────────────────────────────────┐   │
                 │   │  React Frontend (SPA in /static) │   │
                 │   │   Vite + Tailwind + React Router │   │
                 │   └───────────────┬──────────────────┘   │
                 │                   │ Same-Origin HTTP     │
                 │   ┌───────────────▼──────────────────┐   │
                 │   │   Spring Boot API (/api/**)      │   │
                 │   │  Java 17 + Spring Security + JWT │   │
                 │   └──────┬───────────────────┬───────┘   │
                 └──────────┼───────────────────┼───────────┘
                            │                   │
                 ┌──────────▼──────┐   ┌────────▼───────────┐
                 │   PostgreSQL    │   │  Google Gemini API │
                 │    Database     │   │  (Resume/Jobs/QA)  │
                 └─────────────────┘   └────────────────────┘
```

---

## 💻 Getting Started Locally

### Prerequisites
- Node.js 18+ and npm
- Java 17 (JDK)
- PostgreSQL running locally (default database: `careeriq` on `localhost:5432`)
- A Google Gemini API key

### 1. Clone the Repository

```bash
git clone https://github.com/tusharambastha/careeriq-ai.git
cd careeriq-ai
```

### 2. Install Frontend Dependencies

```bash
npm install
```

### 3. Configure and Start the Backend

Navigate to the backend directory:

```bash
cd backend
```

Inspect [`backend/.env.example`](backend/.env.example) and set the required environment variables in your shell (or local `.env`, which is ignored by Git):

- `DB_USERNAME` (e.g., `postgres`)
- `DB_PASSWORD` (your local PostgreSQL password)
- `JWT_SECRET` (a random secret key of at least 32 characters)
- `GEMINI_API_KEY` (your Google Gemini API key)
- Optional overrides: `PORT` (defaults to `8080`), `CORS_ALLOWED_ORIGINS` (defaults to allowing `http://localhost:3000`, `http://localhost:5173`, and `https://tusharambastha.github.io`)

Then start the Spring Boot backend on port `8080`:

```bash
# macOS / Linux
./mvnw spring-boot:run

# Windows (PowerShell / Command Prompt)
.\mvnw.cmd spring-boot:run
```

**Important:** Never commit `.env` files, API keys, database passwords, or JWT secrets to GitHub.

### 4. Start the Frontend Development Server

From the repository root (`careeriq-ai`):

```bash
npm run dev
```

The Vite dev server runs at `http://localhost:3000` and connects to `http://localhost:8080` automatically during local development.

### 5. Build for Production

Build the frontend bundle (`dist/`):

```bash
npm run build
```

Or build the unified full-stack production image (frontend + backend in a single JAR) using the root [`Dockerfile`](Dockerfile):

```bash
docker build -t careeriq-ai .
```

---

## 🔐 Security

- Stateless JWT authentication with HS256 token validation in `JwtAuthenticationFilter`.
- BCrypt password hashing (`PasswordConfig`).
- Role-aware access control via Spring Security (`SecurityConfig`): `/api/health` and `/api/auth/**` are public, all other `/api/**` routes require a valid JWT token, and SPA/static routes resolve cleanly without leaking backend internals.
- Strict environment-based secret management (`JWT_SECRET`, `DB_PASSWORD`, `GEMINI_API_KEY`) — no credentials in source control or client bundles.
- Gemini API calls execute exclusively server-side (`GeminiResumeClient`), keeping API keys hidden from browser clients.

---

## 🎯 Project Goals

- Unify PDF resume analysis, job compatibility matching, career roadmap planning, and interview practice inside one cohesive platform.
- Combine deterministic PostgreSQL persistence with real-time Google Gemini AI insights and graceful fallbacks.
- Deliver a clean, single-domain full-stack deployment suitable for real-world users and academic/portfolio demonstrations.

---

## 🚀 Deployment

CareerIQ is deployed on Railway using a multi-stage [`Dockerfile`](Dockerfile) and managed Railway PostgreSQL.

**Live Demo:**  
https://careeriq-backend-production.up.railway.app

**GitHub Repository:**  
https://github.com/tusharambastha/careeriq-ai

---

## 👨‍💻 Developer

**Tushar Ambastha**

B.Tech Computer Science & Engineering

### Connect
- GitHub: https://github.com/tusharambastha
- LinkedIn: https://linkedin.com/in/tushar-ambastha-909019330/

---

## 📄 License

This project is licensed under the MIT License.
