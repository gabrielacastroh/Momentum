# Momentum

Goal tracking system focused on measurable progress, consistency, and visual motivation.

## Quick Start

Run the full stack with one command (no `.env` or manual setup required):

```bash
git clone <repository-url>
cd Momentum
docker compose up --build
```

Then open:

| What        | URL                          |
|------------|------------------------------|
| **App**    | http://localhost:5173        |
| **API**    | http://localhost:8000/api    |
| **API docs** | http://localhost:8000/api/docs/ |

**Demo login** (created automatically in development):

- **Email:** `demo@momentum.app`
- **Password:** `demo1234`

---

## Stack

- **Backend:** Django, DRF, PostgreSQL, JWT, Docker
- **Frontend:** React, TypeScript, Vite, TailwindCSS, Zustand, React Hook Form, Zod, Recharts, Framer Motion

## Local development (without Docker)

### Backend

```bash
cd backend
python -m venv .venv
source .venv/bin/activate   # or .venv\Scripts\activate on Windows
pip install -r requirements.txt
cp .env.example .env
# Set POSTGRES_* if using local PostgreSQL
python manage.py migrate
python manage.py runserver
```

### Frontend

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Set `VITE_API_URL=http://localhost:8000/api` in `frontend/.env` if the API runs on another host.

### Demo user

When `DEBUG=True`, a demo user is created automatically on first backend startup. Use the credentials above.

### Database

With Docker Compose, the `db` service runs PostgreSQL. For local backend without Docker, run PostgreSQL and set in `.env`:

- `POSTGRES_HOST=localhost`
- `POSTGRES_DB=momentum`
- `POSTGRES_USER=momentum`
- `POSTGRES_PASSWORD=momentum`

## Features

- Goals with subtasks, categories, target dates, status (active/completed/archived)
- Automatic progress % from completed subtasks
- Progress history (ProgressLog) and trend charts
- Daily activity and streak tracking
- Monthly statistics and activity heatmap
- JWT auth, dark mode, responsive UI
