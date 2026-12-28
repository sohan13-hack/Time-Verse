import React, { useState, useEffect, useRef } from 'react';
import {
  Bell,
  BellOff,
  Plus,
  Trash2,
  Play,
  Square,
  Clock,
  Sparkles,
  Volume2,
  Check,
  RotateCcw,
  Zap,
  Heart,
} from 'lucide-react';
import { soundEngine, AlarmSoundId, ALARM_SOUND_LIST } from '../utils/soundEngine';

export interface AlarmItem {
  id: string;
  time: string; // "HH:MM" 24h format
  label: string;
  enabled: boolean;
  soundId: AlarmSoundId;
  repeat: 'once' | 'daily' | 'weekdays';
}

const DEFAULT_ALARMS: AlarmItem[] = [
  {
    id: 'alarm_1',
    time: '07:00',
    label: 'Morning Sunlight & Awakening',
    enabled: true,
    soundId: 'golden_dawn',
    repeat: 'daily',
  },
  {
    id: 'alarm_2',
    time: '14:30',
    label: 'Mindful Breathing & Hydration',
    enabled: false,
    soundId: 'singing_bowl',
    repeat: 'weekdays',
  },
  {
    id: 'alarm_3',
    time: '22:30',
    label: 'Evening Twilight & Rest Preparation',
    enabled: true,
    soundId: 'forest_chimes',
    repeat: 'daily',
  },
];

