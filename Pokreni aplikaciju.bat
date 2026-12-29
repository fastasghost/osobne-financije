@echo off
chcp 65001 >nul
title Osobne financije Antonio
cd /d "%~dp0"

where node >nul 2>&1
if errorlevel 1 (
  echo.
  echo Node.js nije instaliran. Instalirajte ga s https://nodejs.org/
  echo.
  pause
  exit /b 1
)

if not exist "node_modules\" (
  echo Prvi put: instaliram ovisnosti, pričekajte...
  echo.
  call npm install
  if errorlevel 1 (
    echo Instalacija nije uspjela.
    pause
    exit /b 1
  )
  echo.
)

echo Otvaranje aplikacije u pregledniku...
echo Za zaustavljanje zatvorite ovaj prozor ili pritisnite Ctrl+C.
echo.

call npm start

echo.
pause