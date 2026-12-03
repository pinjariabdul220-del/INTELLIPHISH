@echo off
title IntelliPhish Launcher
cd /d "%~dp0"

echo ============================================================
echo   IntelliPhish: Multi-Layer AI Phishing Defense Platform
echo ============================================================

set "PY_EXE=python"
if exist "C:\Python314\python.exe" (
    set "PY_EXE=C:\Python314\python.exe"
)

echo [1/2] Starting Backend API on http://127.0.0.1:8000 ...
start "IntelliPhish Backend" cmd /k "cd backend & %PY_EXE% run.py"

echo [2/2] Starting Frontend Web App on http://localhost:3000 ...
start "IntelliPhish Frontend" cmd /k "cd frontend & npm run dev"

echo.
echo ============================================================
echo Both servers have been launched in their own command windows!
echo.
echo Please wait 5-10 seconds for Next.js and FastAPI to boot, then open:
echo - Frontend:   http://localhost:3000
echo - API Docs:   http://localhost:8000/docs
echo.
echo Keep those two windows open while using IntelliPhish.
echo ============================================================
pause
