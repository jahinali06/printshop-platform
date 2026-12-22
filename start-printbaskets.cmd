@echo off
rem Double-click to start the PrintBaskets database, API and website.
rem Leave the three windows open while you work; close them to stop.
cd /d "%~dp0"
start "PrintBaskets database" cmd /k node packages/database/scripts/local-db.mjs
timeout /t 8 /nobreak >nul
start "PrintBaskets API" cmd /k npx --yes pnpm@12.21.0 --filter @printbaskets/api dev
start "PrintBaskets website" cmd /k npx --yes pnpm@12.21.0 --filter @printbaskets/web dev
echo Waiting for the website to start...
timeout /t 30 /nobreak >nul
start "" http://localhost:3000
