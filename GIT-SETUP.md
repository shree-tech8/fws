# 🔧 Git Configuration Guide - Fitness with Shree

## 🎯 Initial Git Configuration

### Step 1: Configure Git User Information
```bash
# Set your name (required for commits)
git config --global user.name "Your Full Name"

# Set your email (required for commits)
git config --global user.email "your.email@example.com"

# Verify configuration
git config --global --list
```

### Step 2: Configure Git Settings
```bash
# Set default branch name to 'main'
git config --global init.defaultBranch main

# Set default editor (optional)
git config --global core.editor "code --wait"  # For VS Code
# git config --global core.editor "notepad"    # For Notepad (Windows)

# Enable colored output
git config --global color.ui auto

# Set line ending handling
# Windows:
git config --global core.autocrlf true
# Mac/Linux:
git config --global core.autocrlf input

# Set default pull behavior
git config --global pull.rebase false
```

## 📁 Project Git Setup

### Step 3: Initialize Git Repository
```bash
# Navigate to your project root
cd fitness-with-shree

# Initialize git repository
git init

# Verify git initialization
ls -la | grep .git
```

### Step 4: Create .gitignore File
```bash
# Create comprehensive .gitignore
touch .gitignore
```

### Step 5: Add Files and Make Initial Commit
```bash
# Add all files to staging
git add .

# Make initial commit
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

# View commit history
git log --oneline
```

## 🔒 Repository Security Setup

### Step 6: Configure Git Security
```bash
# Set up GPG signing (optional but recommended)
# First, generate GPG key if you don't have one
gpg --full-generate-key

# List GPG keys
gpg --list-secret-keys --keyid-format LONG

# Configure Git to use GPG key
git config --global user.signingkey YOUR_GPG_KEY_ID
git config --global commit.gpgsign true

# Set up SSH key for GitHub/GitLab (if using)
ssh-keygen -t ed25519 -C "your.email@example.com"
```

## 🌐 Remote Repository Setup

### Step 7: Connect to Remote Repository

#### Option A: GitHub
```bash
# Create repository on GitHub first, then:
git remote add origin https://github.com/yourusername/fitness-with-shree.git

# Or with SSH:
git remote add origin git@github.com:yourusername/fitness-with-shree.git

# Push to GitHub
git branch -M main
git push -u origin main
```

#### Option B: GitLab
```bash
# Create repository on GitLab first, then:
git remote add origin https://gitlab.com/yourusername/fitness-with-shree.git

# Or with SSH:
git remote add origin git@gitlab.com:yourusername/fitness-with-shree.git

# Push to GitLab
git branch -M main
git push -u origin main
```

#### Option C: Other Git Services
```bash
# Replace with your Git service URL
git remote add origin https://your-git-service.com/yourusername/fitness-with-shree.git
git branch -M main
git push -u origin main
```

## 🔄 Git Workflow Setup

### Step 8: Create Development Branches
```bash
# Create and switch to development branch
git checkout -b develop

# Create feature branch structure
git checkout -b feature/setup-documentation
git checkout -b feature/backend-enhancements
git checkout -b feature/mobile-ui-improvements

# Switch back to main
git checkout main

# View all branches
git branch -a
```

### Step 9: Set Up Git Aliases (Optional)
```bash
# Useful Git aliases
git config --global alias.st status
git config --global alias.co checkout
git config --global alias.br branch
git config --global alias.ci commit
git config --global alias.unstage "reset HEAD --"
git config --global alias.last "log -1 HEAD"
git config --global alias.visual "!gitk"
git config --global alias.lg "log --oneline --graph --decorate --all"
```

## 📝 Git Best Practices

### Commit Message Format
```bash
# Use conventional commit format:
# type(scope): description
# 
# Examples:
git commit -m "feat(auth): add Google OAuth integration"
git commit -m "fix(api): resolve CORS issue in production"
git commit -m "docs(setup): update installation guide"
git commit -m "style(mobile): improve button styling"
git commit -m "refactor(backend): optimize database queries"
git commit -m "test(auth): add unit tests for login"
```

### Common Git Commands
```bash
# Check status
git status

# View changes
git diff

# Add specific files
git add filename.js

# Add all files
git add .

# Commit with message
git commit -m "your message"

# Push changes
git push

# Pull latest changes
git pull

# Create new branch
git checkout -b feature/new-feature

# Switch branches
git checkout branch-name

# Merge branch
git merge feature-branch

# Delete branch
git branch -d feature-branch
```

## 🔧 Troubleshooting Git Issues

### Common Problems and Solutions

#### Problem: "Author identity unknown"
```bash
# Solution: Set user name and email
git config --global user.name "Your Name"
git config --global user.email "your.email@example.com"
```

#### Problem: "Permission denied (publickey)"
```bash
# Solution: Set up SSH key
ssh-keygen -t ed25519 -C "your.email@example.com"
# Add public key to GitHub/GitLab account
cat ~/.ssh/id_ed25519.pub
```

#### Problem: "Repository not found"
```bash
# Solution: Check remote URL
git remote -v

# Update remote URL if needed
git remote set-url origin https://github.com/yourusername/fitness-with-shree.git
```

#### Problem: Large file issues
```bash
# Solution: Use Git LFS for large files
git lfs install
git lfs track "*.mp4"
git lfs track "*.zip"
git add .gitattributes
```

## 📊 Git Configuration Verification

### Check Your Git Setup
```bash
# View all Git configuration
git config --list

# Check user configuration
git config user.name
git config user.email

# Check remote repositories
git remote -v

# Check branch information
git branch -a

# Check last commits
git log --oneline -5
```

## 🚀 Advanced Git Features

### Git Hooks Setup
```bash
# Navigate to git hooks directory
cd .git/hooks

# Create pre-commit hook (example)
cat > pre-commit << 'EOF'
#!/bin/sh
# Run tests before commit
npm test
if [ $? -ne 0 ]; then
    echo "Tests failed. Commit aborted."
    exit 1
fi
EOF

# Make executable
chmod +x pre-commit
```

### Git Flow Setup (Optional)
```bash
# Install git-flow
# Windows: included with Git for Windows
# Mac: brew install git-flow
# Linux: apt-get install git-flow

# Initialize git flow
git flow init

# Start new feature
git flow feature start new-feature

# Finish feature
git flow feature finish new-feature
```

## 📚 Git Resources

- [Git Documentation](https://git-scm.com/doc)
- [GitHub Guides](https://guides.github.com/)
- [Atlassian Git Tutorials](https://www.atlassian.com/git/tutorials)
- [Git Cheat Sheet](https://education.github.com/git-cheat-sheet-education.pdf)

## ✅ Quick Verification Checklist

- [ ] Git user name and email configured
- [ ] Repository initialized
- [ ] .gitignore file created
- [ ] Initial commit made
- [ ] Remote repository connected (if applicable)
- [ ] Branches created and organized
- [ ] Git aliases configured (optional)
- [ ] SSH keys set up (if using SSH)
