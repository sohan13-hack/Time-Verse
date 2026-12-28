import React, { useState } from 'react';
import {
  Hourglass,
  Cog,
  Sparkles,
  ChevronRight,
} from 'lucide-react';
import { soundEngine } from '../utils/soundEngine';

export interface Milestone {
  id: string;
  era: 'ancient' | 'mechanical' | 'industrial' | 'quantum';
  year: string;
  title: string;
  inventor: string;
  location: string;
  precision: string;
  summary: string;
  howItWorks: string;
  lore: string;
  badgeBg: string;
  badgeText: string;
}

const MILESTONES: Milestone[] = [
  {
    id: 'sundials',
    era: 'ancient',
    year: '~3500 BCE',
    title: 'Shadow Clocks & Egyptian Obelisks',
    inventor: 'Babylonian & Egyptian Astronomers',
    location: 'Nile Valley, Egypt',
    precision: '± 30 to 60 minutes',
    summary: 'The earliest systematic device for subdividing daylight into temporal hours.',
    howItWorks: 'A vertical pillar (gnomon) casts a moving shadow onto a graduated radial stone dial as the Earth rotates.',
    lore: 'Because daylight hours expanded in summer and contracted in winter, an Egyptian hour in July was longer than an hour in December.',
    badgeBg: 'bg-amber-500/10 border-amber-500/20',
    badgeText: 'text-amber-300',
  },
  {
    id: 'clepsydra',
    era: 'ancient',
    year: '~1500 BCE',
    title: 'The Clepsydra (Water Clock)',
    inventor: 'Amenemhet (Royal Courtier)',
    location: 'Karnak, Egypt',
    precision: '± 15 minutes',
    summary: 'The first timepiece capable of operating without sunshine, indoors, and through the night.',
    howItWorks: 'Water flowed at a calibrated volumetric rate through a pinhole orifice into a marked cylindrical reservoir.',
    lore: 'In ancient Roman courts, water clocks were used to restrict speech times for lawyers—if an opponent spoke too long, they were told their water had run dry.',
    badgeBg: 'bg-sky-500/10 border-sky-500/20',
    badgeText: 'text-sky-300',
  },
  {
    id: 'antikythera',
    era: 'ancient',
    year: '~150 BCE',
    title: 'The Antikythera Mechanism',
    inventor: 'Hellenistic Engineers (School of Archimedes)',
    location: 'Rhodes / Aegean Sea, Greece',
    precision: 'Astronomical sync',
    summary: 'The world’s first known analogue mechanical computer, predicting eclipses with 37 interlocking bronze gears.',
    howItWorks: 'A crank turned differential epicyclic gear trains modeling the eccentric orbit of the Moon and the Saros eclipse cycle.',
    lore: 'Discovered in a 1901 shipwreck, its gear complexity was not matched in Europe until 1,400 years later in 14th-century cathedral clocks.',
    badgeBg: 'bg-indigo-500/10 border-indigo-500/20',
    badgeText: 'text-indigo-300',
  },
  {
    id: 'susong',
    era: 'mechanical',
    year: '1088 CE',
    title: 'Su Song’s Water Clock Tower',
    inventor: 'Su Song (Song Dynasty Official)',
    location: 'Kaifeng, China',
    precision: '± 2 minutes',
    summary: 'A 12-meter tall astronomical clock tower incorporating the earliest known mechanical escapement mechanism.',
    howItWorks: 'Water filled tipping scoops that tripped an escapement balance fork, rotating a bronze celestial globe and 133 clockwork figures.',
    lore: 'When the Jin dynasty captured Kaifeng, they transported the monumental tower to Beijing, but could never assemble the intricate gears back to working order.',
    badgeBg: 'bg-emerald-500/10 border-emerald-500/20',
    badgeText: 'text-emerald-300',
  },
  {
    id: 'verge_foliot',
    era: 'mechanical',
    year: '1300s CE',
    title: 'The Verge & Foliot Escapement',
    inventor: 'European Monastic Craftsmen',
    location: 'Salisbury, England & Milan, Italy',
    precision: '± 15 to 30 minutes / day',
    summary: 'The birth of purely weight-driven mechanical clocks that chimed bells across medieval towns.',
    howItWorks: 'A falling counterweight turns a crown wheel whose teeth are repeatedly halted and released by two verge flags on an oscillating crossbar.',
    lore: 'These early clocks had no minute hands—only an hour hand or a striking bell—because mechanical friction made minute-level accuracy impossible.',
    badgeBg: 'bg-rose-500/10 border-rose-500/20',
    badgeText: 'text-rose-300',
  },
  {
    id: 'huygens_pendulum',
    era: 'mechanical',
    year: '1656 CE',
    title: 'Huygens & The Pendulum Revolution',
    inventor: 'Christiaan Huygens',
    location: 'The Hague, Netherlands',
    precision: '± 10 seconds / day',
    summary: 'Transformed timekeeping by harnessing Galileo’s discovery of isochronism in a harmonic pendulum.',
    howItWorks: 'A swinging pendulum with a natural harmonic resonant period controls the escapement release at fixed temporal intervals.',
    lore: 'Huygens’ breakthrough dropped daily clock drift from 15 minutes down to seconds, sparking the addition of the minute and second hands on clock dials.',
    badgeBg: 'bg-sky-500/10 border-sky-500/20',
    badgeText: 'text-sky-300',
  },
  {
    id: 'harrison_h4',
    era: 'industrial',
    year: '1761 CE',
    title: 'Harrison’s H4 Marine Chronometer',
    inventor: 'John Harrison (Self-Taught Horologist)',
    location: 'London, England',
    precision: '± 0.1 seconds / day at sea',
    summary: 'Solved the deadly Longitude Problem that caused navies to wreck on uncharted shoals.',
    howItWorks: 'A compact 5-inch pocket watch escapement with diamond pallets and a bimetallic strip compensating for oceanic temperature swings.',
    lore: 'Tested aboard the HMS Deptford over an 81-day voyage across stormy Atlantic seas to Jamaica, it was off by only 5.1 seconds.',
    badgeBg: 'bg-amber-500/10 border-amber-500/20',
    badgeText: 'text-amber-300',
  },
  {
    id: 'quartz_revolution',
    era: 'industrial',
    year: '1927 / 1969 CE',
    title: 'The Quartz Crystal Movement',
    inventor: 'Warren Marrison (Bell Labs) & Seiko',
    location: 'New York & Suwa, Japan',
    precision: '± 15 seconds / month',
    summary: 'Replaced swinging weights and coiled balance springs with piezoelectric vibrating silicon dioxide crystals.',
    howItWorks: 'An electric charge applied to a tiny quartz tuning fork vibrates at exactly 32,768 Hz (2¹⁵). A binary divider chip counts 32,768 pulses into 1 second.',
    lore: 'In December 1969, the Seiko Astron 35SQ became the first commercial quartz wristwatch, costing as much as a small car at the time.',
    badgeBg: 'bg-emerald-500/10 border-emerald-500/20',
    badgeText: 'text-emerald-300',
  },
  {
    id: 'atomic_cesium',
    era: 'quantum',
    year: '1955 CE',
    title: 'The Caesium-133 Atomic Standard',
    inventor: 'Louis Essen & Jack Parry',
    location: 'National Physical Laboratory, UK',
    precision: '1 second in 1.4 million years',
    summary: 'Liberated human time from astronomical Earth wobble by anchoring time to atomic electron spin transitions.',
    howItWorks: 'In 1967, the SI second was officially defined: exactly 9,192,631,770 cycles of microwave radiation corresponding to the hyperfine transition of cesium-133.',
    lore: 'Without cesium atomic clocks aboard GPS satellites correcting for Einstein’s General Relativity, phone navigation would drift by 11 kilometers every day.',
    badgeBg: 'bg-sky-500/10 border-sky-500/20',
    badgeText: 'text-sky-300',
  },
  {
    id: 'optical_lattice',
    era: 'quantum',
    year: 'Present Day',
    title: 'Optical Lattice Strontium Clocks',
    inventor: 'Jun Ye (JILA / NIST) & Hidetoshi Katori',
    location: 'Boulder, CO & Tokyo, Japan',
    precision: '1 second in 30 billion years',
    summary: 'Quantum clocks so sensitive they can measure gravitational time dilation over a height difference of just 1 millimeter.',
    howItWorks: 'Thousands of neutral strontium atoms are trapped in a laser optical lattice grid and probed with ultra-stable optical laser photons at 429 trillion Hz.',
    lore: 'These clocks are so precise they measure time passing faster at the top of a staircase than at the bottom due to Earth’s gravitational curvature.',
    badgeBg: 'bg-indigo-500/10 border-indigo-500/20',
    badgeText: 'text-indigo-300',
  },
];

