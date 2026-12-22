@echo off
cd /d "%~dp0"
where py >nul 2>nul
if not errorlevel 1 (
  start "" /b cmd /c "timeout /t 2 /nobreak >nul & start http://127.0.0.1:8000/"
  py -m http.server 8000 --bind 127.0.0.1
  pause
  exit /b
)
where python >nul 2>nul
if not errorlevel 1 (
  start "" /b cmd /c "timeout /t 2 /nobreak >nul & start http://127.0.0.1:8000/"
  python -m http.server 8000 --bind 127.0.0.1
  pause
  exit /b
)
echo Python 3 is required. Use py -m http.server 8000.
pause
