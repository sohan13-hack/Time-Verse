import React, { useState, useEffect } from 'react';
import {
  Clock,
  Globe as GlobeIcon,
  Timer,
  Calendar,
  CloudSun,
  BrainCircuit,
  Volume2,
  VolumeX,
  Radio,
  Sun,
  Moon,
  Sparkles,
  Menu,
  X,
  ArrowDown,
  Navigation,
  User,
  Bell,
} from 'lucide-react';
import { soundEngine } from './utils/soundEngine';
import { TimerProvider } from './context/TimerContext';
import { PersistentTimerDock } from './components/PersistentTimerDock';
import { SoundboardModal } from './components/SoundboardModal';
import { Globe3D } from './components/Globe3D';
import { WorldClockConverter } from './components/WorldClockConverter';
import { FocusTimer } from './components/FocusTimer';
import { AlarmClock } from './components/AlarmClock';
import { EventCountdown } from './components/EventCountdown';
import { VisualSkyClock } from './components/VisualSkyClock';
import { TimeQuiz } from './components/TimeQuiz';
import { AboutSection } from './components/AboutSection';
import { PWAInstallButton } from './components/PWAInstallButton';

export default function App() {
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [isMuted, setIsMuted] = useState(soundEngine.getIsMuted());
  const [showSoundboard, setShowSoundboard] = useState(false);
  const [showLicense, setShowLicense] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Live Local Time for Hero
  const [heroTime, setHeroTime] = useState<Date>(new Date());
  const [userTz, setUserTz] = useState<string>('');

  useEffect(() => {
    setUserTz(Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC');
    const timer = setInterval(() => {
      setHeroTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Sync dark class on document root
  useEffect(() => {
    const root = document.documentElement;
    if (isDarkMode) {
      root.classList.add('dark');
      root.classList.remove('light');
    } else {
      root.classList.add('light');
      root.classList.remove('dark');
    }
  }, [isDarkMode]);

  const toggleMute = () => {
    const next = !isMuted;
    setIsMuted(next);
    soundEngine.setMuted(next);
    if (!next) soundEngine.playClick();
  };

  const scrollToSection = (id: string) => {
    soundEngine.playTransition();
    setMobileMenuOpen(false);
    const elem = document.getElementById(id);
    if (elem) {
      elem.scrollIntoView({ behavior: 'smooth' });
    }
  };

  // Format Hero Time
  const heroHours = String(heroTime.getHours() % 12 || 12).padStart(2, '0');
  const heroMinutes = String(heroTime.getMinutes()).padStart(2, '0');
  const heroSeconds = String(heroTime.getSeconds()).padStart(2, '0');
  const heroAmpm = heroTime.getHours() >= 12 ? 'PM' : 'AM';
  const heroDate = heroTime.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <TimerProvider>
      <div
        className={`min-h-screen relative font-sans transition-colors duration-300 pb-28 ${
          isDarkMode
            ? 'bg-[#090d18] text-slate-100'
            : 'bg-[#f6f8fc] text-slate-900'
        }`}
      >
        {/* ALWAYS-VISIBLE PERSISTENT TIMER & FOCUS DOCK */}
        <PersistentTimerDock />

        {/* Zen Acoustics Modal */}
        <SoundboardModal
          isOpen={showSoundboard}
          onClose={() => setShowSoundboard(false)}
          isMuted={isMuted}
          onToggleMute={toggleMute}
        />

        {/* MIT License Modal */}
        {showLicense && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-in fade-in duration-200"
            onClick={() => setShowLicense(false)}
          >
            <div
              className="relative w-full max-w-lg bg-[#0f1426] border border-slate-700 rounded-3xl shadow-2xl p-6 sm:p-7 text-slate-100"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between pb-4 border-b border-slate-800">
                <div>
                  <h2 className="text-base font-semibold font-display text-white tracking-tight">
                    MIT License
                  </h2>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Copyright (c) 2027 Sohan Jana · Open-Source Software
                  </p>
                </div>
                <button
                  onClick={() => {
                    soundEngine.playClick();
                    setShowLicense(false);
                  }}
                  className="px-2.5 py-1 text-xs text-slate-400 hover:text-white bg-slate-800/80 hover:bg-slate-700 rounded-lg transition"
                >
                  Close
                </button>
              </div>
              <pre className="mt-4 max-h-80 overflow-y-auto whitespace-pre-wrap text-xs font-mono text-slate-300 leading-relaxed bg-[#0a0e1b] p-4 rounded-2xl border border-slate-800">
{`MIT License

Copyright (c) 2027 Sohan Jana

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.`}
              </pre>
            </div>
          </div>
        )}

        {/* TOP NAVIGATION BAR */}
        <header
          className={`sticky top-0 z-30 flex items-center justify-between gap-8 px-6 py-4 border-b backdrop-blur-md transition-colors ${
            isDarkMode
              ? 'bg-[#090d18]/90 border-slate-800/80'
              : 'bg-white/90 border-slate-200'
          }`}
        >
          {/* Zone 1: Single text element wordmark */}
          <a
            href="#"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="text-xl font-bold font-display tracking-tight text-white whitespace-nowrap shrink-0 flex items-center gap-2.5"
          >
            <div className="p-1.5 rounded-xl bg-indigo-500/10 text-indigo-400">
              <Clock className="w-5 h-5" />
            </div>
            <span>TimeVerse</span>
          </a>

          {/* Zone 2: Clean single-line text navigation links */}
          <nav className="hidden lg:flex items-center gap-6 text-xs font-medium text-slate-400">
            <button
              onClick={() => scrollToSection('globe')}
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              3D Globe
            </button>
            <button
              onClick={() => scrollToSection('worldclock')}
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              World Clock
            </button>
            <button
              onClick={() => scrollToSection('focus')}
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Focus Timer
            </button>
            <button
              onClick={() => scrollToSection('alarms')}
              className="hover:text-white transition-colors whitespace-nowrap shrink-0 flex items-center gap-1"
            >
              <Bell className="w-3.5 h-3.5 text-amber-400" /> Alarms
            </button>
            <button
              onClick={() => scrollToSection('sky')}
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Visual Sky
            </button>
            <button
              onClick={() => scrollToSection('about')}
              className="hover:text-indigo-300 transition-colors whitespace-nowrap shrink-0 font-semibold"
            >
              About & Founder
            </button>
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="flex items-center gap-2.5 shrink-0">
            <PWAInstallButton />

            <button
              onClick={() => {
                soundEngine.playClick();
                setShowSoundboard(true);
              }}
              className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium text-white bg-indigo-600 rounded-xl hover:bg-indigo-500 transition whitespace-nowrap shrink-0 shadow-sm"
            >
              <Radio className="w-3.5 h-3.5" />
              Zen Acoustics
            </button>

            {/* Theme Switcher */}
            <button
              onClick={() => {
                soundEngine.playClick();
                setIsDarkMode(!isDarkMode);
              }}
              title="Toggle Day / Night Theme"
              className="p-2 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-300 transition"
            >
              {isDarkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-indigo-600" />}
            </button>

            {/* Mobile hamburger menu toggle */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 rounded-xl bg-slate-800 text-slate-300 hover:text-white"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </header>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden fixed inset-x-0 top-[65px] z-20 p-5 bg-[#0b0f1d] border-b border-slate-800 shadow-2xl flex flex-col gap-2.5 font-sans text-xs animate-in slide-in-from-top-2">
            <button
              onClick={() => scrollToSection('globe')}
              className="p-3 text-left rounded-xl bg-[#12182c] text-white hover:text-sky-300"
            >
              🌍 3D Earth & Horizons
            </button>
            <button
              onClick={() => scrollToSection('worldclock')}
              className="p-3 text-left rounded-xl bg-[#12182c] text-white hover:text-sky-300"
            >
              🕒 World Clock & Meeting Converter
            </button>
            <button
              onClick={() => scrollToSection('focus')}
              className="p-3 text-left rounded-xl bg-[#12182c] text-white hover:text-sky-300"
            >
              ⏱️ Mindful Focus Timer (Pomodoro)
            </button>
            <button
              onClick={() => scrollToSection('alarms')}
              className="p-3 text-left rounded-xl bg-[#1a1f33] text-amber-300 font-medium"
            >
              🔔 Alarm Clock (Calm & Energetic)
            </button>
            <button
              onClick={() => scrollToSection('countdown')}
              className="p-3 text-left rounded-xl bg-[#12182c] text-white hover:text-sky-300"
            >
              🎉 Anticipated Milestones
            </button>
            <button
              onClick={() => scrollToSection('sky')}
              className="p-3 text-left rounded-xl bg-[#12182c] text-white hover:text-sky-300"
            >
              ☀️ Celestial Visual Sky Clock
            </button>
            <button
              onClick={() => scrollToSection('about')}
              className="p-3 text-left rounded-xl bg-[#1a213a] text-indigo-300 font-semibold border border-indigo-500/20"
            >
              📍 About & Founder Sohan Jana
            </button>
          </div>
        )}

        {/* Secondary Location & Zen Toolbar */}
        <div
          className={`px-6 py-2.5 border-b text-xs flex items-center justify-between flex-wrap gap-3 ${
            isDarkMode ? 'bg-[#0b0e1b] border-slate-800/80 text-slate-400' : 'bg-slate-100 border-slate-200 text-slate-600'
          }`}
        >
          <div className="flex items-center gap-2.5">
            <span className="flex items-center gap-1.5 text-emerald-400 font-medium">
              <Sparkles className="w-3.5 h-3.5" /> Planetary Meridian Synchronized
            </span>
            <span>·</span>
            <span>Founder: Sohan Jana</span>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => scrollToSection('about')}
              className="text-xs text-sky-400 hover:underline flex items-center gap-1 font-medium"
            >
              <Navigation className="w-3.5 h-3.5" /> Sync My Location
            </button>

            <button
              onClick={toggleMute}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium flex items-center gap-1 transition ${
                isMuted
                  ? 'bg-rose-500/10 text-rose-300 border border-rose-500/20'
                  : 'bg-emerald-500/10 text-emerald-300 border border-emerald-500/20'
              }`}
            >
              {isMuted ? <VolumeX className="w-3 h-3" /> : <Volume2 className="w-3 h-3" />}
              {isMuted ? 'Muted' : 'Acoustics On'}
            </button>
          </div>
        </div>

        {/* MAIN CONTAINER */}
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex flex-col gap-16">
          {/* HERO SECTION */}
          <section className="relative w-full rounded-3xl overflow-hidden p-8 sm:p-14 border border-slate-800 bg-[#0d1222] shadow-xl flex flex-col items-center justify-center text-center">
            <div className="absolute -top-32 -left-32 w-80 h-80 rounded-full bg-indigo-500/10 blur-3xl pointer-events-none" />
            <div className="absolute -bottom-32 -right-32 w-80 h-80 rounded-full bg-sky-500/10 blur-3xl pointer-events-none" />

            <div className="relative z-10 inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-xs font-medium text-indigo-300 mb-5">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Spatial Horology & Mindfulness · Founded by Sohan Jana</span>
            </div>

            <h1 className="relative z-10 text-3xl sm:text-5xl lg:text-6xl font-bold font-display tracking-tight text-white max-w-4xl text-wrap-balance">
              Harmonizing the Rhythms of Earth, Atoms, & Moments
            </h1>

            <p className="relative z-10 text-sm sm:text-base text-slate-300 mt-4 max-w-2xl leading-relaxed font-sans">
              A serene exploration of timekeeping—with a persistent focus taskbar, gentle and energetic alarms, 3D global meridians, and mindful focus flow.
            </p>

            {/* Calm Hero Live Clock Display */}
            <div className="relative z-10 mt-9 p-8 sm:p-10 rounded-3xl bg-[#11172a]/90 border border-slate-700/60 shadow-xl flex flex-col items-center">
              <div className="flex items-center gap-3 sm:gap-4 text-5xl sm:text-8xl font-semibold font-mono tabular-nums text-white tracking-tight">
                <span>{heroHours}</span>
                <span className="text-slate-500 font-light">:</span>
                <span>{heroMinutes}</span>
                <span className="text-slate-500 font-light">:</span>
                <span className="text-sky-300">{heroSeconds}</span>
                <span className="text-xl sm:text-3xl font-display text-indigo-300 ml-2 self-start font-medium">
                  {heroAmpm}
                </span>
              </div>

              <div className="flex items-center gap-3 mt-4 text-xs sm:text-sm text-slate-300 font-medium">
                <Calendar className="w-4 h-4 text-sky-400" />
                <span>{heroDate}</span>
                <span>·</span>
                <span className="text-emerald-400">
                  {userTz || 'Local Standard Time'}
                </span>
              </div>
            </div>

            {/* Quick Jump Bento Pills */}
            <div className="relative z-10 mt-8 flex flex-wrap items-center justify-center gap-2.5">
              <button
                onClick={() => scrollToSection('globe')}
                className="px-4 py-2 rounded-xl text-xs font-medium bg-[#141a2e] hover:bg-[#1a223c] text-slate-200 border border-slate-700 transition flex items-center gap-1.5"
              >
                <GlobeIcon className="w-3.5 h-3.5 text-sky-400" /> 3D Globe
              </button>
              <button
                onClick={() => scrollToSection('worldclock')}
                className="px-4 py-2 rounded-xl text-xs font-medium bg-[#141a2e] hover:bg-[#1a223c] text-slate-200 border border-slate-700 transition flex items-center gap-1.5"
              >
                <Clock className="w-3.5 h-3.5 text-emerald-400" /> World Clock
              </button>
              <button
                onClick={() => scrollToSection('focus')}
                className="px-4 py-2 rounded-xl text-xs font-medium bg-[#141a2e] hover:bg-[#1a223c] text-slate-200 border border-slate-700 transition flex items-center gap-1.5"
              >
                <Timer className="w-3.5 h-3.5 text-indigo-400" /> Focus Timer
              </button>
              <button
                onClick={() => scrollToSection('alarms')}
                className="px-4 py-2 rounded-xl text-xs font-medium bg-[#141a2e] hover:bg-[#1a223c] text-slate-200 border border-slate-700 transition flex items-center gap-1.5"
              >
                <Bell className="w-3.5 h-3.5 text-amber-400" /> Alarm Clock
              </button>
              <button
                onClick={() => scrollToSection('sky')}
                className="px-4 py-2 rounded-xl text-xs font-medium bg-[#141a2e] hover:bg-[#1a223c] text-slate-200 border border-slate-700 transition flex items-center gap-1.5"
              >
                <CloudSun className="w-3.5 h-3.5 text-amber-400" /> Visual Sky
              </button>
              <button
                onClick={() => scrollToSection('about')}
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-300 border border-indigo-500/30 transition flex items-center gap-1.5"
              >
                <User className="w-3.5 h-3.5" /> About Sohan Jana
              </button>
            </div>

            <div className="relative z-10 mt-8 text-slate-500 animate-bounce">
              <ArrowDown className="w-5 h-5 mx-auto" />
            </div>
          </section>

          {/* SECTION 1: 3D INTERACTIVE GLOBE */}
          <section id="globe" className="scroll-mt-24">
            <Globe3D />
          </section>

          {/* SECTION 2: WORLD CLOCK & MEETING PLANNER */}
          <section id="worldclock" className="scroll-mt-24">
            <WorldClockConverter />
          </section>

          {/* SECTION 3: FOCUS TIMER */}
          <section id="focus" className="scroll-mt-24">
            <FocusTimer />
          </section>

          {/* SECTION 4: ALARM CLOCK */}
          <section id="alarms" className="scroll-mt-24">
            <AlarmClock />
          </section>

          {/* SECTION 5: EVENT COUNTDOWN */}
          <section id="countdown" className="scroll-mt-24">
            <EventCountdown />
          </section>

          {/* SECTION 6: VISUAL SKY CLOCK */}
          <section id="sky" className="scroll-mt-24">
            <VisualSkyClock />
          </section>

          {/* SECTION 7: TIME QUIZ */}
          <section id="quiz" className="scroll-mt-24">
            <TimeQuiz />
          </section>

          {/* SECTION 9: ABOUT SECTION (FOUNDER SOHAN JANA & LOCATION SYNC) */}
          <AboutSection />
        </main>

        {/* FOOTER */}
        <footer
          className={`mt-20 border-t px-6 py-12 transition-colors ${
            isDarkMode
              ? 'bg-[#070a14] border-slate-800 text-slate-400'
              : 'bg-white border-slate-200 text-slate-600'
          }`}
        >
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-6 text-xs">
            <div className="flex items-center gap-3">
              <Clock className="w-5 h-5 text-indigo-400" />
              <span className="font-semibold text-white font-display text-sm">
                TimeVerse
              </span>
              <span>·</span>
              <span>Founded by <strong className="text-slate-200">Sohan Jana</strong></span>
            </div>

            <div className="flex items-center gap-4 flex-wrap">
              <button
                onClick={() => scrollToSection('about')}
                className="hover:text-indigo-300 transition"
              >
                About & Mission
              </button>
              <span>·</span>
              <button
                onClick={() => scrollToSection('alarms')}
                className="hover:text-amber-300 transition"
              >
                Alarm Clock
              </button>
              <span>·</span>
              <button
                onClick={() => setShowSoundboard(true)}
                className="hover:text-sky-300 transition"
              >
                Zen Acoustics
              </button>
              <span>·</span>
              <button
                onClick={() => {
                  soundEngine.playClick();
                  setShowLicense(true);
                }}
                className="hover:text-emerald-300 transition"
              >
                MIT License
              </button>
              <span>·</span>
              <span>© 2027 Sohan Jana</span>
            </div>
          </div>
        </footer>
      </div>
    </TimerProvider>
  );
}
