# My Personal DJ Backend API

RESTful API backend for My Personal DJ application built with Node.js, Express, TypeScript, and MongoDB.

## Features

- 🔐 JWT Authentication
- 📁 Audio File Management with Upload
- 🎵 Playlist Management
- 🎼 Project Management (Music Creation)
- 🗄️ MongoDB Database
- 🔒 Secure File Upload with Multer
- ✅ Input Validation
- 🛡️ Security with Helmet & CORS

## Installation

```bash
cd backend
npm install
```

## Configuration

Create a `.env` file in the backend directory:

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/my-personal-dj
JWT_SECRET=your-super-secret-jwt-key
JWT_EXPIRES_IN=7d
MAX_FILE_SIZE=100000000
CORS_ORIGIN=http://localhost:3000
```

## Running the Server

### Development

```bash
npm run dev
```

### Production

```bash
npm run build
npm start
```

## API Endpoints

### Authentication

- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user (protected)

### Audio Files

- `POST /api/audio/upload` - Upload audio file (protected)
- `GET /api/audio` - Get all user's audio files (protected)
- `GET /api/audio/:id` - Get single audio file (protected)
- `PUT /api/audio/:id` - Update audio metadata (protected)
- `DELETE /api/audio/:id` - Delete audio file (protected)

### Playlists

- `POST /api/playlists` - Create playlist (protected)
- `GET /api/playlists` - Get all playlists (protected)
- `GET /api/playlists/:id` - Get single playlist (protected)
- `PUT /api/playlists/:id` - Update playlist (protected)
- `DELETE /api/playlists/:id` - Delete playlist (protected)
- `POST /api/playlists/:id/tracks/:trackId` - Add track (protected)
- `DELETE /api/playlists/:id/tracks/:trackId` - Remove track (protected)

### Projects

- `POST /api/projects` - Create project (protected)
- `GET /api/projects` - Get all projects (protected)
- `GET /api/projects/:id` - Get single project (protected)
- `PUT /api/projects/:id` - Update project (protected)
- `DELETE /api/projects/:id` - Delete project (protected)

### Users

- `GET /api/users/:id` - Get user profile (protected)
- `PUT /api/users/:id` - Update user profile (protected)

## Database Models

### User

- username, email, password (hashed)
- avatar, timestamps

### AudioFile

- userId, title, artist, album, genre
- duration, fileName, filePath, fileSize, mimeType
- waveformData, bpm, key, tags

### Playlist

- userId, name, description
- tracks (array of AudioFile refs)
- coverImage, isPublic

### Project

- userId, name, description
- bpm, timeSignature, key
- tracks (embedded with effects, notes)
- masterVolume

## Security Features

- JWT Token Authentication
- Password Hashing with bcrypt
- Helmet for HTTP headers security
- CORS configuration
- File upload size limits
- File type validation
- Error handling middleware

## Development

The API uses:

- **Express** - Web framework
- **TypeScript** - Type safety
- **Mongoose** - MongoDB ODM
- **JWT** - Authentication
- **Multer** - File upload
- **Bcrypt** - Password hashing
