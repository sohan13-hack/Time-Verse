import React, { useState } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  Flag,
  Volume2,
  VolumeX,
  Timer,
  Copy,
  Check,
  Heart,
} from 'lucide-react';
import { soundEngine } from '../utils/soundEngine';
import { useTimer, PomodoroPhase } from '../context/TimerContext';

export const FocusTimer: React.FC = () => {
  const {
    activeTab,
    setActiveTab,
    pomoPhase,
    pomoTimeLeft,
    isPomoRunning,
    completedSessions,
    togglePomo,
    resetPomo,
    switchPomoPhase,
    tickSoundEnabled,
    setTickSoundEnabled,
    pomoWorkDuration,
    pomoShortBreak,
    pomoLongBreak,
    stopwatchTime,
    isStopwatchRunning,
    laps,
    toggleStopwatch,
    resetStopwatch,
    addLap,
    customMinutes,
    customTimeLeft,
    isCustomRunning,
    toggleCustom,
    resetCustom,
    startPresetCountdown,
  } = useTimer();

  const [copiedLaps, setCopiedLaps] = useState(false);

  const formatSeconds = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const formatStopwatch = (ms: number) => {
    const totalSec = Math.floor(ms / 1000);
    const minutes = Math.floor(totalSec / 60);
    const seconds = totalSec % 60;
    const centiseconds = Math.floor((ms % 1000) / 10);
    return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}.${String(
      centiseconds
    ).padStart(2, '0')}`;
  };

  const copyLaps = () => {
    soundEngine.playClick();
    const text = laps
      .map((l) => `Lap ${l.lapNumber}: ${formatStopwatch(l.lapTime)} (Split: ${formatStopwatch(l.overallTime)})`)
      .join('\n');
    navigator.clipboard.writeText(`⏱️ Stopwatch Laps:\n${text}`);
    setCopiedLaps(true);
    setTimeout(() => setCopiedLaps(false), 2000);
  };

  const totalPhaseDuration =
    pomoPhase === 'work' ? pomoWorkDuration : pomoPhase === 'short_break' ? pomoShortBreak : pomoLongBreak;
  const pomoProgress = Math.max(0, Math.min(1, pomoTimeLeft / totalPhaseDuration));
  const circleRadius = 110;
  const circumference = 2 * Math.PI * circleRadius;
  const strokeDashoffset = circumference * (1 - pomoProgress);

  return (
    <div id="focus" className="w-full rounded-3xl bg-[#0c101d] border border-slate-800 p-6 sm:p-8 shadow-xl flex flex-col gap-6 scroll-mt-24">
      {/* Header & Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-400">
              <Timer className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-semibold font-display text-white tracking-tight flex items-center gap-2">
                Mindful Focus & Time Rhythms
                <span className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-indigo-500/10 text-indigo-300 border border-indigo-500/20">
                  Always-Sync
                </span>
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Gentle Pomodoro cycles, serene intervals, and precision lap tracking synced to your floating taskbar.
              </p>
            </div>
          </div>
        </div>

        {/* Tab switchers */}
        <div className="flex items-center p-1 bg-[#121626] rounded-2xl border border-slate-800">
          <button
            onClick={() => {
              soundEngine.playTransition();
              setActiveTab('pomodoro');
            }}
            className={`px-4 py-2 rounded-xl text-xs font-medium transition ${
              activeTab === 'pomodoro'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Pomodoro
          </button>
          <button
            onClick={() => {
              soundEngine.playTransition();
              setActiveTab('stopwatch');
            }}
            className={`px-4 py-2 rounded-xl text-xs font-medium transition ${
              activeTab === 'stopwatch'
                ? 'bg-indigo-600 text-white shadow-sm'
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
            className={`px-4 py-2 rounded-xl text-xs font-medium transition ${
              activeTab === 'quick_countdown'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Countdown
          </button>
        </div>
      </div>

      {/* TAB 1: POMODORO */}
      {activeTab === 'pomodoro' && (
        <div className="flex flex-col items-center justify-center py-6 gap-6">
          <div className="flex items-center gap-2 p-1.5 bg-[#121626] rounded-2xl border border-slate-800">
            <button
              onClick={() => switchPomoPhase('work')}
              className={`px-4 py-1.5 rounded-xl text-xs font-medium transition ${
                pomoPhase === 'work'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Focus (25m)
            </button>
            <button
              onClick={() => switchPomoPhase('short_break')}
              className={`px-4 py-1.5 rounded-xl text-xs font-medium transition ${
                pomoPhase === 'short_break'
                  ? 'bg-sky-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Rest (5m)
            </button>
            <button
              onClick={() => switchPomoPhase('long_break')}
              className={`px-4 py-1.5 rounded-xl text-xs font-medium transition ${
                pomoPhase === 'long_break'
                  ? 'bg-indigo-500 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Deep Rest (15m)
            </button>
          </div>

          {/* Calming Circular Progress Ring */}
          <div className="relative w-64 h-64 flex items-center justify-center">
            <svg className="w-full h-full transform -rotate-90">
              <circle
                cx="128"
                cy="128"
                r={circleRadius}
                fill="none"
                stroke="#171e33"
                strokeWidth="8"
              />
              <circle
                cx="128"
                cy="128"
                r={circleRadius}
                fill="none"
                stroke={pomoPhase === 'work' ? '#6366f1' : pomoPhase === 'short_break' ? '#38bdf8' : '#818cf8'}
                strokeWidth="8"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                className="transition-all duration-1000 ease-linear"
              />
            </svg>

            <div className="absolute flex flex-col items-center justify-center text-center">
              <span className="text-4xl sm:text-5xl font-semibold font-mono tabular-nums text-white tracking-tight">
                {formatSeconds(pomoTimeLeft)}
              </span>
              <span className="text-xs text-slate-400 mt-1 capitalize font-medium">
                {pomoPhase.replace('_', ' ')}
              </span>
            </div>
          </div>

          {/* Action Controls */}
          <div className="flex items-center gap-3">
            <button
              onClick={resetPomo}
              title="Reset timer"
              className="p-3.5 rounded-2xl bg-slate-800/80 hover:bg-slate-700 text-slate-300 transition"
            >
              <RotateCcw className="w-4 h-4" />
            </button>

            <button
              onClick={togglePomo}
              className={`px-8 py-3.5 rounded-2xl font-semibold text-sm tracking-wide flex items-center gap-2 transition shadow-md ${
                isPomoRunning
                  ? 'bg-amber-500 text-slate-950 hover:bg-amber-400'
                  : 'bg-indigo-600 text-white hover:bg-indigo-500'
              }`}
            >
              {isPomoRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              {isPomoRunning ? 'Pause Flow' : 'Begin Focus'}
            </button>

            <button
              onClick={() => {
                soundEngine.playClick();
                setTickSoundEnabled(!tickSoundEnabled);
              }}
              title="Toggle soft pendulum tick"
              className={`p-3.5 rounded-2xl transition ${
                tickSoundEnabled
                  ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/40'
                  : 'bg-slate-800/80 hover:bg-slate-700 text-slate-400'
              }`}
            >
              {tickSoundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>
          </div>

          <div className="flex items-center gap-4 text-xs text-slate-400 pt-2 border-t border-slate-800/80">
            <span className="flex items-center gap-1.5">
              <Heart className="w-3.5 h-3.5 text-rose-400" />
              Completed Intervals: <strong className="text-white">{completedSessions}</strong>
            </span>
            <span>·</span>
            <span>Gentle Ticking: {tickSoundEnabled ? 'Active' : 'Muted'}</span>
          </div>
        </div>
      )}

      {/* TAB 2: STOPWATCH */}
      {activeTab === 'stopwatch' && (
        <div className="flex flex-col items-center justify-center py-6 gap-6">
          <div className="p-8 rounded-3xl bg-[#11172a] border border-slate-700/60 shadow-lg flex flex-col items-center">
            <span className="text-4xl sm:text-6xl font-semibold font-mono tabular-nums text-white tracking-tight">
              {formatStopwatch(stopwatchTime)}
            </span>
            <span className="text-xs text-sky-400 mt-2 font-medium">
              Precision Lap Stopwatch
            </span>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={resetStopwatch}
              title="Reset"
              className="p-3.5 rounded-2xl bg-slate-800/80 hover:bg-slate-700 text-slate-300 transition"
            >
              <RotateCcw className="w-4 h-4" />
            </button>

            <button
              onClick={toggleStopwatch}
              className={`px-8 py-3.5 rounded-2xl font-semibold text-sm tracking-wide flex items-center gap-2 transition shadow-md ${
                isStopwatchRunning
                  ? 'bg-amber-500 text-slate-950 hover:bg-amber-400'
                  : 'bg-indigo-600 text-white hover:bg-indigo-500'
              }`}
            >
              {isStopwatchRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              {isStopwatchRunning ? 'Pause' : 'Start'}
            </button>

            <button
              onClick={addLap}
              disabled={!isStopwatchRunning}
              title="Record Lap"
              className="p-3.5 rounded-2xl bg-slate-800/80 hover:bg-slate-700 text-sky-400 disabled:opacity-40 transition"
            >
              <Flag className="w-4 h-4" />
            </button>
          </div>

          {laps.length > 0 && (
            <div className="w-full max-w-md bg-[#101526] rounded-2xl border border-slate-800 p-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                <span className="text-xs font-semibold text-white flex items-center gap-1.5">
                  <Flag className="w-3.5 h-3.5 text-sky-400" /> Recorded Laps ({laps.length})
                </span>
                <button
                  onClick={copyLaps}
                  className="px-2.5 py-1 rounded-lg text-xs text-slate-300 bg-slate-800 hover:bg-slate-700 flex items-center gap-1 transition"
                >
                  {copiedLaps ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                  {copiedLaps ? 'Copied' : 'Copy'}
                </button>
              </div>

              <div className="max-h-48 overflow-y-auto space-y-1 mt-2 pr-1 font-mono text-xs">
                {laps.map((lap) => (
                  <div
                    key={lap.lapNumber}
                    className="flex items-center justify-between p-2 rounded-xl bg-[#141a2e] border border-slate-800/80"
                  >
                    <span className="text-slate-400">Lap {String(lap.lapNumber).padStart(2, '0')}</span>
                    <span className="text-sky-300 font-medium">{formatStopwatch(lap.lapTime)}</span>
                    <span className="text-slate-500 text-[11px]">Total: {formatStopwatch(lap.overallTime)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: QUICK COUNTDOWN */}
      {activeTab === 'quick_countdown' && (
        <div className="flex flex-col items-center justify-center py-6 gap-6">
          <div className="flex flex-wrap items-center justify-center gap-2">
            {[1, 5, 10, 15, 25, 45, 60].map((m) => (
              <button
                key={m}
                onClick={() => startPresetCountdown(m)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-medium transition ${
                  customMinutes === m
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'bg-slate-800/80 hover:bg-slate-700 text-slate-300'
                }`}
              >
                {m} Min
              </button>
            ))}
          </div>

          <div className="p-8 rounded-3xl bg-[#11172a] border border-slate-700/60 shadow-lg flex flex-col items-center">
            <span className="text-5xl sm:text-6xl font-semibold font-mono tabular-nums text-white tracking-tight">
              {formatSeconds(customTimeLeft)}
            </span>
            <span className="text-xs text-sky-400 mt-2 font-medium">
              Calm Interval Countdown
            </span>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={resetCustom}
              title="Reset"
              className="p-3.5 rounded-2xl bg-slate-800/80 hover:bg-slate-700 text-slate-300 transition"
            >
              <RotateCcw className="w-4 h-4" />
            </button>

            <button
              onClick={toggleCustom}
              className={`px-8 py-3.5 rounded-2xl font-semibold text-sm tracking-wide flex items-center gap-2 transition shadow-md ${
                isCustomRunning
                  ? 'bg-amber-500 text-slate-950 hover:bg-amber-400'
                  : 'bg-indigo-600 text-white hover:bg-indigo-500'
              }`}
            >
              {isCustomRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              {isCustomRunning ? 'Pause' : 'Start Countdown'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
