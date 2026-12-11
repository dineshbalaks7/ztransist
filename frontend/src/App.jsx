import { useEffect, useMemo, useState } from "react";
import { divIcon } from "leaflet";
import { Circle, CircleMarker, MapContainer, Marker, Popup, TileLayer, useMap } from "react-leaflet";
import { Select } from "@base-ui/react/select";

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? (import.meta.env.PROD
  ? "https://ztransist.onrender.com/api"
  : "http://127.0.0.1:8000/api");
const cities = { bmtc: { name: "Bengaluru", operator: "BMTC" }, mtc: { name: "Chennai", operator: "MTC" } };
const panels = {
  journey: { label: "Plan a journey", button: "Find journeys", fields: [{ name: "from", label: "From", placeholder: "e.g. Majestic", required: true }, { name: "to", label: "To", placeholder: "e.g. Indiranagar", required: true }, { name: "time", label: "Leave at", type: "time-select" }] },
  departures: { label: "Next buses", button: "Show buses", fields: [{ name: "stop", label: "Bus stop", placeholder: "e.g. Guindy", required: true }, { name: "time", label: "From time", type: "time-select" }] },
  live: { label: "Live buses", button: "Find buses near me", fields: [] },
};
const asArray = (value) => Array.isArray(value) ? value : [];
const distanceSquared = (first, second) => {
  const latitudeScale = Math.cos(((first.lat + second.lat) / 2) * Math.PI / 180);
  return ((first.lat - second.lat) ** 2) + (((first.lon - second.lon) * latitudeScale) ** 2);
};
const currentTime12Hour = () => {
  const now = new Date();
  const hour = now.getHours();
  return `${hour % 12 || 12}:${String(now.getMinutes()).padStart(2, "0")} ${hour >= 12 ? "PM" : "AM"}`;
};
const formatTime12Hour = (date) => {
  const hour = date.getHours();
  return `${hour % 12 || 12}:${String(date.getMinutes()).padStart(2, "0")} ${hour >= 12 ? "PM" : "AM"}`;
};
const timeOptions = Array.from({ length: 96 }, (_, index) => {
  const totalMinutes = index * 15;
  const hour = Math.floor(totalMinutes / 60);
  const minute = totalMinutes % 60;
  return `${hour % 12 || 12}:${String(minute).padStart(2, "0")} ${hour >= 12 ? "PM" : "AM"}`;
});

function ResultCard({ title, details, label }) {
  return <article className="result-card"><span className="tag">{label}</span><h3>{title}</h3>{details.map((detail, index) => <p key={index}>{detail}</p>)}</article>;
}

function JourneyResultCard({ trip, index }) {
  const busLegs = asArray(trip.legs || trip.steps).filter((leg) => leg.bus || leg.route || leg.line);
  const routes = busLegs.map((leg) => leg.bus || leg.route || leg.line).filter(Boolean);
  const leave = trip.leave || trip.departure || trip.depart_at || "Departure unavailable";
  const arrive = trip.arrive || trip.arrival || trip.arrive_at || "Arrival unavailable";
  const duration = trip.total_min || trip.duration_min;
  const changes = trip.changes ?? Math.max(0, busLegs.length - 1);
  return <article className="journey-result">
    <div className="journey-result-head"><div><span className="tag">{trip.label || (index === 0 ? "Recommended" : "Journey")}</span><h3>{routes.length ? routes.join(" → ") : `Journey option ${index + 1}`}</h3></div><span className="journey-time">{duration ? `${duration} min` : "Journey"}</span></div>
    <div className="journey-summary"><span>{leave} → {arrive}</span><span>{changes ? `${changes} change${changes === 1 ? "" : "s"}` : "Direct bus"}</span></div>
    {busLegs.length > 0 && <div className="journey-legs">{busLegs.map((leg, legIndex) => <div key={`${leg.bus || leg.route}-${legIndex}`}><div className="journey-leg"><span className="leg-route">{leg.bus || leg.route || leg.line}</span><div><strong>{leg.board || "Boarding stop"} → {leg.alight || "Arrival stop"}</strong><small>{leg.towards ? `Towards ${leg.towards}` : ""}{leg.stops != null ? `${leg.towards ? " · " : ""}${leg.stops} stops` : ""}</small></div></div>{legIndex < busLegs.length - 1 && <div className="transfer"><span>Change at</span><strong>{leg.alight || "transfer stop"}</strong><small>Continue on {busLegs[legIndex + 1].bus || busLegs[legIndex + 1].route}</small></div>}</div>)}</div>}
  </article>;
}

