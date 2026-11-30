@echo off
REM Start frontend and backend in separate windows by double-clicking this file
cd /d "%~dp0"
start "GovHealth Frontend" cmd /k "cd /d "%~dp0" && npm run dev"
start "GovHealth Backend" cmd /k "cd /d "%~dp0\server" && npm run dev"
start "" "http://localhost:5173"
echo Launched both frontend and backend windows.
