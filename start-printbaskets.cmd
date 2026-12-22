@echo off
rem Double-click to start the PrintBasket database, API and website.
rem Leave the three windows open while you work; close them to stop.
cd /d "%~dp0"
start "PrintBasket database" cmd /k node packages/database/scripts/local-db.mjs
timeout /t 8 /nobreak >nul
start "PrintBasket API" cmd /k npx --yes pnpm@12.21.0 --filter @printbaskets/api dev
start "PrintBasket website" cmd /k npx --yes pnpm@12.21.0 --filter @printbaskets/web dev
echo Waiting for the website to start...
timeout /t 30 /nobreak >nul
start "" http://localhost:3000
