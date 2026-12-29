@echo off
chcp 65001 >nul
title Deploy na Netlify
cd /d "%~dp0"

where node >nul 2>&1
if errorlevel 1 (
  echo Instalirajte Node.js s https://nodejs.org/
  pause
  exit /b 1
)

if not exist "node_modules\" (
  echo Instaliram ovisnosti...
  call npm install
)

where npx >nul 2>&1
echo.
echo 1. Prijava na Netlify u pregledniku (samo prvi put)
echo 2. Deploy produkcijske verzije
echo.

call npx netlify-cli login
if errorlevel 1 (
  pause
  exit /b 1
)

call npx netlify-cli deploy --build --prod
echo.
pause