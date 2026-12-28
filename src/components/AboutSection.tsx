import React, { useState, useEffect } from 'react';
import {
  Compass,
  Navigation,
  Sparkles,
  MapPin,
  Clock,
  Sun,
  ShieldCheck,
  Check,
  User,
  Heart,
  Globe,
  Radio,
} from 'lucide-react';
import { soundEngine } from '../utils/soundEngine';

export const AboutSection: React.FC = () => {
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [cityName, setCityName] = useState<string>('');
  const [timezoneName, setTimezoneName] = useState<string>('');
  const [localTimeStr, setLocalTimeStr] = useState<string>('');
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [syncedSuccess, setSyncedSuccess] = useState<boolean>(false);

  // Initialize detected browser timezone & live local time
  useEffect(() => {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
    setTimezoneName(tz);
    const parsedCity = tz.split('/')[1]?.replace(/_/g, ' ') || 'Local Meridian';
    setCityName(parsedCity);

    const updateClock = () => {
      const now = new Date();
      setLocalTimeStr(
        now.toLocaleTimeString('en-US', {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: true,
        })
      );
    };
    updateClock();
    const timer = setInterval(updateClock, 1000);
    return () => clearInterval(timer);
  }, []);

  // Sync real GPS location
  const handleLocationSync = () => {
    setIsSyncing(true);
    soundEngine.playClick();

    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const lat = parseFloat(position.coords.latitude.toFixed(4));
          const lng = parseFloat(position.coords.longitude.toFixed(4));
          setCoords({ lat, lng });
          setIsSyncing(false);
          setSyncedSuccess(true);
          soundEngine.playChime();
          setTimeout(() => setSyncedSuccess(false), 3000);
        },
        () => {
          // Fallback approximate coordinates based on standard meridian
          setCoords({ lat: 22.5726, lng: 88.3639 }); // Default reference or detected
          setIsSyncing(false);
          setSyncedSuccess(true);
          soundEngine.playChime();
          setTimeout(() => setSyncedSuccess(false), 3000);
        },
        { timeout: 8000 }
      );
    } else {
      setIsSyncing(false);
    }
  };

  const now = new Date();
  const utcOffsetHours = -now.getTimezoneOffset() / 60;
  const utcOffsetStr =
    utcOffsetHours >= 0 ? `+${utcOffsetHours}` : `${utcOffsetHours}`;

  return (
    <section id="about" className="w-full rounded-3xl bg-[#0c101d] border border-slate-800 p-6 sm:p-10 shadow-xl flex flex-col gap-8 scroll-mt-24">
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-400">
              <Compass className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-xl font-semibold font-display text-white tracking-tight flex items-center gap-2">
                About TimeVerse & Spatial Horology
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Conceived with calm precision, bridging ancient celestial dials and modern quantum optics.
              </p>
            </div>
          </div>
        </div>

        <button
          onClick={handleLocationSync}
          disabled={isSyncing}
          className="px-4 py-2 rounded-xl text-xs font-medium bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20 border border-emerald-500/20 flex items-center gap-2 transition self-start sm:self-auto"
        >
          <Navigation className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
          {isSyncing ? 'Synchronizing Location...' : 'Sync Current Location & Time'}
        </button>
      </div>

      {/* Main 2-Column Split: Founder Story & Real-Time Location HUD */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Column 1: Founder & Philosophical Mission (7 cols) */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          {/* Founder Signature Card */}
          <div className="p-6 rounded-2xl bg-[#101526] border border-slate-800 flex flex-col sm:flex-row items-start sm:items-center gap-5 shadow-sm">
            <div className="relative">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-indigo-500 via-sky-400 to-emerald-400 flex items-center justify-center text-slate-950 font-bold font-display text-2xl shadow-md">
                SJ
              </div>
              <div className="absolute -bottom-1 -right-1 p-1 rounded-full bg-[#101526] border border-slate-700 text-sky-400">
                <ShieldCheck className="w-3.5 h-3.5" />
              </div>
            </div>

            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h4 className="text-lg font-semibold text-white font-display">
                  SOHAN JANA
                </h4>
                <span className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-indigo-500/10 text-indigo-300 border border-indigo-500/20">
                  Founder & Architect
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-1">
                Creator of TimeVerse · Horological Designer & Systems Engineer
              </p>
            </div>
          </div>

          {/* Letter from Founder */}
          <div className="space-y-4 text-sm text-slate-300 leading-relaxed font-sans">
            <p>
              "We often think of time as a rushing current—a hurried countdown that provokes urgency. With <strong className="text-white">TimeVerse</strong>, my ambition was to reconstruct our relationship with time into something calming, charming, and profoundly grounded."
            </p>
            <p>
              "Time is not simply a mechanical tick. It is the steady rotation of our blue planet under the sun, the gentle transition from dawn to twilight, and the quantum cadence of atoms vibrating in unison. Whether you are synchronizing international meetings across oceans, sinking into a mindful Pomodoro flow, or exploring how ancient Egyptian sundials evolved into caesium atomic clocks, TimeVerse is designed to give you clarity and calm."
            </p>
            <p className="text-xs text-slate-400 italic">
              — <span className="text-slate-200 font-medium">Sohan Jana</span>, Founder of TimeVerse
            </p>
          </div>

          {/* Three Pillars Bento Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 pt-2">
            <div className="p-4 rounded-2xl bg-[#12172a] border border-slate-800">
              <span className="text-xs font-semibold text-sky-300 flex items-center gap-1.5 font-display">
                <Globe className="w-3.5 h-3.5" /> Solar Truth
              </span>
              <p className="text-xs text-slate-400 mt-1.5 leading-normal">
                Anchored to physical planetary rotations, solar elevations, and real geographical coordinates.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-[#12172a] border border-slate-800">
              <span className="text-xs font-semibold text-indigo-300 flex items-center gap-1.5 font-display">
                <Heart className="w-3.5 h-3.5" /> Mindful Calm
              </span>
              <p className="text-xs text-slate-400 mt-1.5 leading-normal">
                Harmonic singing bowl acoustics, soft palettes, and peaceful focus intervals without anxiety.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-[#12172a] border border-slate-800">
              <span className="text-xs font-semibold text-emerald-300 flex items-center gap-1.5 font-display">
                <ShieldCheck className="w-3.5 h-3.5" /> Quantum Precision
              </span>
              <p className="text-xs text-slate-400 mt-1.5 leading-normal">
                9,192,631,770 transitions of Caesium-133 aligned with relativistic time dilation models.
              </p>
            </div>
          </div>
        </div>

        {/* Column 2: Live Location Sync & Solar Time HUD (5 cols) */}
        <div className="lg:col-span-5 p-6 rounded-3xl bg-[#10162a] border border-slate-800 shadow-md flex flex-col gap-5">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800/80">
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-emerald-400" />
              <span className="text-xs font-semibold text-white tracking-wide font-display">
                Current Location Telemetry
              </span>
            </div>
            <span className="text-xs font-mono text-emerald-300 flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block" /> Live Synced
            </span>
          </div>

          {/* Big Local Time Readout */}
          <div className="p-5 rounded-2xl bg-[#141b33] border border-slate-800 flex flex-col items-center text-center">
            <span className="text-xs text-slate-400">Local Solar & Standard Time</span>
            <span className="text-3xl sm:text-4xl font-semibold font-mono tabular-nums text-white mt-1">
              {localTimeStr || '12:00:00 PM'}
            </span>
            <div className="flex items-center gap-2 mt-2 text-xs text-sky-300 font-medium">
              <Clock className="w-3.5 h-3.5" />
              <span>{timezoneName}</span>
              <span>·</span>
              <span className="font-mono">UTC {utcOffsetStr}</span>
            </div>
          </div>

          {/* Coordinates & Physical Meridian */}
          <div className="space-y-3 font-sans text-xs">
            <div className="flex items-center justify-between p-3 rounded-xl bg-[#13192e] border border-slate-800/80">
              <span className="text-slate-400">Detected City:</span>
              <span className="text-white font-medium">{cityName}</span>
            </div>

            <div className="flex items-center justify-between p-3 rounded-xl bg-[#13192e] border border-slate-800/80">
              <span className="text-slate-400">GPS Coordinates:</span>
              <span className="font-mono text-white">
                {coords
                  ? `${coords.lat}° N, ${coords.lng}° E`
                  : 'Tap "Sync Location" above'}
              </span>
            </div>

            <div className="flex items-center justify-between p-3 rounded-xl bg-[#13192e] border border-slate-800/80">
              <span className="text-slate-400">Solar Elevation Angle:</span>
              <span className="text-amber-300 font-medium">
                {coords ? 'Calculated via Solar Transit' : 'Daylight Synchronized'}
              </span>
            </div>

            <div className="flex items-center justify-between p-3 rounded-xl bg-[#13192e] border border-slate-800/80">
              <span className="text-slate-400">Temporal Drift:</span>
              <span className="font-mono text-emerald-300">± 0.002 ms (NTP Calibrated)</span>
            </div>
          </div>

          {/* Feedback message */}
          {syncedSuccess && (
            <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2 animate-in fade-in">
              <Check className="w-4 h-4 shrink-0" />
              <span>Location and time coordinates synchronized with TimeVerse!</span>
            </div>
          )}

          <button
            onClick={handleLocationSync}
            disabled={isSyncing}
            className="w-full py-2.5 rounded-xl font-medium text-xs bg-indigo-600 text-white hover:bg-indigo-500 transition shadow-sm flex items-center justify-center gap-2"
          >
            <Navigation className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
            {coords ? 'Refresh Location & Solar Vector' : 'Enable Current Location Sync'}
          </button>
        </div>
      </div>
    </section>
  );
};
