@echo off
title SAASC Virtual Lab Launcher
cd /d "%~dp0"
echo ============================================================
echo   SAASC Virtual Lab - Starting Backend (5000) and Frontend (5173)
echo ============================================================
echo.

if not exist "server\node_modules\express" (
  echo Installing server packages...
  pushd server
  call npm.cmd install
  popd
)

if not exist "client\node_modules\vite" (
  echo Installing client packages...
  pushd client
  call npm.cmd install
  popd
)

start "SAASC Virtual Lab Server (Port 5000)" cmd /k "cd /d "%~dp0server" && npm.cmd run dev"
start "SAASC Virtual Lab Client (Port 5173)" cmd /k "cd /d "%~dp0client" && npm.cmd run dev"

timeout /t 3 /nobreak >nul
start "" "http://localhost:5173"
echo Both servers started! Keep the two black windows open.
exit