function TimeSelect({ name }) {
  const now = new Date();
  const current = currentTime12Hour();
  const soon = [15, 30, 60].map((minutes) => ({ minutes, time: formatTime12Hour(new Date(now.getTime() + minutes * 60000)) }));
  const periods = { Morning: [], Afternoon: [], Evening: [], Night: [] };
  timeOptions.filter((time) => time !== current).forEach((time) => {
    const hour = Number(time.split(":")[0]);
    const isPm = time.endsWith("PM");
    const hour24 = isPm ? (hour === 12 ? 12 : hour + 12) : (hour === 12 ? 0 : hour);
    periods[hour24 < 12 ? "Morning" : hour24 < 17 ? "Afternoon" : hour24 < 21 ? "Evening" : "Night"].push(time);
  });
  return <Select.Root name={name} defaultValue={current} items={{ [current]: `Leave now · ${current}` }}><Select.Trigger className="time-trigger" aria-label="Choose time"><Select.Value /><Select.Icon className="time-chevron">⌄</Select.Icon></Select.Trigger><Select.Portal><Select.Positioner sideOffset={7} className="time-positioner"><Select.Popup className="time-popup"><Select.List className="time-list"><Select.Group><Select.GroupLabel className="time-group-label">Quick choices</Select.GroupLabel><Select.Item className="time-item" value={current}><Select.ItemText>Leave now · {current}</Select.ItemText><Select.ItemIndicator className="time-check">✓</Select.ItemIndicator></Select.Item>{soon.map((item) => <Select.Item className="time-item" key={item.minutes} value={item.time}><Select.ItemText>In {item.minutes} min · {item.time}</Select.ItemText><Select.ItemIndicator className="time-check">✓</Select.ItemIndicator></Select.Item>)}</Select.Group>{Object.entries(periods).map(([period, times]) => <Select.Group key={period}><Select.GroupLabel className="time-group-label">{period}</Select.GroupLabel>{times.map((time) => <Select.Item className="time-item" key={time} value={time}><Select.ItemText>{time}</Select.ItemText><Select.ItemIndicator className="time-check">✓</Select.ItemIndicator></Select.Item>)}</Select.Group>)}</Select.List></Select.Popup></Select.Positioner></Select.Portal></Select.Root>;
}

