import React, { useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import {
  CalendarDays,
  Plus,
  Share2,
  Trash2,
  PartyPopper,
  Check,
  Link as LinkIcon,
} from 'lucide-react';
import { soundEngine } from '../utils/soundEngine';

export interface SavedEvent {
  id: string;
  title: string;
  targetDate: string;
  category: 'birthday' | 'exam' | 'launch' | 'holiday' | 'astronomy';
  accentColor: string;
}

const DEFAULT_EVENTS: SavedEvent[] = [
  {
    id: 'next_new_year',
    title: 'New Year Milestone',
    targetDate: `${new Date().getFullYear() + 1}-01-01T00:00:00`,
    category: 'holiday',
    accentColor: '#6366f1',
  },
  {
    id: 'exam_prep',
    title: 'Final Examination Horizon',
    targetDate: new Date(Date.now() + 1000 * 60 * 60 * 24 * 14).toISOString().slice(0, 16),
    category: 'exam',
    accentColor: '#38bdf8',
  },
  {
    id: 'space_eclipse',
    title: 'Next Total Solar Eclipse',
    targetDate: '2027-08-02T10:07:00',
    category: 'astronomy',
    accentColor: '#f59e0b',
  },
];

export const EventCountdown: React.FC = () => {
  const [events, setEvents] = useState<SavedEvent[]>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('timeverse_calm_events');
      if (saved) {
        try {
          return JSON.parse(saved);
        } catch {
          // fallback
        }
      }
    }
    return DEFAULT_EVENTS;
  });

  const [activeEventId, setActiveEventId] = useState<string>(events[0]?.id || 'next_new_year');
  const [copiedLink, setCopiedLink] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);

  const [newTitle, setNewTitle] = useState('');
  const [newDate, setNewDate] = useState('');
  const [newCategory, setNewCategory] = useState<SavedEvent['category']>('birthday');
  const [newColor, setNewColor] = useState('#6366f1');

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const sharedTitle = params.get('countdown_title');
    const sharedDate = params.get('countdown_date');
    const sharedColor = params.get('countdown_color') || '#6366f1';
    const sharedCat = (params.get('countdown_cat') as SavedEvent['category']) || 'birthday';

    if (sharedTitle && sharedDate) {
      const sharedId = `shared_${Date.now()}`;
      const imported: SavedEvent = {
        id: sharedId,
        title: decodeURIComponent(sharedTitle),
        targetDate: decodeURIComponent(sharedDate),
        category: sharedCat,
        accentColor: sharedColor,
      };
      setEvents((prev) => [imported, ...prev.filter((e) => e.title !== imported.title)]);
      setActiveEventId(sharedId);
      soundEngine.playSuccess();
    }
  }, []);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('timeverse_calm_events', JSON.stringify(events));
    }
  }, [events]);

  const activeEvent = events.find((e) => e.id === activeEventId) || events[0];

  const [timeLeft, setTimeLeft] = useState<{
    days: number;
    hours: number;
    minutes: number;
    seconds: number;
    isPast: boolean;
  }>({ days: 0, hours: 0, minutes: 0, seconds: 0, isPast: false });

  useEffect(() => {
    if (!activeEvent) return;

    const calcTime = () => {
      const target = new Date(activeEvent.targetDate).getTime();
      const now = Date.now();
      const diff = target - now;

      if (diff <= 0) {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0, isPast: true });
        return;
      }

      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);

      setTimeLeft({ days, hours, minutes, seconds, isPast: false });
    };

    calcTime();
    const interval = setInterval(calcTime, 1000);
    return () => clearInterval(interval);
  }, [activeEvent]);

  const triggerConfetti = () => {
    soundEngine.playSuccess();
    try {
      confetti({
        particleCount: 80,
        spread: 60,
        origin: { y: 0.6 },
        colors: ['#6366f1', '#38bdf8', '#f59e0b', '#10b981', '#ec4899'],
      });
    } catch {
      // fallback
    }
  };

  const copyShareLink = () => {
    if (!activeEvent || typeof window === 'undefined') return;
    soundEngine.playClick();
    const url = new URL(window.location.origin + window.location.pathname);
    url.searchParams.set('countdown_title', activeEvent.title);
    url.searchParams.set('countdown_date', activeEvent.targetDate);
    url.searchParams.set('countdown_color', activeEvent.accentColor);
    url.searchParams.set('countdown_cat', activeEvent.category);

    navigator.clipboard.writeText(url.toString());
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  };

  const handleCreateEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle || !newDate) return;
    soundEngine.playSuccess();

    const created: SavedEvent = {
      id: `evt_${Date.now()}`,
      title: newTitle,
      targetDate: newDate,
      category: newCategory,
      accentColor: newColor,
    };

    setEvents([created, ...events]);
    setActiveEventId(created.id);
    setShowCreateModal(false);
    setNewTitle('');
    setNewDate('');
  };

  const deleteEvent = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    soundEngine.playClick();
    const filtered = events.filter((ev) => ev.id !== id);
    setEvents(filtered);
    if (activeEventId === id && filtered.length > 0) {
      setActiveEventId(filtered[0].id);
    }
  };

  return (
    <div className="w-full rounded-3xl bg-[#0c101d] border border-slate-800 p-6 sm:p-8 shadow-xl flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-sky-500/10 text-sky-400">
              <CalendarDays className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-semibold font-display text-white tracking-tight flex items-center gap-2">
                Anticipated Horizons & Milestones
                <span className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-sky-500/10 text-sky-300 border border-sky-500/20">
                  Shareable
                </span>
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Count down to birthdays, exams, holidays, and milestones with friends.
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={copyShareLink}
            className="px-3.5 py-2 rounded-xl text-xs font-medium bg-slate-800/80 hover:bg-slate-700 text-slate-300 border border-slate-700 flex items-center gap-1.5 transition"
          >
            {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <LinkIcon className="w-3.5 h-3.5" />}
            {copiedLink ? 'Link Copied' : 'Share Link'}
          </button>
          <button
            onClick={() => {
              soundEngine.playClick();
              setShowCreateModal(true);
            }}
            className="px-3.5 py-2 rounded-xl text-xs font-medium bg-indigo-600 text-white hover:bg-indigo-500 shadow-sm flex items-center gap-1.5 transition"
          >
            <Plus className="w-3.5 h-3.5" />
            New Milestone
          </button>
        </div>
      </div>

      {/* Main Countdown Showcase Card */}
      {activeEvent && (
        <div
          className="relative rounded-3xl p-6 sm:p-8 border overflow-hidden flex flex-col items-center justify-center text-center transition-all bg-[#0f1426]"
          style={{
            borderColor: `${activeEvent.accentColor}40`,
          }}
        >
          <div className="flex items-center gap-2 mb-3">
            <span
              className="text-xs font-medium px-3 py-1 rounded-full capitalize"
              style={{
                backgroundColor: `${activeEvent.accentColor}18`,
                color: activeEvent.accentColor,
                border: `1px solid ${activeEvent.accentColor}30`,
              }}
            >
              {activeEvent.category}
            </span>
            <span className="text-xs text-slate-400 font-mono">
              Target: {new Date(activeEvent.targetDate).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })}
            </span>
          </div>

          <h2 className="text-2xl sm:text-3xl font-semibold text-white font-display tracking-tight max-w-xl">
            {activeEvent.title}
          </h2>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5 my-6 w-full max-w-xl">
            {[
              { label: 'Days', val: timeLeft.days },
              { label: 'Hours', val: timeLeft.hours },
              { label: 'Minutes', val: timeLeft.minutes },
              { label: 'Seconds', val: timeLeft.seconds },
            ].map((unit, idx) => (
              <div
                key={idx}
                className="p-4 rounded-2xl bg-[#141a2e] border border-slate-800 flex flex-col items-center justify-center shadow-md"
              >
                <span
                  className="text-3xl sm:text-4xl font-semibold font-mono tabular-nums leading-none tracking-tight"
                  style={{ color: activeEvent.accentColor }}
                >
                  {String(unit.val).padStart(2, '0')}
                </span>
                <span className="text-xs text-slate-400 mt-2 font-medium">
                  {unit.label}
                </span>
              </div>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={triggerConfetti}
              className="px-5 py-2.5 rounded-xl font-medium text-xs bg-emerald-600 text-white hover:bg-emerald-500 shadow-sm flex items-center gap-2 transition"
            >
              <PartyPopper className="w-4 h-4" />
              Celebrate Now
            </button>
            <button
              onClick={copyShareLink}
              className="px-4 py-2.5 rounded-xl font-medium text-xs bg-slate-800/80 hover:bg-slate-700 text-slate-300 border border-slate-700 flex items-center gap-1.5 transition"
            >
              <Share2 className="w-3.5 h-3.5" />
              Share Link
            </button>
          </div>
        </div>
      )}

      {/* Events Selector Strip */}
      <div className="flex items-center gap-3 overflow-x-auto pb-2 scrollbar-none">
        {events.map((evt) => (
          <div
            key={evt.id}
            onClick={() => {
              soundEngine.playClick();
              setActiveEventId(evt.id);
            }}
            className={`p-3.5 rounded-2xl border cursor-pointer shrink-0 min-w-[210px] transition-all flex items-center justify-between group ${
              activeEventId === evt.id
                ? 'bg-slate-800/90 border-slate-600 shadow-md'
                : 'bg-[#101424] hover:bg-[#151a30] border-slate-800'
            }`}
          >
            <div>
              <span className="text-xs font-semibold text-white block truncate max-w-[150px] font-display">
                {evt.title}
              </span>
              <span className="text-[11px] text-slate-400 block mt-0.5">
                {new Date(evt.targetDate).toLocaleDateString()}
              </span>
            </div>

            {events.length > 1 && (
              <button
                onClick={(e) => deleteEvent(evt.id, e)}
                title="Delete event"
                className="p-1 text-slate-500 hover:text-rose-400 opacity-0 group-hover:opacity-100 transition"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        ))}
      </div>

      {/* Create Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-in fade-in duration-200">
          <form
            onSubmit={handleCreateEvent}
            className="w-full max-w-md bg-[#0f1424] border border-slate-700 rounded-3xl p-6 sm:p-7 shadow-2xl flex flex-col gap-4"
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h4 className="text-base font-semibold font-display text-white">
                Create New Milestone
              </h4>
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="text-xs text-slate-400 hover:text-white px-2.5 py-1 bg-slate-800 rounded-lg"
              >
                Cancel
              </button>
            </div>

            <div>
              <label className="text-xs text-slate-300 block mb-1 font-medium">
                Milestone Title *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Birthday, University Graduation, Launch..."
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                className="w-full px-3.5 py-2 bg-[#141a2e] border border-slate-700 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-400"
              />
            </div>

            <div>
              <label className="text-xs text-slate-300 block mb-1 font-medium">
                Target Date & Time *
              </label>
              <input
                type="datetime-local"
                required
                value={newDate}
                onChange={(e) => setNewDate(e.target.value)}
                className="w-full px-3.5 py-2 bg-[#141a2e] border border-slate-700 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-400 cursor-pointer"
              />
            </div>

            <div>
              <label className="text-xs text-slate-300 block mb-1 font-medium">
                Category
              </label>
              <select
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value as SavedEvent['category'])}
                className="w-full px-3.5 py-2 bg-[#141a2e] border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-indigo-400 cursor-pointer"
              >
                <option value="birthday">Birthday 🎂</option>
                <option value="exam">Academic Exam 📚</option>
                <option value="holiday">Holiday / Travel 🏖️</option>
                <option value="launch">Milestone Launch 🚀</option>
                <option value="astronomy">Celestial Event 🌌</option>
              </select>
            </div>

            <div>
              <label className="text-xs text-slate-300 block mb-1 font-medium">
                Accent Theme
              </label>
              <div className="flex items-center gap-3">
                {['#6366f1', '#38bdf8', '#f59e0b', '#10b981', '#ec4899'].map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setNewColor(c)}
                    className={`w-7 h-7 rounded-full border-2 transition ${
                      newColor === c ? 'border-white scale-110 shadow-md' : 'border-transparent'
                    }`}
                    style={{ backgroundColor: c }}
                  />
                ))}
              </div>
            </div>

            <button
              type="submit"
              className="mt-2 w-full py-2.5 rounded-xl font-medium text-xs bg-indigo-600 text-white hover:bg-indigo-500 transition shadow-sm"
            >
              Start Countdown
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
