# ✈️ AIRTRACE
### *Intelligent Airport Baggage Tracking, Simulation & Anomaly Response Platform*

> 🌐 **Live Frontend (Vercel):** [https://frontend-three-lac-60.vercel.app](https://frontend-three-lac-60.vercel.app)
> *(Note: Connect a hosted Spring Boot backend via `VITE_API_BASE_URL` for live API & login functionality—see [Live Deployment](#-live-deployment-vercel--docker) below.)*

---

## 🌟 Executive Overview
**AirTrace** is an enterprise-grade operational intelligence and software simulation platform designed to model, track, analyze, and optimize airport baggage management workflows. Rather than functioning as a simplistic CRUD tracking tool, AirTrace models expected vs. actual baggage routes, enforces state transitions via a strict Java state machine, detects 12 distinct operational anomalies, calculates explainable risk scores (0–100), predicts missed connections, and provides an interactive 2D Digital Twin alongside a Simulation Lab.

---

## 📐 Architecture & System Flow

```mermaid
graph TD
    A["Barcode Scanner / Simulation Lab Event"] -->|POST /api/scans| B["REST Controller Layer"]
    B --> C["Baggage State Machine Engine"]
    C -->|Validate Transition| D{"Valid Sequence?"}
    D -->|No| E["Rejection Response + INVALID_STATE_TRANSITION Anomaly"]
    D -->|Yes| F["Immutable BaggageEvent Saved"]
    F --> G["Expected Route Engine"]
    G --> H["Anomaly Detection Engine"]
    H --> I["Explainable Risk Scoring Engine (0-100)"]
    I --> J["Priority & Missed Connection Predictor"]
    J --> K["SHA-256 Tamper-Evident Audit Chain"]
    K --> L["Interactive Frontend (2D Digital Twin & Dashboards)"]
```

---

## 🚀 Key Platform Capabilities

1. **State Machine Enforced Transitions**: Validates transitions (`CREATED ➔ CHECKED_IN ➔ SECURITY_SCREENING ➔ SORTED ➔ LOADED ➔ IN_TRANSIT ➔ ARRIVED ➔ UNLOADED ➔ CLAIMED`). Invalid transitions (e.g., `CHECKED_IN ➔ CLAIMED`) are rejected with `INVALID_STATE_TRANSITION` errors.
2. **Expected Route Engine vs. Actual Route**: Compares actual scan events against registered itineraries e.g. `DEL ➔ BOM ➔ DXB`. Mismatches trigger `WRONG_AIRPORT` or `WRONG_FLIGHT` anomalies (+50 risk score).
3. **Deterministic Explainable Risk Scoring**: Scores risk 0–100 deterministically with an explicit reason breakdown e.g. `Wrong airport (+50), Missing checkpoint (+25), Activity gap (+15) = 90 (CRITICAL)`.
4. **Missed Connection Prediction**: Calculates available transfer window vs. estimated processing time (e.g. 30m available vs 55m required) to alert staff of connection failure risks.
5. **Interactive 2D Airport Digital Twin**: Node graph visualization displaying conveyor node load, queue length, capacity utilization %, bottleneck status, and live inspector drawers.
6. **Simulation Lab & What-If Disruption Engine**: 12 preset journey simulation scenarios and what-if conveyor failure modeling driven through real backend REST APIs.
7. **Tamper-Evident SHA-256 Audit Logging**: Hashes every scanner scan, incident assignment, and user action into an immutable audit chain.
8. **Atmospheric Dark Clouds Flight Hero**: Stunning animated frontend header displaying a supersonic flight navigating through storm clouds with lightning flashes and live telemetry.
9. **Airport Authority Direct Contact & Escalation**: Per-airport duty officer directory (`DEL`, `BOM`, `DXB`, `BLR`, `HYD`) with direct phone numbers, official emails, terminal desk locations, and ticketed missing-baggage escalations (`ESC-...`) logged to the audit chain.

---

## 🛠️ Technology Stack

### Backend
- **Core**: Java 17, Spring Boot 3.2.3, Spring Data JPA, Hibernate
- **Security**: Spring Security, JWT (io.jsonwebtoken), BCrypt Password Hashing, Role-Based Access Control (RBAC)
- **Database**: H2 In-Memory (Zero-config local execution) / MySQL 8.x compatible
- **Docs & Testing**: SpringDoc OpenAPI (Swagger), JUnit 5, Maven

### Frontend
- **Core**: React 18, TypeScript, Vite
- **Styling**: Tailwind CSS, Custom Glassmorphism, Dark Storm Animations
- **Charts & Icons**: Recharts, Lucide React Icons, React Router v6

---

## 👤 Role-Based Access Control (RBAC)

| Role | Access Scope | Demo Login |
| :--- | :--- | :--- |
| **PASSENGER** | View active flights, registered baggage, progress timeline, report missing bags | `passenger1` / `password123` |
| **GROUND STAFF** | Scan baggage via Scanner Simulator, investigate anomalies, resolve incidents | `staff1` / `password123` |
| **OPERATIONS MANAGER**| View 2D Digital Twin, run Simulation Lab & What-If disruptions, view bottlenecks | `opsmanager` / `password123` |
| **ADMINISTRATOR** | Manage system settings, view system health, inspect SHA-256 Audit Chain | `admin` / `password123` |

---

## ⚡ How to Run Locally

### Prerequisites
- JDK 17+ installed
- Node.js 18+ installed

### 1. Run Backend (Spring Boot API - Port 8080)
```bash
cd backend
# Using Maven Wrapper or Maven
mvn spring-boot:run
```
*The Spring Boot server starts at `http://localhost:8080` and automatically seeds initial airports (DEL, BOM, DXB), checkpoints, flights (AI302), and demo users.*
*Swagger UI is available at `http://localhost:8080/swagger-ui.html`*
*H2 Console is available at `http://localhost:8080/h2-console`*

### 2. Run Frontend (React Vite App - Port 3000)
```bash
cd frontend
npm install
npm run dev
```
*Open `http://localhost:3000` in your browser. Use the instant one-click role demo buttons on the landing page to test any role!*

---

## 🌐 Live Deployment (Vercel + Docker)

- **Frontend Live URL:** [https://frontend-three-lac-60.vercel.app](https://frontend-three-lac-60.vercel.app)
- **SPA Routing Config:** [`frontend/vercel.json`](frontend/vercel.json) rewrites client-side routes to `/index.html`.
- **Backend Container:** [`backend/Dockerfile`](backend/Dockerfile) packages the Java 17 Spring Boot API for container hosts such as Render, Railway, Fly.io, or Koyeb (set `SPRING_PROFILES_ACTIVE=prod` and `SPRING_DATASOURCE_URL` / `DATABASE_URL` for PostgreSQL via [`application-prod.yml`](backend/src/main/resources/application-prod.yml)).
- **Connecting Frontend to Hosted Backend:** Set the `VITE_API_BASE_URL` environment variable in Vercel (for example, `https://your-backend-host.example.com/api`) and redeploy.

---

## 🧪 Unit & Integration Testing
```bash
cd backend
mvn test
```
*Runs BaggageStateMachineTest verifying state rules and invalid transition rejections.*

---

## 📄 License
This project is built for technical portfolio and interview demonstration purposes.
