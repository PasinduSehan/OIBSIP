# CipherVault — Cryptographic Password Generator (OIBSIP — Python Task 3)

A modern, Dockerized full-stack password & passphrase generation platform built with **FastAPI**, Python's **`secrets`** module, and **React (Vite + Tailwind CSS)**.

Developed as part of the **Oasis Infobyte Python Programming Internship (`OIBSIP`)**.

## Features

- **Cryptographically Secure Generation:** Uses Python's `secrets` module and a Fisher-Yates shuffle to generate unbiased random passwords.
- **Customizable Controls:** Adjustable length (`8–64`), toggles for uppercase (`A-Z`), lowercase (`a-z`), numbers (`0-9`), symbols (`!@#$`), and an **Exclude Ambiguous (`0/O`, `l/1/I`)** option.
- **Batch Generation:** Generate `1`, `3`, `5`, or `10` passwords at once with one-click copy.
- **Memorable Passphrase Mode:** Diceware-style word combinations with configurable word count (`3–8`), separator (`-`, `_`, `.`, space), capitalization, and optional trailing numbers.
- **Live Strength & Entropy Analyzer:** Calculates entropy in bits, estimated offline crack time, character class checklist, and actionable security recommendations.
- **Local History Panel:** Keeps recent generated passwords/passphrases in browser memory for quick copying, with a one-click clear button.
- **Dark Glassmorphism UI:** Responsive, high-contrast security dashboard built with Tailwind CSS.

## Tech Stack

- **Backend:** Python 3.11, FastAPI, Pydantic v2, Uvicorn
- **Frontend:** React 18, Vite, Tailwind CSS, Axios, Lucide Icons
- **DevOps:** Docker & Docker Compose

## Quick Start (Docker)

1. Build and start both services (`backend` and `frontend`):
   ```bash
   docker compose up --build
   ```

2. Access the application:
   - **Frontend:** http://localhost:5174
   - **Backend API Docs (Swagger):** http://localhost:8001/docs

## Project Structure

```text
Python-Task3-PasswordGenerator/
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
│       └── crypto_engine.py
└── frontend/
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
            ├── GeneratorCard.jsx
            ├── StrengthAnalyzer.jsx
            ├── PassphrasePanel.jsx
            └── HistoryPanel.jsx
```

## API Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Service health check |
| `POST` | `/api/generate` | Generate one or more secure random passwords with strength analysis |
| `POST` | `/api/passphrase` | Generate a memorable Diceware-style passphrase |
| `POST` | `/api/analyze` | Analyze any password for entropy, crack time, and improvement tips |

## Author

**Pasindu Sehan Thathsara Weerathunga**  
Oasis Infobyte — Python Programming Internship (`OIBSIP`)