from pathlib import Path

from reportlab.lib import colors
from reportlab.lib.enums import TA_LEFT
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import mm
from reportlab.platypus import (
    HRFlowable,
    Image,
    KeepTogether,
    PageBreak,
    Paragraph,
    SimpleDocTemplate,
    Spacer,
    Table,
    TableStyle,
)


ROOT = Path(__file__).resolve().parents[1]
ASSETS = ROOT / "docs" / "report-assets"
OUTPUT = ROOT / "docs" / "ZTransit_Project_Report.pdf"

INK = colors.HexColor("#102A2A")
ORANGE = colors.HexColor("#FB5D2D")
TEAL = colors.HexColor("#21736E")
MUTED = colors.HexColor("#63777A")
PALE = colors.HexColor("#F4F2EB")
RULE = colors.HexColor("#D8DED9")
WHITE = colors.white

PAGE_WIDTH, PAGE_HEIGHT = A4
LEFT = 18 * mm
RIGHT = 18 * mm
TOP = 20 * mm
BOTTOM = 18 * mm
CONTENT_WIDTH = PAGE_WIDTH - LEFT - RIGHT

styles = getSampleStyleSheet()
styles.add(ParagraphStyle(
    name="CoverKicker", parent=styles["Normal"], fontName="Helvetica-Bold",
    fontSize=8, leading=12, textColor=ORANGE, spaceAfter=12,
))
styles.add(ParagraphStyle(
    name="CoverTitle", parent=styles["Title"], fontName="Helvetica-Bold",
    fontSize=34, leading=38, textColor=INK, alignment=TA_LEFT, spaceAfter=12,
))
styles.add(ParagraphStyle(
    name="CoverDeck", parent=styles["Normal"], fontName="Helvetica",
    fontSize=13, leading=19, textColor=MUTED, spaceAfter=20,
))
styles.add(ParagraphStyle(
    name="SectionTitle", parent=styles["Heading1"], fontName="Helvetica-Bold",
    fontSize=20, leading=25, textColor=INK, spaceBefore=1, spaceAfter=10,
))
styles.add(ParagraphStyle(
    name="SubTitle", parent=styles["Heading2"], fontName="Helvetica-Bold",
    fontSize=12, leading=16, textColor=TEAL, spaceBefore=9, spaceAfter=5,
))
styles.add(ParagraphStyle(
    name="BodyCopy", parent=styles["BodyText"], fontName="Helvetica",
    fontSize=9.2, leading=13.4, textColor=INK, spaceAfter=6,
))
styles.add(ParagraphStyle(
    name="SmallCopy", parent=styles["BodyText"], fontName="Helvetica",
    fontSize=8, leading=11, textColor=MUTED, spaceAfter=4,
))
styles.add(ParagraphStyle(
    name="TableHead", parent=styles["BodyText"], fontName="Helvetica-Bold",
    fontSize=8, leading=10, textColor=WHITE,
))
styles.add(ParagraphStyle(
    name="TableCell", parent=styles["BodyText"], fontName="Helvetica",
    fontSize=7.8, leading=10.4, textColor=INK,
))
styles.add(ParagraphStyle(
    name="ScreenshotCaption", parent=styles["BodyText"], fontName="Helvetica",
    fontSize=8.5, leading=12, textColor=MUTED, alignment=TA_LEFT,
))
styles.add(ParagraphStyle(
    name="CoverMeta", parent=styles["Normal"], fontName="Helvetica",
    fontSize=9, leading=14, textColor=INK,
))


def para(text, style="BodyCopy"):
    return Paragraph(text, styles[style])


def bullet(text):
    return para(f'<font color="{TEAL.hexval()}">&#8226;</font>&nbsp;&nbsp;{text}')


def make_table(headers, rows, widths):
    data = [[para(value, "TableHead") for value in headers]
            ] + [[para(str(value), "TableCell") for value in row] for row in rows]
    table = Table(data, colWidths=widths, repeatRows=1, hAlign="LEFT")
    table.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), INK),
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("LEFTPADDING", (0, 0), (-1, -1), 7),
        ("RIGHTPADDING", (0, 0), (-1, -1), 7),
        ("TOPPADDING", (0, 0), (-1, -1), 6),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 6),
        ("GRID", (0, 0), (-1, -1), 0.35, RULE),
        ("ROWBACKGROUNDS", (0, 1), (-1, -1), [WHITE, PALE]),
    ]))
    return table


