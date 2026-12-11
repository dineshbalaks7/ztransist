<div align="center">

# 🚌 ZTransit

### Move smarter. Travel together.

<img src="https://readme-typing-svg.demolab.com?font=Inter&weight=500&size=20&pause=1000&color=0F766E&center=true&vCenter=true&width=600&lines=Find+your+next+bus.;Plan+journeys+with+ease.;Track+buses+in+real+time.;One+platform.+Smarter+commutes." alt="ZTransit tagline animation" />

A modern public transport assistant for **Bengaluru** and **Chennai**.

[**Live App**](https://z-transist.vercel.app/) •
[**API Docs**](https://ztransist.onrender.com/docs) •
[**Source**](https://github.com/dineshbalaks7/ztransist) •
[**Demo Video**](#-demo)

![React](https://img.shields.io/badge/React-20232A?style=flat&logo=react&logoColor=61DAFB)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=flat&logo=vite&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-009688?style=flat&logo=fastapi&logoColor=white)
![Python](https://img.shields.io/badge/Python-3776AB?style=flat&logo=python&logoColor=white)
![Leaflet](https://img.shields.io/badge/Leaflet-199900?style=flat&logo=leaflet&logoColor=white)
![Postman](https://img.shields.io/badge/Postman-FF6C37?style=flat&logo=postman&logoColor=white)

</div>

---

## 📑 Table of Contents

- [Overview](#-overview)
- [Features](#-features)
- [Demo](#-demo)
- [Architecture](#-architecture)
- [Tech Stack](#-tech-stack)
- [Third-Party API Integration](#-third-party-api-integration)
- [Backend API Reference](#-backend-api-reference)
- [Getting Started](#-getting-started)
- [Testing with Postman](#-testing-with-postman)
- [Known Limitations](#-known-limitations)
- [Roadmap](#-roadmap)
- [Author](#-author)

---

## 🌟 Overview

ZTransit simplifies everyday bus travel. It integrates the **Reclaim City Transit API** to deliver journey planning, bus stop search, scheduled departures, route details, and live bus locations wherever real-time data exists.

**Supported cities**

| City | Operator |
|------|----------|
| Bengaluru | BMTC |
| Chennai | MTC |

> ⏳ **Note:** The backend is hosted on Render's free tier, so the first request after inactivity may take 30–60 seconds while it wakes up.

---

## ✨ Features

| Feature | Description |
|---------|-------------|
| 🧭 Journey Planning | Find bus journeys between two locations |
| ⏱️ Next Buses | Upcoming scheduled and predicted departures |
| 📍 Live Bus Tracking | Nearby buses on an interactive map |
| 🛣️ Route Details | Routes and ordered stop sequences |
| 📡 Location Detection | Browser geolocation for your current position |
| 🏙️ City Selection | Switch between Bengaluru and Chennai |
| 🔄 Auto Refresh | Live bus positions refresh every 30 seconds |

---

## 📸 Demo

<p align="center">
  <strong>Journey Planning</strong><br/>
  <a href="https://z-transist.vercel.app/">
    <img src="screenshots/journey-planning.png" width="85%" alt="Journey planning screen" />
  </a>
</p>

<p align="center">
  <strong>Scheduled Departures</strong><br/>
  <img src="screenshots/next-buses.png" width="85%" alt="Next buses screen" />
</p>

<p align="center">
  <strong>Live Bus Tracking</strong><br/>
  <img src="screenshots/live-buses.png" width="85%" alt="Live bus tracking map" />
</p>

🎥 **Project walkthrough:** _add your demo video link here_

---

## 🏗️ Architecture

```mermaid
flowchart TD
    A[User] --> B[React + Vite Frontend]
    B --> C[FastAPI Backend]
    C --> D[Input Validation]
    D --> E[httpx Async Client]
    E --> F[Reclaim City Transit API]
    F --> E
    E --> C
    C --> B
    B --> G[Journey Results]
    B --> H[Departure Information]
    B --> I[Leaflet Live Bus Map]
```

**Why a backend proxy?** Routing calls through FastAPI keeps the upstream provider hidden from the browser, centralizes validation and error handling, avoids CORS issues, and makes it easy to add caching or rate limiting later.

### Project Structure

```
ztransist/
├── backend/
│   ├── main.py              # FastAPI app and routes
│   └── requirements.txt
├── frontend/
│   ├── src/
│   └── package.json
├── postman/                 # Postman collection (14 requests)
├── screenshots/
└── README.md
```

---

## 🧰 Tech Stack

| Layer | Technologies |
|-------|--------------|
| Frontend | React, Vite, JavaScript, CSS |
| UI Components | Base UI Select |
| Backend | Python, FastAPI |
| HTTP Client | httpx (async) |
| Maps | Leaflet, React Leaflet |
| Transit Data | Reclaim City Transit API |
| Testing | Postman |
| Deployment | Vercel (frontend), Render (backend) |

---

## 🔌 Third-Party API Integration

### Why Reclaim City?

- Free and public, with no provider API key required for the endpoints used
- Covers both BMTC (Bengaluru) and MTC (Chennai)
- Provides stops, routes, departures, journey planning, and live vehicles in one place

### Integration Details

| Aspect | Details |
|--------|---------|
| Provider | Reclaim City Transit API |
| Docs | https://api.reclaim.city/docs |
| Authentication | None for the public endpoints used |
| Rate limit | 120 requests/minute per IP (provider-documented) |
| Client | `httpx.AsyncClient` |
| Timeout | 15 seconds |
| Error handling | Validation errors return 4xx; upstream failures and timeouts return a clean error response |

### Data Flow Example

1. User picks a city and enters an origin and destination.
2. The frontend calls `GET /api/journey` on the FastAPI backend.
3. The backend validates input and forwards the request to Reclaim City.
4. The upstream response is returned to the frontend and rendered as journey cards.

> All data shown in the app is real, live API output. Nothing is mocked.

---

## 📡 Backend API Reference

Interactive docs: **https://ztransist.onrender.com/docs**

| Method | Endpoint | Purpose |
|--------|----------|---------|
| GET | `/api/health` | Backend health check |
| GET | `/api/cities` | Supported cities |
| GET | `/api/stops` | Search bus stops |
| GET | `/api/departures` | Scheduled departures |
| GET | `/api/journey` | Plan journeys |
| GET | `/api/routes` | Route directions and stops |
| GET | `/api/live-buses` | Live bus locations |

### Example Requests

```bash
# Health check
curl https://ztransist.onrender.com/api/health

# Supported cities
curl https://ztransist.onrender.com/api/cities
```

> Query parameters for each endpoint are documented in the Swagger UI.

---

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ and npm
- Python 3.10+
- Git

### 1. Clone

```bash
git clone https://github.com/dineshbalaks7/ztransist.git
cd ztransist
```

### 2. Backend

```bash
cd backend
python -m venv venv

# Windows
venv\Scripts\activate
# Linux / macOS
source venv/bin/activate

pip install -r requirements.txt
python -m uvicorn main:app --reload --host 127.0.0.1 --port 8000
```

Backend: `http://127.0.0.1:8000` · Docs: `http://127.0.0.1:8000/docs`

### 3. Frontend

In a new terminal:

```bash
cd frontend
npm install
npm run dev
```

The app runs at the Vite URL shown in your terminal (usually `http://localhost:5173`).

### 4. Environment Variables

| Where | Variable | Example |
|-------|----------|---------|
| Frontend | `VITE_API_BASE_URL` | `http://127.0.0.1:8000/api` |
| Backend | `CORS_ORIGINS` | `http://localhost:5173` |

No provider API key is needed for the public Reclaim City endpoints used.

---

## 🧪 Testing with Postman

The repo includes a collection of **14 requests** covering:

- Backend health and city discovery
- Stop and departure searches
- Journey planning
- Route information
- Live bus search variations
- Input validation scenarios

**To use it:**

1. Open Postman and choose **Import**.
2. Select the collection file from the `postman/` folder.
3. Set the base URL variable to `https://ztransist.onrender.com` (or your local backend).
4. Run requests individually or use the **Collection Runner**.

> Provider-dependent responses may vary with upstream availability.

---

## ⚠️ Known Limitations

- Live tracking depends on the availability of real-time GPS feeds.
- Schedule and route coverage varies between operators.
- Location-based live bus search requires browser location permission.
- Upstream limit of 120 requests/minute per IP applies.
- Data freshness is controlled by the upstream provider.
- Free-tier hosting causes cold starts on the first request.

---

## 🗺️ Roadmap

- [ ] Dedicated frontend stop-search interface
- [ ] Automated frontend and backend test suites
- [ ] Request cancellation and retry handling
- [ ] Stale GPS data detection
- [ ] Response caching to respect upstream rate limits
- [ ] Additional cities and operators

---

## 👤 Author

**Dinesh Bala KS**
[GitHub](https://github.com/dineshbalaks7) · [Portfolio](https://dineshbalaks7.github.io)

<p align="center">
  <sub>Built with care to make everyday public transportation simpler.</sub>
</p>
