import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { soundEngine } from '../utils/soundEngine';

export type TimerTab = 'pomodoro' | 'stopwatch' | 'quick_countdown';
export type PomodoroPhase = 'work' | 'short_break' | 'long_break';

export interface LapRecord {
  lapNumber: number;
  lapTime: number;
  overallTime: number;
}

interface TimerContextType {
  activeTab: TimerTab;
  setActiveTab: (tab: TimerTab) => void;

  // Pomodoro
  pomoPhase: PomodoroPhase;
  pomoTimeLeft: number;
  isPomoRunning: boolean;
  completedSessions: number;
  togglePomo: () => void;
  resetPomo: () => void;
  switchPomoPhase: (phase: PomodoroPhase) => void;
  tickSoundEnabled: boolean;
  setTickSoundEnabled: (v: boolean) => void;
  pomoWorkDuration: number;
  pomoShortBreak: number;
  pomoLongBreak: number;

  // Stopwatch
  stopwatchTime: number;
  isStopwatchRunning: boolean;
  laps: LapRecord[];
  toggleStopwatch: () => void;
  resetStopwatch: () => void;
  addLap: () => void;
  clearLaps: () => void;

  // Countdown
  customMinutes: number;
  setCustomMinutes: (mins: number) => void;
  customTimeLeft: number;
  isCustomRunning: boolean;
  toggleCustom: () => void;
  resetCustom: () => void;
  startPresetCountdown: (mins: number) => void;
}

const TimerContext = createContext<TimerContextType | null>(null);

export const TimerProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activeTab, setActiveTab] = useState<TimerTab>('pomodoro');

  // Pomodoro
  const [pomoPhase, setPomoPhase] = useState<PomodoroPhase>('work');
  const pomoWorkDuration = 25 * 60;
  const pomoShortBreak = 5 * 60;
  const pomoLongBreak = 15 * 60;
  const [pomoTimeLeft, setPomoTimeLeft] = useState(25 * 60);
  const [isPomoRunning, setIsPomoRunning] = useState(false);
  const [completedSessions, setCompletedSessions] = useState(0);
  const [tickSoundEnabled, setTickSoundEnabled] = useState(false);
  const tickCounterRef = useRef(0);

  // Stopwatch
  const [stopwatchTime, setStopwatchTime] = useState(0);
  const [isStopwatchRunning, setIsStopwatchRunning] = useState(false);
  const [laps, setLaps] = useState<LapRecord[]>([]);
  const stopwatchStartRef = useRef<number>(0);
  const stopwatchElapsedRef = useRef<number>(0);

  // Countdown
  const [customMinutes, setCustomMinutes] = useState(10);
  const [customTimeLeft, setCustomTimeLeft] = useState(10 * 60);
  const [isCustomRunning, setIsCustomRunning] = useState(false);

  // Pomodoro timer loop
  useEffect(() => {
    let interval: number;
    if (isPomoRunning) {
      interval = window.setInterval(() => {
        setPomoTimeLeft((prev) => {
          if (tickSoundEnabled) {
            tickCounterRef.current += 1;
            soundEngine.playTick(tickCounterRef.current % 2 === 0);
          }
          if (prev <= 1) {
            soundEngine.playChime();
            soundEngine.playSuccess();
            if (pomoPhase === 'work') {
              const nextCount = completedSessions + 1;
              setCompletedSessions(nextCount);
              if (nextCount % 4 === 0) {
                setPomoPhase('long_break');
                return pomoLongBreak;
              } else {
                setPomoPhase('short_break');
                return pomoShortBreak;
              }
            } else {
              setPomoPhase('work');
              return pomoWorkDuration;
            }
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isPomoRunning, pomoPhase, completedSessions, tickSoundEnabled]);

  // Stopwatch loop
  useEffect(() => {
    let animId: number;
    if (isStopwatchRunning) {
      stopwatchStartRef.current = performance.now() - stopwatchElapsedRef.current;
      const loop = () => {
        const elapsed = performance.now() - stopwatchStartRef.current;
        stopwatchElapsedRef.current = elapsed;
        setStopwatchTime(elapsed);
        animId = requestAnimationFrame(loop);
      };
      animId = requestAnimationFrame(loop);
    }
    return () => cancelAnimationFrame(animId);
  }, [isStopwatchRunning]);

  // Countdown loop
  useEffect(() => {
    let interval: number;
    if (isCustomRunning) {
      interval = window.setInterval(() => {
        setCustomTimeLeft((prev) => {
          if (prev <= 1) {
            setIsCustomRunning(false);
            soundEngine.playChime();
            soundEngine.playSuccess();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isCustomRunning]);

  const togglePomo = () => {
    soundEngine.playClick();
    setIsPomoRunning((r) => !r);
  };

  const resetPomo = () => {
    soundEngine.playClick();
    setIsPomoRunning(false);
    if (pomoPhase === 'work') setPomoTimeLeft(pomoWorkDuration);
    else if (pomoPhase === 'short_break') setPomoTimeLeft(pomoShortBreak);
    else setPomoTimeLeft(pomoLongBreak);
  };

  const switchPomoPhase = (phase: PomodoroPhase) => {
    soundEngine.playTransition();
    setIsPomoRunning(false);
    setPomoPhase(phase);
    if (phase === 'work') setPomoTimeLeft(pomoWorkDuration);
    else if (phase === 'short_break') setPomoTimeLeft(pomoShortBreak);
    else setPomoTimeLeft(pomoLongBreak);
  };

  const toggleStopwatch = () => {
    soundEngine.playClick();
    setIsStopwatchRunning((r) => !r);
  };

  const resetStopwatch = () => {
    soundEngine.playClick();
    setIsStopwatchRunning(false);
    stopwatchElapsedRef.current = 0;
    setStopwatchTime(0);
    setLaps([]);
  };

  const addLap = () => {
    soundEngine.playClick();
    const lastLapTotal = laps.length > 0 ? laps[0].overallTime : 0;
    const currentLapTime = stopwatchTime - lastLapTotal;
    const newLap: LapRecord = {
      lapNumber: laps.length + 1,
      lapTime: currentLapTime,
      overallTime: stopwatchTime,
    };
    setLaps((prev) => [newLap, ...prev]);
  };

  const clearLaps = () => {
    setLaps([]);
  };

  const toggleCustom = () => {
    soundEngine.playClick();
    setIsCustomRunning((r) => !r);
  };

  const resetCustom = () => {
    soundEngine.playClick();
    setIsCustomRunning(false);
    setCustomTimeLeft(customMinutes * 60);
  };

  const startPresetCountdown = (mins: number) => {
    soundEngine.playClick();
    setCustomMinutes(mins);
    setCustomTimeLeft(mins * 60);
    setIsCustomRunning(true);
  };

  return (
    <TimerContext.Provider
      value={{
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
        clearLaps,
        customMinutes,
        setCustomMinutes,
        customTimeLeft,
        isCustomRunning,
        toggleCustom,
        resetCustom,
        startPresetCountdown,
      }}
    >
      {children}
    </TimerContext.Provider>
  );
};

export const useTimer = () => {
  const context = useContext(TimerContext);
  if (!context) {
    throw new Error('useTimer must be used within a TimerProvider');
  }
  return context;
};