function RouteResultCard({ system, route, title, details, label, originStop, originLocation, towards }) {
  const [expanded, setExpanded] = useState(false);
  const [routeData, setRouteData] = useState(null);
  const [routeError, setRouteError] = useState("");
  const [loadingRoute, setLoadingRoute] = useState(false);
  const [direction, setDirection] = useState(0);
  async function toggleStops() {
    if (expanded) { setExpanded(false); return; }
    setExpanded(true);
    if (routeData || loadingRoute) return;
    setLoadingRoute(true); setRouteError("");
    try {
      const result = await fetch(`${API_BASE}/routes?${new URLSearchParams({ system, route })}`);
      const data = await result.json();
      if (!result.ok) throw new Error(data.detail || "Could not load route stops.");
      setRouteData(data);
    } catch (requestError) { setRouteError(requestError.message); }
    finally { setLoadingRoute(false); }
  }
  const allDirections = asArray(routeData?.directions);
  const matchingDirections = towards ? allDirections.filter((item) => item.towards?.toLowerCase() === towards.toLowerCase()) : allDirections;
  const directions = matchingDirections.length ? matchingDirections : allDirections;
  const activeDirection = directions[direction];
  useEffect(() => {
    if (!originLocation || !directions.length) return;
    let nearestDirection = 0;
    let nearestDistance = Infinity;
    directions.forEach((item, directionIndex) => asArray(item.stops).forEach((stop) => {
      const distance = distanceSquared(originLocation, stop);
      if (distance < nearestDistance) { nearestDistance = distance; nearestDirection = directionIndex; }
    }));
    setDirection(nearestDirection);
  }, [directions, originLocation]);
  const originIds = new Set(asArray(originStop?.stop_ids));
  const originName = originStop?.name?.toLowerCase().trim();
  const allStops = asArray(activeDirection?.stops);
  const namedOriginIndex = allStops.findIndex((stop) => originIds.has(stop.id) || (originName && (stop.name?.toLowerCase().includes(originName) || originName.includes(stop.name?.toLowerCase()))));
  const nearestOriginIndex = originLocation && allStops.length ? allStops.reduce((bestIndex, stop, index) => distanceSquared(originLocation, stop) < distanceSquared(originLocation, allStops[bestIndex]) ? index : bestIndex, 0) : -1;
  const originIndex = namedOriginIndex >= 0 ? namedOriginIndex : nearestOriginIndex;
  const visibleStops = originIndex >= 0 ? allStops.slice(originIndex) : allStops;
  const originMinute = visibleStops[0]?.min_from_start;
  return <article className={`result-card route-result ${expanded ? "expanded" : ""}`}>
    <button className="route-summary" type="button" onClick={toggleStops} aria-expanded={expanded}>
      <span className="tag">{label}</span><strong>{title}</strong><span className="route-meta">{details.map((detail, index) => <span key={index}>{detail}</span>)}</span><span className="stops-toggle">{expanded ? "Hide stops" : "View stops"}<b>{expanded ? "−" : "+"}</b></span>
    </button>
    {expanded && <div className="route-details">{loadingRoute && <p className="route-loading">Loading route stops…</p>}{routeError && <p className="route-error">{routeError}</p>}{activeDirection && <>{directions.length > 1 && <div className="direction-tabs">{directions.map((item, index) => <button key={`${item.towards}-${index}`} type="button" className={direction === index ? "active" : ""} onClick={() => setDirection(index)}>To {item.towards || "destination"}</button>)}</div>}<div className="route-facts"><span>{visibleStops.length} stops remaining</span><span>{activeDirection.run_min ? `${activeDirection.run_min} min total` : "Duration unavailable"}</span><span>{originStop?.name ? `From ${originStop.name}` : originLocation ? "From bus location" : ""}</span></div><ol className="stop-timeline">{visibleStops.map((stop, index) => <li key={stop.id || `${stop.name}-${index}`}><span className="stop-dot" /><div><strong>{stop.name || "Unnamed stop"}</strong><small>{stop.min_from_start != null ? index === 0 ? originLocation ? "Nearest stop to this bus" : "Your selected stop" : `${stop.min_from_start - originMinute} min after this stop` : "Stop time unavailable"}</small></div></li>)}</ol></>}</div>}
  </article>;
}

function MapViewport({ buses, location }) {
  const map = useMap();
  useEffect(() => {
    const points = [...buses.map((bus) => [bus.lat, bus.lon]), ...(location ? [[location.lat, location.lon]] : [])];
    if (points.length === 1) map.setView(points[0], 14);
    if (points.length > 1) map.fitBounds(points, { padding: [36, 36], maxZoom: 14 });
  }, [buses, location, map]);
  return null;
}

function BusPopup({ bus, system }) {
  const [context, setContext] = useState(null);
  const [loadingContext, setLoadingContext] = useState(false);
  async function loadContext() {
    if (context || loadingContext || !bus.route) return;
    setLoadingContext(true);
    try {
      const result = await fetch(`${API_BASE}/routes?${new URLSearchParams({ system, route: bus.route })}`);
      const data = await result.json();
      if (!result.ok) throw new Error();
      const matches = asArray(data.directions).flatMap((direction) => asArray(direction.stops).map((stop, index) => ({ stop, index, direction })));
      const nearest = matches.reduce((best, candidate) => !best || distanceSquared(bus, candidate.stop) < distanceSquared(bus, best.stop) ? candidate : best, null);
      setContext(nearest ? { stop: nearest.stop.name, destination: nearest.direction.towards, stops: asArray(nearest.direction.stops).slice(nearest.index) } : {});
    } catch { setContext({}); }
    finally { setLoadingContext(false); }
  }
  return <Popup eventHandlers={{ open: loadContext }}><strong>{bus.route || "Live bus"}</strong><br />{bus.bus || "Vehicle ID unavailable"}<br />GPS updated {bus.fix_age_s ?? "?"}s ago{loadingContext && <><br />Finding arrival stop…</>}{context?.stop && <><br /><b>Next stop:</b> {context.stop}</>}{context?.destination && <><br /><b>Destination:</b> {context.destination}</>}{context?.stops?.length > 0 && <details className="popup-stops"><summary>Route from here · {context.stops.length} stops</summary><ol>{context.stops.map((stop, index) => <li key={stop.id || `${stop.name}-${index}`}>{stop.name}</li>)}</ol></details>}{bus.service ? <><br />{bus.service}</> : null}{bus.map ? <><br /><a href={bus.map} target="_blank" rel="noreferrer">Open provider map</a></> : null}</Popup>;
}

