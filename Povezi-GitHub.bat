@echo off
chcp 65001 >nul
title Povezivanje s GitHubom
cd /d "%~dp0"

where gh >nul 2>&1
if errorlevel 1 (
  echo GitHub CLI nije instaliran. Pokrenite: winget install GitHub.cli
  pause
  exit /b 1
)

where git >nul 2>&1
if errorlevel 1 (
  echo Git nije instaliran.
  pause
  exit /b 1
)

gh auth status >nul 2>&1
if errorlevel 1 (
  echo Prijavite se na GitHub u pregledniku...
  gh auth login -h github.com -p https -w
  if errorlevel 1 (
    pause
    exit /b 1
  )
)

set REPO_NAME=osobne-financije
git remote get-url origin >nul 2>&1
if errorlevel 1 (
  echo Stvaram repozitorij %REPO_NAME% i šaljem kod...
  gh repo create %REPO_NAME% --public --source=. --remote=origin --push --description "Praćenje osobnih financija"
  if errorlevel 1 (
    echo Ako ime repozitorija vec postoji, promijenite REPO_NAME u ovoj .bat datoteci.
    pause
    exit /b 1
  )
) else (
  echo Remote origin postoji. Šaljem promjene...
  gh auth setup-git
  echo Ako se otvori stranica s kodom, unesite ga na github.com/login/device
  gh auth refresh -h github.com -s workflow,repo
  git push -u origin main
)

echo.
echo Gotovo. Otvorite repozitorij:
gh repo view --web
echo.
echo Za javnu stranicu: GitHub repo - Settings - Pages - Source: GitHub Actions
echo.
pause