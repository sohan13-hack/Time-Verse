import React, { useState } from 'react';
import { Volume2, VolumeX, Sparkles, Sliders, Radio, Play } from 'lucide-react';
import { soundEngine } from '../utils/soundEngine';

interface SoundboardModalProps {
  isOpen: boolean;
  onClose: () => void;
  isMuted: boolean;
  onToggleMute: () => void;
}

export const SoundboardModal: React.FC<SoundboardModalProps> = ({
  isOpen,
  onClose,
  isMuted,
  onToggleMute,
}) => {
  const [vol, setVol] = useState(soundEngine.getVolume());
  const [activeFx, setActiveFx] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleVolumeChange = (newVol: number) => {
    setVol(newVol);
    soundEngine.setVolume(newVol);
  };

  const soundList = [
    {
      id: 'click',
      name: 'Raindrop Tap',
      type: 'Gentle sine frequency modulation (420Hz → 540Hz)',
      play: () => soundEngine.playClick(),
      color: 'border-sky-500/30 text-sky-300',
    },
    {
      id: 'chime',
      name: 'Tibetan Singing Bowl Bell',
      type: '528Hz Solfeggio Harmonic resonance (528Hz / 1056Hz / 1584Hz)',
      play: () => soundEngine.playChime(),
      color: 'border-amber-500/30 text-amber-300',
    },
    {
      id: 'success',
      name: 'A-Major 7th Harmonic Chord',
      type: 'Soft sine chord triad (440Hz / 554Hz / 659Hz / 880Hz)',
      play: () => soundEngine.playSuccess(),
      color: 'border-emerald-500/30 text-emerald-300',
    },
    {
      id: 'tick',
      name: 'Wooden Pendulum Escapement',
      type: 'Mellow wooden resonance impulse (380Hz)',
      play: () => soundEngine.playTick(false),
      color: 'border-indigo-500/30 text-indigo-300',
    },
    {
      id: 'hover',
      name: 'Airy Breeze Breath',
      type: 'Subtle high sine whisper (800Hz → 920Hz)',
      play: () => soundEngine.playHover(),
      color: 'border-sky-400/30 text-sky-200',
    },
    {
      id: 'transition',
      name: 'Celestial Transition Wave',
      type: 'Gentle sine sweep (360Hz → 480Hz)',
      play: () => soundEngine.playTransition(),
      color: 'border-indigo-400/30 text-indigo-200',
    },
  ];

  const testSound = (item: typeof soundList[0]) => {
    setActiveFx(item.id);
    item.play();
    setTimeout(() => setActiveFx(null), 400);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg bg-[#0f1426] border border-slate-700 rounded-3xl shadow-2xl overflow-hidden p-6 sm:p-7 text-slate-100">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-400">
              <Radio className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-semibold font-display text-white tracking-tight flex items-center gap-2">
                Zen Acoustics & Soundscape
                <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-300 border border-indigo-500/20">
                  Web Audio
                </span>
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Harmonic sine oscillators synthesized in real-time without external audio files.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="px-2.5 py-1 text-xs text-slate-400 hover:text-white bg-slate-800/80 hover:bg-slate-700 rounded-lg transition"
          >
            Close
          </button>
        </div>

        {/* Global Controls */}
        <div className="my-5 p-4 rounded-2xl bg-[#141a2e] border border-slate-800 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              onClick={onToggleMute}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-medium transition ${
                isMuted
                  ? 'bg-rose-500/10 text-rose-300 border border-rose-500/30'
                  : 'bg-emerald-500/10 text-emerald-300 border border-emerald-500/30'
              }`}
            >
              {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              {isMuted ? 'Muted' : 'Acoustics Active'}
            </button>
            <span className="text-xs text-slate-400 font-mono">
              Volume: {Math.round(vol * 100)}%
            </span>
          </div>

          <div className="flex items-center gap-2 flex-1 max-w-[180px]">
            <Sliders className="w-4 h-4 text-slate-400" />
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={vol}
              onChange={(e) => handleVolumeChange(parseFloat(e.target.value))}
              className="w-full accent-indigo-500 cursor-pointer"
            />
          </div>
        </div>

        {/* Sound Pad Matrix */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-[300px] overflow-y-auto pr-1">
          {soundList.map((item) => {
            const isActive = activeFx === item.id;
            return (
              <button
                key={item.id}
                onClick={() => testSound(item)}
                className={`p-3.5 text-left rounded-2xl border transition-all flex flex-col justify-between group ${
                  isActive
                    ? 'bg-slate-800 border-indigo-400 shadow-md'
                    : 'bg-[#12182c] hover:bg-[#182038] border-slate-800'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-white group-hover:text-sky-300 transition font-display">
                    {item.name}
                  </span>
                  <Play className={`w-3.5 h-3.5 ${isActive ? 'text-emerald-400 scale-125' : 'text-slate-500'} transition`} />
                </div>
                <span className="text-[11px] text-slate-400 mt-1 truncate font-sans">
                  {item.type}
                </span>
              </button>
            );
          })}
        </div>

        {/* Footer Note */}
        <div className="mt-5 pt-3.5 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
          <div className="flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-sky-400" />
            <span>Gentle auditory cues support focus and presence</span>
          </div>
          <span>Pure Web Audio API</span>
        </div>
      </div>
    </div>
  );
};
