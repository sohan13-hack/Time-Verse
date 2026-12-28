import React, { useState, useEffect } from 'react';
import {
  Sun,
  Moon,
  Sparkles,
  Sliders,
  RotateCcw,
  Zap,
  Eye,
  Compass,
} from 'lucide-react';
import { soundEngine } from '../utils/soundEngine';

type ClockStyle = 'modern' | 'horology' | 'celestial';

export const VisualSkyClock: React.FC = () => {
  const [clockStyle, setClockStyle] = useState<ClockStyle>('modern');
  const [isLiveMode, setIsLiveMode] = useState(true);
  const [currentTime, setCurrentTime] = useState<Date>(new Date());
  const [simulatedMinutes, setSimulatedMinutes] = useState(() => {
    const d = new Date();
    return d.getHours() * 60 + d.getMinutes();
  });

  useEffect(() => {
    const interval = setInterval(() => {
      const now = new Date();
      setCurrentTime(now);
      if (isLiveMode) {
        setSimulatedMinutes(now.getHours() * 60 + now.getMinutes());
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [isLiveMode]);

  const hours = Math.floor(simulatedMinutes / 60);
  const minutes = simulatedMinutes % 60;
  const seconds = isLiveMode ? currentTime.getSeconds() : 30;

  const getAtmosphere = (totalMins: number) => {
    const h = totalMins / 60;
    if (h >= 0 && h < 5) {
      return {
        phase: 'Deep Starlight',
        skyBg: 'from-[#060914] via-[#0d1429] to-[#080d1e]',
        sunElevation: -45,
        celestialBody: 'moon',
        celestialColor: '#e0e7ff',
        horizonGlow: 'rgba(99, 102, 241, 0.12)',
        accent: '#818cf8',
        description: 'Serene cosmic quiet. Deep restorative rest.',
      };
    } else if (h >= 5 && h < 8) {
      return {
        phase: 'Gentle Dawn',
        skyBg: 'from-[#171329] via-[#2f1f38] to-[#e08365]',
        sunElevation: 12,
        celestialBody: 'sun',
        celestialColor: '#fcd34d',
        horizonGlow: 'rgba(251, 146, 60, 0.3)',
        accent: '#f59e0b',
        description: 'Soft pastel sunlight refracting across the morning horizon.',
      };
    } else if (h >= 8 && h < 16) {
      return {
        phase: 'Azure Zenith',
        skyBg: 'from-[#0c2a47] via-[#104b7a] to-[#2aa6df]',
        sunElevation: 75,
        celestialBody: 'sun',
        celestialColor: '#fef08a',
        horizonGlow: 'rgba(56, 189, 248, 0.28)',
        accent: '#38bdf8',
        description: 'Bright daylight clarity, illuminating global work and focus.',
      };
    } else if (h >= 16 && h < 18.5) {
      return {
        phase: 'Golden Hour',
        skyBg: 'from-[#1a142e] via-[#48203b] to-[#d97706]',
        sunElevation: 22,
        celestialBody: 'sun',
        celestialColor: '#fde047',
        horizonGlow: 'rgba(245, 158, 11, 0.35)',
        accent: '#f59e0b',
        description: 'Warm, charming amber glow lengthening peaceful shadows.',
      };
    } else if (h >= 18.5 && h < 21) {
      return {
        phase: 'Twilight Horizon',
        skyBg: 'from-[#110e24] via-[#27193b] to-[#c026d3]',
        sunElevation: -6,
        celestialBody: 'moon',
        celestialColor: '#fbcfe8',
        horizonGlow: 'rgba(192, 38, 211, 0.25)',
        accent: '#c026d3',
        description: 'Soft violet and rose dusk settling across the landscape.',
      };
    } else {
      return {
        phase: 'Nightfall',
        skyBg: 'from-[#070a16] via-[#0f1730] to-[#141e3d]',
        sunElevation: -32,
        celestialBody: 'moon',
        celestialColor: '#cbd5e1',
        horizonGlow: 'rgba(56, 189, 248, 0.15)',
        accent: '#38bdf8',
        description: 'Peaceful evening quietude and gentle starlight.',
      };
    }
  };

  const atmosphere = getAtmosphere(simulatedMinutes);
  const hours12 = hours % 12 || 12;
  const ampm = hours >= 12 ? 'PM' : 'AM';
  const pad = (n: number) => String(n).padStart(2, '0');

  const celestialX = Math.max(10, Math.min(90, ((simulatedMinutes - 360 + 1440) % 1440) / 14.4));
  const celestialY = 25 + Math.sin((simulatedMinutes / 1440) * Math.PI * 2) * 20;

  return (
    <div className="w-full rounded-3xl border border-slate-800 shadow-xl overflow-hidden flex flex-col bg-[#0a0d18]">
      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between px-6 py-4 bg-[#0d1222] border-b border-slate-800 gap-3 z-10">
        <div>
          <h3 className="text-base font-semibold font-display text-white tracking-tight flex items-center gap-2">
            Celestial Sky & Visual Clock
            <span
              className="text-xs font-medium px-2.5 py-0.5 rounded-full"
              style={{
                backgroundColor: `${atmosphere.accent}15`,
                color: atmosphere.accent,
                border: `1px solid ${atmosphere.accent}30`,
              }}
            >
              {atmosphere.phase}
            </span>
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">{atmosphere.description}</p>
        </div>

        {/* Style Switches */}
        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex items-center p-1 bg-[#13192e] rounded-2xl border border-slate-800">
            {(['modern', 'horology', 'celestial'] as ClockStyle[]).map((st) => (
              <button
                key={st}
                onClick={() => {
                  soundEngine.playTransition();
                  setClockStyle(st);
                }}
                className={`px-3 py-1 rounded-xl text-xs font-medium capitalize transition ${
                  clockStyle === st
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          <button
            onClick={() => {
              soundEngine.playClick();
              setIsLiveMode(!isLiveMode);
            }}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-medium flex items-center gap-1.5 transition ${
              isLiveMode
                ? 'bg-emerald-500/10 text-emerald-300 border border-emerald-500/30'
                : 'bg-amber-400/10 text-amber-300 border border-amber-400/30'
            }`}
          >
            <Zap className="w-3.5 h-3.5" />
            {isLiveMode ? 'Live Sky' : 'Time Travel'}
          </button>
        </div>
      </div>

      {/* Main Celestial Sky Canvas */}
      <div
        className={`relative w-full h-[380px] sm:h-[430px] bg-gradient-to-b ${atmosphere.skyBg} transition-colors duration-1000 p-6 flex flex-col justify-between overflow-hidden`}
      >
        {/* Soft starlight overlay */}
        <div className="absolute inset-0 pointer-events-none opacity-40 bg-[radial-gradient(white_1px,transparent_1px)] [background-size:28px_28px]" />

        {/* Celestial Body (Sun or Moon) */}
        <div
          className="absolute transition-all duration-700 pointer-events-none -translate-x-1/2 -translate-y-1/2"
          style={{
            left: `${celestialX}%`,
            top: `${celestialY}%`,
          }}
        >
          {atmosphere.celestialBody === 'sun' ? (
            <div className="relative">
              <div
                className="w-16 h-16 sm:w-20 sm:h-20 rounded-full"
                style={{
                  backgroundColor: atmosphere.celestialColor,
                  boxShadow: `0 0 45px ${atmosphere.celestialColor}aa, 0 0 90px ${atmosphere.celestialColor}44`,
                }}
              />
              <Sun className="w-7 h-7 text-amber-900 absolute inset-0 m-auto opacity-60" />
            </div>
          ) : (
            <div className="relative">
              <div
                className="w-14 h-14 sm:w-16 sm:h-16 rounded-full"
                style={{
                  backgroundColor: atmosphere.celestialColor,
                  boxShadow: `0 0 30px ${atmosphere.celestialColor}88`,
                }}
              />
              <Moon className="w-6 h-6 text-slate-800 absolute inset-0 m-auto opacity-50" />
            </div>
          )}
        </div>

        {/* Ambient Horizon Glow Line */}
        <div
          className="absolute bottom-0 left-0 right-0 h-28 pointer-events-none transition-all duration-1000"
          style={{
            background: `radial-gradient(ellipse at 50% 100%, ${atmosphere.horizonGlow} 0%, transparent 70%)`,
          }}
        />

        {/* Clock Face Variations */}
        <div className="relative z-10 flex flex-col items-center justify-center my-auto">
          {/* 1. MODERN MINIMALIST */}
          {clockStyle === 'modern' && (
            <div className="p-6 sm:p-8 rounded-3xl bg-black/40 backdrop-blur-md border border-white/10 shadow-xl flex flex-col items-center">
              <div className="flex items-center gap-2 sm:gap-3 text-5xl sm:text-7xl font-semibold font-mono tabular-nums text-white tracking-tight">
                <span>{pad(hours12)}</span>
                <span className="text-slate-400 font-light">:</span>
                <span>{pad(minutes)}</span>
                <span className="text-slate-400 font-light">:</span>
                <span className="text-sky-300">{pad(seconds)}</span>
                <span className="text-base sm:text-xl font-display text-indigo-300 ml-2 self-start font-medium">
                  {ampm}
                </span>
              </div>
              <div className="flex items-center gap-3 mt-3 text-xs text-slate-300">
                <span>Sun Angle: {atmosphere.sunElevation}°</span>
                <span>·</span>
                <span>{atmosphere.phase}</span>
              </div>
            </div>
          )}

          {/* 2. WARM HOROLOGY DIAL */}
          {clockStyle === 'horology' && (
            <div className="p-6 sm:p-7 rounded-3xl bg-[#0e1322]/80 backdrop-blur-md border border-amber-400/20 shadow-xl flex flex-col items-center">
              <div className="flex items-center gap-2 sm:gap-3">
                {[pad(hours12), pad(minutes), pad(seconds)].map((digitPair, idx) => (
                  <React.Fragment key={idx}>
                    <div className="p-3 sm:p-4 rounded-2xl bg-[#090d18] border border-amber-400/30 shadow-inner">
                      <span className="text-4xl sm:text-6xl font-medium font-mono text-amber-300">
                        {digitPair}
                      </span>
                    </div>
                    {idx < 2 && (
                      <span className="text-2xl sm:text-4xl font-light text-amber-400/80">
                        :
                      </span>
                    )}
                  </React.Fragment>
                ))}
                <span className="text-sm font-semibold font-mono text-amber-200 ml-1">
                  {ampm}
                </span>
              </div>
              <span className="text-xs text-amber-200/70 mt-3 font-medium">
                Refined Mechanical Horology Tone
              </span>
            </div>
          )}

          {/* 3. CELESTIAL WAVEFORM */}
          {clockStyle === 'celestial' && (
            <div className="p-8 rounded-3xl bg-white/10 backdrop-blur-lg border border-white/20 shadow-xl flex flex-col items-center">
              <div className="text-5xl sm:text-7xl font-bold font-display tracking-tight text-white drop-shadow-md">
                {pad(hours12)}:{pad(minutes)}:{pad(seconds)} {ampm}
              </div>
              <span className="text-xs text-slate-200 mt-2 font-medium">
                Harmonic Celestial Transit
              </span>
            </div>
          )}
        </div>

        {/* Sky telemetry bar */}
        <div className="relative z-10 flex items-center justify-between text-xs text-white/80 px-2">
          <span className="flex items-center gap-1.5 font-medium">
            <Compass className="w-3.5 h-3.5 text-sky-400" />
            24-Hour Solar Journey
          </span>
          <span>{atmosphere.phase}</span>
        </div>
      </div>

      {/* 24-Hour Scrubber */}
      <div className="p-4 bg-[#0c101d] border-t border-slate-800 flex flex-col gap-2">
        <div className="flex items-center justify-between text-xs text-slate-400">
          <span className="flex items-center gap-1.5">
            <Sliders className="w-3.5 h-3.5 text-indigo-400" />
            Time Travel Scrubber:
          </span>
          <span className="text-white font-medium">
            {pad(hours)}:{pad(minutes)} ({atmosphere.phase})
          </span>
          {!isLiveMode && (
            <button
              onClick={() => {
                soundEngine.playClick();
                setIsLiveMode(true);
              }}
              className="text-xs text-emerald-400 hover:underline flex items-center gap-1 font-medium"
            >
              <RotateCcw className="w-3 h-3" /> Sync Real Time
            </button>
          )}
        </div>

        <input
          type="range"
          min="0"
          max="1439"
          value={simulatedMinutes}
          onChange={(e) => {
            setIsLiveMode(false);
            setSimulatedMinutes(parseInt(e.target.value, 10));
            soundEngine.playHover();
          }}
          className="w-full accent-indigo-500 h-2 bg-slate-800 rounded-lg cursor-pointer"
        />

        <div className="flex justify-between text-[11px] text-slate-500 pt-0.5 font-mono">
          <span>00:00 Night</span>
          <span>06:00 Dawn</span>
          <span>12:00 Noon</span>
          <span>18:00 Sunset</span>
          <span>23:59 Midnight</span>
        </div>
      </div>
    </div>
  );
};
