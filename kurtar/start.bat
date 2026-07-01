@echo off
chcp 65001 >nul
title Kurtar - Food Deals
cd /d "%~dp0"

echo ============================================
echo    Kurtar - Food Deals
echo ============================================
echo.

where node >nul 2>nul
if errorlevel 1 (
  echo [X] Node.js is not installed.
  echo     Install it from https://nodejs.org then run this again.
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
)

if not exist .env (
  echo [!] No .env file found. Creating one from .env.example.
  echo     Open .env and add your Firebase keys to enable login and data.
  copy ".env.example" ".env" >nul
  echo.
)

echo [*] Starting Expo Dev Server...
echo.
echo     - Scan the QR code with the Expo Go app on your phone
echo     - Or press  a  for Android,  i  for iOS,  w  for web browser
echo     - Press  Ctrl+C  to stop
echo.

call npx expo start

echo.
echo Expo stopped. Press any key to close this window.
pause >nul
