# Testing Guide - Audio Studio App

## 🧪 Web Application Testing

### Manual Testing Checklist

#### Media Player Mode

- [ ] **File Upload**
  - [ ] Click upload area and select audio file
  - [ ] Try multiple file formats (MP3, WAV, OGG)
  - [ ] Upload multiple files at once
  - [ ] Verify files appear in playlist

- [ ] **Playback Controls**
  - [ ] Click play button - audio should start
  - [ ] Click pause button - audio should pause
  - [ ] Click skip forward - should go to next track
  - [ ] Click skip back - should go to previous track
  - [ ] Verify play/pause icon toggles correctly

- [ ] **Volume Control**
  - [ ] Drag volume slider left/right
  - [ ] Verify percentage updates (0-100%)
  - [ ] Verify audio volume actually changes
  - [ ] Test at 0% (muted), 50%, and 100%

- [ ] **Progress Bar**
  - [ ] Verify progress bar moves during playback
  - [ ] Click/drag on progress bar to seek
  - [ ] Verify time displays update (current/total)
  - [ ] Test seeking to beginning, middle, end

- [ ] **Playlist**
  - [ ] Click different tracks in playlist
  - [ ] Verify current track is highlighted
  - [ ] Verify auto-play next track at end
  - [ ] Test with empty playlist

#### DJ Mode

- [ ] **Deck Loading**
  - [ ] Load file to Deck A
  - [ ] Load file to Deck B
  - [ ] Verify both decks can hold different tracks

- [ ] **Crossfader**
  - [ ] Move crossfader to left (100% Deck A)
  - [ ] Move crossfader to right (100% Deck B)
  - [ ] Move to center (50/50 mix)
  - [ ] Verify percentage display updates

- [ ] **Pitch Control**
  - [ ] Adjust from -12 to +12 semitones
  - [ ] Verify display shows correct value
  - [ ] Click reset button
  - [ ] Verify returns to 0

- [ ] **Tempo Control**
  - [ ] Adjust from 50% to 150%
  - [ ] Verify display updates
  - [ ] Test extreme values
  - [ ] Click reset button

- [ ] **Effects**
  - [ ] Test Reverb slider (0-100%)
  - [ ] Test Delay slider (0-100%)
  - [ ] Test Distortion slider (0-100%)
  - [ ] Verify all values display correctly

- [ ] **3-Band EQ**
  - [ ] Adjust Low frequency (-12 to +12 dB)
  - [ ] Adjust Mid frequency (-12 to +12 dB)
  - [ ] Adjust High frequency (-12 to +12 dB)
  - [ ] Click Reset EQ button
  - [ ] Verify all return to 0

#### Music Creator Mode

- [ ] **Virtual Piano**
  - [ ] Click white keys
  - [ ] Click black keys
  - [ ] Verify visual feedback (key press animation)
  - [ ] Change octave with +/- buttons
  - [ ] Test octaves 0-8
  - [ ] Verify note labels display

- [ ] **Drum Pads**
  - [ ] Click each of 16 drum pads
  - [ ] Verify hover effect
  - [ ] Verify click animation
  - [ ] Check all pad labels

- [ ] **Step Sequencer**
  - [ ] Click steps to toggle on/off
  - [ ] Verify grid pattern visibility
  - [ ] Test all 4 instrument tracks
  - [ ] Adjust BPM (60-200)
  - [ ] Click play button

- [ ] **Synthesizer**
  - [ ] Change waveform (Sine, Square, Sawtooth, Triangle)
  - [ ] Adjust Attack slider
  - [ ] Adjust Release slider
  - [ ] Adjust Filter Cutoff
  - [ ] Adjust Resonance
  - [ ] Adjust Volume

- [ ] **Recording**
  - [ ] Click Start Recording
  - [ ] Verify button changes to "Stop Recording"
  - [ ] Verify recording indicator shows
  - [ ] Click Stop Recording
  - [ ] Test Save button
  - [ ] Test Export button

### UI/UX Testing

- [ ] **Responsive Design**
  - [ ] Test on desktop (1920x1080)
  - [ ] Test on laptop (1366x768)
  - [ ] Test on tablet (768px width)
  - [ ] Test on mobile (375px width)
  - [ ] Verify all controls are accessible

- [ ] **Dark Theme**
  - [ ] Verify all text is readable
  - [ ] Check color contrast
  - [ ] Verify gradient backgrounds
  - [ ] Check hover states

- [ ] **Navigation**
  - [ ] Switch between Player/DJ/Creator modes
  - [ ] Verify smooth transitions
  - [ ] Check sidebar visibility
  - [ ] Test all sidebar buttons

- [ ] **Performance**
  - [ ] Load 50+ tracks in playlist
  - [ ] Adjust multiple sliders quickly
  - [ ] Switch modes rapidly
  - [ ] Check for lag or stuttering