function LiveBusMap({ buses, location, onRefresh, refreshing, system }) {
  const positioned = useMemo(() => buses.filter((bus) => Number.isFinite(bus.lat) && Number.isFinite(bus.lon)), [buses]);
  useEffect(() => {
    const timer = window.setInterval(onRefresh, 30000);
    return () => window.clearInterval(timer);
  }, [onRefresh]);
  if (!positioned.length) return <section className="map-section live-map-panel" aria-label="Live bus locations"><div className="map-heading"><div><span className="tag">Live GPS</span><h2>Bus locations</h2></div><span className="map-count">{buses.length} reported</span></div><div className="map-unavailable">The provider returned buses, but no usable GPS coordinates.</div><button className="map-refresh" type="button" onClick={onRefresh} disabled={refreshing}>{refreshing ? "Refreshing…" : "Refresh locations"}</button></section>;
  const accuracy = location ? Math.max(Math.round(location.accuracy || 100), 20) : null;
  return <section className="map-section live-map-panel" aria-label="Live bus locations">
    <div className="map-heading"><div><span className="tag">Live GPS</span><h2>Bus locations</h2></div><div className="map-heading-meta"><span className="map-count">{positioned.length} bus{positioned.length === 1 ? "" : "es"} mapped</span>{accuracy && <span>Accuracy {accuracy} m</span>}</div></div>
    <MapContainer className="bus-map" center={[positioned[0].lat, positioned[0].lon]} zoom={13} scrollWheelZoom>
      <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
      <MapViewport buses={positioned} location={location} />
      {location && <><Circle center={[location.lat, location.lon]} radius={accuracy} pathOptions={{ color: "#21736e", fillColor: "#21736e", fillOpacity: 0.16, weight: 2 }} /><CircleMarker center={[location.lat, location.lon]} radius={9} pathOptions={{ color: "#fff", fillColor: "#21736e", fillOpacity: 1, weight: 3 }}><Popup>You are here<br />Estimated accuracy: {accuracy} m</Popup></CircleMarker></>}
      {positioned.map((bus) => <Marker key={bus.bus || `${bus.lat}-${bus.lon}`} position={[bus.lat, bus.lon]} icon={divIcon({ className: "bus-marker-shell", html: `<span class="bus-marker"><svg viewBox="0 0 48 48" aria-hidden="true" style="transform:rotate(${bus.bearing || 0}deg)"><circle cx="24" cy="24" r="21" fill="#102a2a"/><path d="M24 5 29 12H19Z" fill="#fb5d2d"/><rect x="13" y="14" width="22" height="19" rx="5" fill="#fffdf8"/><path d="M17 18h14v7H17z" fill="#21736e"/><path d="M17 28h14" stroke="#102a2a" stroke-width="2" stroke-linecap="round"/><circle cx="18" cy="35" r="3" fill="#fb5d2d"/><circle cx="30" cy="35" r="3" fill="#fb5d2d"/></svg></span>`, iconSize: [42, 42], iconAnchor: [21, 21] })}><BusPopup bus={bus} system={system} /></Marker>)}
    </MapContainer>
    <button className="map-refresh" type="button" onClick={onRefresh} disabled={refreshing}>{refreshing ? "Refreshing…" : "Refresh locations"}</button>
  </section>;
}

