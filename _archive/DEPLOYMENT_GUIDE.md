# Deployment Guide - Audio Studio App

## 🌐 Web Application Deployment

### Option 1: Vercel (Recommended)

Vercel is the easiest way to deploy Next.js applications.

#### Prerequisites

- GitHub account
- Vercel account (free tier available)

#### Steps

1. **Push code to GitHub**

   ```bash
   cd audio-app/web
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin <your-repo-url>
   git push -u origin main
   ```

2. **Connect to Vercel**

   - Go to [vercel.com](https://vercel.com)
   - Click "New Project"
   - Import your GitHub repository
   - Select `audio-app/web` as root directory

3. **Configure Project**

   - Framework Preset: Next.js
   - Root Directory: `web`
   - Build Command: `npm run build`
   - Output Directory: `.next`
   - Install Command: `npm install`

4. **Environment Variables** (if needed)

   - None required for basic setup
   - Add any API keys if using external services

5. **Deploy**

   - Click "Deploy"
   - Wait for build to complete
   - Your app will be live at `your-app.vercel.app`

6. **Custom Domain** (Optional)

   - Go to Project Settings > Domains
   - Add your custom domain
   - Update DNS records as instructed

#### Automatic Deployments

- Every push to `main` branch triggers a new deployment
- Pull requests get preview deployments

---

### Option 2: Netlify

1. **Build the project**

   ```bash
   cd audio-app/web
   npm run build
   ```

2. **Deploy to Netlify**

   - Go to [netlify.com](https://netlify.com)
   - Drag and drop `.next` folder
   - Or connect GitHub repository

3. **Configuration**

   - Build command: `npm run build`
   - Publish directory: `.next`

---

### Option 3: Self-Hosted (VPS/Cloud)

#### Using Docker

1. **Create Dockerfile**

   ```dockerfile
   FROM node:18-alpine
   
   WORKDIR /app
   
   COPY package*.json ./
   RUN npm ci --only=production
   
   COPY . .
   RUN npm run build
   
   EXPOSE 3000
   
   CMD ["npm", "start"]
   ```

2. **Build and run**

   ```bash
   docker build -t audio-studio-web .
   docker run -p 3000:3000 audio-studio-web
   ```

#### Using PM2 (Node.js)

1. **Install PM2**

   ```bash
   npm install -g pm2
   ```

2. **Build and start**

   ```bash
   npm run build
   pm2 start npm --name "audio-studio" -- start
   pm2 save
   pm2 startup
   ```

---

## 📱 Mobile Application Deployment

### iOS Deployment (App Store)

#### Prerequisites

- Mac with Xcode
- Apple Developer Account ($99/year)
- EAS CLI: `npm install -g eas-cli`

#### Steps

1. **Configure app.json**

   ```json
   {
     "expo": {
       "ios": {
         "bundleIdentifier": "com.yourname.audiostudio",
         "buildNumber": "1.0.0"
       }
     }
   }
   ```

2. **Login to EAS**

   ```bash
   eas login
   ```

3. **Configure build**

   ```bash
   eas build:configure
   ```

4. **Build for iOS**

   ```bash
   eas build --platform ios
   ```

5. **Submit to App Store**

   ```bash
   eas submit --platform ios
   ```

6. **App Store Connect**

   - Fill in app details
   - Upload screenshots
   - Set pricing
   - Submit for review

#### TestFlight (Beta Testing)

```bash
eas build --platform ios --profile preview
```

---

### Android Deployment (Play Store)

#### Prerequisites

- Google Play Developer Account ($25 one-time)
- EAS CLI installed

#### Steps

1. **Configure app.json**

   ```json
   {
     "expo": {
       "android": {
         "package": "com.yourname.audiostudio",
         "versionCode": 1
       }
     }
   }
   ```

2. **Build APK (for testing)**

   ```bash
   eas build --platform android --profile preview
   ```

3. **Build AAB (for Play Store)**

   ```bash
   eas build --platform android --profile production
   ```

4. **Submit to Play Store**

   ```bash
   eas submit --platform android
   ```

5. **Play Console**

   - Create app listing
   - Upload AAB file
   - Add screenshots
   - Fill content rating
   - Submit for review

---

### Alternative: OTA Updates (Expo)

For updates without app store submission:

```bash
# Publish update
eas update --branch production --message "Bug fixes"
```

Users get updates automatically on next app launch.

---

## 🔐 Environment Variables

### Web (.env.local)

```bash
# Analytics (optional)
NEXT_PUBLIC_GA_ID=your-ga-id

# API Keys (if needed)
NEXT_PUBLIC_API_URL=https://api.example.com
```

### Mobile (app.json)

```json
{
  "expo": {
    "extra": {
      "apiUrl": "https://api.example.com"
    }
  }
}
```

Access in code:

```typescript
import Constants from 'expo-constants'
const apiUrl = Constants.expoConfig?.extra?.apiUrl
```

---

## 🚀 CI/CD Pipeline

### GitHub Actions (Web)

Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy to Vercel

on:
  push:
    branches: [main]
    paths:
      - 'audio-app/web/**'

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      
      - name: Setup Node
        uses: actions/setup-node@v2
        with:
          node-version: '18'
      
      - name: Install dependencies
        run: |
          cd audio-app/web
          npm ci
      
      - name: Build
        run: |
          cd audio-app/web
          npm run build
      
      - name: Deploy to Vercel
        uses: amondnet/vercel-action@v20
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.ORG_ID }}
          vercel-project-id: ${{ secrets.PROJECT_ID }}
          working-directory: ./audio-app/web