export const AlarmClock: React.FC = () => {
  const [alarms, setAlarms] = useState<AlarmItem[]>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('timeverse_alarms');
      if (saved) {
        try {
          return JSON.parse(saved);
        } catch {
          // ignore
        }
      }
    }
    return DEFAULT_ALARMS;
  });

  const [showAddModal, setShowAddModal] = useState(false);
  const [previewingSound, setPreviewingSound] = useState<AlarmSoundId | null>(null);

  // New Alarm Form State
  const [newHour, setNewHour] = useState('08');
  const [newMinute, setNewMinute] = useState('00');
  const [newPeriod, setNewPeriod] = useState<'AM' | 'PM'>('AM');
  const [newLabel, setNewLabel] = useState('');
  const [newSoundId, setNewSoundId] = useState<AlarmSoundId>('golden_dawn');
  const [newRepeat, setNewRepeat] = useState<AlarmItem['repeat']>('daily');

  // Active Ringing Alarm State
  const [ringingAlarm, setRingingAlarm] = useState<AlarmItem | null>(null);
  const lastTriggeredMinuteRef = useRef<string>('');

  // Persist alarms
  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('timeverse_alarms', JSON.stringify(alarms));
    }
  }, [alarms]);

  // Real-time alarm checker every second
  useEffect(() => {
    const interval = setInterval(() => {
      const now = new Date();
      const currentHours = String(now.getHours()).padStart(2, '0');
      const currentMinutes = String(now.getMinutes()).padStart(2, '0');
      const timeKey = `${currentHours}:${currentMinutes}`;

      // Prevent firing multiple times in the same minute
      if (timeKey === lastTriggeredMinuteRef.current) return;

      const dayOfWeek = now.getDay(); // 0 is Sunday, 6 is Saturday
      const isWeekday = dayOfWeek >= 1 && dayOfWeek <= 5;

      const triggered = alarms.find((a) => {
        if (!a.enabled) return false;
        if (a.time !== timeKey) return false;

        if (a.repeat === 'weekdays' && !isWeekday) return false;
        return true;
      });

      if (triggered) {
        lastTriggeredMinuteRef.current = timeKey;
        setRingingAlarm(triggered);
        soundEngine.startContinuousAlarm(triggered.soundId);

        // If repeat is 'once', auto-disable it
        if (triggered.repeat === 'once') {
          setAlarms((prev) =>
            prev.map((al) => (al.id === triggered.id ? { ...al, enabled: false } : al))
          );
        }
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [alarms]);

  const toggleAlarm = (id: string) => {
    soundEngine.playClick();
    setAlarms((prev) =>
      prev.map((a) => (a.id === id ? { ...a, enabled: !a.enabled } : a))
    );
  };

  const deleteAlarm = (id: string) => {
    soundEngine.playClick();
    setAlarms((prev) => prev.filter((a) => a.id !== id));
  };

  const handlePreviewSound = (id: AlarmSoundId) => {
    setPreviewingSound(id);
    soundEngine.playSingleAlarm(id);
    setTimeout(() => setPreviewingSound(null), 2500);
  };

  const handleDismissRinging = () => {
    soundEngine.stopContinuousAlarm();
    soundEngine.playClick();
    setRingingAlarm(null);
  };

  const handleSnooze = (minutes: number = 5) => {
    soundEngine.stopContinuousAlarm();
    soundEngine.playClick();
    if (!ringingAlarm) return;

    // Calculate snooze time
    const now = new Date();
    now.setMinutes(now.getMinutes() + minutes);
    const snzHour = String(now.getHours()).padStart(2, '0');
    const snzMin = String(now.getMinutes()).padStart(2, '0');

    const snoozedItem: AlarmItem = {
      id: `snooze_${Date.now()}`,
      time: `${snzHour}:${snzMin}`,
      label: `Snooze: ${ringingAlarm.label}`,
      enabled: true,
      soundId: ringingAlarm.soundId,
      repeat: 'once',
    };

    setAlarms((prev) => [snoozedItem, ...prev]);
    setRingingAlarm(null);
  };

  const handleSaveNewAlarm = (e: React.FormEvent) => {
    e.preventDefault();
    soundEngine.playSuccess();

    // Convert 12h to 24h
    let h = parseInt(newHour, 10);
    if (newPeriod === 'PM' && h < 12) h += 12;
    if (newPeriod === 'AM' && h === 12) h = 0;
    const time24 = `${String(h).padStart(2, '0')}:${newMinute}`;

    const created: AlarmItem = {
      id: `alarm_${Date.now()}`,
      time: time24,
      label: newLabel.trim() || 'Scheduled Alarm',
      enabled: true,
      soundId: newSoundId,
      repeat: newRepeat,
    };

    setAlarms((prev) => [...prev, created]);
    setShowAddModal(false);
    setNewLabel('');
  };

  const format12Hour = (time24: string) => {
    const [hStr, mStr] = time24.split(':');
    let h = parseInt(hStr, 10);
    const ampm = h >= 12 ? 'PM' : 'AM';
    h = h % 12 || 12;
    return {
      time: `${String(h).padStart(2, '0')}:${mStr}`,
      ampm,
    };
  };

  return (
    <div id="alarms" className="w-full rounded-3xl bg-[#0c101d] border border-slate-800 p-6 sm:p-8 shadow-xl flex flex-col gap-6 scroll-mt-24">
      {/* Ringing Overlay Banner when an alarm triggers */}
      {ringingAlarm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in">
          <div className="w-full max-w-md bg-[#11172a] border-2 border-indigo-500 rounded-3xl p-8 shadow-2xl flex flex-col items-center text-center text-slate-100">
            <div className="relative mb-4">
              <div className="w-20 h-20 rounded-full bg-indigo-500/20 text-indigo-400 flex items-center justify-center animate-bounce">
                <Bell className="w-10 h-10" />
              </div>
              <div className="absolute inset-0 rounded-full border border-indigo-400 animate-ping pointer-events-none" />
            </div>

            <span className="text-xs font-mono text-indigo-300 uppercase tracking-widest font-semibold">
              TimeVerse Alarm Ringing
            </span>

            <h2 className="text-3xl sm:text-4xl font-bold font-mono text-white mt-1">
              {format12Hour(ringingAlarm.time).time} {format12Hour(ringingAlarm.time).ampm}
            </h2>

            <p className="text-base text-slate-200 mt-2 font-medium">
              {ringingAlarm.label}
            </p>

            <span className="text-xs text-slate-400 mt-1">
              Playing {ALARM_SOUND_LIST.find((s) => s.id === ringingAlarm.soundId)?.name}
            </span>

            <div className="flex items-center gap-3 mt-6 w-full">
              <button
                onClick={() => handleSnooze(5)}
                className="flex-1 py-3 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition"
              >
                Snooze 5m
              </button>
              <button
                onClick={handleDismissRinging}
                className="flex-1 py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-md transition"
              >
                Dismiss Alarm
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Header bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-amber-500/10 text-amber-400">
              <Bell className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-semibold font-display text-white tracking-tight flex items-center gap-2">
                Charming Alarm Clock
                <span className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-amber-500/10 text-amber-300 border border-amber-500/20">
                  Calm & Energetic
                </span>
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Awaken gently with Solfeggio singing bowls, forest chimes, or golden sunrise arpeggios.
              </p>
            </div>
          </div>
        </div>

        <button
          onClick={() => {
            soundEngine.playClick();
            setShowAddModal(true);
          }}
          className="px-4 py-2 rounded-xl text-xs font-medium bg-amber-500/10 text-amber-300 hover:bg-amber-500/20 border border-amber-500/30 flex items-center gap-1.5 transition self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          Set New Alarm
        </button>
      </div>

      {/* Alarms Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {alarms.map((alarm) => {
          const { time, ampm } = format12Hour(alarm.time);
          const soundMeta = ALARM_SOUND_LIST.find((s) => s.id === alarm.soundId);

          return (
            <div
              key={alarm.id}
              className={`p-5 rounded-2xl border transition-all flex flex-col justify-between ${
                alarm.enabled
                  ? 'bg-[#101526] border-slate-700/80 shadow-md'
                  : 'bg-[#0e1220] opacity-60 border-slate-800'
              }`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-xs px-2.5 py-0.5 rounded-full font-medium ${
                        soundMeta?.category === 'energetic'
                          ? 'bg-amber-500/10 text-amber-300 border border-amber-500/20'
                          : 'bg-indigo-500/10 text-indigo-300 border border-indigo-500/20'
                      }`}
                    >
                      {soundMeta?.category === 'energetic' ? 'Energetic' : 'Calm & Zen'}
                    </span>
                    <span className="text-xs text-slate-400 capitalize">
                      {alarm.repeat}
                    </span>
                  </div>

                  {/* Toggle Switch */}
                  <button
                    onClick={() => toggleAlarm(alarm.id)}
                    className={`w-11 h-6 rounded-full transition-colors relative p-0.5 ${
                      alarm.enabled ? 'bg-indigo-600' : 'bg-slate-700'
                    }`}
                  >
                    <div
                      className={`w-5 h-5 rounded-full bg-white transition-transform ${
                        alarm.enabled ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>

                {/* Big Time Display */}
                <div className="mt-4 flex items-baseline gap-1.5">
                  <span className="text-3xl sm:text-4xl font-semibold font-mono tabular-nums text-white">
                    {time}
                  </span>
                  <span className="text-sm font-semibold font-mono text-slate-400">
                    {ampm}
                  </span>
                </div>

                <p className="text-xs text-slate-200 mt-2 font-medium line-clamp-1">
                  {alarm.label}
                </p>
              </div>

              {/* Footer row inside card */}
              <div className="mt-4 pt-3.5 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
                <button
                  onClick={() => handlePreviewSound(alarm.soundId)}
                  className="flex items-center gap-1.5 hover:text-white transition"
                  title="Test alarm sound"
                >
                  <Volume2 className="w-3.5 h-3.5 text-sky-400" />
                  <span className="truncate max-w-[130px]">{soundMeta?.name}</span>
                </button>

                <button
                  onClick={() => deleteAlarm(alarm.id)}
                  className="p-1 text-slate-500 hover:text-rose-400 transition"
                  title="Delete alarm"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add Alarm Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-in fade-in duration-200">
          <form
            onSubmit={handleSaveNewAlarm}
            className="w-full max-w-md bg-[#0f1424] border border-slate-700 rounded-3xl p-6 sm:p-7 shadow-2xl flex flex-col gap-4 text-slate-100"
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h4 className="text-base font-semibold font-display text-white">
                Set New Alarm Time
              </h4>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="text-xs text-slate-400 hover:text-white px-2.5 py-1 bg-slate-800 rounded-lg"
              >
                Cancel
              </button>
            </div>

            {/* Time Picker */}
            <div>
              <label className="text-xs text-slate-300 block mb-1.5 font-medium">
                Wake Time *
              </label>
              <div className="flex items-center gap-2">
                <select
                  value={newHour}
                  onChange={(e) => setNewHour(e.target.value)}
                  className="flex-1 p-2.5 rounded-xl bg-[#141a2e] border border-slate-700 text-sm font-mono text-white text-center cursor-pointer"
                >
                  {Array.from({ length: 12 }, (_, i) => String(i + 1).padStart(2, '0')).map(
                    (h) => (
                      <option key={h} value={h}>
                        {h}
                      </option>
                    )
                  )}
                </select>
                <span className="text-lg font-mono text-slate-400">:</span>
                <select
                  value={newMinute}
                  onChange={(e) => setNewMinute(e.target.value)}
                  className="flex-1 p-2.5 rounded-xl bg-[#141a2e] border border-slate-700 text-sm font-mono text-white text-center cursor-pointer"
                >
                  {Array.from({ length: 60 }, (_, i) => String(i).padStart(2, '0')).map(
                    (m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    )
                  )}
                </select>
                <select
                  value={newPeriod}
                  onChange={(e) => setNewPeriod(e.target.value as 'AM' | 'PM')}
                  className="w-20 p-2.5 rounded-xl bg-[#141a2e] border border-slate-700 text-sm font-mono text-white text-center cursor-pointer font-semibold"
                >
                  <option value="AM">AM</option>
                  <option value="PM">PM</option>
                </select>
              </div>
            </div>

            {/* Label */}
            <div>
              <label className="text-xs text-slate-300 block mb-1 font-medium">
                Alarm Label
              </label>
              <input
                type="text"
                placeholder="e.g. Morning Walk, Focus Sprint, Rest..."
                value={newLabel}
                onChange={(e) => setNewLabel(e.target.value)}
                className="w-full px-3.5 py-2 bg-[#141a2e] border border-slate-700 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-400"
              />
            </div>

            {/* Repeat */}
            <div>
              <label className="text-xs text-slate-300 block mb-1 font-medium">
                Recurrence
              </label>
              <select
                value={newRepeat}
                onChange={(e) => setNewRepeat(e.target.value as AlarmItem['repeat'])}
                className="w-full p-2.5 rounded-xl bg-[#141a2e] border border-slate-700 text-xs text-white cursor-pointer"
              >
                <option value="daily">Daily (Every Day)</option>
                <option value="weekdays">Weekdays (Mon – Fri)</option>
                <option value="once">Once Only</option>
              </select>
            </div>

            {/* Sound Choice with Preview Play */}
            <div>
              <label className="text-xs text-slate-300 block mb-1.5 font-medium">
                Alarm Melody (Calm & Energetic)
              </label>
              <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                {ALARM_SOUND_LIST.map((snd) => (
                  <div
                    key={snd.id}
                    onClick={() => setNewSoundId(snd.id)}
                    className={`p-3 rounded-xl border text-xs cursor-pointer flex items-center justify-between transition ${
                      newSoundId === snd.id
                        ? 'bg-indigo-600/20 border-indigo-500/80 text-white'
                        : 'bg-[#141a2e] border-slate-800 text-slate-300 hover:bg-[#1a223c]'
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-semibold">{snd.name}</span>
                        <span
                          className={`text-[10px] px-2 py-0.5 rounded-full ${
                            snd.category === 'energetic'
                              ? 'bg-amber-500/10 text-amber-300'
                              : 'bg-indigo-500/10 text-indigo-300'
                          }`}
                        >
                          {snd.category}
                        </span>
                      </div>
                      <span className="text-[11px] text-slate-400 block mt-0.5">
                        {snd.description}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handlePreviewSound(snd.id);
                      }}
                      className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-sky-400 shrink-0 ml-2"
                      title="Preview sound"
                    >
                      {previewingSound === snd.id ? (
                        <Square className="w-3.5 h-3.5" />
                      ) : (
                        <Play className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <button
              type="submit"
              className="mt-2 w-full py-2.5 rounded-xl font-medium text-xs bg-indigo-600 text-white hover:bg-indigo-500 transition shadow-sm"
            >
              Save Alarm
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
