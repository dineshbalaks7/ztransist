"""ZTransit API — a small, documented proxy for Reclaim City's transit API."""

from __future__ import annotations

import os
from typing import Any

import httpx
from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware

RECLAIM_BASE_URL = "https://api.reclaim.city/transit/v1"
SUPPORTED_SYSTEMS = {"bmtc": "Bengaluru", "mtc": "Chennai"}

app = FastAPI(
    title="ZTransit API",
    version="1.0.0",
    description="Transit search for Bengaluru (BMTC) and Chennai (MTC), powered by Reclaim City.",
)
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "https://z-transist.vercel.app",
        *[
            origin.strip()
            for origin in os.getenv(
                "CORS_ORIGINS",
                "http://localhost:5500,http://127.0.0.1:5500,http://localhost:5173,http://127.0.0.1:5173",
            ).split(",")
            if origin.strip()
        ],
    ],
    allow_methods=["GET"],
    allow_headers=["*"],
)


def validate_system(system: str) -> str:
    system = system.lower().strip()
    if system not in SUPPORTED_SYSTEMS:
        raise HTTPException(status_code=400, detail="system must be 'bmtc' or 'mtc'")
    return system


async def reclaim_get(path: str, params: dict[str, Any]) -> dict[str, Any]:
    """Fetch live transit data and return the provider's JSON unchanged."""
    try:
        async with httpx.AsyncClient(timeout=15) as client:
            response = await client.get(f"{RECLAIM_BASE_URL}/{path}", params=params)
    except httpx.RequestError as exc:
        raise HTTPException(status_code=502, detail="Transit provider is unavailable. Please retry.") from exc

    if response.status_code >= 400:
        try:
            detail = response.json().get("error", response.text)
        except ValueError:
            detail = response.text
        raise HTTPException(status_code=response.status_code, detail=detail)
    try:
        return response.json()
    except ValueError as exc:
        raise HTTPException(status_code=502, detail="Transit provider returned an invalid response. Please retry.") from exc


@app.get("/api/health")
async def health() -> dict[str, str]:
    return {"status": "ok", "provider": "Reclaim City"}


@app.get("/api/cities")
async def cities() -> dict[str, dict[str, dict[str, str]]]:
    return {"cities": {key: {"name": name} for key, name in SUPPORTED_SYSTEMS.items()}}


@app.get("/api/stops")
async def search_stops(system: str = Query(...), q: str = Query(..., min_length=2)) -> dict[str, Any]:
    return await reclaim_get("stops", {"system": validate_system(system), "q": q})


@app.get("/api/departures")
async def departures(
    system: str = Query(...), stop: str = Query(..., min_length=1), time: str | None = None,
    window_min: int = Query(90, ge=15, le=240), route: str | None = None, to: str | None = None,
) -> dict[str, Any]:
    return await reclaim_get("departures", {
        "system": validate_system(system), "stop": stop, "time": time,
        "window_min": window_min, "route": route, "to": to,
    })


@app.get("/api/journey")
async def plan_journey(
    system: str = Query(...), from_: str = Query(..., alias="from", min_length=2),
    to: str = Query(..., min_length=2), time: str | None = None,
) -> dict[str, Any]:
    return await reclaim_get("plan", {"system": validate_system(system), "from": from_, "to": to, "time": time})


@app.get("/api/routes")
async def route_info(system: str = Query(...), route: str = Query(..., min_length=1)) -> dict[str, Any]:
    return await reclaim_get("route", {"system": validate_system(system), "route": route})


@app.get("/api/live-buses")
async def live_buses(
    system: str = Query(...), route: str | None = None, bus: str | None = None,
    lat: float | None = None, lon: float | None = None, stop: str | None = None,
) -> dict[str, Any]:
    system = validate_system(system)
    if stop:
        stops = await reclaim_get("stops", {"system": system, "q": stop})
        place = next((item for item in stops.get("places", []) if item.get("lat") is not None and item.get("lon") is not None), None)
        if not place:
            raise HTTPException(status_code=404, detail="No matching bus stop with a location was found.")
        response = await reclaim_get("buses", {"system": system, "lat": place["lat"], "lon": place["lon"]})
        if route:
            response["buses"] = [item for item in response.get("buses", []) if item.get("route", "").lower() == route.lower()]
            response["matched"] = len(response["buses"])
        response["search_stop"] = {"name": place.get("name"), "lat": place["lat"], "lon": place["lon"]}
        return response
    if not any((route, bus, lat is not None and lon is not None)):
        raise HTTPException(status_code=400, detail="Provide a route, bus, stop, or both lat and lon.")
    return await reclaim_get("buses", {"system": system, "route": route, "bus": bus, "lat": lat, "lon": lon})
