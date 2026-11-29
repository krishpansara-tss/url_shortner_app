# LinkSnap — Final Exam Showcase & Boot Guide

Complete commands, credentials, and live demonstration script for presenting **LinkSnap**.

---

## 1. Boot Commands

### Option A — Full Development Stack (PostgreSQL + Spring Boot + React Vite)

Run **Terminal 1 (Backend on port `8080`)**:
```powershell
$env:JAVA_HOME = "C:\Program Files\Java\jdk-25"
cd "c:\project sem 3 mca\url_shortner_app"
.\mvnw.cmd spring-boot:run
```

Run **Terminal 2 (Frontend on port `5173`)**:
```powershell
cd "c:\project sem 3 mca\url_shortner_app\frontend"
npm run dev
```

Verify PostgreSQL is running on port `5432` (Service: `postgresql-x64-18`).  
Open **`http://localhost:5173`** in Chrome.

---

### Option B — One-Click Zero-Dependency Standalone Mode (No DB / No Node / No Java Needed)

```powershell
cd "c:\project sem 3 mca\url_shortner_app\LinkSnap-Standalone"
.\Start-LinkSnap.bat
```
Opens **`http://localhost:8080`** automatically using bundled JRE + bundled UI + embedded H2 file DB (`./data/linksnap_db`).  
To stop: run `.\Stop-LinkSnap.bat`.

---

## 2. Verified Credentials

### Development Database (`url_shortener_db` — PostgreSQL `:5432`)
| Role | Email | Password | Notes |
|------|-------|----------|-------|
| **Admin** | `admin@linksnap.local` | `Admin@12345` | Full admin panel + workspace access |
| **User** | `demo@linksnap.local` | `User@12345` | Standard user workspace demo |
| **Test Admin** | `user_5eb16403@test.com` | `NewPassword@456` | Pre-existing E2E verified admin |
| **PostgreSQL** | `postgres` | `admin123` | `jdbc:postgresql://localhost:5432/url_shortener_db` |

### Standalone Bundle (`LinkSnap-Standalone` — H2 File DB)
| Role | Email | Password | Notes |
|------|-------|----------|-------|
| **Admin** | `admin@linksnap.local` | `Admin@12345` | Auto-seeded verified admin |
| **User** | `demo@linksnap.local` | `User@12345` | Auto-seeded user with active/expired/inactive URLs |
| **H2 Console** | `sa` | *(blank)* | `http://localhost:8080/h2-console` |

> **Offline Email OTP Note:** SMTP is optional. When registering a new user or resetting a password, the 6-digit OTP is printed in the backend console (`[EMAIL FALLBACK] ... OTP code for verification is: XXXXXX`).

---

## 3. Step-by-Step Live Exam Demo Flow (5–7 Minutes)

1. **Landing Page (`/`)**:
   - Show the UI design, responsive workspace preview, dark/light theme toggle, and quick URL shorten bar.
2. **Registration & OTP Verification (`/register` -> `/verify-email`)**:
   - Register a new user, point out the console OTP log, verify the 6-digit OTP, and show DB verification enforcement (unverified accounts cannot log in).
3. **Standard User Workspace (`/login` -> `/dashboard`)**:
   - Sign in as `demo@linksnap.local` / `User@12345`.
   - Show KPI strip (`Total URLs`, `Total visits`, `Active links`, `Remaining slots`).
4. **Standard URL Shortening & Real Redirect (`/urls/create` -> `/urls`)**:
   - Create a standard free URL; show remaining slots decrement by 1.
   - Click the short link (or open `/api/v1/urls/redirect/{shortCode}`) to demonstrate HTTP `302` redirect + live visit counter increment (`totalVisits` +1, `remainingVisits` -1).
5. **Custom Alias & Payment Flow (`/urls/create` -> `/payments/:id`)**:
   - Switch to **Custom Alias**, enter a long URL + alias (e.g., `mca-demo-2026`).
   - Show it reserves as `INACTIVE` and creates a `PENDING` payment (`₹100.00`).
   - Click **Pay**, confirm transaction ID (`TXN-...`) is generated and the custom URL immediately becomes `ACTIVE`.
6. **URL Detail, Quota & Renewal (`/urls/:id`)**:
   - Open URL details to show the visit quota progress bar, timeline (`Created`, `Last accessed`, `Expires at`), copy button, and `Renew visits` option for expired links.
7. **Profile Settings (`/profile`)**:
   - Show profile update, **Buy slots** purchase flow, and password change tabs.
8. **Admin Dashboard (`/login` -> `/admin`)**:
   - Sign out and sign in as `admin@linksnap.local` / `Admin@12345`.
   - Walk through:
     - `/admin`: Live revenue (`₹`), transaction count, users, system parameters, recent URLs.
     - `/admin/users`: Search users, edit user, activate/deactivate accounts.
     - `/admin/urls`: Moderate URL statuses globally (`ACTIVE`, `DISABLED`, `EXPIRED`, etc.).
     - `/admin/payments`: Filter transactions by status and inspect receipt modals.
     - `/admin/system-config`: Live update free visit limit, starter quota, renewal fee, and slot price.
9. **Mobile Responsiveness**:
   - Toggle Chrome DevTools device view (`390x844`) to show the responsive mobile topbar and slide-over navigation drawer.

---

## 4. Reference Materials

* [LinkSnap_Complete_Reference.xlsx](file:///c:/project%20sem%203%20mca/url_shortner_app/LinkSnap_Complete_Reference.xlsx) — 7-sheet Excel workbook with all 43 REST endpoints, DTO schemas, DB tables, credentials, and 22 QA test cases.
