# Audio Studio - Quick Start Guide

## 🚀 Get Up and Running in 5 Minutes

### Web Application

1. **Navigate to web folder**

   ```bash
   cd audio-app/web
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```
   
   This will install:

   - Next.js 14
   - React & React DOM
   - TypeScript
   - Tailwind CSS
   - Tone.js (audio synthesis)
   - Howler.js (audio playback)
   - WaveSurfer.js (waveforms)
   - Lucide React (icons)

3. **Start development server**

   ```bash
   npm run dev
   ```

4. **Open in browser**

   - Navigate to [http://localhost:3000](http://localhost:3000)
   - You should see the Audio Studio interface

5. **Try it out**

   - Click "Player" mode
   - Upload an audio file (MP3, WAV, OGG)
   - Play with controls
   - Switch to "DJ Mode" to experiment with effects
   - Try "Create" mode for music creation

---

### Mobile Application

1. **Install Expo Go on your phone**

   - iOS: Download from App Store
   - Android: Download from Play Store

2. **Navigate to mobile folder**

   ```bash
   cd audio-app/mobile
   ```

3. **Install dependencies**

   ```bash
   npm install
   ```
   
   This will install:

   - Expo SDK
   - React Native
   - expo-av (audio)
   - React Navigation
   - React Native Paper (UI)

4. **Start Expo dev server**

   ```bash
   npx expo start
   ```

5. **Scan QR code**

   - **iOS**: Use Camera app to scan QR code
   - **Android**: Use Expo Go app to scan QR code
   - App will load on your device

6. **Try it out**

   - Tap "Player" tab
   - Import an audio file from your device
   - Use DJ tab for mixing controls
   - Try Creator tab for making music

---

## 🎛️ Features to Try

### Media Player Mode

1. Upload audio files
2. Create a playlist
3. Play/pause/skip tracks
4. Adjust volume
5. Seek through track

### DJ Mode

1. Load tracks to Deck A and B
2. Use crossfader to blend between them
3. Adjust pitch (+/- semitones)
4. Change tempo (speed)
5. Apply effects (reverb, delay, distortion)
6. Use EQ to adjust frequencies

### Creator Mode

1. Play virtual piano (change octaves)
2. Tap drum pads
3. Create patterns in step sequencer
4. Adjust BPM
5. Record your creation

---

## 📦 What's Included

### Web App Pages

- Main page with 3 mode switcher
- Sidebar navigation
- Media player component
- DJ controls component
- Music creator component

### Mobile App Screens

- Player screen (tab 1)
- DJ screen (tab 2)
- Creator screen (tab 3)
- Bottom tab navigation

---

## 🔧 Troubleshooting

### Web Issues

**Port already in use:**

```bash
npm run dev -- -p 3001
```

**Dependencies not installing:**

```bash
rm -rf node_modules package-lock.json
npm install
```

**Build errors:**

```bash
npm run build
```

### Mobile Issues

**Metro bundler won't start:**

```bash
npx expo start -c
```

**Can't connect to dev server:**
- Make sure phone and computer are on same WiFi
- Try tunnel mode: `npx expo start --tunnel`

**Dependencies error:**

```bash
rm -rf node_modules package-lock.json
npm install
npx expo start -c
```

**iOS simulator (macOS only):**

```bash
npx expo start --ios
```

**Android emulator:**

```bash
npx expo start --android
```

---

## 📚 Next Steps

1. **Explore the code**

   - Check out component structure
   - See how state is managed
   - Understand audio controls

2. **Customize**

   - Change colors in Tailwind config
   - Add more features
   - Modify layouts

3. **Deploy**

   - Web: Deploy to Vercel
   - Mobile: Build with EAS (Expo Application Services)

---

## 🆘 Need Help?

- Check main README.md for full documentation
- Review PROJECT_SUMMARY.md for project details
- Look at component code with inline comments

---

## ✅ Checklist

- [ ] Web app running on localhost:3000
- [ ] Mobile app running on phone
- [ ] Uploaded test audio file
- [ ] Tried all three modes
- [ ] Experimented with controls
- [ ] Ready to customize!

---

**Happy Music Making! 🎵🎧🎹**
