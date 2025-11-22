# Quick Start Guide

This guide will help you get the application running quickly.

## Prerequisites Check

Run these commands to verify you have everything installed:

```bash
# Check Node.js
node --version
# Should be v18 or higher

# Check MongoDB
mongosh --version
# Should be v6 or higher

# Check FFmpeg
ffmpeg -version
# Should show FFmpeg version
```

## Quick Setup (Windows)

### 1. Install Dependencies

Open PowerShell and run:

```powershell
# Backend
cd backend
npm install

# Worker
cd ../worker
npm install

# Frontend
cd ../frontend
npm install
cd ..
```

### 2. Configure Environment

```powershell
# Copy environment file
cd backend
Copy-Item .env.example .env

# Edit .env file and add:
# - Your MongoDB URI (or use default)
# - A strong JWT secret
# - Your Gemini API key
notepad .env
```

### 3. Start MongoDB

If MongoDB is not running as a service:

```powershell
# Start MongoDB
mongod
```

### 4. Run the Application

Open **4 separate PowerShell terminals**:

**Terminal 1 - Backend:**
```powershell
cd backend
npm run dev
```

**Terminal 2 - Worker:**
```powershell
cd worker
npm run dev
```

**Terminal 3 - Frontend:**
```powershell
cd frontend
npm run dev
```

**Terminal 4 - MongoDB (if needed):**
```powershell
mongod
```

### 5. Access the Application

Open your browser and go to:
```
http://localhost:5173
```

## First Time Setup

1. **Register an Account**
   - Click "Sign Up"
   - Enter your details
   - Choose role: Editor (recommended for testing)

2. **Upload a Test Video**
   - Click "Upload Video"
   - Select a video file (MP4 recommended)
   - Watch the upload progress

3. **Monitor Processing**
   - Go to Dashboard
   - See real-time processing updates
   - Wait for AI analysis to complete

4. **Stream Your Video**
   - Go to Library
   - Click "Play" on completed video
   - Enjoy seamless streaming!

## Troubleshooting

### "Cannot find module" errors
```powershell
# Reinstall dependencies
cd backend
Remove-Item -Recurse -Force node_modules
npm install
```

### MongoDB connection failed
```powershell
# Check if MongoDB is running
Get-Process mongod

# Start MongoDB if not running
mongod
```

### FFmpeg not found
```powershell
# Install FFmpeg using Chocolatey
choco install ffmpeg

# Or download from https://ffmpeg.org/download.html
# Add to PATH environment variable
```

### Port already in use
```powershell
# Find process using port 5000
netstat -ano | findstr :5000

# Kill the process (replace PID with actual process ID)
taskkill /PID <PID> /F
```

## Default Credentials

There are no default credentials. You must register a new account.

## Next Steps

- Read the full [README.md](README.md) for detailed information
- Check [API_DOCUMENTATION.md](API_DOCUMENTATION.md) for API details
- Explore the codebase to understand the architecture

## Support

If you encounter issues:
1. Check the troubleshooting section above
2. Review the full README.md
3. Verify all prerequisites are installed
4. Check console logs for error messages

---

**Happy coding! 🚀**
