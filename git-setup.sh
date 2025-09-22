#!/bin/bash

echo "========================================"
echo "  Fitness with Shree - Git Setup"
echo "========================================"

# Check if Git is installed
if ! command -v git &> /dev/null; then
    echo "❌ Git is not installed"
    echo "Please install Git:"
    echo "  Mac: brew install git"
    echo "  Linux: sudo apt-get install git"
    exit 1
fi

echo "✅ Git is installed ($(git --version))"

# Prompt for user information
read -p "Enter your full name: " USERNAME
read -p "Enter your email address: " EMAIL

if [ -z "$USERNAME" ]; then
    echo "❌ Name is required"
    exit 1
fi

if [ -z "$EMAIL" ]; then
    echo "❌ Email is required"
    exit 1
fi

echo ""
echo "🔧 Configuring Git..."

# Configure Git user information
git config --global user.name "$USERNAME"
git config --global user.email "$EMAIL"

# Configure Git settings
git config --global init.defaultBranch main
git config --global color.ui auto
git config --global core.autocrlf input
git config --global pull.rebase false

# Set up useful aliases
git config --global alias.st status
git config --global alias.co checkout
git config --global alias.br branch
git config --global alias.ci commit
git config --global alias.lg "log --oneline --graph --decorate --all"

echo "✅ Git global configuration completed"

# Initialize repository if not already initialized
if [ ! -d ".git" ]; then
    echo ""
    echo "📁 Initializing Git repository..."
    git init
    echo "✅ Git repository initialized"
else
    echo "✅ Git repository already exists"
fi

# Add all files to git
echo ""
echo "📝 Adding files to Git..."
git add .

# Make initial commit
echo ""
echo "💾 Making initial commit..."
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

echo ""
echo "========================================"
echo "  Git Setup Complete! ✅"
echo "========================================"
echo ""
echo "Your Git configuration:"
git config --global --list | grep user
echo ""
echo "Repository status:"
git status --short
echo ""
echo "Recent commits:"
git log --oneline -3
echo ""
echo "Next steps:"
echo "1. Create repository on GitHub/GitLab"
echo "2. Add remote: git remote add origin [URL]"
echo "3. Push code: git push -u origin main"
echo ""
echo "See GIT-SETUP.md for detailed instructions"