function LiveBusList({ buses, system }) {
  return <aside className="fleet-panel" aria-label="Reported live buses">
    <div className="fleet-heading"><div><span className="tag">Vehicle feed</span><h2>Nearby buses</h2></div><span className="fleet-count">{buses.length}</span></div>
    <div className="fleet-list">{buses.slice(0, 20).map((bus, index) => {
      const freshness = bus.fix_age_s == null ? "GPS status unavailable" : bus.fix_age_s < 60 ? "Updated just now" : `Updated ${Math.floor(bus.fix_age_s / 60)} min ago`;
      return bus.route ? <RouteResultCard key={bus.bus || `${bus.route}-${index}`} system={system} route={bus.route} originLocation={bus} label="Live GPS" title={bus.route} details={[bus.bus ? `Vehicle ${bus.bus}` : "Live vehicle", freshness]} /> : <div className="fleet-item" key={bus.bus || index}><span className="fleet-route">—</span><div className="fleet-details"><strong>{bus.bus || "Vehicle ID unavailable"}</strong><span>{bus.service || "Live vehicle"}</span><small>{freshness}</small></div></div>;
    })}</div>
    {buses.length > 20 && <p className="fleet-overflow">Showing 20 of {buses.length} vehicles</p>}
  </aside>;
}

function Results({ type, data, error, onRefresh, refreshing, system, location }) {
  if (error) return <div className="empty">{error}</div>;
  if (!data) return null;
  if (type === "journey") {
    const trips = asArray(data.options || data.journeys || data.itineraries || data.results);
    if (!trips.length) return <div className="empty">No journey was found. Try a more specific stop or landmark.</div>;
    return trips.slice(0, 6).map((trip, index) => <JourneyResultCard key={index} trip={trip} index={index} />);
  }
  if (type === "departures") {
    const departures = asArray(data.timetable?.departures || data.departures);
    if (!departures.length) return <div className="empty">No departures were returned for this time window.</div>;
    return departures.slice(0, 12).map((departure, index) => departure.route ? <RouteResultCard key={index} system={system} route={departure.route} towards={departure.towards || departure.headsign} originStop={data.stop} label={departure.live ? "Live" : "Schedule"} title={`Route ${departure.route} · ${departure.towards || departure.headsign || "Destination unavailable"}`} details={[`Departs: ${departure.at || departure.departure || "—"}`, departure.arrives ? `Arrives: ${departure.arrives}` : departure.live ? "Live prediction" : "Scheduled time"]} /> : <ResultCard key={index} label="Schedule" title="Route unavailable" details={[`Departs: ${departure.at || departure.departure || "—"}`]} />);
  }
  const buses = asArray(data.buses || data.vehicles || data.results);
  if (!buses.length) return <div className="empty">No live buses are available on this route right now. Schedules may still be available.</div>;
  return <div className="live-grid"><LiveBusMap buses={buses} location={location} onRefresh={onRefresh} refreshing={refreshing} system={system} /><LiveBusList buses={buses} system={system} /></div>;
}

