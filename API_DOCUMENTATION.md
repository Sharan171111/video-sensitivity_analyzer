# API Documentation

## Base URL
```
http://localhost:5000/api
```

## Authentication

All protected endpoints require a JWT token in the Authorization header:
```
Authorization: Bearer <token>
```

---

## Authentication Endpoints

### Register User
**POST** `/auth/register`

Register a new user account.

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "role": "editor"
}
```

**Response:**
```json
{
  "message": "User registered successfully",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "_id": "65a1b2c3d4e5f6g7h8i9j0k1",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "editor",
    "createdAt": "2024-01-15T10:30:00.000Z"
  }
}
```

### Login
**POST** `/auth/login`

Authenticate user and receive JWT token.

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "_id": "65a1b2c3d4e5f6g7h8i9j0k1",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "editor"
  }
}
```

### Get Current User
**GET** `/auth/me`

Get authenticated user's information.

**Headers:**
```
Authorization: Bearer <token>
```

**Response:**
```json
{
  "user": {
    "_id": "65a1b2c3d4e5f6g7h8i9j0k1",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "editor"
  }
}
```

---

## Video Endpoints

### Upload Video
**POST** `/videos/upload`

Upload a video file for processing.

**Required Role:** Editor or Admin

**Headers:**
```
Authorization: Bearer <token>
Content-Type: multipart/form-data
```

**Request Body (Form Data):**
```
video: <file>
```

**Response:**
```json
{
  "message": "Video uploaded successfully",
  "video": {
    "_id": "65a1b2c3d4e5f6g7h8i9j0k2",
    "filename": "1705315800000-123456789-myvideo.mp4",
    "originalName": "myvideo.mp4",
    "size": 15728640,
    "mimeType": "video/mp4",
    "userId": "65a1b2c3d4e5f6g7h8i9j0k1",
    "status": "pending",
    "processingProgress": 0,
    "classification": "unknown",
    "sensitivityScore": 0,
    "uploadedAt": "2024-01-15T10:30:00.000Z"
  }
}
```

### List Videos
**GET** `/videos`

Get all videos for the authenticated user.

**Headers:**
```
Authorization: Bearer <token>
```

**Query Parameters:**
- `status` (optional): Filter by status (pending, processing, completed, failed)
- `classification` (optional): Filter by classification (safe, flagged, unknown)
- `search` (optional): Search by filename

**Example:**
```
GET /videos?status=completed&classification=safe
```

**Response:**
```json
{
  "count": 2,
  "videos": [
    {
      "_id": "65a1b2c3d4e5f6g7h8i9j0k2",
      "filename": "1705315800000-123456789-myvideo.mp4",
      "originalName": "myvideo.mp4",
      "size": 15728640,
      "mimeType": "video/mp4",
      "userId": "65a1b2c3d4e5f6g7h8i9j0k1",
      "status": "completed",
      "processingProgress": 100,
      "classification": "safe",
      "sensitivityScore": 15,
      "analysisDetails": "Video content appears safe...",
      "uploadedAt": "2024-01-15T10:30:00.000Z",
      "processedAt": "2024-01-15T10:33:00.000Z"
    }
  ]
}
```

### Get Video Details
**GET** `/videos/:id`

Get details of a specific video.

**Headers:**
```
Authorization: Bearer <token>
```

**Response:**
```json
{
  "video": {
    "_id": "65a1b2c3d4e5f6g7h8i9j0k2",
    "filename": "1705315800000-123456789-myvideo.mp4",
    "originalName": "myvideo.mp4",
    "size": 15728640,
    "status": "completed",
    "classification": "safe",
    "sensitivityScore": 15,
    "analysisDetails": "Video content appears safe. No concerning elements detected.",
    "uploadedAt": "2024-01-15T10:30:00.000Z",
    "processedAt": "2024-01-15T10:33:00.000Z"
  }
}
```

### Stream Video
**GET** `/videos/:id/stream`

Stream video with HTTP range request support.

**Headers:**
```
Authorization: Bearer <token>
Range: bytes=0-1023 (optional)
```

**Response:**
- Status: 200 (full file) or 206 (partial content)
- Headers:
  - `Content-Type`: video/mp4
  - `Content-Length`: file size
  - `Accept-Ranges`: bytes
  - `Content-Range`: bytes start-end/total (for partial content)

### Delete Video
**DELETE** `/videos/:id`

Delete a video and its file.

**Required Role:** Editor or Admin

**Headers:**
```
Authorization: Bearer <token>
```

**Response:**
```json
{
  "message": "Video deleted successfully"
}
```

---

## Socket.io Events

### Client → Server

#### Join User Room
```javascript
socket.emit('join', userId);
```

### Server → Client

#### Video Uploaded
```javascript
socket.on('video:uploaded', (data) => {
  // data: { videoId, filename }
});
```

#### Processing Progress
```javascript
socket.on('video:progress', (data) => {
  // data: {
  //   videoId,
  //   userId,
  //   progress,
  //   status,
  //   message,
  //   classification,
  //   sensitivityScore
  // }
});
```

---

## Error Responses

All endpoints may return the following error responses:

### 400 Bad Request
```json
{
  "error": "Invalid input data"
}
```

### 401 Unauthorized
```json
{
  "error": "Authentication required"
}
```

### 403 Forbidden
```json
{
  "error": "Access denied. Insufficient permissions.",
  "requiredRoles": ["editor", "admin"],
  "userRole": "viewer"
}
```

### 404 Not Found
```json
{
  "error": "Resource not found"
}
```

### 500 Internal Server Error
```json
{
  "error": "Internal server error",
  "message": "Detailed error message (development only)"
}
```

---

## Rate Limiting

Currently no rate limiting is implemented. For production deployment, consider adding rate limiting middleware.

## CORS

CORS is enabled for the frontend URL (default: http://localhost:5173). Update in production.