def page_chrome(canvas, doc):
    canvas.saveState()
    canvas.setStrokeColor(RULE)
    canvas.setLineWidth(0.6)
    canvas.line(LEFT, PAGE_HEIGHT - 12 * mm, PAGE_WIDTH - RIGHT, PAGE_HEIGHT - 12 * mm)
    canvas.setFont("Helvetica-Bold", 8)
    canvas.setFillColor(INK)
    canvas.drawString(LEFT, PAGE_HEIGHT - 9 * mm, "ZTransit")
    canvas.setFont("Helvetica", 7.5)
    canvas.setFillColor(MUTED)
    canvas.drawRightString(PAGE_WIDTH - RIGHT, PAGE_HEIGHT - 9 * mm, "PROJECT REPORT  |  11 DECEMBER 2026")
    canvas.line(LEFT, 12 * mm, PAGE_WIDTH - RIGHT, 12 * mm)
    canvas.setFont("Helvetica", 7.5)
    canvas.drawString(LEFT, 8 * mm, "Prepared for Dinesh Bala KS")
    canvas.drawRightString(PAGE_WIDTH - RIGHT, 8 * mm, f"{doc.page}")
    canvas.restoreState()


def screenshot(path, max_height=112 * mm):
    image = Image(str(path))
    scale = min(CONTENT_WIDTH / image.imageWidth, max_height / image.imageHeight)
    image.drawWidth = image.imageWidth * scale
    image.drawHeight = image.imageHeight * scale
    image.hAlign = "CENTER"
    return image


