@echo off
echo ===================================================
echo Starting Apexcify Gym Management System
echo ===================================================
echo.

echo [1/2] Starting the Django Backend on port 8000...
start "Django Backend" cmd /k "cd server && python manage.py runserver"

echo [2/2] Starting the Frontend on port 5500...
start "Frontend Server" cmd /k "python -m http.server 5500"

echo.
echo Waiting for servers to start...
timeout /t 3 /nobreak >nul

echo Opening your website in the browser...
start http://127.0.0.1:5500/index.html

echo.
echo Everything is running! You can close this small window.
echo (Leave the two new black windows open while you are using the site)
pause
