# 🔧 Git Commands Reference - Fitness with Shree

## 🚀 Quick Setup Commands

```bash
# Run automated Git setup
# Windows:
git-setup.bat

# Mac/Linux:
chmod +x git-setup.sh
./git-setup.sh
```

## 📋 Essential Daily Commands

### 🔍 **Check Status**
```bash
# Check repository status
git status

# Check status (short format)
git status -s

# View differences
git diff

# View staged differences  
git diff --staged
```

### 📝 **Making Changes**
```bash
# Add specific file
git add filename.js

# Add all files
git add .

# Add all modified files (not new files)
git add -u

# Commit with message
git commit -m "feat: add user authentication"

# Commit all changes (skip staging)
git commit -am "fix: resolve login issue"

# Amend last commit
git commit --amend -m "fix: corrected commit message"
```

### 🌿 **Branch Operations**
```bash
# List all branches
git branch -a

# Create new branch
git checkout -b feature/new-feature

# Switch to existing branch
git checkout main

# Create and switch to branch
git switch -c feature/mobile-improvements

# Switch to branch
git switch develop

# Delete branch (safe)
git branch -d feature/completed-feature

# Delete branch (force)
git branch -D feature/abandoned-feature
```

### 🔄 **Sync with Remote**
```bash
# Add remote repository
git remote add origin https://github.com/username/fitness-with-shree.git

# View remotes
git remote -v

# Push to remote (first time)
git push -u origin main

# Push current branch
git push

# Pull latest changes
git pull

# Fetch without merging
git fetch

# Push new branch to remote
git push -u origin feature/new-feature
```

## 🎯 **Project-Specific Workflows**

### 🔧 **Feature Development**
```bash
# 1. Start new feature
git checkout main
git pull
git checkout -b feature/workout-tracking

# 2. Work on feature
git add .
git commit -m "feat(workout): add exercise tracking"

# 3. Push feature branch
git push -u origin feature/workout-tracking

# 4. Merge back to main (after code review)
git checkout main
git pull
git merge feature/workout-tracking
git push
git branch -d feature/workout-tracking
```

### 🐛 **Bug Fixes**
```bash
# 1. Create hotfix branch
git checkout main
git checkout -b hotfix/login-error

# 2. Fix the bug
git add .
git commit -m "fix(auth): resolve login validation error"

# 3. Push and merge
git push -u origin hotfix/login-error
# (Create pull request, then merge)
```

### 📱 **Mobile Development**
```bash
# Working on mobile features
git checkout -b feature/mobile-ui-improvements
cd mobile
# Make changes to React Native code
git add .
git commit -m "feat(mobile): improve home screen UI"
git push -u origin feature/mobile-ui-improvements
```

### 🗄️ **Backend Development**
```bash
# Working on backend features
git checkout -b feature/api-enhancements
cd backend
# Make changes to Node.js code
git add .
git commit -m "feat(api): add new nutrition endpoint"
git push -u origin feature/api-enhancements
```

## 📚 **Useful Git Aliases**

Already configured in your setup:
```bash
git st          # git status
git co          # git checkout  
git br          # git branch
git ci          # git commit
git lg          # git log --oneline --graph --decorate --all
```

## 🔍 **Inspection Commands**

### 📖 **View History**
```bash
# View commit history
git log

# Compact history
git log --oneline

# Graphical history
git log --graph --oneline --all

# History for specific file
git log -- filename.js

# See changes in commits
git log -p

# Last 5 commits
git log -5 --oneline
```

### 🔬 **Inspect Changes**
```bash
# Show specific commit
git show commit-hash

# Compare branches
git diff main..feature-branch

# Compare with remote
git diff origin/main

# See file at specific commit
git show commit-hash:path/to/file.js
```

## 🛠️ **Fixing Common Issues**

### ↩️ **Undo Changes**
```bash
# Unstage file
git reset HEAD filename.js

# Discard local changes
git checkout -- filename.js

# Discard all local changes
git checkout .

# Undo last commit (keep changes)
git reset --soft HEAD~1

# Undo last commit (discard changes)
git reset --hard HEAD~1

# Revert specific commit
git revert commit-hash
```

### 🔧 **Fix Mistakes**
```bash
# Fix last commit message
git commit --amend -m "corrected message"

# Add forgotten file to last commit
git add forgotten-file.js
git commit --amend --no-edit

# Change author of last commit
git commit --amend --author="New Author <email@example.com>"
```

### 🔀 **Merge Conflicts**
```bash
# When merge conflict occurs:
# 1. See conflicted files
git status

# 2. Edit files to resolve conflicts
# 3. Mark as resolved
git add conflicted-file.js

# 4. Complete merge
git commit

# Abort merge
git merge --abort
```

## 🚀 **Advanced Operations**

### 🎨 **Stashing Changes**
```bash
# Stash current changes
git stash

# Stash with message
git stash push -m "work in progress on feature"

# List stashes
git stash list

# Apply latest stash
git stash pop

# Apply specific stash
git stash apply stash@{1}

# Drop stash
git stash drop stash@{1}
```

### 🎯 **Cherry Picking**
```bash
# Apply specific commit to current branch
git cherry-pick commit-hash

# Cherry pick range of commits
git cherry-pick start-hash..end-hash
```

### 🔄 **Rebasing**
```bash
# Rebase current branch onto main
git rebase main

# Interactive rebase (last 3 commits)
git rebase -i HEAD~3

# Continue rebase after fixing conflicts
git rebase --continue

# Abort rebase
git rebase --abort
```

## 🏷️ **Tagging Releases**

```bash
# Create annotated tag
git tag -a v1.0.0 -m "Initial release"

# List tags
git tag

# Push tags to remote
git push --tags

# Checkout specific tag
git checkout v1.0.0

# Delete tag
git tag -d v1.0.0
git push origin :refs/tags/v1.0.0
```

## 📊 **Project Maintenance**

### 🧹 **Cleanup**
```bash
# Remove untracked files (dry run)
git clean -n

# Remove untracked files
git clean -f

# Remove untracked files and directories
git clean -fd

# Remove merged branches
git branch --merged | grep -v main | xargs git branch -d
```

### 📈 **Statistics**
```bash
# Repository statistics
git log --stat --since="1 month ago"

# Author statistics  
git shortlog -sn

# File change frequency
git log --pretty=format: --name-only | sort | uniq -c | sort -rg
```

## 🆘 **Emergency Commands**

```bash
# Save everything and reset to clean state
git add .
git stash
git checkout main
git pull

# Completely reset to remote state (DANGER!)
git fetch origin
git reset --hard origin/main

# Find lost commits
git reflog

# Recover deleted branch
git checkout -b recovered-branch commit-hash
```

## ✅ **Quick Checklist Before Commits**

- [ ] `git status` - Check what's changed
- [ ] `git diff` - Review your changes  
- [ ] `git add .` - Stage your changes
- [ ] `git commit -m "type(scope): description"` - Commit with good message
- [ ] `git push` - Push to remote

## 📞 **Getting Help**

```bash
# Git help for any command
git help <command>
git help commit
git help branch

# Quick help
git <command> --help
```

**Remember: Always pull before starting work and push regularly! 🔄**
