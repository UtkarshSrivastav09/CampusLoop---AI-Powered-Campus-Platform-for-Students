# 🚀 CampusLoop — AI-Powered Campus Platform for Students

**CampusLoop** is a full-stack **MERN + AI campus platform** that brings essential student services together into one unified web application — combining **Lost & Found management, auto-refreshed live Jobs & Internships (20+ LPA), real-time messaging, AI-generated study notes, and voice-enabled AI interview practice**.

---

## 🌟 Key Features

### 🧑‍🎓 AI Interview Practice
* Select **job role, experience level, and interview mode**
* **Voice-enabled AI interviewer** (Speech Synthesis + Speech Recognition)
* **Timer-based interview simulation**
* **Resume PDF upload & AI resume parsing** (`pdfjs-dist`)
* **Detailed evaluation report** with scores and feedback across **Confidence, Communication, and Correctness**

### 📚 AI Exam Notes Generator
* Instant **topic-based study notes** with structured formatting
* Automatic **Mermaid diagrams and Recharts visualizations**
* **Markdown & PDF export support**
* **100% free** — unlimited generation for signed-in students, no charges

### 💼 Jobs & Internships (20+ LPA)
* **Live listings auto-fetched** every hour from Adzuna (India) + RemoteOK into MongoDB — expired jobs hide themselves
* Search & filters: role/company, type, workplace, package (20+ LPA default), sorting
* One-tap **Apply** (official link) + free **AI Interview practice** from every job card
* Signed-in users can post verified campus drives (`/jobs/add`); page auto-refreshes every minute

### 🔍 Lost & Found & Designable Chat Profile
* Post lost or found campus items with image uploads (**Cloudinary** + local `/uploads` fallback)
* Submit and manage item claim requests
* Real-time **1-on-1 chat** between students powered by **Socket.IO** + **Redis Pub/Sub adapter**
* Built-in **Help Hub & Designable Profile Showcase** inside Chat (switchable card themes, skills matrix, experience timeline, certifications vault, and interactive help FAQ)

---

## 🏗️ System Architecture

```mermaid
flowchart LR
  Client["React 19 + Vite SPA\n(Redux Toolkit + Tailwind v4)"] -->|HTTPS REST| Express["Express 5 API\n(Helmet + RateLimit + Pino)"]
  Client -->|WebSocket| SocketIO["Socket.IO Server\n(JWT Cookie Auth)"]
  Express --> Cache["Redis Cache Layer\n(ioredis + In-Memory TTL Fallback)"]
  Express --> DB[("MongoDB\nMongoose Models")]
  SocketIO --> Adapter["@socket.io/redis-adapter"]
  Adapter --> Cache
  Queue["Job Sync Queue\n(Exponential Backoff Retries)"] --> JobsAPI["Adzuna & RemoteOK APIs"]
  Queue --> DB
  Express --> Groq["Groq LLM API\n(Notes & AI Interview)"]
```

---

## 🛠️ Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, Vite, Tailwind CSS v4, Redux Toolkit, React Router, Framer Motion, Axios, Recharts, Mermaid, Firebase Auth |
| **Backend** | Node.js, Express 5, Socket.IO (`@socket.io/redis-adapter`), Mongoose, Pino Logger, Zod, JWT, Multer, Cloudinary, PDF.js |
| **Database & Cache** | MongoDB, Redis (`ioredis` with graceful in-memory TTL fallback) |
| **AI Integrations** | Groq API (`qwen/qwen3.8-27b` / `openai/gpt-oss-120b`), Web Speech API |
| **Infra & CI/CD** | Docker, Docker Compose, Nginx, GitHub Actions, Node Test Runner + Supertest |

---

## 📂 Project Structure

```text
CampusLoop/
├── backend/
│   ├── config/          # MongoDB connection, Cloudinary, JWT & prompt builder
│   ├── controllers/     # Auth, Notes, Interview, Jobs, Lost & Found, Chat
│   ├── middlewares/     # JWT auth guard & Multer upload handler
│   ├── models/          # Mongoose schemas (User, Item, Job, Notes, Interview, etc.)
│   ├── routes/          # Express REST API routes
│   ├── services/        # Groq AI & live job sync service wrappers
│   ├── index.js         # Express app entry point
│   ├── socket.js        # Socket.IO real-time server
│   ├── .env.example     # Backend environment template
│   └── package.json
├── frontend/
│   ├── public/          # Static public assets
│   ├── src/
│   │   ├── assets/      # Images, logos, and interview media
│   │   ├── components/  # Reusable UI & AI Interview components
│   │   ├── context/     # Theme context (Dark / Light mode)
│   │   ├── pages/       # Application pages & routes
│   │   ├── redux/       # Redux Toolkit store & slices
│   │   ├── servers/     # Axios API service layer
│   │   ├── utils/       # Firebase configuration
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example     # Frontend environment template
│   ├── vercel.json      # Vercel SPA rewrite rules
│   ├── vite.config.js
│   └── package.json
├── .gitignore
└── README.md
```

---

## ⚙️ Getting Started

### 1. Clone the repository
```bash
git clone https://github.com/UtkarshSrivastav09/CampusLoop---AI-Powered-Campus-Platform-for-Students.git
cd CampusLoop---AI-Powered-Campus-Platform-for-Students
```

### 2. Configure Environment Variables
Create `.env` files from the provided templates:

```bash
# Backend
cp backend/.env.example backend/.env

# Frontend
cp frontend/.env.example frontend/.env
```
Fill in your MongoDB, JWT, Cloudinary, Groq (`GROQ_API_KEY` from console.groq.com), Firebase, and Adzuna (`ADZUNA_APP_ID`/`ADZUNA_APP_KEY` in `backend/.env`, free at developer.adzuna.com) credentials in the `.env` files.

### 3. Run the Backend
```bash
cd backend
npm install
npm run dev
```

### 4. Run the Frontend
```bash
cd frontend
npm install
npm run dev
```

### 5. Run with Docker Compose (Full Stack + Redis)
```bash
docker compose up --build
```
- **Frontend (Nginx):** http://localhost:8080
- **Backend API:** http://localhost:4000 (`GET /health` reports DB, cache backend, and queue status)
- **Redis:** `localhost:6379` (optional locally — backend gracefully falls back to in-memory TTL caching when `REDIS_URL` is unset)

### 6. Run Tests & Lint
```bash
# Backend unit smoke tests + Supertest API integration tests
cd backend && npm test

# Frontend ESLint + production build
cd frontend && npm run lint && npm run build
```

---

## 👨‍💻 Author

**Utkarsh Srivastav**  
GitHub: [@UtkarshSrivastav09](https://github.com/UtkarshSrivastav09)

---

## ⭐ Support

If you find this project helpful, consider giving it a **star** on GitHub!
