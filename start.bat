@echo off
echo.
echo ========================================
echo   FutureFit Goal - Robust Startup
echo ========================================
echo.

echo [1/4] Clearing port 8080...
for /f "tokens=5" %%a in ('netstat -aon ^| findstr :8080') do (
    if NOT "%%a"=="0" (
        echo Killing process ID: %%a
        taskkill /f /pid %%a >nul 2>&1
    )
)

echo [2/4] Verifying dependencies...
call npm install

echo [3/4] Starting server on http://localhost:8080...
echo.
echo (The browser will open automatically once ready)
echo.

npm run dev
pause