export default function App() {
  const [system, setSystem] = useState("bmtc");
  const [panel, setPanel] = useState("journey");
  const [status, setStatus] = useState("Choose a city and search to see live transit information.");
  const [response, setResponse] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [nearbyLocation, setNearbyLocation] = useState(null);
  const [currentOrigin, setCurrentOrigin] = useState(null);
  const active = panels[panel];
  const chooseCity = (nextSystem) => { setSystem(nextSystem); setStatus(`Searching ${cities[nextSystem].name} transit data.`); setResponse(null); setError(""); };
  const choosePanel = (nextPanel) => { setPanel(nextPanel); setResponse(null); setError(""); if (nextPanel === "live" && !nearbyLocation) useMyLocation(); };
  function useMyLocation() {
    if (!navigator.geolocation) { setError("Location access is not supported in this browser."); return; }
    setError("");
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => { setNearbyLocation({ lat: coords.latitude, lon: coords.longitude, accuracy: coords.accuracy }); setStatus("Your location is shown on the map. Select Find nearby buses to search around you."); },
      () => setError("We could not access your location. Allow location access and try again."),
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 },
    );
  }
  function useLocationAsFrom() {
    if (!navigator.geolocation) { setError("Location access is not supported in this browser."); return; }
    setError("");
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        const origin = `${coords.latitude.toFixed(5)},${coords.longitude.toFixed(5)}`;
        const input = document.querySelector('input[name="from"]');
        if (input) input.value = "Current location";
        setCurrentOrigin(origin);
        setStatus("Current location set as your journey origin.");
      },
      () => setError("We could not access your location. Allow location access and try again."),
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 },
    );
  }
  async function refreshLiveBuses() {
    const query = new URLSearchParams({ system });
    if (nearbyLocation) { query.set("lat", nearbyLocation.lat); query.set("lon", nearbyLocation.lon); }
    if (!nearbyLocation) { setError("Allow location access before searching for live buses."); return; }
    setLoading(true); setError(""); setStatus("Refreshing live bus locations…");
    try {
      const result = await fetch(`${API_BASE}/live-buses?${query}`);
      const data = await result.json();
      if (!result.ok) throw new Error(data.detail || "Transit request failed.");
      setResponse(data); setStatus(`Live locations updated · ${cities[system].name}`);
    } catch (requestError) { setError(requestError.message); setStatus("Unable to refresh live bus locations."); }
    finally { setLoading(false); }
  }
  async function submit(event) {
    event.preventDefault();
    if (panel === "live") { await refreshLiveBuses(); return; }
    const query = new URLSearchParams({ system });
    new FormData(event.currentTarget).forEach((value, key) => { if (value) query.set(key, value); });
    if (panel === "journey" && query.get("from") === "Current location" && currentOrigin) query.set("from", currentOrigin);
    if (panel === "live" && nearbyLocation) { query.set("lat", nearbyLocation.lat); query.set("lon", nearbyLocation.lon); }
    if (panel === "live" && !nearbyLocation) { setError("Use your location before searching for live buses."); setStatus("Live bus search needs your location."); return; }
    setLoading(true); setError(""); setResponse(null); setStatus("Fetching real transit data…");
    try {
      const endpoint = panel === "live" ? "live-buses" : panel;
      const result = await fetch(`${API_BASE}/${endpoint}?${query}`);
      const data = await result.json();
      if (!result.ok) throw new Error(data.detail || "Transit request failed.");
      setResponse(data); setStatus(`Results from Reclaim City · ${cities[system].name}`);
    } catch (requestError) { setError(requestError.message); setStatus("Unable to load transit data."); }
    finally { setLoading(false); }
  }
  return <>
    <header><a className="brand" href="#">Z<span>Transit</span></a><p>Move smarter, together.</p></header>
    <main>
      <section className={`hero ${panel === "live" ? "live-hero" : ""}`}><div>{panel === "live" ? <><p className="eyebrow">Live network · {cities[system].operator}</p><h1>See what's<br />moving now.</h1><p className="intro">Track buses around your location across {cities[system].name}.</p></> : <><p className="eyebrow">Public transport assistant</p><h1>Find your next bus,<br />without the guesswork.</h1><p className="intro">Live bus information, routes, stops and journey plans for Bengaluru and Chennai.</p></>}</div><div className="city-switch" aria-label="Select city">{Object.entries(cities).map(([key, city]) => <button key={key} type="button" className={`city ${system === key ? "active" : ""}`} onClick={() => chooseCity(key)}>{city.name}<small>{city.operator}</small></button>)}</div></section>
      <section className="tabs" aria-label="Transit tools">{Object.entries(panels).map(([key, item]) => <button key={key} type="button" className={`tab ${panel === key ? "active" : ""}`} onClick={() => choosePanel(key)}>{item.label}</button>)}</section>
      <section className="tool-card"><form className={`panel active panel-${panel}`} onSubmit={submit}>{active.fields.map((field) => <label key={field.name}>{field.label}{field.type === "time-select" ? <TimeSelect name={field.name} /> : <span className="field-control"><input name={field.name} type={field.type || "text"} placeholder={field.placeholder} required={field.required} />{panel === "journey" && field.name === "from" && <button className="location-button" type="button" onClick={useLocationAsFrom} title="Use current location" aria-label="Use current location"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.5" /></svg></button>}</span>}</label>)}<button className="primary" disabled={loading}>{loading ? "Searching…" : active.button} <span>→</span></button></form></section>
      {panel === "live" && <section className="live-tools"><button className="secondary" type="button" onClick={useMyLocation}>Use my location</button><p>{nearbyLocation ? "Location ready — your accuracy circle will appear with live buses." : "Allow location access to find buses near you."}</p></section>}
      <section className="status" aria-live="polite">{status}</section><section className="results" aria-live="polite"><Results type={panel} data={response} error={error} onRefresh={refreshLiveBuses} refreshing={loading} system={system} location={nearbyLocation} /></section>
    </main>
    <footer>Transit data supplied by Reclaim City. Live availability varies by route and city.</footer>
  </>;
}
