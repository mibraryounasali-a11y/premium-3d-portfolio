@echo off
REM Premium Futuristic 3D Developer Portfolio - one-click local run (Windows)
REM Double-click this file. It starts the portfolio at http://localhost:3000
REM Do NOT open public/index.html directly - the backend (inbox, Manage) needs the server.
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js is not installed.
  echo Please install Node.js 18 or newer from https://nodejs.org/ and run this file again.
  pause
  exit /b 1
)
if not exist "node_modules\express" (
  echo First run: installing the only dependency (Express)...
  call npm install
)
start "" "http://localhost:3000"
node server.js
pause