export const HistoryTimeline: React.FC = () => {
  const [selectedEra, setSelectedEra] = useState<Milestone['era'] | 'all'>('all');
  const [activeMilestone, setActiveMilestone] = useState<Milestone>(MILESTONES[0]);
  const [showDetailModal, setShowDetailModal] = useState(false);

  const filtered = selectedEra === 'all' ? MILESTONES : MILESTONES.filter((m) => m.era === selectedEra);

  const openMilestone = (m: Milestone) => {
    soundEngine.playChime();
    setActiveMilestone(m);
    setShowDetailModal(true);
  };

  return (
    <div className="w-full rounded-3xl bg-[#0c101d] border border-slate-800 p-6 sm:p-8 shadow-xl flex flex-col gap-6">
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-400">
              <Hourglass className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-semibold font-display text-white tracking-tight flex items-center gap-2">
                History of Human Timekeeping
                <span className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-indigo-500/10 text-indigo-300 border border-indigo-500/20">
                  Chronos Archives
                </span>
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                From ancient shadow sticks and water clepsydras to quartz resonators and quantum optical lattices.
              </p>
            </div>
          </div>
        </div>

        {/* Filter by Era */}
        <div className="flex items-center p-1 bg-[#121626] rounded-2xl border border-slate-800 overflow-x-auto">
          {(['all', 'ancient', 'mechanical', 'industrial', 'quantum'] as const).map((era) => (
            <button
              key={era}
              onClick={() => {
                soundEngine.playClick();
                setSelectedEra(era);
              }}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-medium capitalize whitespace-nowrap transition ${
                selectedEra === era
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {era}
            </button>
          ))}
        </div>
      </div>

      {/* Timeline Bento Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((item) => (
          <div
            key={item.id}
            onClick={() => openMilestone(item)}
            className="group relative p-6 rounded-2xl bg-[#101424] hover:bg-[#151a30] border border-slate-800 hover:border-slate-700 transition-all cursor-pointer flex flex-col justify-between hover:-translate-y-1 hover:shadow-lg"
          >
            <div>
              <div className="flex items-center justify-between">
                <span
                  className={`text-xs font-medium px-2.5 py-0.5 rounded-full border ${item.badgeBg} ${item.badgeText}`}
                >
                  {item.year}
                </span>
                <span className="text-xs font-mono text-slate-400">
                  {item.precision}
                </span>
              </div>

              <h4 className="text-base font-semibold text-white font-display tracking-tight mt-3.5 group-hover:text-sky-300 transition">
                {item.title}
              </h4>
              <span className="text-xs text-slate-400 block mt-0.5">
                {item.inventor} · {item.location}
              </span>

              <p className="text-xs text-slate-300 mt-3 leading-relaxed">
                {item.summary}
              </p>
            </div>

            <div className="mt-5 pt-3.5 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400 group-hover:text-white transition">
              <span>Read Historical Lore</span>
              <ChevronRight className="w-4 h-4 text-sky-400 group-hover:translate-x-1 transition" />
            </div>
          </div>
        ))}
      </div>

      {/* Detail Inspection Modal */}
      {showDetailModal && activeMilestone && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-in fade-in duration-200">
          <div className="w-full max-w-xl bg-[#0f1424] border border-slate-700 rounded-3xl p-6 sm:p-7 shadow-2xl flex flex-col gap-4 text-slate-100">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <span
                  className={`text-xs font-medium px-3 py-1 rounded-full border ${activeMilestone.badgeBg} ${activeMilestone.badgeText}`}
                >
                  {activeMilestone.year}
                </span>
                <span className="text-xs text-slate-400">
                  Precision: {activeMilestone.precision}
                </span>
              </div>
              <button
                onClick={() => setShowDetailModal(false)}
                className="text-xs text-slate-400 hover:text-white px-2.5 py-1 bg-slate-800 rounded-lg"
              >
                Close
              </button>
            </div>

            <div>
              <h3 className="text-xl font-semibold font-display text-white">
                {activeMilestone.title}
              </h3>
              <span className="text-xs text-slate-400 block mt-1">
                Pioneered by {activeMilestone.inventor} ({activeMilestone.location})
              </span>
            </div>

            <div className="p-4 rounded-2xl bg-[#141a2e] border border-slate-800 space-y-1.5">
              <span className="text-xs font-semibold text-sky-300 uppercase flex items-center gap-1.5">
                <Cog className="w-4 h-4" /> Mechanical & Physical Principle
              </span>
              <p className="text-xs text-slate-300 leading-relaxed">
                {activeMilestone.howItWorks}
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-[#171a2e] border border-indigo-500/20 space-y-1.5">
              <span className="text-xs font-semibold text-indigo-300 uppercase flex items-center gap-1.5">
                <Sparkles className="w-4 h-4" /> Historical Anecdote
              </span>
              <p className="text-xs text-slate-300 leading-relaxed italic">
                "{activeMilestone.lore}"
              </p>
            </div>

            <button
              onClick={() => setShowDetailModal(false)}
              className="mt-2 w-full py-2.5 rounded-xl font-medium text-xs bg-indigo-600 text-white hover:bg-indigo-500 transition shadow-sm"
            >
              Back to Chronos Archives
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
