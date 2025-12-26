# Team-21 Event Scheduler

## Project Overview

Team-21 Event Scheduler is a full-stack web application for managing events and user schedules. It features a modern React frontend and a FastAPI backend, providing a seamless experience for scheduling, viewing, and managing events in a calendar interface.

## Features

- 🗓️ Visually appealing calendar UI for event scheduling
- 🔒 User authentication and protected routes
- 📅 dynamic event support
- 👥 User management (register, login, view users)
- 📦 RESTful API with FastAPI
- ⚡ Real-time updates (if enabled)
- 🗃️ MongoDB integration for persistent storage
- 🔄 Easy local development with hot-reload (frontend & backend)
- 🖥️ Responsive design for desktop and mobile

## Tech Stack

- **Frontend:** React, Vite, DayPilotScheduler, CSS
- **Backend:** FastAPI, Python, Uvicorn
- **Database:** MongoDB

## Getting Started

### Backend

```sh
cd Project21/backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload
```

### Frontend

```sh
cd Project21/frontend
npm install
npm run dev
```

- Backend runs at: http://localhost:8000
- Frontend runs at: http://localhost:5173

## Folder Structure

```
Project21/
	backend/
		main.py
		requirements.txt
		src/
			routes/
			models/
			controllers/
			schemas/
			utils/
	frontend/
		package.json
		src/
			pages/
			components/
			utils/
```

## Notes

- Make sure MongoDB is running if required. (db is running on 0.0.0.0) !!!
- Run backend and frontend in separate terminals for development.
- Customize event logic and UI as needed in the respective folders.

