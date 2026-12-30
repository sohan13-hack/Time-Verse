# TimeVerse

> **Harmonizing the Rhythms of Earth, Atoms, and Human Moments**  
> *Founded & Designed by **Sohan Jana***

[![Live Website](https://img.shields.io/badge/Live%20Website-time--verse.sohanjana2013.workers.dev-6366f1?style=for-the-badge&logo=cloudflareworkers&logoColor=white)](https://time-verse.sohanjana2013.workers.dev)

🌐 **Live Site**: [https://time-verse.sohanjana2013.workers.dev](https://time-verse.sohanjana2013.workers.dev)

TimeVerse is a serene, charming web application and spatial exploration of human and planetary time. It bridges physical solar cycles, atomic timekeeping precision, and mindful daily flow into a unified, living experience.

---

## ✨ Features

### 🌍 1. Interactive 3D Earth & Global Meridians (`Chrono-Sphere 3D`)
- Interactive WebGL Earth globe rendered with Three.js and procedural high-resolution twilight textures.
- Real-time daylight visualization across continents and oceans.
- Clickable city pins across key global meridians (Greenwich, Cairo, Athens, Kaifeng, Tokyo, New York, Sydney, Boulder).
- Smooth rotation, zoom, orbit controls, and an accessible 2D flat-map mode.

### 🕒 2. World Clock & Meeting Converter
- Live multi-city clocks with daylight/night status indicators.
- **Meeting Planner Scrubber**: Slide through 24 hours to find optimal overlapping waking and working hours across global timezones.
- Instant multi-timezone invitation generator for clipboard sharing.
- City search & custom timezone pins.

### 📍 3. Real-Time Geolocation & Solar Time Sync
- Instant GPS & browser meridian synchronization with one tap.
- Live geographic coordinates (Latitude, Longitude), detected timezone, and UTC offset.
- Real-time calculation of local solar elevation, solar noon, and NTP atomic calibration.

### ⏱️ 4. Mindful Focus Engine & Persistent Floating Taskbar
- **Pomodoro Flow**: Customizable focus (25m), short rest (5m), and deep rest (15m) intervals with gentle circular progress.
- **Precision Stopwatch**: 60 FPS millisecond counter with split recording and exportable lap history.
- **Interval Countdown**: Quick presets (1m to 60m) with Solfeggio completion bells.
- **Always-Visible Floating Taskbar**: A persistent bottom dock that stays accessible across every section of the website with live digits, pause/resume controls, and minimized pill mode.

### 🔔 5. Charming Alarm Clock
- Beautiful synthesized alarm melodies categorized into **Calm** and **Energetic**:
  - *Calm*: Tibetan Singing Bowl (528Hz Solfeggio), Forest Morning Chimes, Zen Water Droplets.
  - *Energetic*: Golden Dawn Sunrise, Celestial Pulsar, Harmonic Awakening.
- Recurrence settings (Daily, Weekdays, Once).
- Real-time alarm monitoring with full-screen ringing overlay, 5-minute snooze, and audio previews.

### 🎉 6. Shareable Event Countdown
- Custom countdowns to birthdays, exams, holidays, celestial eclipses, and project launches.
- Dynamic URL parameter generator (`?countdown_title=...&countdown_date=...`) for instant sharing with friends.
- Celebratory confetti burst upon completion.

### ☀️ 7. Celestial Visual Sky Clock
- Dynamic sky canvas that reflects the user's real local time or simulated 24-hour celestial transit.
- 6 atmospheric phases: Deep Starlight, Gentle Dawn, Azure Zenith, Golden Hour, Twilight Horizon, and Nightfall.
- 3 clock aesthetics: Modern Minimalist, Warm Horology Dial, and Celestial Waveform.

### 🧠 8. Curiosities of Time (Chronos IQ Quiz)
- Engaging physics and calendar trivia covering GPS relativistic time dilation, quartz crystal binary frequencies (32,768 Hz), gravitational time curvature, Planck time, and the 1582 Gregorian calendar leap.
- Detailed scientific explanations and accuracy scoring.

### 🎵 9. Zen Acoustics (Pure Web Audio API)
- 100% synthesized procedural audio using native browser oscillators, gain nodes, and biquad filters.
- Zero external audio file dependencies.
- Subtle raindrop clicks, soft pendulum ticks, singing bowl chimes, and master volume controls with mute toggle.

### 📱 10. Progressive Web App (PWA)
- Installable on desktop (Chromium, Edge) and mobile (Android, iOS Safari).
- Standalone display mode with responsive touch controls.

---

## 🛠️ Technology Stack

- **Framework**: React 19, TypeScript
- **Bundler & Build**: Vite
- **Styling**: Tailwind CSS v4
- **3D Graphics**: Three.js (r160+), OrbitControls
- **Audio**: Web Audio API (Zero-dependency live synthesis)
- **Icons**: Lucide React
- **Celebration**: Canvas-Confetti
- **Typography**: Google Fonts (*Outfit*, *Plus Jakarta Sans*, *JetBrains Mono*)

---

## 🚀 Getting Started

Experience the live deployment at **[https://time-verse.sohanjana2013.workers.dev](https://time-verse.sohanjana2013.workers.dev)**

### Prerequisites

- Node.js (v18 or higher recommended)
- npm or yarn

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/your-username/timeverse.git
   cd timeverse
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.

4. Build for production:
   ```bash
   npm run build
   ```

5. Preview production build:
   ```bash
   npm run preview
   ```

---

## 🏛️ Project Architecture

```
/
├── public/
│   ├── icon.svg             # Scalable brand vector icon
│   └── manifest.json        # Progressive Web App manifest
├── src/
│   ├── components/
│   │   ├── AboutSection.tsx        # Founder Sohan Jana & Location Sync
│   │   ├── AlarmClock.tsx          # Calm & Energetic alarms with ringing overlay
│   │   ├── EventCountdown.tsx      # Shareable countdowns & confetti
│   │   ├── FocusTimer.tsx          # Pomodoro, stopwatch & interval countdowns
│   │   ├── Globe3D.tsx             # Interactive Three.js 3D Earth
│   │   ├── PersistentTimerDock.tsx # Always-visible bottom taskbar
│   │   ├── PWAInstallButton.tsx    # Native install prompt handler
│   │   ├── SoundboardModal.tsx     # Zen acoustics & synthesizer controls
│   │   ├── TimeQuiz.tsx            # Physics & temporal trivia
│   │   ├── VisualSkyClock.tsx      # 24-hour celestial sky transitions
│   │   └── WorldClockConverter.tsx # Multi-city clock & meeting planner
│   ├── context/
│   │   └── TimerContext.tsx        # Shared persistent timer state
│   ├── hooks/
│   │   └── usePWAInstall.ts        # PWA installability hook
│   ├── utils/
│   │   └── soundEngine.ts          # Web Audio API harmonic sound engine
│   ├── App.tsx                     # Root application layout
│   ├── index.css                   # Tailwind v4 theme & celestial styling
│   └── main.tsx                    # React DOM entry point
├── index.html                      # HTML5 entry & Google Fonts
├── metadata.json                   # Applet metadata
├── package.json                    # Project dependencies & scripts
├── tsconfig.json                   # TypeScript configuration
└── vite.config.ts                  # Vite build & asset configuration
```

---

## 👤 Founder & Author

**Sohan Jana**  
*Creator & Chief Architect of TimeVerse*

---

## 📄 License

This project is open-source and available under the [Apache-2.0 License](LICENSE).