### Browser Compatibility

- [ ] **Chrome/Edge** (v90+)
- [ ] **Firefox** (v85+)
- [ ] **Safari** (v14+)
- [ ] **Opera**
- [ ] **Brave**

### Accessibility

- [ ] Tab navigation works
- [ ] Focus indicators visible
- [ ] Buttons have clear labels
- [ ] Color contrast meets WCAG standards
- [ ] Keyboard shortcuts (if implemented)

---

## 📱 Mobile Application Testing

### Manual Testing Checklist

#### Player Screen

- [ ] **File Import**
  - [ ] Tap "Import Audio Files"
  - [ ] Select files from device
  - [ ] Verify files appear in playlist
  - [ ] Try different file types

- [ ] **Playback**
  - [ ] Tap play button
  - [ ] Tap pause button
  - [ ] Skip to next track
  - [ ] Skip to previous track
  - [ ] Verify track info displays

- [ ] **Volume**
  - [ ] Slide volume control
  - [ ] Verify percentage updates
  - [ ] Test at min/max values

- [ ] **Progress**
  - [ ] Watch progress bar during playback
  - [ ] Verify time displays update

#### DJ Screen

- [ ] **Deck Controls**
  - [ ] Load to Deck A
  - [ ] Load to Deck B
  - [ ] Test crossfader

- [ ] **Effects**
  - [ ] All sliders respond to touch
  - [ ] Values update correctly
  - [ ] Reset buttons work

#### Creator Screen

- [ ] **Piano**
  - [ ] Tap piano keys
  - [ ] Change octaves
  - [ ] Scroll horizontally

- [ ] **Drum Pads**
  - [ ] Tap each pad
  - [ ] Verify touch response
  - [ ] Check all 8 pads

- [ ] **Sequencer**
  - [ ] Tap steps
  - [ ] Adjust BPM
  - [ ] Scroll horizontally

### Device Testing

- [ ] **iOS**
  - [ ] iPhone (latest)
  - [ ] iPhone (older model)
  - [ ] iPad

- [ ] **Android**
  - [ ] Pixel/Samsung (latest)
  - [ ] Older Android (v10+)
  - [ ] Tablet

### Expo Go Testing

- [ ] Scan QR code successfully
- [ ] App loads without crashes
- [ ] Hot reload works
- [ ] All features functional

---

## 🐛 Bug Tracking Template

```markdown
## Bug Report

**Component:** [Player/DJ/Creator]
**Platform:** [Web/iOS/Android]
**Severity:** [Critical/High/Medium/Low]

**Description:**
[Clear description of the bug]

**Steps to Reproduce:**
1. 
2. 
3. 

**Expected Behavior:**
[What should happen]

**Actual Behavior:**
[What actually happens]

**Screenshots/Video:**
[If applicable]

**Environment:**
- OS: 
- Browser/Device: 
- Version: 
```

---

## ✅ Test Results Template

```markdown
## Test Session: [Date]

**Tester:** [Name]
**Platform:** [Web/Mobile]
**Duration:** [Time]

### Results Summary
- Total Tests: 
- Passed: ✅
- Failed: ❌
- Blocked: 🚫

### Critical Issues Found
1. 
2. 

### Minor Issues Found
1. 
2. 

### Notes
- 
```

---

## 🚀 Pre-Deployment Checklist

### Web

- [ ] All TypeScript errors resolved
- [ ] ESLint warnings addressed
- [ ] Build succeeds (`npm run build`)
- [ ] Production build tested locally
- [ ] All audio features work
- [ ] Performance is acceptable
- [ ] No console errors

### Mobile

- [ ] App builds without errors
- [ ] Tested on real devices
- [ ] Permissions working correctly
- [ ] Audio playback stable
- [ ] File picker functional
- [ ] No memory leaks
- [ ] Proper error handling

---

## 📊 Performance Benchmarks

### Web Targets

- **First Contentful Paint:** < 1.5s
- **Time to Interactive:** < 3.5s
- **Largest Contentful Paint:** < 2.5s
- **Cumulative Layout Shift:** < 0.1

### Mobile Targets

- **App Launch Time:** < 3s
- **Audio Start Delay:** < 500ms
- **UI Response Time:** < 100ms
- **Memory Usage:** < 200MB

---

## 🔧 Automated Testing (Future)

### Unit Tests

```typescript
// Example test structure
describe('AudioUtils', () => {
  test('formatTime converts seconds correctly', () => {
    expect(formatTime(90)).toBe('1:30')
  })
})
```

### Integration Tests

- Test audio playback flow
- Test mode switching
- Test state management

### E2E Tests (Playwright/Cypress)

- User flows through each mode
- File upload and playback
- Complete DJ mixing session
- Music creation workflow
