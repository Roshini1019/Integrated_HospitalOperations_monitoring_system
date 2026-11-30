@echo off
REM Start the frontend from the project root by double-clicking this file
cd /d "%~dp0"
echo Starting GovHealth frontend...
start "" "http://localhost:5173"
npm run dev
pause
