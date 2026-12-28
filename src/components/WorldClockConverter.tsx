import React, { useState, useEffect } from 'react';
import {
  Clock,
  Sun,
  Moon,
  Plus,
  Trash2,
  Calendar,
  Share2,
  Check,
  Search,
  Sparkles,
  RotateCcw,
  Sliders,
  MapPin,
  Navigation,
} from 'lucide-react';
import { soundEngine } from '../utils/soundEngine';

export interface CityClockData {
  id: string;
  name: string;
  country: string;
  timezone: string;
  flag: string;
  isUserLocation?: boolean;
}

const DEFAULT_CITIES: CityClockData[] = [
  { id: 'london', name: 'London', country: 'United Kingdom', timezone: 'Europe/London', flag: '🇬🇧' },
  { id: 'newyork', name: 'New York', country: 'United States', timezone: 'America/New_York', flag: '🇺🇸' },
  { id: 'tokyo', name: 'Tokyo', country: 'Japan', timezone: 'Asia/Tokyo', flag: '🇯🇵' },
  { id: 'paris', name: 'Paris', country: 'France', timezone: 'Europe/Paris', flag: '🇫🇷' },
  { id: 'sanfrancisco', name: 'San Francisco', country: 'United States', timezone: 'America/Los_Angeles', flag: '🇺🇸' },
];

const AVAILABLE_EXTRA_CITIES: CityClockData[] = [
  { id: 'singapore', name: 'Singapore', country: 'Singapore', timezone: 'Asia/Singapore', flag: '🇸🇬' },
  { id: 'sydney', name: 'Sydney', country: 'Australia', timezone: 'Australia/Sydney', flag: '🇦🇺' },
  { id: 'dubai', name: 'Dubai', country: 'United Arab Emirates', timezone: 'Asia/Dubai', flag: '🇦🇪' },
  { id: 'mumbai', name: 'Mumbai', country: 'India', timezone: 'Asia/Kolkata', flag: '🇮🇳' },
  { id: 'berlin', name: 'Berlin', country: 'Germany', timezone: 'Europe/Berlin', flag: '🇩🇪' },
  { id: 'toronto', name: 'Toronto', country: 'Canada', timezone: 'America/Toronto', flag: '🇨🇦' },
  { id: 'seoul', name: 'Seoul', country: 'South Korea', timezone: 'Asia/Seoul', flag: '🇰🇷' },
  { id: 'cairo', name: 'Cairo', country: 'Egypt', timezone: 'Africa/Cairo', flag: '🇪🇬' },
  { id: 'saopaulo', name: 'São Paulo', country: 'Brazil', timezone: 'America/Sao_Paulo', flag: '🇧🇷' },
  { id: 'auckland', name: 'Auckland', country: 'New Zealand', timezone: 'Pacific/Auckland', flag: '🇳🇿' },
  { id: 'zurich', name: 'Zurich', country: 'Switzerland', timezone: 'Europe/Zurich', flag: '🇨🇭' },
];

