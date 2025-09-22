#!/bin/bash

echo "========================================="
echo "  Setting up Fitness with Shree Backend"
echo "========================================="

# Create backend directory structure
mkdir -p backend/{models,routes,middleware,services,utils,uploads}

echo "✅ Backend directory structure created!"

# Navigate to backend directory
cd backend

# Initialize package.json
npm init -y

echo "📦 Installing backend dependencies..."

# Install main dependencies
npm install express mongoose bcryptjs jsonwebtoken cors dotenv multer cloudinary socket.io firebase-admin node-cron express-rate-limit helmet compression morgan joi openai axios

# Install dev dependencies
npm install --save-dev nodemon

echo "✅ Backend dependencies installed successfully!"

# Go back to root directory
cd ..

echo "🔧 Backend setup complete!"
echo "Next steps:"
echo "1. Copy application files to backend/ directory"
echo "2. Configure environment variables (.env file)"
echo "3. Start MongoDB"
echo "4. Run: cd backend && npm run dev"
