import os
from pathlib import Path
import openpyxl
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
from openpyxl.utils import get_column_letter

HEADER_FILL = PatternFill("solid", fgColor="1E3A8A")
SUBHEADER_FILL = PatternFill("solid", fgColor="EFF6FF")
ZEBRA_FILL = PatternFill("solid", fgColor="F8FAFC")
WHITE_FILL = PatternFill("solid", fgColor="FFFFFF")
SUCCESS_FILL = PatternFill("solid", fgColor="DCFCE7")
WARN_FILL = PatternFill("solid", fgColor="FEF9C3")
ADMIN_FILL = PatternFill("solid", fgColor="DBEAFE")

HEADER_FONT = Font(name="Calibri", size=11, bold=True, color="FFFFFF")
TITLE_FONT = Font(name="Calibri", size=15, bold=True, color="0F172A")
SUBTITLE_FONT = Font(name="Calibri", size=10, italic=True, color="475569")
BODY_FONT = Font(name="Calibri", size=10, color="0F172A")
BOLD_FONT = Font(name="Calibri", size=10, bold=True, color="0F172A")
MONO_FONT = Font(name="Consolas", size=9.5, color="1E293B")

THIN_BORDER = Border(
    left=Side(style="thin", color="CBD5E1"),
    right=Side(style="thin", color="CBD5E1"),
    top=Side(style="thin", color="CBD5E1"),
    bottom=Side(style="thin", color="CBD5E1"),
)


def style_sheet(ws, title, subtitle, headers, rows, mono_cols=(), col_widths=None):
    ws.views.sheetView[0].showGridLines = True

    ws["A1"] = title
    ws["A1"].font = TITLE_FONT
    ws["A2"] = subtitle
    ws["A2"].font = SUBTITLE_FONT

    start_row = 4
    for col_idx, heading in enumerate(headers, start=1):
        cell = ws.cell(row=start_row, column=col_idx, value=heading)
        cell.fill = HEADER_FILL
        cell.font = HEADER_FONT
        cell.border = THIN_BORDER
        cell.alignment = Alignment(horizontal="left", vertical="center", wrap_text=True)
    ws.row_dimensions[start_row].height = 24

    for r_offset, row_data in enumerate(rows, start=1):
        r = start_row + r_offset
        fill = ZEBRA_FILL if r_offset % 2 == 0 else WHITE_FILL
        for c_idx, val in enumerate(row_data, start=1):
            cell = ws.cell(row=r, column=c_idx, value=val)
            cell.fill = fill
            cell.font = MONO_FONT if c_idx in mono_cols else BODY_FONT
            cell.border = THIN_BORDER
            cell.alignment = Alignment(horizontal="left", vertical="top", wrap_text=True)

            # Semantic highlights on common method/role/status columns
            text_val = str(val) if val is not None else ""
            if text_val == "GET":
                cell.fill = PatternFill("solid", fgColor="DBEAFE")
                cell.font = Font(name="Consolas", size=9.5, bold=True, color="1D4ED8")
            elif text_val == "POST":
                cell.fill = PatternFill("solid", fgColor="DCFCE7")
                cell.font = Font(name="Consolas", size=9.5, bold=True, color="15803D")
            elif text_val in ("PUT", "PATCH"):
                cell.fill = PatternFill("solid", fgColor="FEF3C7")
                cell.font = Font(name="Consolas", size=9.5, bold=True, color="B45309")
            elif text_val == "DELETE":
                cell.fill = PatternFill("solid", fgColor="FEE2E2")
                cell.font = Font(name="Consolas", size=9.5, bold=True, color="B91C1C")
            elif text_val in ("ADMIN", "ROLE_ADMIN"):
                cell.fill = ADMIN_FILL
                cell.font = BOLD_FONT
            elif text_val in ("PUBLIC", "Ready / Pass", "Pass"):
                cell.fill = SUCCESS_FILL
                cell.font = BOLD_FONT

        ws.row_dimensions[r].height = 28

    ws.freeze_panes = f"A{start_row + 1}"
    last_col = get_column_letter(len(headers))
    ws.auto_filter.ref = f"A{start_row}:{last_col}{start_row + len(rows)}"

    for c_idx in range(1, len(headers) + 1):
        col_letter = get_column_letter(c_idx)
        if col_widths and c_idx - 1 < len(col_widths):
            ws.column_dimensions[col_letter].width = col_widths[c_idx - 1]
        else:
            max_len = len(str(headers[c_idx - 1]))
            for row_data in rows:
                if c_idx - 1 < len(row_data) and row_data[c_idx - 1] is not None:
                    lines = str(row_data[c_idx - 1]).splitlines() or [""]
                    max_len = max(max_len, max(len(line) for line in lines))
            ws.column_dimensions[col_letter].width = min(max(max_len + 4, 14), 52)


