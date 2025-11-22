# Video Upload, Sensitivity Processing, and Streaming Application

A comprehensive full-stack application that enables users to upload videos, processes them for content sensitivity analysis using Google Gemini AI, and provides seamless video streaming with real-time progress tracking.

## 🌟 Features

### Core Functionality
- **Video Upload**: Secure video upload with file validation and progress tracking
- **AI-Powered Analysis**: Gemini Vision API analyzes video frames for sensitive content
- **Real-Time Updates**: Live processing progress via Socket.io
- **Video Streaming**: HTTP range request support for smooth playback
- **Multi-Tenant Architecture**: Complete user data isolation
- **Role-Based Access Control**: Viewer, Editor, and Admin roles

### Technical Highlights
- **Backend**: Node.js + Express + MongoDB + Socket.io
- **Worker**: Separate process for video processing with FFmpeg
- **Frontend**: React + Vite with premium modern UI/UX
- **Authentication**: JWT-based secure authentication
- **AI Integration**: Google Gemini 1.5 Flash for content analysis

## 📋 Prerequisites

Before you begin, ensure you have the following installed:
- **Node.js** (v18 or higher)
- **MongoDB** (v6 or higher)
- **FFmpeg** (for video processing)
- **Google Gemini API Key** (get it from [Google AI Studio](https://makersuite.google.com/app/apikey))

## 🚀 Installation

### 1. Clone the Repository
```bash
git clone <repository-url>
cd video-processing-app
```

### 2. Install FFmpeg

**Windows:**
```powershell
# Using Chocolatey
choco install ffmpeg

# Or download from https://ffmpeg.org/download.html
```

**macOS:**
```bash
brew install ffmpeg
```

**Linux:**
```bash
sudo apt-get install ffmpeg
```

### 3. Setup Backend

```bash
cd backend
npm install

# Create .env file
cp .env.example .env

# Edit .env and add your configuration:
# - MONGODB_URI (default: mongodb://localhost:27017/video-processing)
# - JWT_SECRET (use a strong random string)
# - GEMINI_API_KEY (your Gemini API key)
```

### 4. Setup Worker

```bash
cd ../worker
npm install
# Worker uses the same .env file from backend
```

### 5. Setup Frontend

```bash
cd ../frontend
npm install
```

## 🎯 Running the Application

You need to run **three separate processes**:

### Terminal 1: MongoDB
```bash
# Start MongoDB (if not running as a service)
mongod
```

### Terminal 2: Backend Server
```bash
cd backend
npm run dev
# Server runs on http://localhost:5000
```

### Terminal 3: Worker Process
```bash
cd worker
npm run dev
# Worker polls for pending videos
```

### Terminal 4: Frontend
```bash
cd frontend
npm run dev
# Frontend runs on http://localhost:5173
```

## 📖 Usage Guide

### 1. Register an Account
- Navigate to http://localhost:5173
- Click "Sign Up"
- Choose your role:
  - **Viewer**: Read-only access to videos
  - **Editor**: Upload and manage videos
  - **Admin**: Full system access

### 2. Upload a Video
- Login with Editor or Admin account
- Click "Upload Video"
- Select a video file (MP4, AVI, MOV, MKV, MPEG)
- Maximum file size: 500MB
- Click "Start Upload"

### 3. Monitor Processing
- Go to Dashboard
- Watch real-time processing progress
- See sensitivity analysis results
- View classification (Safe/Flagged)

### 4. Stream Videos
- Go to Library
- Filter by status or classification
- Click "Play" on completed videos
- Enjoy seamless streaming

## 🏗️ Project Structure

```
video-processing-app/
├── backend/                 # Express server
│   ├── models/             # MongoDB models
│   ├── routes/             # API routes
│   ├── middleware/         # Auth & upload middleware
│   ├── uploads/            # Video storage
│   └── server.js           # Main server file
│
├── worker/                 # Video processing worker
│   ├── geminiService.js    # Gemini AI integration
│   ├── processor.js        # Main worker process
│   └── temp/               # Temporary frame storage
│
└── frontend/               # React application
    ├── src/
    │   ├── components/     # Reusable components
    │   ├── pages/          # Page components
    │   ├── context/        # React context
    │   └── api.js          # API client
    └── public/             # Static assets
```

## 🔑 Environment Variables

### Backend (.env)
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/video-processing
JWT_SECRET=your-super-secret-jwt-key
GEMINI_API_KEY=your-gemini-api-key  # e.g., AIzaSyDFxbFu6g61QXs6qRi85qxmxoe0pq3CAC4
MAX_FILE_SIZE=524288000
WORKER_POLL_INTERVAL=5000
```

## 🎨 UI/UX Features

- **Modern Dark Theme**: Sleek dark mode with vibrant gradients
- **Glassmorphism Effects**: Premium frosted glass aesthetics
- **Smooth Animations**: Micro-interactions and transitions
- **Responsive Design**: Works on all devices
- **Real-Time Updates**: Live progress indicators
- **Intuitive Navigation**: Easy-to-use interface

## 🔒 Security Features

- **JWT Authentication**: Secure token-based auth
- **Password Hashing**: bcrypt for password security
- **Multi-Tenant Isolation**: Users only see their own data
- **Role-Based Access**: Granular permission control
- **Input Validation**: File type and size validation

## 📊 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user

### Videos
- `POST /api/videos/upload` - Upload video (Editor/Admin)
- `GET /api/videos` - List user's videos
- `GET /api/videos/:id` - Get video details
- `GET /api/videos/:id/stream` - Stream video
- `DELETE /api/videos/:id` - Delete video (Editor/Admin)

## 🧪 Testing

### Manual Testing Checklist
- [ ] User registration and login
- [ ] Video upload with progress tracking
- [ ] Real-time processing updates
- [ ] Sensitivity analysis accuracy
- [ ] Video streaming with seeking
- [ ] Role-based access control
- [ ] Multi-user isolation

## 🚢 Deployment

### Backend & Worker
- Deploy to Heroku, Railway, or DigitalOcean
- Use MongoDB Atlas for database
- Set environment variables
- Ensure FFmpeg is available

### Frontend
- Build: `npm run build`
- Deploy to Vercel, Netlify, or similar
- Update API URL in production

## 🛠️ Troubleshooting

### FFmpeg not found
```bash
# Verify FFmpeg installation
ffmpeg -version

# Add to PATH if needed
```

### MongoDB connection error
```bash
# Check if MongoDB is running
mongosh

# Verify connection string in .env
```

### Gemini API errors
- Verify API key is correct
- Check API quota and limits
- Ensure internet connection

## 📝 License

MIT License - feel free to use this project for learning and development.

## 👥 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 🙏 Acknowledgments

- Google Gemini AI for content analysis
- FFmpeg for video processing
- Socket.io for real-time updates
- React and Vite for frontend framework

---

**Built with ❤️ using modern web technologies**
