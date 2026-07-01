@echo off
chcp 65001 >nul
title Kurtar - Clean Restart
cd /d "%~dp0"

echo ============================================
echo    Kurtar - Clean Restart (clears cache)
echo ============================================
echo.
echo Use this if the app gets stuck (e.g. login won't proceed).
echo It clears the Metro/Expo cache that can get corrupted when the
echo disk was full, then starts fresh.
echo.

echo [*] Clearing stale caches...
if exist ".expo" rmdir /s /q ".expo"
if exist "node_modules\.cache" rmdir /s /q "node_modules\.cache"
if exist "%TEMP%\metro-cache" rmdir /s /q "%TEMP%\metro-cache" 2>nul
if exist "%TEMP%\haste-map-metro"* del /q "%TEMP%\haste-map-metro"* 2>nul
echo [*] Caches cleared.
echo.

echo [*] Starting Expo with a fresh cache...
echo.
echo     IMPORTANT after it loads:
echo       - Web:      reload the browser tab (Ctrl+R)
echo       - Phone:    fully close Expo Go and re-scan the QR
echo       - Terminal: press  r  to reload
echo.
echo     Then on the login screen, tap a demo account (e.g. "Musteri / Customer").
echo     Press  w  for web,  a  for Android,  Ctrl+C  to stop.
echo.

call npx expo start -c

echo.
echo Expo stopped. Press any key to close this window.
pause >nul