def build_workbook(output_paths):
    wb = openpyxl.Workbook()

    # 1. Overview & Setup
    ws1 = wb.active
    ws1.title = "Overview & Setup"
    overview_rows = [
        ["Application Name", "LinkSnap (URL Shortener & Link Lifecycle Manager)", "Full-stack Spring Boot 4.1 + React 19 + H2 / PostgreSQL"],
        ["One-Click Standalone Mode", "Start-LinkSnap.bat", "Uses bundled portable JRE + Spring Boot JAR + bundled React dist + embedded H2 file DB (zero external installs required)."],
        ["Web App URL (Standalone)", "http://localhost:8080", "Serves both the React UI and all REST APIs on single port 8080."],
        ["Embedded DB Console (Standalone)", "http://localhost:8080/h2-console", "JDBC URL: jdbc:h2:file:./data/linksnap_db;MODE=PostgreSQL;DATABASE_TO_LOWER=TRUE;DEFAULT_NULL_ORDERING=HIGH | User: sa | Password: (blank)"],
        ["Standalone Seeded Data", "Auto-created on first boot", "Seeds 1 Admin, 1 Demo User, 5 sample URLs (Active, Expired, Inactive), 2 Payments, and all System Config keys."],
        ["Offline OTP Logs", "./data/linksnap.log", "When registering or resetting password offline without SMTP, 6-digit OTP codes print to console and ./data/linksnap.log."],
        ["Dev Mode (PostgreSQL + Vite)", "Backend :8080 | Vite :5173 | Postgres :5432", "Run backend with default 'dev' profile (`mvnw.cmd spring-boot:run`) and frontend (`npm run dev`)."],
        ["Redis Requirement", "None (Completely Removed)", "Rate limiting (120 req/min/IP) uses thread-safe in-memory ConcurrentHashMap; no Redis server required."],
        ["JWT Token Expiry", "86400000 ms (24 hours)", "Pass `Authorization: Bearer <token>` header on protected API routes."],
        ["Stop Standalone Server", "Stop-LinkSnap.bat", "Cleanly terminates the standalone JVM listening on port 8080."],
    ]
    style_sheet(
        ws1,
        "LinkSnap — Overview & One-Click Launch Guide",
        "Zero-dependency standalone bundle reference & local development configuration.",
        ["Topic", "Value / Entry Point", "Details & Notes"],
        overview_rows,
        mono_cols=(2,),
        col_widths=[28, 42, 72],
    )

    # 2. Credentials & Roles
    ws2 = wb.create_sheet("Credentials & Roles")
    cred_rows = [
        ["Standalone App", "Administrator", "admin@linksnap.local", "Admin@12345", "ADMIN", "ACTIVE", "Yes", "50 slots", "Full access: Admin Dashboard, Manage Users, Manage URLs, Transactions, System Config + Workspace."],
        ["Standalone App", "Standard User", "demo@linksnap.local", "User@12345", "USER", "ACTIVE", "Yes", "10 slots", "Pre-seeded with docs-guide (ACTIVE), react-ui (ACTIVE), expired-link (EXPIRED), custom-promo (INACTIVE)."],
        ["H2 Database (Standalone)", "Embedded DB Admin", "sa", "(leave blank)", "DB_ADMIN", "ACTIVE", "N/A", "N/A", "URL: http://localhost:8080/h2-console | JDBC: jdbc:h2:file:./data/linksnap_db;MODE=PostgreSQL;DATABASE_TO_LOWER=TRUE;DEFAULT_NULL_ORDERING=HIGH"],
        ["Dev Environment (Postgres)", "Dev DB Superuser", "postgres", "admin123", "POSTGRES", "ACTIVE", "N/A", "N/A", "PostgreSQL local dev DB: jdbc:postgresql://localhost:5432/url_shortener_db"],
        ["Dev Environment (Postgres)", "Tested Admin Account", "user_5eb16403@test.com", "NewPassword@456", "ADMIN", "ACTIVE", "Yes", "Variable", "Dev test admin created during API/UI verification against PostgreSQL."],
        ["JWT Configuration", "Token Signing Default", "HS384 / JJWT", "404E635266556A586E3272357538782F413F4428472B4B6250645367566B5970", "SYSTEM", "ACTIVE", "N/A", "N/A", "Override via JWT_SECRET and JWT_EXPIRATION env vars."],
        ["SMTP / Cloudinary (Optional)", "Fallback Mode", "localhost:1025 / demo", "No credentials needed", "OPTIONAL", "FALLBACK", "N/A", "N/A", "SMTP falls back to console/file OTP logging; Cloudinary only needed for profile picture uploads."],
    ]
    style_sheet(
        ws2,
        "LinkSnap — All Credentials, Database Access & Roles",
        "Use the Standalone accounts right after double-clicking Start-LinkSnap.bat.",
        ["Environment", "Account Label", "Username / Email", "Password / Secret", "Role", "Status", "Verified", "Quota", "Notes / Connection String"],
        cred_rows,
        mono_cols=(3, 4),
        col_widths=[24, 20, 26, 36, 12, 12, 10, 12, 62],
    )

    # 3. All API Endpoints (43 endpoints)
    ws3 = wb.create_sheet("All API Endpoints")
    endpoints = [
        ["1", "Auth", "POST", "/api/v1/auth/register", "http://localhost:8080/api/v1/auth/register", "AuthController.register", "No", "PUBLIC", "Content-Type: application/json", "-", '{"name": "Alex", "email": "alex@example.com", "password": "Password@123"}', "201 Created | LoginResponseDto (token=null until verified & logged in)", "Sends 6-digit OTP to email / logs OTP in standalone. Assigns FREE_URL_QUOTA_PER_USER slots."],
        ["2", "Auth", "POST", "/api/v1/auth/verify-email", "http://localhost:8080/api/v1/auth/verify-email", "AuthController.verifyEmail", "No", "PUBLIC", "Content-Type: application/json", "-", '{"email": "alex@example.com", "otpCode": "123456"}', "200 OK | {\"message\": \"Email verified successfully\"}", "OTP valid for 2 minutes; marks user.verified = true."],
        ["3", "Auth", "POST", "/api/v1/auth/resend-verification-otp", "http://localhost:8080/api/v1/auth/resend-verification-otp", "AuthController.resendVerificationOtp", "No", "PUBLIC", "Content-Type: application/json", "-", '{"email": "alex@example.com"}', "200 OK | {\"message\": \"Verification OTP sent successfully\"}", "Max 3 OTP attempts per 5 minutes."],
        ["4", "Auth", "POST", "/api/v1/auth/login", "http://localhost:8080/api/v1/auth/login", "AuthController.login", "No", "PUBLIC", "Content-Type: application/json", "-", '{"email": "demo@linksnap.local", "password": "User@12345"}', "200 OK | LoginResponseDto (token, userId, name, email, verified, role)", "Requires verified=true & status=ACTIVE."],
        ["5", "Auth", "POST", "/api/v1/auth/logout", "http://localhost:8080/api/v1/auth/logout", "AuthController.logout", "Yes", "USER / ADMIN", "Authorization: Bearer <jwt>", "-", "-", "200 OK | {\"message\": \"Logged out successfully\"}", "Adds JWT to blacklisted_token table."],
        ["6", "Auth", "POST", "/api/v1/auth/logout-all", "http://localhost:8080/api/v1/auth/logout-all", "AuthController.logoutAll", "Yes", "USER / ADMIN", "Authorization: Bearer <jwt>", "-", "-", "200 OK | {\"message\": \"Logged out from all devices successfully\"}", "Clears user entries in blacklisted_token."],
        ["7", "Auth", "POST", "/api/v1/auth/forgot-password", "http://localhost:8080/api/v1/auth/forgot-password", "AuthController.forgotPassword", "No", "PUBLIC", "Content-Type: application/json", "-", '{"email": "demo@linksnap.local"}', "200 OK | {\"message\": \"Password reset OTP sent to your email\"}", "Generates & logs OTP code for active user."],
        ["8", "Auth", "POST", "/api/v1/auth/reset-password", "http://localhost:8080/api/v1/auth/reset-password", "AuthController.resetPassword", "No", "PUBLIC", "Content-Type: application/json", "-", '{"email": "demo@linksnap.local", "otpCode": "123456", "newPassword": "NewPassword@123"}', "200 OK | {\"message\": \"Password reset successfully\"}", "Password min 6 chars."],
        ["9", "User Profile", "GET", "/api/v1/users/me", "http://localhost:8080/api/v1/users/me", "UserController.getMyProfile", "Yes", "USER / ADMIN", "Authorization: Bearer <jwt>", "-", "-", "200 OK | UserResponseDto", "Returns userId, name, email, role, status, remainingUrlSlots, verified, profilePicturePath."],
        ["10", "User Profile", "PUT", "/api/v1/users/me", "http://localhost:8080/api/v1/users/me", "UserController.updateMyProfile", "Yes", "USER / ADMIN", "Authorization: Bearer <jwt>, JSON", "-", '{"name": "Demo Updated", "email": "demo@linksnap.local", "profilePicturePath": null}', "200 OK | UserResponseDto", "Updates current user's name/email/avatar path."],
        ["11", "User Profile", "PUT", "/api/v1/users/me/password", "http://localhost:8080/api/v1/users/me/password", "UserController.changeMyPassword", "Yes", "USER / ADMIN", "Authorization: Bearer <jwt>, JSON", "-", '{"oldPassword": "User@12345", "newPassword": "NewUser@123"}', "200 OK | (empty body)", "Verifies oldPassword against BCrypt hash."],
        ["12", "User Profile", "GET", "/api/v1/users/me/usage", "http://localhost:8080/api/v1/users/me/usage", "UserController.getMyUsage", "Yes", "USER / ADMIN", "Authorization: Bearer <jwt>", "-", "-", "200 OK | UserUsageResponseDto", "Returns remainingUrlSlots, totalUrlsCreated, totalUrlVisits, activeUrlsCount."],
        ["13", "User Profile", "POST", "/api/v1/users/me/profile-picture", "http://localhost:8080/api/v1/users/me/profile-picture", "UserController.uploadProfilePicture", "Yes", "USER / ADMIN", "Authorization: Bearer <jwt>, multipart/form-data", "form field: image", "(multipart binary image: jpg/jpeg/png/gif/webp, 1KB-5MB)", "201 Created | {\"message\": \"...\", \"imageUrl\": \"...\"}", "Validates magic bytes & extension; uploads to Cloudinary (needs valid Cloudinary env vars)."],
        ["14", "User Profile", "GET", "/api/v1/users/profile-picture", "http://localhost:8080/api/v1/users/profile-picture", "UserController.getProfilePicture", "Yes", "USER / ADMIN", "Authorization: Bearer <jwt>", "-", "-", "200 OK | {\"imageUrl\": \"...\"}", "Returns current user's profilePicturePath."],
        ["15", "User Profile", "DELETE", "/api/v1/users/me/profile-picture", "http://localhost:8080/api/v1/users/me/profile-picture", "UserController.deleteProfilePicture", "Yes", "USER / ADMIN", "Authorization: Bearer <jwt>", "-", "-", "204 No Content", "Removes avatar from user record & Cloudinary."],
        ["16", "URLs", "POST", "/api/v1/urls", "http://localhost:8080/api/v1/urls", "UrlController.generateShortUrl", "Yes", "USER / ADMIN", "Authorization: Bearer <jwt>, JSON", "-", '{"longUrl": "https://spring.io/guides"}', "201 Created | UrlResponseDto", "Consumes 1 remainingUrlSlot; sets visitLimit=MAX_VISITS_PER_FREE_URL & 1 year expiry."],
        ["17", "URLs", "GET", "/api/v1/urls/redirect/{shortCode}", "http://localhost:8080/api/v1/urls/redirect/docs-guide", "UrlController.redirect", "No", "PUBLIC", "-", "Path: shortCode", "-", "302 Found | Location: <longUrl>", "Increments totalVisits, decrements remainingVisits, transitions to EXPIRED at 0 remaining."],
        ["18", "URLs", "POST", "/api/v1/urls/custom", "http://localhost:8080/api/v1/urls/custom", "UrlController.createCustomUrl", "Yes", "USER / ADMIN", "Authorization: Bearer <jwt>, JSON", "-", '{"longUrl": "https://example.com/offer", "alias": "spring-offer"}', "201 Created | PaymentResponseDto (PENDING)", "Reserves INACTIVE URL and initiates CUSTOM_ALIAS payment (₹100 default)."],
        ["19", "URLs", "GET", "/api/v1/urls", "http://localhost:8080/api/v1/urls?page=0&size=5", "UrlController.getUserUrls", "Yes", "USER / ADMIN", "Authorization: Bearer <jwt>", "Query: page=0, size=5", "-", "200 OK | PageResponse<UrlResponseDto>", "Paginated list of authenticated user's URLs."],
        ["20", "URLs", "GET", "/api/v1/urls/{id}", "http://localhost:8080/api/v1/urls/1", "UrlController.getUrlById", "Yes", "USER / ADMIN", "Authorization: Bearer <jwt>", "Path: id (urlId)", "-", "200 OK | UrlResponseDto", "Returns URL details if owned by authenticated user."],
        ["21", "URLs", "DELETE", "/api/v1/urls/delete/{id}", "http://localhost:8080/api/v1/urls/delete/1", "UrlController.deleteUrl", "Yes", "USER / ADMIN", "Authorization: Bearer <jwt>", "Path: id (urlId)", "-", "204 No Content", "Soft-deletes URL (status=DELETED, sets deletedAt)."],
        ["22", "URLs", "PATCH", "/api/v1/urls/active/{id}", "http://localhost:8080/api/v1/urls/active/1", "UrlController.activeUrl", "Yes", "USER / ADMIN", "Authorization: Bearer <jwt>", "Path: id (urlId)", "-", "204 No Content", "Activates an INACTIVE URL and refreshes expiresAt if expired."],
        ["23", "URLs", "POST", "/api/v1/urls/{id}/renew", "http://localhost:8080/api/v1/urls/3/renew", "UrlController.renewUrl", "Yes", "USER / ADMIN", "Authorization: Bearer <jwt>", "Path: id (urlId)", "-", "201 Created | PaymentResponseDto (URL_RENEWAL)", "Creates PENDING renewal bill; processing grants +RENEWAL_VISITS_GRANTED & sets ACTIVE."],
        ["24", "Payments", "POST", "/api/v1/payments", "http://localhost:8080/api/v1/payments", "PaymentController.initiatePayment", "Yes", "USER / ADMIN", "Authorization: Bearer <jwt>, JSON", "-", '{"paymentType": "URL_SLOT_PURCHASE", "urlId": null}', "201 Created | PaymentResponseDto (PENDING)", "PaymentTypes: URL_SLOT_PURCHASE, URL_RENEWAL, CUSTOM_ALIAS."],
        ["25", "Payments", "GET", "/api/v1/payments", "http://localhost:8080/api/v1/payments?page=0&size=5", "PaymentController.getUserPayments", "Yes", "USER / ADMIN", "Authorization: Bearer <jwt>", "Query: page=0, size=5", "-", "200 OK | PageResponse<PaymentResponseDto>", "Paginated billing history for current user."],
        ["26", "Payments", "GET", "/api/v1/payments/{id}", "http://localhost:8080/api/v1/payments/1", "PaymentController.getPaymentById", "Yes", "USER / ADMIN", "Authorization: Bearer <jwt>", "Path: id (paymentId)", "-", "200 OK | PaymentResponseDto", "Returns payment record if owned by current user."],
        ["27", "Payments", "POST", "/api/v1/payments/{id}/process", "http://localhost:8080/api/v1/payments/2/process", "PaymentController.processPayment", "Yes", "USER / ADMIN", "Authorization: Bearer <jwt>", "Path: id (paymentId)", "-", "200 OK | PaymentResponseDto (SUCCESS)", "Generates TXN-UUID, activates URL / adds renewal visits / adds +1 slot."],
        ["28", "Payments", "POST", "/api/v1/payments/{id}/cancel", "http://localhost:8080/api/v1/payments/2/cancel", "PaymentController.cancelPayment", "Yes", "USER / ADMIN", "Authorization: Bearer <jwt>", "Path: id (paymentId)", "-", "200 OK | PaymentResponseDto (CANCELLED)", "Only PENDING payments can be cancelled."],
        ["29", "Payments", "GET", "/api/v1/payments/{id}/receipt", "http://localhost:8080/api/v1/payments/1/receipt", "PaymentController.getPaymentReceipt", "Yes", "USER / ADMIN", "Authorization: Bearer <jwt>", "Path: id (paymentId)", "-", "200 OK | PaymentResponseDto", "Returns transaction receipt data for owner."],
        ["30", "Admin Users", "GET", "/api/v1/admin/users", "http://localhost:8080/api/v1/admin/users", "AdminUserController.getAllUsers", "Yes", "ADMIN", "Authorization: Bearer <admin_jwt>", "-", "-", "200 OK | List<UserResponseDto>", "Lists all users in system."],
        ["31", "Admin Users", "GET", "/api/v1/admin/users/{id}", "http://localhost:8080/api/v1/admin/users/2", "AdminUserController.getUserById", "Yes", "ADMIN", "Authorization: Bearer <admin_jwt>", "Path: id (userId)", "-", "200 OK | UserResponseDto", "Fetch single user details."],
        ["32", "Admin Users", "PUT", "/api/v1/admin/users/{id}", "http://localhost:8080/api/v1/admin/users/2", "AdminUserController.updateUser", "Yes", "ADMIN", "Authorization: Bearer <admin_jwt>, JSON", "Path: id (userId)", '{"name": "Demo User", "email": "demo@linksnap.local", "password": "OptionalNewPwd"}', "200 OK | UserResponseDto", "Password optional; blank password preserves current hash."],
        ["33", "Admin Users", "DELETE", "/api/v1/admin/users/delete/{id}", "http://localhost:8080/api/v1/admin/users/delete/2", "AdminUserController.deleteUser", "Yes", "ADMIN", "Authorization: Bearer <admin_jwt>", "Path: id (userId)", "-", "204 No Content", "Deactivates user (status=INACTIVE)."],
        ["34", "Admin Users", "PATCH", "/api/v1/admin/users/active/{id}", "http://localhost:8080/api/v1/admin/users/active/2", "AdminUserController.activateUser", "Yes", "ADMIN", "Authorization: Bearer <admin_jwt>", "Path: id (userId)", "-", "204 No Content", "Reactivates user (status=ACTIVE)."],
        ["35", "Admin URLs", "GET", "/api/v1/admin/urls", "http://localhost:8080/api/v1/admin/urls?page=0&size=10", "AdminUrlController.getAllUrls", "Yes", "ADMIN", "Authorization: Bearer <admin_jwt>", "Query: page=0, size=10", "-", "200 OK | PageResponse<UrlResponseDto>", "Lists all URLs across all users."],
        ["36", "Admin URLs", "GET", "/api/v1/admin/urls/{id}", "http://localhost:8080/api/v1/admin/urls/1", "AdminUrlController.getUrlById", "Yes", "ADMIN", "Authorization: Bearer <admin_jwt>", "Path: id (urlId)", "-", "200 OK | UrlResponseDto", "Inspect any URL record."],
        ["37", "Admin URLs", "PATCH", "/api/v1/admin/urls/{id}/status", "http://localhost:8080/api/v1/admin/urls/1/status?status=DISABLED", "AdminUrlController.updateUrlStatus", "Yes", "ADMIN", "Authorization: Bearer <admin_jwt>", "Path: id | Query: status (UrlStatus)", "-", "200 OK | UrlResponseDto", "Valid statuses: ACTIVE, INACTIVE, EXPIRED, DISABLED, DELETED."],
        ["38", "Admin Payments", "GET", "/api/v1/admin/payments", "http://localhost:8080/api/v1/admin/payments?page=0&size=10", "AdminPaymentController.getAllPayments", "Yes", "ADMIN", "Authorization: Bearer <admin_jwt>", "Query: status (optional), page=0, size=10", "-", "200 OK | PageResponse<PaymentResponseDto>", "Filter all payments by PaymentStatus."],
        ["39", "Admin Payments", "GET", "/api/v1/admin/payments/stats", "http://localhost:8080/api/v1/admin/payments/stats", "AdminPaymentController.getPaymentStats", "Yes", "ADMIN", "Authorization: Bearer <admin_jwt>", "-", "-", "200 OK | Map (totalRevenue, totalPayments, counts)", "Aggregates revenue & transaction counts across system."],
        ["40", "Admin Payments", "GET", "/api/v1/admin/payments/{id}", "http://localhost:8080/api/v1/admin/payments/1", "AdminPaymentController.getPaymentById", "Yes", "ADMIN", "Authorization: Bearer <admin_jwt>", "Path: id (paymentId)", "-", "200 OK | PaymentResponseDto", "Inspect any payment transaction."],
        ["41", "System Config", "GET", "/api/v1/admin/system-config", "http://localhost:8080/api/v1/admin/system-config", "SystemConfigController.getSystemConfiguration", "Yes", "ADMIN", "Authorization: Bearer <admin_jwt>", "-", "-", "200 OK | SystemConfigResponseDto", "Returns all 5 admin config numbers."],
        ["42", "System Config", "GET", "/api/v1/admin/system-config/public", "http://localhost:8080/api/v1/admin/system-config/public", "SystemConfigController.getPublicSystemConfiguration", "No", "PUBLIC", "-", "-", "-", "200 OK | SystemConfigUserResponseDto", "Publicly readable quota & pricing info used by frontend."],
        ["43", "System Config", "PUT", "/api/v1/admin/system-config", "http://localhost:8080/api/v1/admin/system-config", "SystemConfigController.updateSystemConfiguration", "Yes", "ADMIN", "Authorization: Bearer <admin_jwt>, JSON", "-", '{"maxVisitsPerFreeUrl":150,"renewalFee":60,"renewalVisitsGranted":600,"freeUrlQuotaPerUser":15,"pricePerAdditionalSlot":25}', "200 OK | SystemConfigResponseDto", "Validates min >=1 for maxVisitsPerFreeUrl & renewalVisitsGranted; >=0 for fees/quota."],
    ]
    style_sheet(
        ws3,
        "LinkSnap — Complete API Endpoints Reference (43 Endpoints)",
        "Base URL (Standalone & Dev Backend): http://localhost:8080",
        ["#", "Module", "Method", "Endpoint Path", "Full Example URL", "Controller Method", "Auth?", "Role", "Headers", "Path / Query Params", "Request Body (JSON)", "Response Status & DTO", "Notes & Business Rules"],
        endpoints,
        mono_cols=(3, 4, 5, 6, 9, 10, 11),
        col_widths=[6, 15, 10, 34, 48, 34, 8, 13, 28, 24, 44, 34, 44],
    )

    # 4. Frontend Routes
    ws4 = wb.create_sheet("Frontend Routes")
    routes = [
        ["/", "LandingPage", "Public", "URL shortener preview, quick shorten redirect, capabilities, theme toggle", "Navigate to /urls/create or /register"],
        ["/login", "LoginPage", "PublicRoute (redirects if signed in)", "Email + password login with JWT storage", "POST /api/v1/auth/login"],
        ["/register", "RegisterPage", "PublicRoute (redirects if signed in)", "Account registration & OTP dispatch", "POST /api/v1/auth/register"],
        ["/verify-email", "VerifyEmailPage", "Public", "6-digit OTP verification + 60s resend timer", "POST /api/v1/auth/verify-email, /resend-verification-otp"],
        ["/forgot-password", "ForgotPasswordPage", "Public", "Two-step reset OTP + new password flow", "POST /api/v1/auth/forgot-password, /reset-password"],
        ["/dashboard", "DashboardPage", "ProtectedRoute", "KPI strip (URLs, visits, active, slots), recent URLs, Buy Slots", "GET /api/v1/users/me/usage, /api/v1/urls, POST /api/v1/payments"],
        ["/urls", "UrlsPage", "ProtectedRoute", "Paginated URL list, copy redirect, renew, activate, delete", "GET /api/v1/urls, DELETE /api/v1/urls/delete/{id}, PATCH /active/{id}"],
        ["/urls/create", "CreateUrlPage", "ProtectedRoute", "Standard free link OR paid custom alias creation", "GET /api/v1/admin/system-config/public, POST /api/v1/urls, /custom"],
        ["/urls/:id", "UrlDetailPage", "ProtectedRoute", "Quota progress bar, visit counters, timeline, renew/activate/delete", "GET /api/v1/urls/{id}, POST /{id}/renew, DELETE /delete/{id}"],
        ["/payments", "PaymentsPage", "ProtectedRoute", "Paginated transaction table & Pay Now links", "GET /api/v1/payments"],
        ["/payments/:id", "PaymentDetailPage", "ProtectedRoute", "Review charge, Process payment, or Cancel pending payment", "GET /api/v1/payments/{id}, POST /{id}/process, /{id}/cancel"],
        ["/profile", "ProfilePage", "ProtectedRoute", "Edit name/email, Buy Slots, change password, upload/delete avatar", "GET/PUT /api/v1/users/me, PUT /me/password, POST/DELETE /me/profile-picture"],
        ["/admin", "AdminDashboardPage", "ProtectedRoute (adminOnly)", "Revenue & system KPIs, recent users, active config, recent URLs", "GET /api/v1/admin/users, /urls, /system-config, /payments/stats"],
        ["/admin/users", "AdminUsersPage", "ProtectedRoute (adminOnly)", "Search users, edit profile/password, activate/deactivate accounts", "GET/PUT /api/v1/admin/users, PATCH /active/{id}, DELETE /delete/{id}"],
        ["/admin/urls", "AdminUrlsPage", "ProtectedRoute (adminOnly)", "All system URLs paginated + inline UrlStatus moderation dropdown", "GET /api/v1/admin/urls, PATCH /api/v1/admin/urls/{id}/status"],
        ["/admin/payments", "AdminPaymentsPage", "ProtectedRoute (adminOnly)", "Revenue stats, status filters, search, transaction inspection modal", "GET /api/v1/admin/payments, /api/v1/admin/payments/stats"],
        ["/admin/system-config", "AdminSystemConfigPage", "ProtectedRoute (adminOnly)", "Update global limits, quotas, renewal & slot pricing", "GET/PUT /api/v1/admin/system-config"],
    ]
    style_sheet(
        ws4,
        "LinkSnap — Frontend React Routes & Access Matrix",
        "All routes work both via Vite (:5173) and directly inside the single-port Spring Boot bundle (:8080 via SpaFallbackController).",
        ["Route Path", "Page Component", "Route Guard", "Features", "Primary API Endpoints Used"],
        routes,
        mono_cols=(1, 2, 5),
        col_widths=[22, 26, 28, 52, 56],
    )

    # 5. DTOs & Enums
    ws5 = wb.create_sheet("DTOs & Enums")
    dtos = [
        ["Request DTO", "UserRequestDto", "name (String), email (String), password (String)", "@NotBlank, valid email regex, password min 6 chars"],
        ["Request DTO", "LoginRequestDto", "email (String), password (String)", "@NotBlank, @Email"],
        ["Request DTO", "VerifyEmailRequestDto", "email (String), otpCode (String)", "@NotBlank on both"],
        ["Request DTO", "ForgotPasswordRequestDto", "email (String)", "@NotBlank, @Email"],
        ["Request DTO", "ResetPasswordRequestDto", "email (String), otpCode (String), newPassword (String)", "@NotBlank, newPassword min 6 chars"],
        ["Request DTO", "UrlRequestDto", "longUrl (String)", "@NotBlank, @URL"],
        ["Request DTO", "CustomUrlRequestDto", "longUrl (String), alias (String)", "@URL on longUrl; alias 3-50 chars matching ^[a-zA-Z0-9\\-_]+$"],
        ["Request DTO", "PaymentRequestDto", "userId (Long - ignored, uses auth user), urlId (Long), paymentType (PaymentType)", "paymentType: URL_RENEWAL | URL_SLOT_PURCHASE | CUSTOM_ALIAS"],
        ["Request DTO", "SystemConfigRequestDto", "maxVisitsPerFreeUrl (Int), renewalFee (Double), renewalVisitsGranted (Int), freeUrlQuotaPerUser (Int), pricePerAdditionalSlot (Double)", "maxVisits >= 1, renewalVisitsGranted >= 1, fees/quota >= 0"],
        ["Request DTO", "UserUpdateRequestDto", "name (String), email (String), password (String optional)", "Blank password skipped in update"],
        ["Request DTO", "UserMeUpdateRequestDto", "name (String), email (String), profilePicturePath (String)", "@Email on email"],
        ["Request DTO", "PasswordChangeRequestDto", "oldPassword (String), newPassword (String)", "@NotBlank, newPassword min 6 chars"],
        ["Response DTO", "LoginResponseDto", "token, userId, name, email, verified (boolean), role (UserTypes)", "Returned by /register (no token) and /login (JWT token)"],
        ["Response DTO", "UserResponseDto", "userId, name, email, role, status, remainingUrlSlots, verified (isVerified serialized as verified), profilePicturePath, createdAt, updatedAt", "Jackson omits 'is' prefix on boolean isVerified -> 'verified'"],
        ["Response DTO", "UrlResponseDto", "urlId, shortUrl, longUrl, urlStatus, visitLimit, remainingVisits, totalVisits, userId, createdAt, expiresAt, lastAccessedAt", "shortUrl holds shortCode / custom alias"],
        ["Response DTO", "PaymentResponseDto", "paymentId, transactionId, amount, paymentType, paymentStatus, userId, urlId, createdAt, completedAt", "TXN-<UUID> generated upon SUCCESS"],
        ["Response DTO", "UserUsageResponseDto", "userId, email, remainingUrlSlots, totalUrlsCreated, totalUrlVisits, activeUrlsCount", "Powers user dashboard KPIs"],
        ["Enum", "UserTypes", "ADMIN, USER", "Spring Security grants ROLE_ADMIN or ROLE_USER"],
        ["Enum", "UserStatus", "ACTIVE, INACTIVE", "INACTIVE accounts blocked from login/operations"],
        ["Enum", "UrlStatus", "ACTIVE, INACTIVE, EXPIRED, DISABLED, DELETED", "Exhausted visits -> EXPIRED; deleted -> DELETED"],
        ["Enum", "PaymentType", "URL_RENEWAL, URL_SLOT_PURCHASE, CUSTOM_ALIAS", "Determines price key & fulfillment benefit"],
        ["Enum", "PaymentStatus", "PENDING, SUCCESS, CANCELLED, FAILED", "Stale PENDING payments cleaned by scheduler"],
    ]
    style_sheet(
        ws5,
        "LinkSnap — DTO Payloads, Validation Rules & Enums",
        "Exact JSON property names expected and returned by the backend REST controllers.",
        ["Category", "Type Name", "Fields / Values", "Validation Rules & Behavior Notes"],
        dtos,
        mono_cols=(2, 3),
        col_widths=[16, 26, 62, 54],
    )

    # 6. Database Schema & System Config
    ws6 = wb.create_sheet("Database Schema & Config")
    schema_rows = [
        ["Table", "users", "user_id (PK), name, email (UNIQUE), hashed_password, profile_picture_path, role, status, remaining_url_slots, is_verified, created_at, updated_at, deleted_at", "Note: @PrePersist forces is_verified=false on insert."],
        ["Table", "urls", "url_id (PK), short_url (UNIQUE), long_url (2048), url_status, visit_limit, remaining_visits, total_visits, user_id (FK->users), created_at, updated_at, last_accessed_at, deleted_at, expires_at", "Multiple users can shorten identical long_url values independently."],
        ["Table", "payments", "payment_id (PK), amount, transaction_id (UNIQUE), payment_type, payment_status, user_id (FK->users), url_id (FK->urls nullable), created_at, completed_at", "url_id is null for URL_SLOT_PURCHASE."],
        ["Table", "system_configs", "config_id (PK), config_key (UNIQUE), config_value, description, created_at, updated_at", "Stores runtime-editable pricing and quotas."],
        ["Table", "otps", "id (PK), email, verification_code, created_at, expiry_time, is_used", "OTPs expire after 2 minutes; max 3 requests per 5 mins."],
        ["Table", "blacklisted_token", "token_id (PK), token_hash (UNIQUE), expires_at, blacklisted_at, user_id (FK->users)", "Tracks logged-out JWT tokens."],
        ["Config Key", "MAX_VISITS_PER_FREE_URL", "Fallback Default: 105", "Maximum redirects allowed on newly created URLs."],
        ["Config Key", "FREE_URL_QUOTA_PER_USER", "Fallback Default: 10", "Initial free URL slots assigned on registration."],
        ["Config Key", "RENEWAL_FEE", "Fallback Default: 50.0", "Amount (INR) charged for URL_RENEWAL."],
        ["Config Key", "RENEWAL_VISITS_GRANTED", "Fallback Default: 500", "Visits added + link reactivated upon URL_RENEWAL payment success."],
        ["Config Key", "PRICE_PER_ADDITIONAL_SLOT", "Fallback Default: 20.0", "Amount (INR) charged for URL_SLOT_PURCHASE (+1 slot)."],
        ["Config Key", "PRICE_CUSTOM_ALIAS", "Fallback Default: 100.0", "Amount (INR) charged when reserving a custom alias."],
    ]
    style_sheet(
        ws6,
        "LinkSnap — Database Schema & System Config Keys",
        "PostgreSQL (dev) & H2 PostgreSQL-compatibility mode (standalone) use identical JPA entity mappings.",
        ["Kind", "Table / Key Name", "Columns / Default Value", "Constraints & Notes"],
        schema_rows,
        mono_cols=(2, 3),
        col_widths=[14, 28, 72, 48],
    )

    # 7. QA Test Cases
    ws7 = wb.create_sheet("E2E Test Cases")
    tests = [
        ["TC-01", "Public Config", "GET /api/v1/admin/system-config/public", "PUBLIC", "No auth", "200 OK with quotas & fees", "High", "Ready / Pass"],
        ["TC-02", "User Registration", "POST /api/v1/auth/register", "PUBLIC", "Unique email + >=6 char password", "201 Created, verified=false, OTP generated", "High", "Ready / Pass"],
        ["TC-03", "Email Verification", "POST /api/v1/auth/verify-email", "PUBLIC", "Email + 6-digit OTP from log/DB", "200 OK, user verified=true", "High", "Ready / Pass"],
        ["TC-04", "Login JWT", "POST /api/v1/auth/login", "PUBLIC", "demo@linksnap.local / User@12345", "200 OK with Bearer JWT & role=USER", "Critical", "Ready / Pass"],
        ["TC-05", "Admin Login", "POST /api/v1/auth/login", "PUBLIC", "admin@linksnap.local / Admin@12345", "200 OK with Bearer JWT & role=ADMIN", "Critical", "Ready / Pass"],
        ["TC-06", "Auth Guard Protection", "GET /api/v1/users/me", "PUBLIC", "No Authorization header", "401 Unauthorized", "High", "Ready / Pass"],
        ["TC-07", "Role Guard Protection", "GET /api/v1/admin/users", "USER", "USER token on admin route", "403 Forbidden", "High", "Ready / Pass"],
        ["TC-08", "Profile & Usage Read", "GET /api/v1/users/me/usage", "USER", "Authenticated user token", "200 OK with accurate URL counts & slots", "Medium", "Ready / Pass"],
        ["TC-09", "Profile Update", "PUT /api/v1/users/me", "USER", "Updated display name", "200 OK persisted in DB", "Medium", "Ready / Pass"],
        ["TC-10", "Standard Short URL", "POST /api/v1/urls", "USER", '{"longUrl": "https://example.org"}', "201 Created, shortUrl code, slots -1", "Critical", "Ready / Pass"],
        ["TC-11", "Public Redirect & Tracking", "GET /api/v1/urls/redirect/{code}", "PUBLIC", "Active shortCode (e.g. docs-guide)", "302 Found to longUrl; visits +1, remaining -1", "Critical", "Ready / Pass"],
        ["TC-12", "Custom Alias Reserve", "POST /api/v1/urls/custom", "USER", '{"longUrl":"...","alias":"my-alias"}', "201 Created Payment PENDING, URL INACTIVE", "High", "Ready / Pass"],
        ["TC-13", "Process Custom Alias Payment", "POST /api/v1/payments/{id}/process", "USER", "PENDING CUSTOM_ALIAS paymentId", "200 OK SUCCESS, TXN-UUID set, URL becomes ACTIVE", "Critical", "Ready / Pass"],
        ["TC-14", "Renew Expired URL", "POST /api/v1/urls/{id}/renew -> process", "USER", "Seeded expired-link URL", "Payment SUCCESS grants +500 visits & sets ACTIVE", "High", "Ready / Pass"],
        ["TC-15", "Buy Additional URL Slot", "POST /api/v1/payments (URL_SLOT_PURCHASE)", "USER", "Initiate & process payment", "User remainingUrlSlots incremented by +1", "Medium", "Ready / Pass"],
        ["TC-16", "Cancel Pending Payment", "POST /api/v1/payments/{id}/cancel", "USER", "PENDING paymentId", "Payment transitions to CANCELLED", "Medium", "Ready / Pass"],
        ["TC-17", "Delete Short URL", "DELETE /api/v1/urls/delete/{id}", "USER", "Owned urlId", "204 No Content, status=DELETED", "Medium", "Ready / Pass"],
        ["TC-18", "Admin User Management", "GET / PUT / PATCH / DELETE /api/v1/admin/users", "ADMIN", "Admin JWT token", "Lists, edits, deactivates & reactivates users", "High", "Ready / Pass"],
        ["TC-19", "Admin URL Moderation", "PATCH /api/v1/admin/urls/{id}/status", "ADMIN", "status=DISABLED or ACTIVE", "200 OK updates URL status globally", "High", "Ready / Pass"],
        ["TC-20", "Admin Payment Stats", "GET /api/v1/admin/payments/stats", "ADMIN", "Admin JWT token", "200 OK totalRevenue & counts", "Medium", "Ready / Pass"],
        ["TC-21", "Admin Config Update", "PUT /api/v1/admin/system-config", "ADMIN", "Updated limits & pricing", "200 OK persisted & reflected immediately", "High", "Ready / Pass"],
        ["TC-22", "Logout & Token Blacklist", "POST /api/v1/auth/logout", "USER", "Valid Bearer token", "200 OK; subsequent call with same token rejected", "High", "Ready / Pass"],
    ]
    style_sheet(
        ws7,
        "LinkSnap — End-to-End QA Test Cases",
        "Covers every user & admin module for project testing and reporting.",
        ["Test ID", "Feature Area", "Endpoint / Flow", "Actor", "Input / Precondition", "Expected Result", "Priority", "Status"],
        tests,
        mono_cols=(1, 3),
        col_widths=[10, 24, 36, 10, 34, 44, 10, 14],
    )

    for out in output_paths:
        out_path = Path(out)
        out_path.parent.mkdir(parents=True, exist_ok=True)
        wb.save(out_path)
        print(f"Saved Excel workbook: {out_path}")


if __name__ == "__main__":
    root = Path(r"c:\project sem 3 mca\url_shortner_app")
    build_workbook([
        root / "LinkSnap_Complete_Reference.xlsx",
        root / "LinkSnap-Standalone" / "LinkSnap_Complete_Reference.xlsx",
    ])
