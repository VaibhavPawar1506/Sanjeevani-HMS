@echo off
REM Mobile App Network Fix Script for Windows
REM This script helps diagnose and fix network connection issues

echo.
echo ========================================
echo   Mobile App Network Diagnostics
echo ========================================
echo.

REM Step 1: Find IP Address
echo Step 1: Finding your computer's IP address...
echo.

for /f "tokens=2 delims=:" %%a in ('ipconfig ^| findstr /c:"IPv4 Address"') do (
    set IP=%%a
    goto :found_ip
)

:found_ip
set IP=%IP:~1%
echo Your IP address: %IP%
echo.

REM Step 2: Check if backend is running
echo Step 2: Checking if backend is running...
echo.

curl -s -o nul -w "%%{http_code}" http://localhost:10000/api/auth/login > temp_status.txt 2>nul
set /p BACKEND_STATUS=<temp_status.txt
del temp_status.txt 2>nul

if "%BACKEND_STATUS%"=="400" (
    echo Backend is running on port 10000
) else if "%BACKEND_STATUS%"=="401" (
    echo Backend is running on port 10000
) else if "%BACKEND_STATUS%"=="405" (
    echo Backend is running on port 10000
) else (
    echo WARNING: Backend might not be running
    echo.
    echo Please start the backend:
    echo   cd backend
    echo   mvn spring-boot:run
    echo.
    pause
)

echo.

REM Step 3: Update .env file
echo Step 3: Updating .env file...
echo.

if not exist .env (
    echo Creating .env file from .env.example...
    copy .env.example .env
)

REM Backup existing .env
copy .env .env.backup >nul
echo Backed up existing .env to .env.backup

REM Update the API URL
powershell -Command "(Get-Content .env) -replace 'EXPO_PUBLIC_API_URL=.*', 'EXPO_PUBLIC_API_URL=http://%IP%:10000/api' | Set-Content .env"

echo Updated .env file with IP: %IP%
echo.

REM Show current configuration
echo Current Configuration:
echo ----------------------
type .env
echo.

REM Step 4: Test network connectivity
echo Step 4: Testing network connectivity...
echo.

curl -s -o nul -w "%%{http_code}" http://%IP%:10000/api/auth/login > temp_network.txt 2>nul
set /p NETWORK_STATUS=<temp_network.txt
del temp_network.txt 2>nul

if "%NETWORK_STATUS%"=="400" (
    echo Backend is accessible from network
) else if "%NETWORK_STATUS%"=="401" (
    echo Backend is accessible from network
) else if "%NETWORK_STATUS%"=="405" (
    echo Backend is accessible from network
) else (
    echo WARNING: Backend might not be accessible from network
    echo This could be a firewall issue
    echo.
    echo Firewall Fix:
    echo   1. Open Windows Defender Firewall
    echo   2. Click "Allow an app through firewall"
    echo   3. Find Java or your IDE
    echo   4. Enable both Private and Public networks
)

echo.

REM Step 5: Instructions
echo ========================================
echo   Next Steps
echo ========================================
echo.
echo 1. Make sure your phone/emulator is on the SAME WiFi network
echo.
echo 2. Restart Expo with cache clear:
echo    npx expo start -c
echo.
echo 3. Reload the app:
echo    - Android: Press 'r' or shake device -^> Reload
echo    - iOS: Press 'r' or Cmd+R in simulator
echo.
echo 4. Test login with:
echo    Email: patient@example.com
echo    Password: password123
echo.

REM Device-specific instructions
echo ========================================
echo   Device-Specific Notes
echo ========================================
echo.
echo Physical Device:
echo   - Connect to same WiFi as computer
echo   - API URL: http://%IP%:10000/api
echo.
echo Android Emulator:
echo   - Use: http://10.0.2.2:10000/api
echo   - Update .env if using emulator
echo.
echo iOS Simulator:
echo   - Use: http://localhost:10000/api
echo   - Update .env if using simulator
echo.

echo Network configuration updated!
echo.
echo If you still have issues, check: NETWORK_TROUBLESHOOTING.md
echo.

pause
