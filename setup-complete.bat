@echo off
echo ========================================
echo  Fitness with Shree - Complete Setup
echo ========================================

echo Step 1: Setting up Backend...
call setup-backend.bat

echo.
echo Step 2: Setting up Mobile App...
call setup-mobile.bat

echo.
echo ========================================
echo  Setup Complete!
echo ========================================
echo.
echo Next Steps:
echo 1. Configure environment variables (.env file)
echo 2. Start MongoDB
echo 3. Run: npm run dev (for backend)
echo 4. Run: npm run mobile (for mobile app)
echo.
echo Check README.md for detailed instructions
pause
