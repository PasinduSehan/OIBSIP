# Smart BMI & Personal Health Tracker (OIBSIP — Python Task 2 · Advanced)

A production-style, Dockerized full-stack BMI & Personal Health Tracking platform built with **FastAPI**, **PostgreSQL**, **React (Vite + Tailwind CSS)**, and **Recharts**.

Developed as part of the **Oasis Infobyte Python Programming Internship (`OIBSIP`)**.

## Features

- **Authentication & RBAC:** JWT-based user registration and login with `bcrypt` password hashing and `user` / `admin` roles.
- **BMI Calculation & History:** Private multi-user BMI tracking with category classification (Underweight, Normal, Overweight, Obese), color-coded status cards, and historical record management.
- **Metabolic & Action Plan Engine:** Calculates **BMR** (Mifflin-St Jeor equation), **TDEE**, healthy weight range, daily hydration targets, and personalized nutrition & workout action plans.
- **Health Monitoring Logs:** Daily tracking for water intake, calories consumed, workout minutes, and steps.
- **Smart Health Assistant:** Context-aware chat assistant tailored to the user's latest BMI, TDEE, and target weight.
- **Notifications & Alerts:** Automatic in-app alerts triggered when new BMI records are logged, with mark-all-read support.
- **Analytics & Exports:** Summary KPIs, Recharts BMI trend visualization, **CSV** export, and **PDF Health Report** generation (`reportlab`).
- **Admin Panel:** Role-protected platform statistics and user management (`/api/admin/*`).
- **Modern Responsive UI:** Clean dashboard with a **Dark / Light Mode** toggle.
- **Testing & Migrations:** Automated `pytest` suite (unit + end-to-end API tests) and Alembic migration setup.

## Tech Stack

- **Backend:** Python 3.11, FastAPI, SQLAlchemy, Alembic, Pydantic v2, ReportLab, Pytest
- **Frontend:** React 18, Vite, Tailwind CSS, Recharts, Lucide Icons, Axios
- **Database:** PostgreSQL 16
- **DevOps:** Docker & Docker Compose

## Quick Start (Docker)

1. Copy the environment template:
   ```bash
   cp .env.example .env
   ```

2. Build and start all services (`db`, `backend`, `frontend`):
   ```bash
   docker compose up --build
   ```

3. Access the application:
   - **Frontend:** http://localhost:5173
   - **Backend API Docs (Swagger):** http://localhost:8000/docs

## Running Automated Tests

```bash
docker compose exec backend pytest -v
```

Latest test result: `6 passed, 2 warnings in 4.02s`.

## Project Structure

```text
Python-Task2-BMICalculator/
├── docker-compose.yml
├── .env.example
├── README.md
├── screenshots/
├── backend/
│   ├── Dockerfile
│   ├── requirements.txt
│   ├── alembic.ini
│   ├── migrations/
│   ├── app/
│   │   ├── main.py
│   │   ├── config.py
│   │   ├── database.py
│   │   ├── models.py
│   │   ├── schemas.py
│   │   ├── security.py
│   │   ├── services.py
│   │   ├── health_engine.py
│   │   ├── export_service.py
│   │   └── routers/
│   └── tests/
│       ├── test_health_engine.py
│       └── test_api.py
└── frontend/
    ├── Dockerfile
    ├── package.json
    └── src/
```

## API Endpoints Overview

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Health check |
| `POST` | `/api/auth/register` | Register a new user |
| `POST` | `/api/auth/login` | Login and receive JWT token |
| `GET` / `PATCH` | `/api/auth/me` | View or update user profile |
| `POST` | `/api/bmi` | Log a new BMI record & generate action plan |
| `GET` | `/api/bmi/history` | Get authenticated user's BMI history |
| `DELETE` | `/api/bmi/{id}` | Delete a BMI record |
| `GET` | `/api/analytics/summary` | Get BMI summary KPIs & trend |
| `GET` | `/api/export/csv` | Export BMI history as CSV |
| `GET` | `/api/export/pdf` | Export personal health report as PDF |
| `GET` / `POST` | `/api/logs` | View or add daily health logs |
| `POST` | `/api/assistant/chat` | Chat with the context-aware health assistant |
| `GET` / `POST` | `/api/notifications` | View alerts or mark all as read |
| `GET` / `DELETE` | `/api/admin/*` | Admin stats & user management |

## Author

**Pasindu Sehan Thathsara Weerathunga**  
Oasis Infobyte — Python Programming Internship (`OIBSIP`)