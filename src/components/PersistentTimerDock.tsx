import React, { useState } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  Timer,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  Clock,
  Bell,
  Sparkles,
} from 'lucide-react';
import { useTimer } from '../context/TimerContext';
import { soundEngine } from '../utils/soundEngine';

export const PersistentTimerDock: React.FC = () => {
  const {
    activeTab,
    setActiveTab,
    pomoPhase,
    pomoTimeLeft,
    isPomoRunning,
    togglePomo,
    resetPomo,
    stopwatchTime,
    isStopwatchRunning,
    toggleStopwatch,
    resetStopwatch,
    customTimeLeft,
    isCustomRunning,
    toggleCustom,
    resetCustom,
    pomoWorkDuration,
    pomoShortBreak,
    pomoLongBreak,
  } = useTimer();

  const [isCollapsed, setIsCollapsed] = useState(false);

  // Formatting helpers
  const formatSeconds = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const formatStopwatch = (ms: number) => {
    const totalSec = Math.floor(ms / 1000);
    const m = Math.floor(totalSec / 60);
    const s = totalSec % 60;
    const cs = Math.floor((ms % 1000) / 10);
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}.${String(cs).padStart(2, '0')}`;
  };

  // Determine active display value, label, and running state
  let displayDigits = '';
  let displayLabel = '';
  let isRunning = false;
  let onToggle = () => {};
  let onReset = () => {};
  let progressRatio = 0;

  if (activeTab === 'pomodoro') {
    displayDigits = formatSeconds(pomoTimeLeft);
    displayLabel = pomoPhase === 'work' ? 'Focus Session' : pomoPhase === 'short_break' ? 'Short Rest' : 'Deep Rest';
    isRunning = isPomoRunning;
    onToggle = togglePomo;
    onReset = resetPomo;
    const total = pomoPhase === 'work' ? pomoWorkDuration : pomoPhase === 'short_break' ? pomoShortBreak : pomoLongBreak;
    progressRatio = Math.max(0, Math.min(1, 1 - pomoTimeLeft / total));
  } else if (activeTab === 'stopwatch') {
    displayDigits = formatStopwatch(stopwatchTime);
    displayLabel = 'Stopwatch';
    isRunning = isStopwatchRunning;
    onToggle = toggleStopwatch;
    onReset = resetStopwatch;
    progressRatio = (stopwatchTime % 60000) / 60000;
  } else {
    displayDigits = formatSeconds(customTimeLeft);
    displayLabel = 'Countdown';
    isRunning = isCustomRunning;
    onToggle = toggleCustom;
    onReset = resetCustom;
    progressRatio = 0.5;
  }

  const scrollTo = (id: string) => {
    soundEngine.playTransition();
    const elem = document.getElementById(id);
    if (elem) {
      elem.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 w-[95%] max-w-2xl select-none transition-all duration-300">
      {/* Collapsed Minimalist Pill */}
      {isCollapsed ? (
        <div className="flex justify-center">
          <button
            onClick={() => {
              soundEngine.playClick();
              setIsCollapsed(false);
            }}
            className="flex items-center gap-3 px-4 py-2 rounded-full bg-[#0d1222]/95 border border-slate-700 shadow-2xl backdrop-blur-md text-xs font-mono text-white hover:border-slate-500 transition group"
          >
            <div className={`w-2 h-2 rounded-full ${isRunning ? 'bg-emerald-400 animate-pulse' : 'bg-slate-500'}`} />
            <span className="font-semibold">{displayLabel}:</span>
            <span className="text-sky-300 font-bold">{displayDigits}</span>
            <ChevronUp className="w-3.5 h-3.5 text-slate-400 group-hover:text-white" />
          </button>
        </div>
      ) : (
        /* Full Persistent Floating Taskbar Dock */
        <div className="relative rounded-2xl bg-[#0d1222]/95 border border-slate-700/80 shadow-2xl backdrop-blur-xl p-3 sm:px-4 sm:py-2.5 flex items-center justify-between gap-3 text-slate-100 overflow-hidden">
          {/* Top Progress Line */}
          <div className="absolute top-0 left-0 right-0 h-1 bg-slate-800">
            <div
              className={`h-full transition-all duration-300 ${
                activeTab === 'pomodoro'
                  ? 'bg-gradient-to-r from-indigo-500 to-sky-400'
                  : activeTab === 'stopwatch'
                  ? 'bg-sky-400'
                  : 'bg-emerald-400'
              }`}
              style={{ width: `${progressRatio * 100}%` }}
            />
          </div>

          {/* Left Zone: Mode Indicator & Digits */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => scrollTo('focus')}
              className="p-2 rounded-xl bg-indigo-500/10 text-indigo-400 hover:bg-indigo-500/20 transition shrink-0"
              title="Open full Focus Timer view"
            >
              <Timer className="w-4 h-4" />
            </button>

            <div>
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-medium text-slate-400 hidden sm:inline">
                  {displayLabel}
                </span>
                {isRunning && (
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse inline-block" />
                )}
              </div>
              <div
                onClick={() => scrollTo('focus')}
                className="text-lg sm:text-xl font-semibold font-mono tabular-nums text-white tracking-tight cursor-pointer hover:text-sky-300 transition leading-none mt-0.5"
                title="Jump to Focus section"
              >
                {displayDigits}
              </div>
            </div>
          </div>

          {/* Center Zone: Active Quick Controls */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              onClick={onReset}
              className="p-2 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-300 transition"
              title="Reset Timer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>

            <button
              onClick={onToggle}
              className={`px-3.5 py-1.5 sm:px-4 sm:py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition shadow-sm ${
                isRunning
                  ? 'bg-amber-500 text-slate-950 hover:bg-amber-400'
                  : 'bg-indigo-600 text-white hover:bg-indigo-500'
              }`}
            >
              {isRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              <span>{isRunning ? 'Pause' : 'Start'}</span>
            </button>

            {/* Quick Mode Switcher Pills */}
            <div className="hidden md:flex items-center p-0.5 bg-[#141b30] rounded-xl border border-slate-800 text-[11px]">
              <button
                onClick={() => {
                  soundEngine.playTransition();
                  setActiveTab('pomodoro');
                }}
                className={`px-2.5 py-1 rounded-lg transition ${
                  activeTab === 'pomodoro'
                    ? 'bg-indigo-600 text-white font-medium'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Pomo
              </button>
              <button
                onClick={() => {
                  soundEngine.playTransition();
                  setActiveTab('stopwatch');
                }}
                className={`px-2.5 py-1 rounded-lg transition ${
                  activeTab === 'stopwatch'
                    ? 'bg-indigo-600 text-white font-medium'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Stopwatch
              </button>
              <button
                onClick={() => {
                  soundEngine.playTransition();
                  setActiveTab('quick_countdown');
                }}
                className={`px-2.5 py-1 rounded-lg transition ${
                  activeTab === 'quick_countdown'
                    ? 'bg-indigo-600 text-white font-medium'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Interval
              </button>
            </div>
          </div>

          {/* Right Zone: Shortcuts & Collapse */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              onClick={() => scrollTo('alarms')}
              className="p-2 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 transition"
              title="Go to Alarm Clock"
            >
              <Bell className="w-3.5 h-3.5" />
            </button>

            <button
              onClick={() => scrollTo('focus')}
              className="p-2 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-300 transition hidden sm:flex"
              title="Expand Focus Section"
            >
              <ExternalLink className="w-3.5 h-3.5" />
            </button>

            <button
              onClick={() => {
                soundEngine.playClick();
                setIsCollapsed(true);
              }}
              className="p-2 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-400 hover:text-white transition"
              title="Minimize taskbar"
            >
              <ChevronDown className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
