# LingoLeaf
A gamified language learning web app inspired by Duolingo.

- Demo: https://lingoleaf-rose.vercel.app
- API docs: https://lingoleaf.onrender.com/docs

## Tech stack
Next.js, TypeScript, Tailwind CSS, FastAPI, SQLAlchemy, SQLite.
Hosted on Vercel (frontend) and Render (backend).

## Setup (Windows PowerShell)
Backend:

    cd backend
    python -m venv venv
    .\venv\Scripts\Activate.ps1
    pip install -r requirements.txt
    python init_db.py
    uvicorn main:app --reload

Frontend, in a second terminal:

    cd frontend
    npm install
    npm run dev

## Architecture
The frontend calls a REST API. The backend checks answers and applies
the rules for hearts, XP, streaks and unlocking.

## Database schema
- courses → units → skills → lessons → exercises
- users
- user_skill_progress (user, skill, lessons_completed)
- lesson_attempts (user, lesson, status, correct_ids, mistakes)
- xp_events (user, amount, created_at)

## API
- GET /me, /path, /leaderboard, /profile
- POST /lessons/{id}/attempts
- POST /attempts/{id}/answers
- POST /attempts/{id}/complete
- POST /hearts/refill

## Assumptions and limitations
- Login is mocked with one default learner.
- Gems are mocked; one language (Spanish) is seeded.
- One heart regenerates every 30 minutes; refill is free.
- The free host resets SQLite data on restart or spin-down.
## Features added
- Practice mode (POST /practice/attempts) restores one heart and never costs hearts.
- Timed challenge at /lesson/timed: a practice lesson with a 90-second timer enforced in the browser.
- Settings page with pronunciation audio (browser text-to-speech) and dark mode.
- To test streaks, set the DAY_OFFSET environment variable before starting the backend.
