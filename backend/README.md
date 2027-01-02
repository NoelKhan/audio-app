# My Personal DJ Backend API

RESTful API backend for My Personal DJ application built with Node.js, Express, TypeScript, and MongoDB.

## Setup

Needs Node 22 and a running MongoDB.

```bash
npm install
cp .env.example .env    # then set JWT_SECRET: openssl rand -hex 32
npm run dev
```

The server refuses to start without a `JWT_SECRET` of at least 32 characters or without a database. All settings are in
[`.env.example`](./.env.example).

`npm test` starts its own throwaway MongoDB; the first run downloads it (`MONGOMS_DOWNLOAD_DIR` sets where).

## API Endpoints

### Authentication

- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/logout` - Cancel the login used for this request; other devices stay signed in (protected)
- `GET /api/auth/me` - Get current user (protected)

### Audio Files

- `POST /api/audio/upload` - Upload audio file (protected)
- `GET /api/audio` - Get all user's audio files (protected)
- `GET /api/audio/:id` - Get single audio file (protected)
- `GET /api/audio/:id/stream` - The sound itself, whole or in part (protected)
- `GET /api/audio/:id/link` - An address a browser's player can load without the login (protected). It plays this track only,
  and ends after 12 hours or when the login it was made with does
- `GET /api/audio/:id/play?ticket=…` - The sound itself, for whoever holds such an address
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

- `GET /api/users/:id` - Get your own profile (protected)
- `PUT /api/users/:id` - Update your own profile (protected)

## Database Models

### User

- username, email, password (hashed)
- avatar, timestamps

### AudioFile

- userId, title, artist, album, genre
- duration, fileName, fileSize, mimeType
- waveformData, bpm, key, tags

### Playlist

- userId, name, description
- tracks (array of AudioFile refs)
- coverImage

### Project

- userId, name, description
- bpm, timeSignature, key
- tracks (embedded with effects, notes)
- masterVolume

### EndedLogin

- the id of a login cancelled by signing out, kept until that login would have run out

## Who can see what

Every record belongs to one user, and only that user can read, change or delete it. Playlists and projects accept only the
user's own tracks. Uploaded files are never served without a login.

A login lasts 7 days or until its owner signs out. Logins made by versions without sign-out on the server are refused, so those users
sign in once more.

The web app uses only the sign-in and audio endpoints. The playlist and project endpoints have access tests, but no screen
uses them yet.
