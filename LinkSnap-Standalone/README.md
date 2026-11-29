# LinkSnap Standalone Package

A completely self-contained distribution of LinkSnap (`Spring Boot 4.1 + React 19 + Embedded H2 Database + Bundled JRE`).

**No PostgreSQL, no Redis, no Node.js, and no Java installation required.**

## Quick Start (One Click)

1. Double-click **`Start-LinkSnap.bat`**.
2. Wait ~5 seconds while the server initializes the embedded `./data/linksnap_db` database and opens **`http://localhost:8080`** automatically in your browser.
3. Sign in with either pre-verified account:
   - **Administrator**: `admin@linksnap.local` / `Admin@12345`
   - **Standard User**: `demo@linksnap.local` / `User@12345`
4. To stop the background server cleanly, run **`Stop-LinkSnap.bat`**.

## API Endpoints, Credentials & Excel Workbook

Open **`LinkSnap_Complete_Reference.xlsx`** inside this folder for a 7-sheet workbook covering:
1. `Overview & Setup`
2. `Credentials & Roles`
3. `All API Endpoints` (all 43 REST endpoints, methods, auth rules, JSON request/response examples)
4. `Frontend Routes` (all 17 routes & guards)
5. `DTOs & Enums`
6. `Database Schema & Config`
7. `E2E Test Cases` (22 test cases ready for QA reporting)

## Notes

- **Database Persistence**: All created links, users, and payments are stored locally in `./data/linksnap_db.*`. Delete the `./data` folder to reset back to the seeded demo dataset.
- **Offline Email OTPs**: When registering a brand-new user or using Forgot Password without SMTP, 6-digit OTP verification codes are written to **`./data/linksnap.log`** (search for `OTP code for verification is:`).
- **Database Browser**: Visit `http://localhost:8080/h2-console` with JDBC URL `jdbc:h2:file:./data/linksnap_db;MODE=PostgreSQL;DATABASE_TO_LOWER=TRUE;DEFAULT_NULL_ORDERING=HIGH`, username `sa`, and empty password.
