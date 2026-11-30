@echo off
REM Start the backend from the server folder by double-clicking this file
cd /d "%~dp0"
echo Starting GovHealth backend...
npm run dev
pause
