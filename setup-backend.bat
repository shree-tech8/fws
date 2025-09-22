@echo off
echo Setting up Fitness with Shree Backend...

REM Create backend directory structure
mkdir backend
mkdir backend\models
mkdir backend\routes
mkdir backend\middleware
mkdir backend\services
mkdir backend\utils
mkdir backend\uploads

echo Backend directory structure created!

REM Create package.json and install dependencies
echo Installing backend dependencies...
npm init -y
npm install express mongoose bcryptjs jsonwebtoken cors dotenv multer cloudinary socket.io firebase-admin node-cron express-rate-limit helmet compression morgan joi openai axios

REM Install dev dependencies
npm install --save-dev nodemon

echo Backend dependencies installed successfully!
echo Next: Configure environment variables and start the server
pause
