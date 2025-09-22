#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

console.log('🔍 Fitness with Shree - Setup Verification\n');

const checks = [];

// Check Node.js version
function checkNodeVersion() {
  try {
    const nodeVersion = process.version;
    const majorVersion = parseInt(nodeVersion.split('.')[0].substring(1));
    
    if (majorVersion >= 16) {
      checks.push({ name: 'Node.js Version', status: '✅', detail: nodeVersion });
    } else {
      checks.push({ name: 'Node.js Version', status: '❌', detail: `${nodeVersion} (Need v16+)` });
    }
  } catch (error) {
    checks.push({ name: 'Node.js Version', status: '❌', detail: 'Not found' });
  }
}

// Check npm
function checkNpm() {
  try {
    const npmVersion = execSync('npm --version', { encoding: 'utf8' }).trim();
    checks.push({ name: 'npm', status: '✅', detail: `v${npmVersion}` });
  } catch (error) {
    checks.push({ name: 'npm', status: '❌', detail: 'Not found' });
  }
}

// Check MongoDB
function checkMongoDB() {
  try {
    execSync('mongosh --version', { encoding: 'utf8', stdio: 'pipe' });
    checks.push({ name: 'MongoDB', status: '✅', detail: 'Available' });
  } catch (error) {
    checks.push({ name: 'MongoDB', status: '⚠️', detail: 'Not found locally (Atlas OK)' });
  }
}

// Check Expo CLI
function checkExpo() {
  try {
    const expoVersion = execSync('expo --version', { encoding: 'utf8' }).trim();
    checks.push({ name: 'Expo CLI', status: '✅', detail: `v${expoVersion}` });
  } catch (error) {
    checks.push({ name: 'Expo CLI', status: '❌', detail: 'Not found' });
  }
}

// Check project structure
function checkProjectStructure() {
  const requiredDirs = [
    'backend',
    'backend/models',
    'backend/routes',
    'backend/middleware',
    'backend/services',
    'mobile',
    'mobile/src',
    'mobile/src/components',
    'mobile/src/contexts',
    'mobile/src/navigation',
    'mobile/src/services',
    'mobile/src/styles'
  ];

  const requiredFiles = [
    'backend/server.js',
    'backend/models/User.js',
    'backend/routes/auth.js',
    'mobile/App.js',
    'mobile/package.json',
    'package.json'
  ];

  let missingDirs = [];
  let missingFiles = [];

  requiredDirs.forEach(dir => {
    if (!fs.existsSync(dir)) {
      missingDirs.push(dir);
    }
  });

  requiredFiles.forEach(file => {
    if (!fs.existsSync(file)) {
      missingFiles.push(file);
    }
  });

  if (missingDirs.length === 0 && missingFiles.length === 0) {
    checks.push({ name: 'Project Structure', status: '✅', detail: 'Complete' });
  } else {
    const missing = [...missingDirs, ...missingFiles];
    checks.push({ name: 'Project Structure', status: '❌', detail: `Missing: ${missing.slice(0, 3).join(', ')}${missing.length > 3 ? '...' : ''}` });
  }
}

// Check environment file
function checkEnvironment() {
  if (fs.existsSync('backend/.env')) {
    try {
      const envContent = fs.readFileSync('backend/.env', 'utf8');
      const hasMongoUri = envContent.includes('MONGODB_URI');
      const hasJwtSecret = envContent.includes('JWT_SECRET');
      
      if (hasMongoUri && hasJwtSecret) {
        checks.push({ name: 'Environment Config', status: '✅', detail: 'Configured' });
      } else {
        checks.push({ name: 'Environment Config', status: '⚠️', detail: 'Incomplete' });
      }
    } catch (error) {
      checks.push({ name: 'Environment Config', status: '❌', detail: 'Error reading .env' });
    }
  } else {
    checks.push({ name: 'Environment Config', status: '❌', detail: 'backend/.env not found' });
  }
}

// Check backend dependencies
function checkBackendDependencies() {
  if (fs.existsSync('backend/package.json') && fs.existsSync('backend/node_modules')) {
    checks.push({ name: 'Backend Dependencies', status: '✅', detail: 'Installed' });
  } else if (fs.existsSync('backend/package.json')) {
    checks.push({ name: 'Backend Dependencies', status: '⚠️', detail: 'Run: cd backend && npm install' });
  } else {
    checks.push({ name: 'Backend Dependencies', status: '❌', detail: 'package.json missing' });
  }
}

// Check mobile dependencies
function checkMobileDependencies() {
  if (fs.existsSync('mobile/package.json') && fs.existsSync('mobile/node_modules')) {
    checks.push({ name: 'Mobile Dependencies', status: '✅', detail: 'Installed' });
  } else if (fs.existsSync('mobile/package.json')) {
    checks.push({ name: 'Mobile Dependencies', status: '⚠️', detail: 'Run: cd mobile && npm install' });
  } else {
    checks.push({ name: 'Mobile Dependencies', status: '❌', detail: 'package.json missing' });
  }
}

// Run all checks
function runAllChecks() {
  console.log('Running setup verification checks...\n');
  
  checkNodeVersion();
  checkNpm();
  checkMongoDB();
  checkExpo();
  checkProjectStructure();
  checkEnvironment();
  checkBackendDependencies();
  checkMobileDependencies();
  
  // Display results
  console.log('📋 Setup Verification Results:\n');
  
  const maxNameLength = Math.max(...checks.map(c => c.name.length));
  
  checks.forEach(check => {
    const name = check.name.padEnd(maxNameLength);
    console.log(`${check.status} ${name} - ${check.detail}`);
  });
  
  // Summary
  const passed = checks.filter(c => c.status === '✅').length;
  const warnings = checks.filter(c => c.status === '⚠️').length;
  const failed = checks.filter(c => c.status === '❌').length;
  
  console.log(`\n📊 Summary: ${passed} passed, ${warnings} warnings, ${failed} failed\n`);
  
  // Recommendations
  if (failed > 0) {
    console.log('🔧 Next Steps:');
    console.log('1. Fix the failed checks above');
    console.log('2. Install missing dependencies');
    console.log('3. Run this script again to verify\n');
  } else if (warnings > 0) {
    console.log('⚠️  Setup is mostly complete with some warnings.');
    console.log('You can proceed with development.\n');
  } else {
    console.log('🎉 Perfect! Your setup is complete and ready for development!\n');
    console.log('🚀 Next steps:');
    console.log('   cd backend && npm run dev    (Terminal 1)');
    console.log('   cd mobile && npm start       (Terminal 2)\n');
  }
}

// Run the verification
runAllChecks();
