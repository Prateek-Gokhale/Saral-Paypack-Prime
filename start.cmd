@echo off
cd /d "%~dp0"
node -e "fetch('http://127.0.0.1:4271/').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
if not errorlevel 1 (
 start "" http://127.0.0.1:4271
 exit /b
)
start "" /min cmd /c "timeout /t 2 /nobreak >nul & start http://127.0.0.1:4271"
node server.cjs
pause
