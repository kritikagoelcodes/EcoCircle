@echo off
cd /d "%~dp0"
if not exist .env (
  echo Missing .env. Copy .env.example to .env and add your MongoDB Atlas MONGODB_URI.
  pause
  exit /b 1
)
npm install
if errorlevel 1 pause & exit /b 1
npm run build
if errorlevel 1 pause & exit /b 1
npm start
pause
