@echo off
setlocal enabledelayedexpansion
title LinkSnap Standalone Launcher

cd /d "%~dp0"
set "JAVA_EXE=%~dp0runtime\bin\java.exe"
set "APP_JAR=%~dp0app\linksnap.jar"

if not exist "%JAVA_EXE%" (
    for %%I in (java.exe) do set "JAVA_EXE=%%~$PATH:I"
)

if not exist "%APP_JAR%" (
    echo [ERROR] Could not find %APP_JAR%
    pause
    exit /b 1
)

if "%JAVA_EXE%"=="" (
    echo [ERROR] Bundled Java runtime not found and java.exe is not in PATH.
    pause
    exit /b 1
)

if not exist "%~dp0data" mkdir "%~dp0data"

echo.
echo ====================================================================
echo   LinkSnap Standalone Web Application
echo   Zero External Database / Zero Node.js / Zero Redis Required
echo ====================================================================
echo.
echo   Demo Admin : admin@linksnap.local / Admin@12345
echo   Demo User  : demo@linksnap.local  / User@12345
echo   Web UI     : http://localhost:8080
echo   H2 Console : http://localhost:8080/h2-console
echo   Reference  : LinkSnap_Complete_Reference.xlsx
echo.

powershell -NoProfile -Command "if ((Test-NetConnection -ComputerName 127.0.0.1 -Port 8080 -WarningAction SilentlyContinue).TcpTestSucceeded) { exit 0 } else { exit 1 }"
if %errorlevel%==0 (
    echo LinkSnap is already running on http://localhost:8080. Opening browser...
    start "" "http://localhost:8080"
    exit /b 0
)

echo Starting LinkSnap server in the background...
start "LinkSnap Server" /min cmd /c ""%JAVA_EXE%" -jar "%APP_JAR%" --spring.profiles.active=standalone"

echo Waiting for http://localhost:8080 to become ready...
set /a tries=0
:waitloop
set /a tries+=1
powershell -NoProfile -Command "try { $r = Invoke-WebRequest -Uri 'http://localhost:8080/api/v1/admin/system-config/public' -UseBasicParsing -TimeoutSec 2; if ($r.StatusCode -eq 200) { exit 0 } else { exit 1 } } catch { exit 1 }"
if %errorlevel%==0 goto ready
if %tries% GEQ 45 (
    echo [WARNING] Server took longer than expected to respond. Check data\linksnap.log.
    pause
    exit /b 1
)
timeout /t 1 /nobreak >nul
goto waitloop

:ready
echo LinkSnap is live! Opening http://localhost:8080 ...
start "" "http://localhost:8080"
echo.
echo Tip: Keep the minimized "LinkSnap Server" window open while using the app.
echo      Run Stop-LinkSnap.bat anytime to stop the server cleanly.
timeout /t 4 /nobreak >nul
exit /b 0
