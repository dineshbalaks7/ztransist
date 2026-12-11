# ZTransit API Integration

## Overview

The React frontend calls the ZTransit FastAPI backend. The backend validates the supported system and request parameters, calls the Reclaim City Transit API, and returns its JSON response. Except for the stop-based live-bus lookup described below, provider response fields are not transformed.

```text
Browser -> ZTransit FastAPI (/api/...) -> Reclaim City Transit API
```

Supported systems in this application:

| System ID | City | Operator |
| --- | --- | --- |
| `bmtc` | Bengaluru | BMTC |
| `mtc` | Chennai | MTC |

## Provider research and selection

The selected provider is the free, read-only [Reclaim City Transit API](https://api.reclaim.city/transit/v1/docs). Its current [OpenAPI specification](https://api.reclaim.city/transit/v1/openapi.json) documents no API key or sign-up and a limit of 120 requests per minute per IP. The API combines stop lookup, schedules, journey planning, route information, and live-bus lookups behind JSON endpoints, which suits this application's required features.

| Option considered | Cost/access | Data and trade-offs | Decision |
| --- | --- | --- | --- |
| Reclaim City Transit API | Public read API; no key; 120 requests/minute/IP | Unified JSON endpoints for stops, departures, journeys, routes, and buses. Live data depends on the operator feed and is not guaranteed for every query. Feed licences vary; consult the provider's [GTFS feed catalogue](https://maps.reclaim.city/gtfs/feeds.json). | Selected. It avoids API-key setup and provides the application features through one interface. |
| Direct GTFS and GTFS-Realtime feeds | Public feed downloads; no API key for the feeds listed by Reclaim City | GTFS is timetable data and GTFS-Realtime is commonly protobuf. The application would need to download and parse feeds, resolve stop and route IDs, and implement journey search and live matching itself. | Free alternative, but substantially more integration and maintenance work for this assignment. |

The provider says its timetable data comes from public transit feeds and live positions/predictions are available only where a network publishes real-time data. The provider's public docs describe live BMTC and MTC coverage, but availability and fix freshness can vary. The app must treat empty results and stale/missing GPS as normal outcomes, not promise that a bus is always trackable.

## Authentication, limits, and attribution

- Provider authentication: none. Requests are read-only HTTPS GETs; do not add a secret API key.
- Provider rate limit: 120 requests per minute per IP. Over-limit requests return HTTP `429`.
- Provider responses may be cached for about 15 seconds. The frontend refreshes live buses every 30 seconds, which is within that guidance.
- ZTransit backend timeout: 15 seconds per provider request.
- Data licence: varies by feed. Check the `source` and `licence` fields in the [feed catalogue](https://maps.reclaim.city/gtfs/feeds.json) before redistributing data.
- Attribution: identify Reclaim City as the API provider and link to its [transit documentation](https://api.reclaim.city/docs/).

## ZTransit endpoints

Base URL when running locally: `http://127.0.0.1:8000`. All endpoints below are GET requests. `system` is validated by ZTransit and must be `bmtc` or `mtc`.

| Endpoint | Required query parameters | Optional query parameters and behavior |
| --- | --- | --- |
| `/api/health` | None | Returns a local health status; does not call the provider. |
| `/api/cities` | None | Returns the two systems supported by this application; does not call the provider. |
| `/api/stops` | `system`, `q` | `q` must contain at least 2 characters. Calls provider `stops?system=&q=`. |
| `/api/departures` | `system`, `stop` | `time` (provider format: `HH:MM` or a natural-time value); `window_min` defaults to 90 and must be 15-240; optional `route` and `to`. Calls provider `departures`. |
| `/api/journey` | `system`, `from`, `to` | `from` and `to` must each contain at least 2 characters; optional `time`. Calls provider `plan`. |
| `/api/routes` | `system`, `route` | Calls provider `route` and returns route directions/stops and other provider fields. |
| `/api/live-buses` | `system` and at least one of `route`, `bus`, `stop`, or both `lat` and `lon` | For `stop`, resolves the first geocoded provider stop match, then requests buses near its coordinates. Optional `route` filters that stop-based result by exact route name, case-insensitively. Without `stop`, forwards `route`, `bus`, and/or the coordinate pair to provider `buses`. |

ZTransit intentionally accepts a narrower departures window than the provider: ZTransit defaults to 90 minutes and permits 15-240 minutes, while the provider currently documents a default of 60 and a range of 10-360. The local API also requires a system for all transit searches, even when the provider can infer one from coordinates.

## Requests and responses

### Health

```http
GET /api/health
```

```json
{"status":"ok","provider":"Reclaim City"}
```

### Stop search

```http
GET /api/stops?system=bmtc&q=Majestic
```

Example from a live provider response (IDs and result ordering may change):

```json
{
	"system": "bengaluru",
	"map": "https://maps.reclaim.city/bmtc/",
	"query": "Majestic",
	"places": [
		{
			"name": "Kempegowda Bus Station(Majestic/KBS)",
			"kind": "stop",
			"lat": 12.97764,
			"lon": 77.57286,
			"stop_ids": ["5zunAhWl", "WGDg9Vyo", "ZL5yEBlN"],
			"trips_a_day": 21005,
			"map": "https://maps.reclaim.city/bmtc/?stop=12.97764,77.57286"
		}
	],
	"next": "departures(system, stop=<name or id>) or plan_trip(system, from, to, time)"
}
```

The actual response contained four matches for this query. The API returns the full provider result, including any additional matches and fields.

### Departures

```http
GET /api/departures?system=mtc&stop=Guindy&time=10%3A30&window_min=90
```

The provider response includes the resolved stop, timetable routes/departures, and live predictions when available. Use a stop name, provider stop ID, or `lat,lon` as `stop`. Use the optional `route` and `to` filters to narrow results.

### Journey planning

```http
GET /api/journey?system=bmtc&from=Majestic&to=Kempegowda%20Airport&time=08%3A00
```

The provider returns its journey-plan JSON, including the available journey options and their legs. Place names, stop IDs, and coordinate strings are accepted by the provider. The local backend currently forwards `system`, `from`, `to`, and `time` only; provider options such as `arrive_by` and `max` are not exposed.

### Route details

```http
GET /api/routes?system=bmtc&route=KIA-8
```

The response is provider route information. The frontend uses direction and stop data to display the ordered stop list and direction tabs.

### Live buses

Find buses around coordinates:

```http
GET /api/live-buses?system=bmtc&lat=12.97764&lon=77.57286
```

Find buses near a named stop (the backend performs a stop lookup followed by a bus lookup):

```http
GET /api/live-buses?system=mtc&stop=Guindy
```

The provider returns bus positions and available vehicle details such as route, vehicle ID, service, bearing, fix age, and map link. A stop-based response additionally includes `search_stop` with the resolved name and coordinates. When a route is supplied with `stop`, ZTransit filters the returned `buses` and updates `matched`.

## Errors

| HTTP status | Meaning |
| --- | --- |
| `400` | Unsupported `system`, invalid provider parameter, or missing live-bus search selector. |
| `404` | No geocoded stop match found for a stop-based live-bus request. |
| `422` | FastAPI query validation failed, such as a missing required field or a value outside the local range. |
| `429` | Provider rate limit exceeded; provider status is passed through. |
| `502` | Provider network error, request timeout, or invalid JSON response. |
| Other provider errors | Provider HTTP status is passed through with its error detail where available. |

## Running and testing locally

Start the backend from the `backend` directory:

```powershell
python -m uvicorn main:app --reload --host 127.0.0.1 --port 8000
```

Start the frontend from `frontend` in another terminal:

```powershell
npm install
npm run dev
```

Open the Vite URL printed in the terminal. The interactive backend reference is available at `http://127.0.0.1:8000/docs`; its OpenAPI JSON is at `http://127.0.0.1:8000/openapi.json`.

The frontend defaults to `http://127.0.0.1:8000/api`. Set `VITE_API_BASE_URL` in `frontend/.env` to use another backend. Set backend `CORS_ORIGINS` to a comma-separated list when serving the frontend from a different origin.

Import [`postman/ZTransit.postman_collection.json`](../postman/ZTransit.postman_collection.json) into Postman. Its `baseUrl` collection variable defaults to `http://127.0.0.1:8000`. The 14 requests cover health and city discovery, Bengaluru and Chennai stop/departure searches, journey planning, route details, live buses by route/coordinates/stop, and expected validation errors. Each request includes Postman test assertions. The requests exercise the local proxy; provider responses and live availability depend on current upstream data.

## Frontend coverage note

The backend exposes `/api/stops`, but the current frontend does not have a dedicated stop-search panel. The UI currently displays provider data for journey plans, departures, route details, and live buses. The backend stop endpoint can be tested using the API docs or Postman collection.