story = [
    Spacer(1, 20 * mm),
    para("PROJECT REPORT  /  PUBLIC TRANSPORT", "CoverKicker"),
    para("ZTransit", "CoverTitle"),
    para("A public transport assistant for Bengaluru and Chennai", "CoverDeck"),
    HRFlowable(width="100%", thickness=2, color=ORANGE, spaceBefore=1, spaceAfter=15),
    para("Prepared by", "SmallCopy"),
    para("Dinesh Bala KS", "SectionTitle"),
    para("11 December 2026", "CoverMeta"),
    Spacer(1, 18 * mm),
    para("Project at a glance", "SubTitle"),
    para("ZTransit brings journey planning, scheduled departures, route details, and live bus locations into one browser-based interface. The frontend is built with React and Vite; a FastAPI service validates requests and proxies transit data from Reclaim City.", "CoverDeck"),
    make_table(
        ["Area", "Summary"],
        [
            ("Cities", "Bengaluru (BMTC) and Chennai (MTC)"),
            ("Primary workflows", "Plan a journey, find next buses, track live buses"),
            ("Transit data", "Reclaim City public transit API; feed coverage varies"),
            ("Architecture", "React / Vite frontend + FastAPI / httpx backend"),
        ],
        [38 * mm, CONTENT_WIDTH - 38 * mm],
    ),
    Spacer(1, 15 * mm),
    para("Report scope", "SubTitle"),
    para("This report describes the implementation and user interface represented in the project source and the three screenshots supplied for this report. It does not claim that provider data is permanently available or that every API request was re-run during report generation.", "BodyCopy"),
    PageBreak(),

    para("01  /  PRODUCT OVERVIEW", "CoverKicker"),
    para("Purpose and user workflows", "SectionTitle"),
    para("The product reduces the effort involved in checking bus options by giving users one place to choose a city, provide a journey or stop, and inspect transit results. Bengaluru and Chennai are selected independently of the active tool, so the same interface supports BMTC and MTC searches.", "BodyCopy"),
    make_table(
        ["Workflow", "Inputs and behavior", "Result"],
        [
            ("Plan a journey", "Origin, destination, optional departure time; browser geolocation can set the origin.", "Journey options with bus legs, departure/arrival details, duration, and transfers when returned by the provider."),
            ("Next buses", "Bus stop and an optional time selection.", "Upcoming timetable or live-predicted departures; route results can expand to show stop sequences."),
            ("Live buses", "Browser location permission and selected city.", "Nearby vehicles on a Leaflet map and a companion list, with vehicle IDs, routes, GPS freshness, and route-stop details where available."),
        ],
        [32 * mm, 67 * mm, CONTENT_WIDTH - 99 * mm],
    ),
    para("Interaction and presentation", "SubTitle"),
    bullet("Three task tabs share one search surface, with city selection kept visible across workflows."),
    bullet("Time selection offers the current time, near-term shortcuts, and 15-minute choices through the day."),
    bullet("The live map can refresh manually and refreshes on a 30-second interval while displayed."),
    bullet("Empty results, request errors, unavailable GPS, and denied location permission have user-facing states."),
    para("Technology", "SubTitle"),
    make_table(
        ["Layer", "Implementation"],
        [
            ("Frontend", "React, Vite, JavaScript modules, CSS"),
            ("UI and mapping", "Base UI Select, Leaflet, React Leaflet"),
            ("Backend", "Python, FastAPI, httpx asynchronous HTTP client"),
            ("Provider", "Reclaim City Transit API; public read-only HTTPS requests"),
        ],
        [38 * mm, CONTENT_WIDTH - 38 * mm],
    ),
    PageBreak(),

    para("02  /  SYSTEM DESIGN", "CoverKicker"),
    para("Architecture and data flow", "SectionTitle"),
    para("The browser calls ZTransit endpoints under /api. FastAPI checks the supported transit system and query constraints, then forwards the permitted request to Reclaim City. Provider JSON is generally passed through unchanged; stop-based live-bus lookup adds a stop-resolution step and can apply an exact, case-insensitive route filter.", "BodyCopy"),
    make_table(
        ["Step", "Responsibility"],
        [
            ("1. User input", "Select Bengaluru or Chennai; submit a journey, stop/time, or live-location search."),
            ("2. Frontend request", "Build a query string and call the configured API base URL. Loading, error, and result states are managed in React."),
            ("3. Backend validation", "Validate bmtc/mtc, required fields, string lengths, the departures window, and live-bus search selectors."),
            ("4. Provider request", "Use an asynchronous httpx client with a 15-second timeout to call Reclaim City over HTTPS."),
            ("5. Response display", "Render provider results as journey cards, departure/route cards, or a map plus nearby-vehicle list."),
        ],
        [38 * mm, CONTENT_WIDTH - 38 * mm],
    ),
    para("Backend endpoint inventory", "SubTitle"),
    make_table(
        ["Endpoint", "Use"],
        [
            ("GET /api/health", "Local service health and provider identity; no upstream request."),
            ("GET /api/cities", "Supported system IDs and city names."),
            ("GET /api/stops", "Provider stop search; q requires at least two characters."),
            ("GET /api/departures", "Departures by system and stop; local window defaults to 90 minutes and permits 15-240."),
            ("GET /api/journey", "Journey planning with system, origin, destination, and optional time."),
            ("GET /api/routes", "Route directions and ordered stop details."),
            ("GET /api/live-buses", "Buses by route, vehicle, stop, or coordinate pair; stop search resolves to coordinates first."),
        ],
        [45 * mm, CONTENT_WIDTH - 45 * mm],
    ),
    para("Operational behavior", "SubTitle"),
    para("The backend returns 400 for invalid search selectors or systems, 404 when a stop lookup has no geocoded match, 422 for FastAPI query validation failures, and 502 for provider network/timeout/invalid-JSON errors. Provider HTTP errors such as rate limiting are passed through. CORS allows the deployed frontend and configured local origins; only GET is enabled.", "BodyCopy"),
    PageBreak(),

    para("03  /  USER INTERFACE", "CoverKicker"),
    para("Journey planning", "SectionTitle"),
    para("The default screen introduces the two supported cities and places the origin, destination, leave-time, and journey-search action together. A location control can use the browser's current position as the origin when permission is granted.", "BodyCopy"),
    Spacer(1, 5 * mm),
    KeepTogether([screenshot(ASSETS / "journey-planning.png", 116 * mm), Spacer(1, 3 * mm), para("Figure 1. Journey planning view supplied by the project owner.", "ScreenshotCaption")]),
    Spacer(1, 6 * mm),
    para("The interface uses a restrained cream, deep-green, and orange palette. The form’s labels and city/operator names make the search context explicit, while the result area reports when a search has not yet been run.", "BodyCopy"),
    PageBreak(),

    para("04  /  USER INTERFACE", "CoverKicker"),
    para("Scheduled departures", "SectionTitle"),
    para("The departures view accepts a stop and time, then presents provider-backed route departures. The supplied capture shows Chennai selected, a search at Tambaram, and a schedule result for Route 104 toward Redhills Bus Terminus.", "BodyCopy"),
    Spacer(1, 5 * mm),
    KeepTogether([screenshot(ASSETS / "next-buses.png", 116 * mm), Spacer(1, 3 * mm), para("Figure 2. Next-buses view supplied by the project owner.", "ScreenshotCaption")]),
    Spacer(1, 6 * mm),
    para("Departure entries can display live-prediction or scheduled-time labels. When route data is available, users can expand an entry to load direction tabs and the ordered stop list. The frontend shows an empty-state message when a time window returns no departures.", "BodyCopy"),
    PageBreak(),

    para("05  /  USER INTERFACE", "CoverKicker"),
    para("Live bus tracking", "SectionTitle"),
    para("The live screen pairs a Leaflet map with a nearby-bus list. The supplied Chennai capture shows seven mapped buses around Tambaram, a location-accuracy indicator, vehicle identifiers, GPS freshness, route labels, and controls for refreshing locations or expanding route stops.", "BodyCopy"),
    Spacer(1, 5 * mm),
    KeepTogether([screenshot(ASSETS / "live-buses.png", 116 * mm), Spacer(1, 3 * mm), para("Figure 3. Live-bus view supplied by the project owner.", "ScreenshotCaption")]),
    Spacer(1, 6 * mm),
    para("The browser must grant location permission before nearby-bus lookup. The map fits its view to the returned bus coordinates and optional user location. When vehicle coordinates are missing, the UI has a non-map fallback; a 30-second refresh cadence is intended to stay within the provider's approximate 15-second cache guidance.", "BodyCopy"),
    PageBreak(),

    para("06  /  QUALITY AND DELIVERY", "CoverKicker"),
    para("Reliability, testing, and operation", "SectionTitle"),
    para("The application is a read-only transit search experience and does not persist user journeys or vehicle history. The data source is external, so upstream health and each operator feed’s coverage determine whether schedules, predictions, and GPS locations are available.", "BodyCopy"),
    para("Reliability and data considerations", "SubTitle"),
    bullet("The provider documents a limit of 120 requests per minute per IP; HTTP 429 is surfaced to the caller."),
    bullet("Live feed coverage and fix freshness vary by route and city; empty or stale results are expected possibilities."),
    bullet("Feed licences vary. Recheck the provider catalogue before redistributing transit data; the UI attributes Reclaim City."),
    bullet("The frontend does not currently expose a dedicated stop-search panel, although the backend endpoint is available."),
    bullet("Browser geolocation requires explicit user permission and is used only for the selected location-based workflow."),
    para("Testing and verification", "SubTitle"),
    para("The Postman collection in postman/ZTransit.postman_collection.json contains 14 requests with assertions for health/city discovery, transit searches, live-bus variations, and validation cases. The frontend package defines a production build command but no dedicated unit-test script. Provider-dependent test outcomes can vary with live service availability. This report is generated from the checked-in source and the three owner-supplied screenshots; it does not represent a full production acceptance test.", "BodyCopy"),
    para("Run locally", "SubTitle"),
    make_table(
        ["Service", "Command"],
        [
            ("Backend", "From backend/: python -m uvicorn main:app --reload --host 127.0.0.1 --port 8000"),
            ("Frontend", "From frontend/: npm install, then npm run dev"),
            ("API reference", "http://127.0.0.1:8000/docs"),
        ],
        [32 * mm, CONTENT_WIDTH - 32 * mm],
    ),
    para("Configuration", "SubTitle"),
    para("The frontend defaults to http://127.0.0.1:8000/api locally and uses a deployed API base in production; VITE_API_BASE_URL can override it. Backend CORS_ORIGINS accepts a comma-separated origin list. No provider API key is required.", "BodyCopy"),
    para("Practical next steps", "SubTitle"),
    bullet("Add a focused frontend test suite for form validation, response states, and route-stop rendering."),
    bullet("Add backend tests around system validation, provider failures, and stop-based live-bus filtering."),
    bullet("Consider request cancellation and clearer retry guidance for slow or rate-limited upstream responses."),
    bullet("Keep live-data freshness and attribution visible as the provider or feed coverage changes."),
    Spacer(1, 4 * mm),
    HRFlowable(width="100%", thickness=1, color=RULE, spaceBefore=3, spaceAfter=7),
    para("Source basis: README.md, docs/API_INTEGRATION.md, backend/main.py, frontend/src/App.jsx, frontend/src/main.jsx, frontend/package.json, and the Postman collection. Screenshot figures are the three images supplied by Dinesh Bala KS.", "SmallCopy"),
]


document = SimpleDocTemplate(
    str(OUTPUT), pagesize=A4, rightMargin=RIGHT, leftMargin=LEFT,
    topMargin=TOP, bottomMargin=BOTTOM, title="ZTransit Project Report",
    author="Dinesh Bala KS", subject="Project report for ZTransit public transport assistant",
)
document.build(story, onFirstPage=page_chrome, onLaterPages=page_chrome)
print(f"Created {OUTPUT}")