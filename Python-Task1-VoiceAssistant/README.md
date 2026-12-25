# AuraVoice AI — Smart Voice Assistant (OIBSIP — Python Task 1)

A modern, Dockerized full-stack AI Voice Assistant built with **FastAPI**, **Groq AI**, **React (Vite + Tailwind CSS)**, and the browser **Web Speech API**.

Developed as part of the **Oasis Infobyte Python Programming Internship (`OIBSIP`)**.

## Features

- **Interactive Voice Orb UI:** Dark glassmorphism interface with an animated glowing orb showing `Idle`, `Listening`, `Thinking`, and `Speaking` states.
- **Hands-Free Voice I/O:** Uses the browser Web Speech API (`SpeechRecognition` + `speechSynthesis`) with adjustable speech speed and TTS toggle.
- **Smart Intent Router:**
  - **Local Time & Date:** Accurate Sri Lanka Standard Time (`UTC+5:30`).
  - **Live Weather:** Real-time temperature, humidity, and wind speed via [Open-Meteo](https://open-meteo.com/) (no API key required).
  - **Live Currency Rate:** Real-time `USD → LKR` exchange rate via [ExchangeRate-API](https://open.er-api.com/) (no API key required).
  - **Explicit Wikipedia Lookup:** Triggered with `wikipedia <topic>`.
  - **Safe Calculator & Web Search:** Evaluates math expressions and generates Google search links.
- **Groq AI Fallback:** Handles natural, multi-turn conversations using Groq Cloud with recent chat history context and spoken-friendly plain-text responses.
- **Gemini-Style Chat History Sidebar:** Saves multiple conversation sessions locally in `localStorage` with `+ New Chat`, session switching, and delete support.

## Tech Stack

- **Backend:** Python 3.11, FastAPI, Pydantic v2, HTTPX, Uvicorn
- **AI / APIs:** Groq API, Open-Meteo API, ExchangeRate-API (`open.er-api.com`), Wikipedia REST API
- **Frontend:** React 18, Vite 6, Tailwind CSS, Axios, Lucide Icons, Web Speech API
- **DevOps:** Docker & Docker Compose

## Quick Start (Docker)

1. Copy `.env.example` to `.env` and add your Groq API key:
   ```env
   GROQ_API_KEY=gsk_your_groq_api_key_here
   VITE_API_URL=http://localhost:8002
   ```

2. Build and start both services:
   ```bash
   docker compose up -d --build
   ```

3. Access the app:
   - **Frontend:** http://localhost:5175 *(recommended: Chrome or Edge for Web Speech API)*
   - **Backend API Docs (Swagger):** http://localhost:8002/docs

## Project Structure

```text
Python-Task1-VoiceAssistant/
├── docker-compose.yml
├── .env.example
├── README.md
├── backend/
│   ├── Dockerfile
│   ├── requirements.txt
│   └── app/
│       ├── __init__.py
│       ├── main.py
│       ├── schemas.py
│       └── assistant_engine.py
└── frontend/
    ├── .dockerignore
    ├── Dockerfile
    ├── package.json
    ├── index.html
    ├── postcss.config.js
    ├── tailwind.config.js
    └── src/
        ├── main.jsx
        ├── index.css
        ├── App.jsx
        └── components/
            ├── VoiceOrb.jsx
            ├── TranscriptPanel.jsx
            ├── QuickCommands.jsx
            └── SettingsDrawer.jsx
```

## API Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Service health check |
| `POST` | `/api/command` | Process a voice or text command with intent routing and Groq AI fallback |

## Author

**Pasindu Sehan Thathsara Weerathunga**  
Oasis Infobyte — Python Programming Internship (`OIBSIP`)