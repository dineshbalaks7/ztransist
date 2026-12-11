🚌 ZTransit

<h3 align="center">Move smarter. Travel together.</h3><p align="center">
  <img src="https://readme-typing-svg.demolab.com?font=Inter&weight=500&size=20&pause=1000&color=0F766E&center=true&vCenter=true&width=600&lines=Find+your+next+bus.;Plan+journeys+with+ease.;Track+buses+in+real+time.;One+platform.+Smarter+commutes." alt="Animated ZTransit introduction" />
</p><p align="center">
  A modern public transport assistant for Bengaluru and Chennai.
</p><p align="center">
  <a href="https://z-transist.vercel.app/"><strong>Live Application</strong></a> •
  <a href="https://ztransist.onrender.com/docs"><strong>API Documentation</strong></a> •
  <a href="https://github.com/dineshbalaks7/ztransist"><strong>Source Code</strong></a>
</p><p align="center">
  <img src="https://img.shields.io/badge/React-20232A?style=flat&logo=react&logoColor=61DAFB" />
  <img src="https://img.shields.io/badge/Vite-646CFF?style=flat&logo=vite&logoColor=white" />
  <img src="https://img.shields.io/badge/FastAPI-009688?style=flat&logo=fastapi&logoColor=white" />
  <img src="https://img.shields.io/badge/Python-3776AB?style=flat&logo=python&logoColor=white" />
  <img src="https://img.shields.io/badge/Leaflet-199900?style=flat&logo=leaflet&logoColor=white" />
</p>---

Overview

ZTransit is a web-based public transportation platform designed to simplify everyday bus travel.

It integrates the Reclaim City Transit API to provide journey planning, bus stop information, scheduled departures, route details, and live bus locations wherever real-time data is available.

Currently supporting:

- Bengaluru – BMTC
- Chennai – MTC

Features

Feature| Description
Journey Planning| Find bus journeys between two locations.
Next Buses| Check upcoming scheduled and predicted departures.
Live Bus Tracking| View nearby buses on an interactive map.
Route Details| Explore routes and ordered bus stop sequences.
Location Detection| Use browser geolocation to identify your current position.
City Selection| Switch between Bengaluru and Chennai.
Auto Refresh| Refresh live bus locations every 30 seconds.

Application Preview

<p align="center">
  <strong>Journey Planning</strong>
</p><p align="center">
  <a href="https://z-transist.vercel.app/">
    <img src="https://github.com/dineshbalaks7/ztransist/raw/main/screenshots/journey-planning.png" width="90%" alt="ZTransit Journey Planning" />
  </a>
</p><p align="center">
  <strong>Scheduled Departures</strong>
</p><p align="center">
  <img src="https://github.com/dineshbalaks7/ztransist/raw/main/screenshots/next-buses.png" width="90%" alt="ZTransit Next Buses" />
</p><p align="center">
  <strong>Live Bus Tracking</strong>
</p><p align="center">
  <img src="https://github.com/dineshbalaks7/ztransist/raw/main/screenshots/live-buses.png" width="90%" alt="ZTransit Live Bus Tracking" />
</p>«Screenshot paths above are suggested repository locations. Add your actual screenshots to the "screenshots/" folder.»

System Architecture

ZTransit follows a simple frontend-backend architecture.

flowchart TD
    A[User] --> B[React + Vite Frontend]
    B --> C[FastAPI Backend]
    C --> D[Input Validation]
    D --> E[httpx Async HTTP Client]
    E --> F[Reclaim City Transit API]
    F --> E
    E --> C
    C --> B
    B --> G[Journey Results]
    B --> H[Departure Information]
    B --> I[Leaflet Live Bus Map]

Technology Stack

Layer| Technologies
Frontend| React, Vite, JavaScript, CSS
UI Components| Base UI Select
Backend| Python, FastAPI
HTTP Client| httpx
Maps| Leaflet, React Leaflet
Transit Data| Reclaim City Transit API
Deployment| Vercel, Render

API Endpoints

The FastAPI backend exposes the following endpoints:

Method| Endpoint| Purpose
GET| "/api/health"| Backend health check
GET| "/api/cities"| Supported cities
GET| "/api/stops"| Search bus stops
GET| "/api/departures"| Scheduled departures
GET| "/api/journey"| Plan journeys
GET| "/api/routes"| Route directions and stops
GET| "/api/live-buses"| Retrieve live bus locations

API Reference: https://ztransist.onrender.com/docs

Getting Started

Prerequisites

- Node.js and npm
- Python 3.10+
- Git

1. Clone the Repository

git clone https://github.com/dineshbalaks7/ztransist.git

cd ztransist

2. Backend Setup

cd backend

python -m venv venv

Activate the virtual environment.

Windows:

venv\Scripts\activate

Linux / macOS:

source venv/bin/activate

Install dependencies and start the backend:

pip install -r requirements.txt

python -m uvicorn main:app --reload --host 127.0.0.1 --port 8000

Backend runs at:

"http://127.0.0.1:8000"

3. Frontend Setup

Open another terminal:

cd frontend

npm install

npm run dev

Frontend runs at the local Vite development URL displayed in your terminal.

4. Environment Configuration

The frontend supports:

VITE_API_BASE_URL=http://127.0.0.1:8000/api

The backend supports:

CORS_ORIGINS=http://localhost:5173

No provider API key is required for the public Reclaim City endpoints currently used.

Transit API Integration

ZTransit uses the Reclaim City Transit API as its primary public transport data provider.

The integration supports:

- Bus stop discovery
- Route information
- Scheduled departures
- Journey planning
- Live vehicle locations where supported by available feeds

The backend uses asynchronous HTTP requests through "httpx", with a 15-second upstream timeout and input validation.

Testing

The project includes a Postman collection containing 14 API requests covering:

- Backend health and city discovery
- Stop and departure searches
- Journey planning
- Route information
- Live bus search variations
- Input validation scenarios

Provider-dependent responses may vary depending on upstream availability.

Important Notes

- Live bus tracking depends on the availability of real-time GPS feeds.
- Schedule and route coverage varies between transport operators.
- Browser location permission is required for location-based live bus searches.
- The provider documents a limit of 120 requests per minute per IP.
- Live bus locations refresh every 30 seconds while the tracking view is active.
- Transit data availability and freshness are controlled by the upstream provider.

Future Improvements

- Dedicated frontend stop-search interface.
- Automated frontend and backend test suites.
- Improved request cancellation and retry handling.
- Better handling of stale GPS data.
- Additional city and transport operator support.

Project Links

Resource| Link
Live Application| https://z-transist.vercel.app/
Backend Health| https://ztransist.onrender.com/api/health
Swagger Documentation| https://ztransist.onrender.com/docs
GitHub Repository| https://github.com/dineshbalaks7/ztransist

---

<p align="center">
  Built with care to make everyday public transportation simpler.
</p><p align="center">
  <strong>Dinesh Bala KS</strong>
  <br/>
  <a href="https://github.com/dineshbalaks7">GitHub</a>
</p>
