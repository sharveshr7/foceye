# 👁️ FOCEYE Vision Therapy Hospital Backend

Production-ready, type-safe **Node.js + Express + TypeScript** backend engine powering **FOCEYE AI**, **Firebase Cloud Firestore**, and real-time **WebSocket Telemetry** for smart eye-tracking hardware & hospital clinician dashboards.

---

## 🏗️ System Architecture

| Component | Technology | Purpose |
|---|---|---|
| **Runtime** | Node.js (>=18.0) | High-throughput asynchronous server |
| **Language** | TypeScript 5.7+ | Strict end-to-end type safety |
| **API Framework** | Express.js 4.x | RESTful routing, Helmet security, CORS control |
| **Cloud Database** | Firebase Firestore | Patient records, vision assessments, prescriptions |
| **AI Clinical Engine** | Google Gemini 1.5 Flash | Multi-condition ophthalmic diagnosis & therapy plans |
| **Hardware Telemetry** | WebSockets (`ws`) | Low-latency bi-directional stream (Pi 5 ↔ Cloud ↔ Frontend) |
| **Authentication** | Firebase Admin SDK | Secure clinician token verification and user management |

---

## 📡 API Endpoints

### 🩺 Health Checks
- `GET /` - Root health ping
- `GET /health` - Cloud load balancer health check
- `GET /api/v1/health` - Detailed service and timestamp diagnostic

### 👥 Patient Clinical Registry
- `GET /api/v1/patients` - Query and filter all patient profiles
- `GET /api/v1/patients/:id` - Fetch single patient clinical file
- `POST /api/v1/patients` - Register new patient with baseline acuity
- `PUT /api/v1/patients/:id` - Update patient details and treatment status
- `DELETE /api/v1/patients/:id` - Permanent deletion / archival

### 🧠 FOCEYE AI Diagnostics (Gemini 1.5)
- `POST /api/v1/ai/diagnose` - Quantitative ophthalmic diagnosis from 5 biometric measurements
- `GET /api/v1/ai/insights` - FOCEYE AI recovery trajectories and clinician recommendations

### 🎯 Vision Tests & Therapy Sessions
- `POST /api/v1/vision/tests/:patientId` - Submit 5-step precision vision assessment
- `POST /api/v1/therapy/sessions` - Record completed therapy session telemetry
- `GET /api/v1/therapy/sessions/history` - Session history and 2D heatmap records
- `GET /api/v1/calibration/status` - 9-point pupil calibration status

### ⚡ WebSocket Gateway (`/api/v1/ws/device`)
- **Raspberry Pi 5 / Headset**: `ws://<HOST>:5001/api/v1/ws/device?type=raspberry_pi`
- **Frontend Browser**: `ws://<HOST>:5001/api/v1/ws/device?type=browser`
- Telemetry format (Gaze X/Y, pupil diameter, confidence, FPS, temperature, battery) is automatically broadcast in real time to connected browser sessions.

---

## ⚙️ Environment Configuration

Create a `.env` file in the `backend/` root (refer to `.env.example`):

```env
PORT=5001
NODE_ENV=development
CORS_ORIGIN=http://localhost:5000,http://localhost:5173,https://foceye-2546c.web.app

# Firebase Project (foceye-2546c)
FIREBASE_PROJECT_ID=foceye-2546c
FIREBASE_SERVICE_ACCOUNT_PATH=

# Google Gemini 1.5 Flash API Key
GEMINI_API_KEY=your_gemini_api_key_here

# Hardware Device Auth Key
DEVICE_AUTH_SECRET=foceye_hardware_pi5_secure_key
```

---

## 🚀 Getting Started

### Local Development
```bash
# 1. Install dependencies
npm install

# 2. Start development server with auto-reload
npm run dev

# 3. Build production TypeScript
npm run build

# 4. Start production server
npm start
```

### Docker Deployment
```bash
docker build -t foceye-backend .
docker run -p 5001:5001 --env-file .env foceye-backend
```

---

## 🐙 Pushing to GitHub

To push the backend cleanly to GitHub:

```bash
# 1. Initialize git if not already done
git init

# 2. Add all files (node_modules and .env are automatically ignored)
git add backend/

# 3. Commit
git commit -m "feat(backend): complete FOCEYE AI backend with Firebase Firestore and Gemini 1.5"

# 4. Push to your GitHub repository
git push origin main
```