export const WorldClockConverter: React.FC = () => {
  const [cities, setCities] = useState<CityClockData[]>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('timeverse_calm_cities');
      if (saved) {
        try {
          return JSON.parse(saved);
        } catch {
          // fallback
        }
      }
    }
    return DEFAULT_CITIES;
  });

  const [currentTime, setCurrentTime] = useState<Date>(new Date());
  const [isMeetingMode, setIsMeetingMode] = useState(false);
  const [meetingSliderMinutes, setMeetingSliderMinutes] = useState(() => {
    const d = new Date();
    return d.getHours() * 60 + d.getMinutes();
  });
  const [copiedInvite, setCopiedInvite] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSyncingLocation, setIsSyncingLocation] = useState(false);
  const [syncStatus, setSyncStatus] = useState<string | null>(null);

  // Update clock every second
  useEffect(() => {
    const interval = setInterval(() => {
      const now = new Date();
      setCurrentTime(now);
      if (!isMeetingMode) {
        setMeetingSliderMinutes(now.getHours() * 60 + now.getMinutes());
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [isMeetingMode]);

  // Persist selected cities
  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('timeverse_calm_cities', JSON.stringify(cities));
    }
  }, [cities]);

  // Sync user's real location & local time
  const syncCurrentLocation = () => {
    setIsSyncingLocation(true);
    soundEngine.playClick();

    const userTz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
    const tzCityName = userTz.split('/')[1]?.replace(/_/g, ' ') || 'Your Local City';

    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const userCity: CityClockData = {
            id: 'user_current_location',
            name: `${tzCityName} (You)`,
            country: 'Current Location',
            timezone: userTz,
            flag: '📍',
            isUserLocation: true,
          };

          setCities((prev) => [
            userCity,
            ...prev.filter((c) => c.id !== 'user_current_location'),
          ]);
          setIsSyncingLocation(false);
          setSyncStatus('Synced accurately with your location & timezone');
          soundEngine.playSuccess();
          setTimeout(() => setSyncStatus(null), 3000);
        },
        () => {
          // Fallback to timezone name if GPS permission is denied or unavailable
          const userCity: CityClockData = {
            id: 'user_current_location',
            name: `${tzCityName} (You)`,
            country: 'Detected Timezone',
            timezone: userTz,
            flag: '📍',
            isUserLocation: true,
          };
          setCities((prev) => [
            userCity,
            ...prev.filter((c) => c.id !== 'user_current_location'),
          ]);
          setIsSyncingLocation(false);
          setSyncStatus(`Synced with local timezone: ${userTz}`);
          soundEngine.playChime();
          setTimeout(() => setSyncStatus(null), 3000);
        },
        { timeout: 8000 }
      );
    } else {
      setIsSyncingLocation(false);
    }
  };

  // Calculate target date based on meeting slider or live time
  const targetDate = new Date();
  if (isMeetingMode) {
    const hours = Math.floor(meetingSliderMinutes / 60);
    const minutes = meetingSliderMinutes % 60;
    targetDate.setHours(hours, minutes, 0, 0);
  } else {
    targetDate.setTime(currentTime.getTime());
  }

  const formatCityTime = (date: Date, timezone: string) => {
    try {
      const timeFormatter = new Intl.DateTimeFormat('en-US', {
        timeZone: timezone,
        hour: 'numeric',
        minute: '2-digit',
        second: isMeetingMode ? undefined : '2-digit',
        hour12: true,
      });

      const dateFormatter = new Intl.DateTimeFormat('en-US', {
        timeZone: timezone,
        weekday: 'short',
        month: 'short',
        day: 'numeric',
      });

      const hourOnlyFormatter = new Intl.DateTimeFormat('en-US', {
        timeZone: timezone,
        hour: 'numeric',
        hour12: false,
      });

      const hourNum = parseInt(hourOnlyFormatter.format(date), 10);
      const isDay = hourNum >= 6 && hourNum < 18;
      const isWorkHours = hourNum >= 9 && hourNum <= 18;

      return {
        timeStr: timeFormatter.format(date),
        dateStr: dateFormatter.format(date),
        hour: hourNum,
        isDay,
        isWorkHours,
      };
    } catch {
      return {
        timeStr: '--:--',
        dateStr: '---',
        hour: 12,
        isDay: true,
        isWorkHours: true,
      };
    }
  };

  const removeCity = (id: string) => {
    soundEngine.playClick();
    setCities(cities.filter((c) => c.id !== id));
  };

  const addCity = (city: CityClockData) => {
    if (cities.some((c) => c.id === city.id)) return;
    soundEngine.playSuccess();
    setCities([...cities, city]);
    setShowAddModal(false);
  };

  const copyMeetingSummary = () => {
    soundEngine.playClick();
    const lines = cities.map((c) => {
      const info = formatCityTime(targetDate, c.timezone);
      return `• ${c.flag} ${c.name}: ${info.timeStr} (${info.dateStr})`;
    });

    const summary = `🕒 Meeting Horizon Times:\n${lines.join('\n')}\nCoordinated calmly via TimeVerse.`;
    navigator.clipboard.writeText(summary);
    setCopiedInvite(true);
    setTimeout(() => setCopiedInvite(false), 2500);
  };

  const resetToNow = () => {
    soundEngine.playClick();
    const now = new Date();
    setMeetingSliderMinutes(now.getHours() * 60 + now.getMinutes());
    setIsMeetingMode(false);
  };

  const allAvailable = [...DEFAULT_CITIES, ...AVAILABLE_EXTRA_CITIES].filter(
    (item, index, self) => index === self.findIndex((t) => t.id === item.id)
  );

  const filteredExtraCities = allAvailable.filter(
    (c) =>
      !cities.some((active) => active.id === c.id) &&
      (c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.country.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div className="w-full rounded-3xl bg-[#0c101d] border border-slate-800 p-6 sm:p-8 shadow-xl flex flex-col gap-6">
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-400">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-semibold font-display text-white tracking-tight flex items-center gap-2">
                World Clock & Meeting Harmonies
                <span className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-300 border border-emerald-500/20">
                  Live Sync
                </span>
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Harmonize across timezones, observe daylight shifts, and coordinate peaceful meetings.
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          {/* Location Sync Button */}
          <button
            onClick={syncCurrentLocation}
            disabled={isSyncingLocation}
            className="px-3.5 py-2 rounded-xl text-xs font-medium bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20 border border-emerald-500/20 flex items-center gap-1.5 transition"
            title="Sync your current location and time"
          >
            <Navigation className={`w-3.5 h-3.5 ${isSyncingLocation ? 'animate-spin' : ''}`} />
            {isSyncingLocation ? 'Locating...' : 'Sync My Location'}
          </button>

          <button
            onClick={() => {
              soundEngine.playClick();
              setIsMeetingMode(!isMeetingMode);
            }}
            className={`px-3.5 py-2 rounded-xl text-xs font-medium flex items-center gap-1.5 transition ${
              isMeetingMode
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'bg-slate-800/80 hover:bg-slate-700 text-slate-300'
            }`}
          >
            <Sliders className="w-3.5 h-3.5" />
            {isMeetingMode ? 'Exit Planner' : 'Meeting Planner'}
          </button>

          <button
            onClick={() => {
              soundEngine.playClick();
              setShowAddModal(true);
            }}
            className="px-3.5 py-2 rounded-xl text-xs font-medium bg-slate-800/80 hover:bg-slate-700 text-slate-300 border border-slate-700 flex items-center gap-1.5 transition"
          >
            <Plus className="w-3.5 h-3.5" />
            Add City
          </button>
        </div>
      </div>

      {/* Sync Status Banner */}
      {syncStatus && (
        <div className="p-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2 animate-in fade-in">
          <Sparkles className="w-4 h-4 shrink-0" />
          <span>{syncStatus}</span>
        </div>
      )}

      {/* Meeting Converter Scrubber Drawer (When active) */}
      {isMeetingMode && (
        <div className="p-5 rounded-2xl bg-[#11172a] border border-indigo-500/30 shadow-lg flex flex-col gap-3.5 animate-in fade-in duration-200">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-indigo-400" />
              <span className="text-xs font-semibold text-white tracking-wide">
                Simulate Meeting Hour
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={resetToNow}
                className="px-2.5 py-1 rounded-lg text-xs text-slate-300 bg-slate-800 hover:bg-slate-700 flex items-center gap-1 transition"
              >
                <RotateCcw className="w-3 h-3" /> Reset to Now
              </button>
              <button
                onClick={copyMeetingSummary}
                className="px-3.5 py-1 rounded-lg text-xs font-medium bg-indigo-600 text-white hover:bg-indigo-500 flex items-center gap-1.5 transition shadow-sm"
              >
                {copiedInvite ? <Check className="w-3 h-3" /> : <Share2 className="w-3 h-3" />}
                {copiedInvite ? 'Copied to Clipboard!' : 'Copy Meeting Times'}
              </button>
            </div>
          </div>

          <div className="space-y-1">
            <div className="flex justify-between text-xs font-mono text-slate-400 px-1">
              <span>00:00 (Midnight)</span>
              <span className="text-indigo-300 font-semibold text-sm">
                {String(Math.floor(meetingSliderMinutes / 60)).padStart(2, '0')}:
                {String(meetingSliderMinutes % 60).padStart(2, '0')}
              </span>
              <span>23:59 (Nightfall)</span>
            </div>
            <input
              type="range"
              min="0"
              max="1439"
              step="15"
              value={meetingSliderMinutes}
              onChange={(e) => {
                setMeetingSliderMinutes(parseInt(e.target.value, 10));
                soundEngine.playHover();
              }}
              className="w-full accent-indigo-500 h-2 bg-slate-800 rounded-lg cursor-pointer"
            />
          </div>

          <div className="flex items-center justify-between text-xs text-slate-400 pt-1">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 inline-block" />
              Optimal Work Hours (9 AM – 6 PM)
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-slate-600 inline-block" />
              Rest / Personal Time
            </span>
          </div>
        </div>
      )}

      {/* City Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {cities.map((city) => {
          const { timeStr, dateStr, hour, isDay, isWorkHours } = formatCityTime(
            targetDate,
            city.timezone
          );

          return (
            <div
              key={city.id}
              className={`relative p-5 rounded-2xl border transition-all flex flex-col justify-between group ${
                city.isUserLocation
                  ? 'bg-[#111827] border-emerald-500/40 shadow-md ring-1 ring-emerald-500/20'
                  : isMeetingMode && isWorkHours
                  ? 'bg-[#12192e] border-emerald-500/30 shadow-md'
                  : 'bg-[#101424] hover:bg-[#151a30] border-slate-800'
              }`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <span className="text-xl">{city.flag}</span>
                    <div>
                      <h4 className="text-sm font-semibold text-white leading-tight font-display flex items-center gap-1.5">
                        {city.name}
                        {city.isUserLocation && (
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-300 font-normal">
                            Current
                          </span>
                        )}
                      </h4>
                      <span className="text-xs text-slate-400">{city.country}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <div
                      title={isDay ? 'Daylight' : 'Night'}
                      className={`p-1.5 rounded-xl ${
                        isDay
                          ? 'bg-amber-400/10 text-amber-300'
                          : 'bg-indigo-500/10 text-indigo-300'
                      }`}
                    >
                      {isDay ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                    </div>

                    {cities.length > 2 && (
                      <button
                        onClick={() => removeCity(city.id)}
                        title="Remove city"
                        className="p-1.5 rounded-xl text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 opacity-0 group-hover:opacity-100 transition"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                <div className="mt-5">
                  <div className="text-3xl font-semibold font-mono tabular-nums text-white tracking-tight">
                    {timeStr}
                  </div>
                  <div className="flex items-center gap-2 mt-1.5 text-xs text-slate-400">
                    <Calendar className="w-3.5 h-3.5 text-sky-400" />
                    <span>{dateStr}</span>
                  </div>
                </div>
              </div>

              <div className="mt-5 pt-3.5 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
                <span>
                  {city.timezone.split('/')[1]?.replace(/_/g, ' ') || city.timezone}
                </span>

                {isMeetingMode && (
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-medium ${
                      isWorkHours
                        ? 'bg-emerald-500/10 text-emerald-300 border border-emerald-500/20'
                        : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    {isWorkHours ? 'Awake & Active' : 'Off Hours'}
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Add City Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="w-full max-w-md bg-[#0f1424] border border-slate-700 rounded-3xl p-6 shadow-2xl flex flex-col gap-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h4 className="text-base font-semibold font-display text-white">
                Add Global Timezone
              </h4>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-xs text-slate-400 hover:text-white px-2.5 py-1 bg-slate-800 rounded-lg"
              >
                Close
              </button>
            </div>

            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="text"
                placeholder="Search city or country..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-2 bg-[#141a2e] border border-slate-700 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-400"
              />
            </div>

            <div className="max-h-60 overflow-y-auto space-y-1.5 pr-1">
              {filteredExtraCities.length === 0 ? (
                <div className="p-4 text-center text-xs text-slate-400">
                  No matching cities found or already added.
                </div>
              ) : (
                filteredExtraCities.map((c) => (
                  <button
                    key={c.id}
                    onClick={() => addCity(c)}
                    className="w-full p-3 rounded-2xl bg-[#141a2e] hover:bg-[#1a213a] border border-slate-800 text-left flex items-center justify-between transition group"
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-lg">{c.flag}</span>
                      <div>
                        <span className="text-sm font-medium text-white group-hover:text-sky-300 transition">
                          {c.name}
                        </span>
                        <span className="text-xs text-slate-400 block">{c.country}</span>
                      </div>
                    </div>
                    <Plus className="w-4 h-4 text-slate-400 group-hover:text-emerald-400 transition" />
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
