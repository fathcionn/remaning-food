@echo off
chcp 65001 >nul
title Kurtar - Website
cd /d "%~dp0"

echo ============================================
echo    Kurtar - Marketing Website
echo ============================================
echo.

where node >nul 2>nul
if errorlevel 1 (
  echo [X] Node.js is not installed.
  echo     Install it from https://nodejs.org then run this file again.
  echo.
  pause
  exit /b 1
)

if not exist node_modules (
  echo [*] First run: installing dependencies. This can take a few minutes...
  echo.
  call npm install
  if errorlevel 1 (
    echo.
    echo [X] npm install failed. Check the messages above.
    pause
    exit /b 1
  )
  echo.
)

echo [*] Starting the website...
echo.
echo     It will open automatically at  http://localhost:3000
echo     If the tab looks blank for a second, just refresh it.
echo     Press  Ctrl+C  then  Y  in this window to stop the server.
echo.

REM Open the browser a few seconds later (detached) while the server boots.
start "" powershell -NoProfile -WindowStyle Hidden -Command "Start-Sleep -Seconds 7; Start-Process 'http://localhost:3000'"

call npm run dev

echo.
echo Server stopped. Press any key to close this window.
pause >nul
