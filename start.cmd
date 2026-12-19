@echo off
cd /d "%~dp0"
if not exist node_modules\.bin\wrangler.cmd call npm ci
if errorlevel 1 exit /b 1
start "" /min cmd /c "timeout /t 6 /nobreak >nul & start http://127.0.0.1:4274"
call npm start
pause
