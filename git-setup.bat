@echo off
echo ========================================
echo   Fitness with Shree - Git Setup
echo ========================================

REM Check if Git is installed
git --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Git is not installed or not in PATH
    echo Please install Git from: https://git-scm.com/
    pause
    exit /b 1
)

echo ✅ Git is installed

REM Prompt for user information
set /p USERNAME="Enter your full name: "
set /p EMAIL="Enter your email address: "

if "%USERNAME%"=="" (
    echo ❌ Name is required
    pause
    exit /b 1
)

if "%EMAIL%"=="" (
    echo ❌ Email is required
    pause
    exit /b 1
)

echo.
echo 🔧 Configuring Git...

REM Configure Git user information
git config --global user.name "%USERNAME%"
git config --global user.email "%EMAIL%"

REM Configure Git settings
git config --global init.defaultBranch main
git config --global color.ui auto
git config --global core.autocrlf true
git config --global pull.rebase false

REM Set up useful aliases
git config --global alias.st status
git config --global alias.co checkout
git config --global alias.br branch
git config --global alias.ci commit
git config --global alias.lg "log --oneline --graph --decorate --all"

echo ✅ Git global configuration completed

REM Initialize repository if not already initialized
if not exist .git (
    echo.
    echo 📁 Initializing Git repository...
    git init
    echo ✅ Git repository initialized
) else (
    echo ✅ Git repository already exists
)

REM Add all files to git
echo.
echo 📝 Adding files to Git...
git add .

REM Make initial commit
echo.
echo 💾 Making initial commit...
git commit -m "🎉 Initial commit: Fitness with Shree application

- Complete Node.js/Express backend with MongoDB
- React Native mobile app with Expo  
- User authentication and profile management
- Diet and nutrition tracking system
- Workout management and tracking
- Progress monitoring and goal setting
- AI-powered chatbot assistant
- Push notification system
- Admin panel and trainer features
- Comprehensive setup documentation"

echo.
echo ========================================
echo   Git Setup Complete! ✅
echo ========================================
echo.
echo Your Git configuration:
git config --global --list | findstr user
echo.
echo Repository status:
git status --short
echo.
echo Recent commits:
git log --oneline -3
echo.
echo Next steps:
echo 1. Create repository on GitHub/GitLab
echo 2. Add remote: git remote add origin [URL]
echo 3. Push code: git push -u origin main
echo.
echo See GIT-SETUP.md for detailed instructions
pause
