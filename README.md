<div align="center">

# 🔍 CodeReview AI

### An AI-powered code review analyzer that turns pasted code into a clear, structured review report.

![Python](https://img.shields.io/badge/Python-3.11-3776AB?logo=python&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-009688?logo=fastapi&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-47A248?logo=mongodb&logoColor=white)
![Gemini](https://img.shields.io/badge/Google-Gemini-4285F4?logo=google&logoColor=white)
![JWT](https://img.shields.io/badge/Auth-JWT%20%2B%20HttpOnly%20Cookie-black)

**[🚀 Live Demo](https://code-review-analazer.vercel.app)** · **[⚙️ API Health](https://code-review-analazer.onrender.com/health)** · **[🐛 Report a Bug](https://github.com/dineshsingh099/Code-Review-Analazer/issues)**

</div>

---

## 📌 Overview

**CodeReview AI** lets a developer paste (or upload) code and instantly get a professional, pull-request-style review: a verdict, a quality scorecard, every issue with its exact line and real-world impact, a fully corrected version of the code, and a short list of tests to verify the fix.

Most "AI code reviewers" return a wall of text. This project focuses on **a predictable, readable report format** and **honest output**: if the code is already good, it says so instead of inventing problems.

> The demo backend runs on a free tier, so the **first request after inactivity can take up to a minute** while the server wakes up.

---

## 📸 Screenshots

| Home | Analyzer |
|---|---|
| ![Home](docs/home.png) | ![Analyzer](docs/analyzer.png) |

| Review Report | History |
|---|---|
| ![Report](docs/report.png) | ![History](docs/history.png) |

| Recommended Fix |
|---|
| ![Fix](docs/report-fix.png) |

---

## ✨ Features

- **Structured review report** with these sections: Verdict, Scorecard, Issues Found, Recommended Fix, What Changed and Try It Yourself.
- **Severity-ranked issues** (🔴 High, 🟠 Medium, 🟡 Low), each with the exact line, a plain-language explanation and the concrete result (for example the exact error message).
- **Scorecard** rating Correctness, Security, Performance and Readability.
- **Corrected code** in a syntax-highlighted block with a one-click **Copy** button.
- **No fake issues**: clean code gets a clean verdict.
- **Multi-language**: Python, JavaScript, Java, C++ and more; the language is detected automatically.
- **Upload or paste**: load a source file directly into the editor.
- **Review history**: every review is saved per user; reopen or delete single items or the whole history.
- **Secure authentication**: signup, login and logout with JWT stored in an HttpOnly cookie.
- **Responsive UI** with a landing page, dashboard and sidebar.

---

## 🧱 Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | React 19, Vite, React Router, Axios, react-markdown, remark-gfm, react-syntax-highlighter, lucide-react |
| **Backend** | Python, FastAPI, Uvicorn, Pydantic |
| **Database** | MongoDB (Motor, the async driver) |
| **AI** | Google Gemini via the `google-genai` SDK |
| **Auth** | JWT (`python-jose`), password hashing with bcrypt (`passlib`) |
| **Deployment** | Vercel (frontend), Render (backend), MongoDB Atlas (database) |

---

## 🏗️ Architecture

```mermaid
flowchart LR
    U[User Browser] -->|React + Vite| V[Vercel<br/>Frontend]
    V -->|/users/* rewrite| R[Render<br/>FastAPI Backend]
    R -->|JWT cookie auth| R
    R -->|Motor async| M[(MongoDB Atlas)]
    R -->|generate_content| G[Google Gemini]
    G -->|Markdown review| R
    R -->|Post-process + save| M
    R --> V
```

**Request flow**

1. The user logs in. The server verifies the password hash and sets a signed JWT in an **HttpOnly cookie**.
2. The user submits code to `POST /users/generate`.
3. The server creates a review record, calls Gemini with a carefully designed system prompt and post-processes the response.
4. The finished review is saved to MongoDB and returned to the UI, which renders it as formatted Markdown.

---

## 🧠 Engineering Highlights

These are the parts of the project I spent the most design effort on:

- **Prompt engineering for a consistent report.** A detailed system prompt enforces a fixed section order, severity labels, line references and plain-language explanations, so every review looks the same and is easy to scan.
- **Anti-hallucination rules.** The prompt explicitly forbids inventing issues. Clean code receives a "no issues found" verdict.
- **Deterministic results.** Low temperature plus a **seed derived from the SHA-256 hash of the submitted code** means the same code returns a consistent verdict instead of flip-flopping between runs.
- **Output post-processing.** The "Recommended Fix" block is cleaned on the server so it contains **code only**, without explanatory comments. All explanations stay in the report sections.
- **Resilience.** Retries with **exponential backoff** when the model is overloaded (HTTP 503), and clear error messages when something else fails.
- **Defensive backend.**
  - A global exception handler logs full tracebacks while hiding internals in production.
  - Startup validation fails fast with a clear message if required environment variables are missing.
  - The MongoDB connection is verified with a ping at startup.
- **Per-user data isolation.** Every history query and delete is scoped to the authenticated `user_id`, so users can never read or delete each other's reviews.
- **Environment-aware cookies.** The `Secure` flag turns on automatically in production.

---

## 🔐 Security

- Passwords are **hashed with bcrypt** and never stored in plain text.
- JWTs are stored in **HttpOnly cookies**, so JavaScript on the page cannot read them.
- **CORS is restricted** to the configured frontend origin.
- Secrets live in environment variables and `.env` is excluded from Git.
- Invalid or expired tokens return clear `401` responses.

---

## 📁 Project Structure

```
Code-Review-Analazer/
├── client/                      # React + Vite frontend
│   ├── src/
│   │   ├── pages/
│   │   │   ├── Home/            # Landing page
│   │   │   ├── Login/  SignUp/  # Auth pages
│   │   │   ├── Dashboard/       # Main app shell
│   │   │   ├── Sidebar/         # History panel
│   │   │   └── Main/            # Editor + review output
│   │   └── Context/             # Shared state
│   ├── vercel.json              # Rewrites /users/* to the backend
│   └── vite.config.js           # Dev proxy
└── server/                      # FastAPI backend
    ├── main.py                  # App, CORS, startup, health check
    ├── server.py                # Local dev runner
    ├── config/settings.py       # Env config + AI system prompt
    ├── controllers/             # Request handlers
    ├── models/aiModels.py       # Gemini integration + post-processing
    ├── routes/userRoutes.py     # API routes
    ├── schemas/                 # Pydantic models
    ├── database/connection.py   # MongoDB connection
    └── utils/                   # JWT, password hashing, current user
```

---

## 🔌 API Reference

Base path: `/users`

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `POST` | `/register` | No | Create an account |
| `POST` | `/login` | No | Log in and set the auth cookie |
| `POST` | `/logout` | Yes | Clear the auth cookie |
| `GET` | `/profile` | Yes | Get the current user |
| `POST` | `/generate` | Yes | Submit code and get a review |
| `GET` | `/history` | Yes | List the user's past reviews |
| `DELETE` | `/history/{id}` | Yes | Delete one review |
| `DELETE` | `/history` | Yes | Delete all reviews |

Health check (no auth): `GET /health` returns `{"status": "ok"}`.

---

## 🚀 Run Locally

### Prerequisites

- Python 3.11+
- Node.js 18+
- A MongoDB instance (local or a free MongoDB Atlas cluster)
- A Google Gemini API key from [Google AI Studio](https://aistudio.google.com/apikey)

### 1. Clone

```bash
git clone https://github.com/dineshsingh099/Code-Review-Analazer.git
cd Code-Review-Analazer
```

### 2. Backend

```bash
cd server
python -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install -r requirements.txt
```

Create `server/.env`:

```env
HOST=127.0.0.1
PORT=3001
NODE_ENV=development

MONGO_URL=mongodb://localhost:27017
MONGO_DB=code_review_analyzer

SECRET_KEY=replace-with-a-long-random-string
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=60

GOOGLE_GEMINI_KEY=your-gemini-api-key
GEMINI_MODEL=gemini-3.5-flash-lite

Client_URL=http://localhost:8171
```

Start the server:

```bash
python server.py
```

### 3. Frontend

```bash
cd client
npm install
```

Create `client/.env`:

```env
VITE_BASE_URL=http://127.0.0.1:3001
```

Start the app:

```bash
npm run dev
```

Open **http://localhost:8171**.

---

## ☁️ Deployment

| Service | Platform | Key settings |
|---|---|---|
| Database | MongoDB Atlas | Allow network access, copy the `mongodb+srv://` URL |
| Backend | Render | Root Directory `server`, Build `pip install -r requirements.txt`, Start `uvicorn main:app --host 0.0.0.0 --port $PORT` |
| Frontend | Vercel | Root Directory `client`, framework Vite |

**Production environment notes**

- Set `NODE_ENV=production` so cookies use the `Secure` flag.
- Set `Client_URL` on the backend to the deployed frontend URL.
- `client/vercel.json` rewrites `/users/*` to the backend, so the browser sees a single origin and cookies work without cross-site issues.
- The `/health` endpoint is used by an uptime monitor to keep the free-tier server awake.

---

## 👤 Author

**Dinesh Singh**

- GitHub: [@dineshsingh099](https://github.com/dineshsingh099)
- LinkedIn: [linkedin.com/in/dineshsingh09](https://www.linkedin.com/in/dineshsingh09)
- Email: dinesh.rawat.cs@gmail.com

---

<div align="center">

⭐ If you found this project useful, please consider giving it a star.

</div>