```

### GitHub Actions (Mobile)

```yaml
name: EAS Build

on:
  push:
    branches: [main]
    paths:
      - 'audio-app/mobile/**'

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      
      - name: Setup Node
        uses: actions/setup-node@v2
        with:
          node-version: '18'
      
      - name: Setup Expo
        uses: expo/expo-github-action@v7
        with:
          expo-version: latest
          token: ${{ secrets.EXPO_TOKEN }}
      
      - name: Install dependencies
        run: |
          cd audio-app/mobile
          npm ci
      
      - name: EAS Build
        run: |
          cd audio-app/mobile
          eas build --platform all --non-interactive
```

---

## 📊 Monitoring & Analytics

### Web Analytics

**Google Analytics**

```typescript
// app/layout.tsx
import Script from 'next/script'

export default function RootLayout({ children }) {
  return (
    <html>
      <body>
        {children}
        <Script
          src="https://www.googletagmanager.com/gtag/js?id=GA_ID"
          strategy="afterInteractive"
        />
      </body>
    </html>
  )
}
```

**Vercel Analytics**

```typescript
import { Analytics } from '@vercel/analytics/react'

export default function RootLayout({ children }) {
  return (
    <html>
      <body>
        {children}
        <Analytics />
      </body>
    </html>
  )
}
```

### Mobile Analytics

**Expo Analytics**

```bash
npx expo install expo-analytics
```

---

## 🔒 Security Checklist

- [ ] HTTPS enabled
- [ ] Environment variables secured
- [ ] API keys not committed to Git
- [ ] Input validation implemented
- [ ] CORS configured properly
- [ ] Rate limiting (if using APIs)
- [ ] Error messages don't leak sensitive info
- [ ] Dependencies up to date

---

## 📈 Performance Optimization

### Web

- [ ] Images optimized
- [ ] Code splitting implemented
- [ ] Lazy loading for components
- [ ] Bundle size analyzed
- [ ] Lighthouse score > 90

### Mobile

- [ ] App size < 50MB
- [ ] Launch time < 3s
- [ ] Optimized images
- [ ] Reduced dependencies
- [ ] Memory leaks fixed

---

## 📝 Post-Deployment Checklist

- [ ] Test all features in production
- [ ] Verify analytics working
- [ ] Check error logging
- [ ] Monitor performance metrics
- [ ] Set up uptime monitoring
- [ ] Create backup plan
- [ ] Document deployment process
- [ ] Share with users!

---

## 🆘 Troubleshooting

### Build Failures

```bash
# Clear cache
rm -rf .next node_modules
npm install
npm run build
```

### Mobile Build Issues

```bash
# Clear Expo cache
expo start -c

# Reset EAS
eas build:resign
```

---

## 📞 Support Resources

- **Vercel Docs:** https://vercel.com/docs
- **Expo Docs:** https://docs.expo.dev
- **Next.js Docs:** https://nextjs.org/docs
- **EAS Build:** https://docs.expo.dev/build/introduction/
