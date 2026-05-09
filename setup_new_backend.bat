@echo off
echo ===================================================
echo Setting up NEW Proper Django Backend (server)
echo ===================================================
echo.

echo [1/4] Creating fresh virtual environment...
if exist ".venv" (
    echo Deleting old broken environment...
    rmdir /s /q ".venv"
)
python -m venv .venv
if errorlevel 1 (
    py -m venv .venv
)

echo [2/4] Activating Virtual Environment...
call .venv\Scripts\activate.bat

echo [3/4] Installing Required Packages...
cd server
pip install -r requirements.txt

echo [4/4] Setting up the New Database...
python manage.py makemigrations accounts gym
python manage.py migrate

echo.
echo ===================================================
echo NEW SERVER SETUP COMPLETE!
echo You must now create an admin user!
echo ===================================================
python manage.py createsuperuser

echo.
echo Done! You can now close this window and double-click "run_all.bat".
pause
