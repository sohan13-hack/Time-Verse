import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import {
  BrainCircuit,
  CheckCircle2,
  XCircle,
  RotateCcw,
  Sparkles,
  Trophy,
  Zap,
} from 'lucide-react';
import { soundEngine } from '../utils/soundEngine';

export interface QuizQuestion {
  id: number;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  category: string;
}

const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 1,
    question: 'Why do GPS satellite clocks tick 38 microseconds faster per day than clocks on Earth?',
    options: [
      'Solar radiation warms up the orbital crystals',
      'Einstein’s relativity: Earth’s gravitational field slows time on the ground',
      'Satellites encounter atmospheric friction',
      'To account for leap years faster',
    ],
    correctIndex: 1,
    explanation:
      'According to General Relativity, time passes slower near massive gravity wells. Up in high orbit where Earth’s gravity is weaker, satellite clocks tick faster by 45 µs/day (partially offset by -7 µs due to orbital velocity), netting +38 µs/day. Without this relativistic correction, phone navigation would drift by 11 kilometers each day!',
    category: 'Physics & Relativity',
  },
  {
    id: 2,
    question: 'Why do quartz wristwatches vibrate at the exact frequency of 32,768 Hz?',
    options: [
      'It aligns with the human pulse rate',
      'It is exactly 2 to the 15th power (2¹⁵), making digital binary division effortless',
      'It is the natural harmonic frequency of molten silica',
      'It was an arbitrary patent number chosen in Switzerland',
    ],
    correctIndex: 1,
    explanation:
      '32,768 equals 2¹⁵. A compact microchip with 15 flip-flop binary dividers halves the frequency fifteen times in sequence, producing an exact 1-pulse-per-second beat with minimal battery consumption.',
    category: 'Horological Engineering',
  },
  {
    id: 3,
    question: 'Does your head age slightly faster than your feet?',
    options: [
      'No, all parts of a person age at the exact same rate',
      'Yes, because your head is further from the center of Earth’s gravity',
      'No, feet age faster because of hydrostatic blood pressure',
      'Only when travelling at supersonic flight speeds',
    ],
    correctIndex: 1,
    explanation:
      'In 2010, physicists at NIST demonstrated gravitational time dilation over a height difference of just 33 centimeters. Because your head sits higher above Earth’s gravity well, time passes approximately 90 billionths of a second faster across an average human lifetime!',
    category: 'Quantum Gravitation',
  },
  {
    id: 4,
    question: 'What extraordinary event took place in October 1582 when Europe adopted the Gregorian calendar?',
    options: [
      'February was given 31 days for a single leap year',
      '10 days were completely omitted from history (Oct 4 was followed by Oct 15)',
      'The day was officially lengthened to 25 hours',
      'Clocks were suspended for three months',
    ],
    correctIndex: 1,
    explanation:
      'The ancient Julian calendar had drifted by 10 full days against the spring equinox. Pope Gregory XIII decreed that Thursday, October 4, 1582 would be immediately followed by Friday, October 15, 1582, restoring seasonal astronomical alignment.',
    category: 'Calendar History',
  },
  {
    id: 5,
    question: 'What is "Planck Time" in fundamental physics?',
    options: [
      'The time required for sunlight to travel Earth’s circumference',
      'The shortest theoretically meaningful interval of time (~5.39 × 10⁻⁴⁴ seconds)',
      'The duration of one oscillation of a cesium atom',
      'The decay interval of a free neutron',
    ],
    correctIndex: 1,
    explanation:
      'Planck time (~5.39 × 10⁻⁴⁴ s) is the time required for light to travel one Planck length in vacuum. At time scales smaller than this, quantum gravitational fluctuations render our classical notions of space and time discontinuous.',
    category: 'Theoretical Physics',
  },
];

export const TimeQuiz: React.FC = () => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [isCompleted, setIsCompleted] = useState(false);

  const currentQ = QUIZ_QUESTIONS[currentIndex];

  const handleSelectOption = (idx: number) => {
    if (isAnswered) return;
    setSelectedOption(idx);
    setIsAnswered(true);

    if (idx === currentQ.correctIndex) {
      soundEngine.playSuccess();
      setScore((s) => s + 100 + streak * 20);
      setStreak((st) => st + 1);
    } else {
      soundEngine.playError();
      setStreak(0);
    }
  };

  const nextQuestion = () => {
    soundEngine.playClick();
    if (currentIndex + 1 < QUIZ_QUESTIONS.length) {
      setCurrentIndex((i) => i + 1);
      setSelectedOption(null);
      setIsAnswered(false);
    } else {
      setIsCompleted(true);
      try {
        confetti({
          particleCount: 90,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#6366f1', '#38bdf8', '#f59e0b', '#10b981', '#ec4899'],
        });
      } catch {
        // fallback
      }
    }
  };

  const restartQuiz = () => {
    soundEngine.playClick();
    setCurrentIndex(0);
    setSelectedOption(null);
    setIsAnswered(false);
    setScore(0);
    setStreak(0);
    setIsCompleted(false);
  };

  return (
    <div className="w-full rounded-3xl bg-[#0c101d] border border-slate-800 p-6 sm:p-8 shadow-xl flex flex-col gap-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400">
              <BrainCircuit className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-semibold font-display text-white tracking-tight flex items-center gap-2">
                Curiosities of Temporal Physics
                <span className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-300 border border-emerald-500/20">
                  Chronos IQ
                </span>
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Explore relativity, quantum atomic frequencies, and calendar paradoxes.
              </p>
            </div>
          </div>
        </div>

        {/* Score & Streak Counters */}
        <div className="flex items-center gap-3">
          <div className="px-3.5 py-1.5 rounded-xl bg-[#141a2e] border border-slate-800 flex items-center gap-1.5">
            <Trophy className="w-4 h-4 text-amber-400" />
            <span className="text-xs text-slate-400">Score:</span>
            <span className="text-xs font-mono font-semibold text-white">{score}</span>
          </div>

          <div className="px-3.5 py-1.5 rounded-xl bg-[#141a2e] border border-slate-800 flex items-center gap-1.5">
            <Zap className="w-4 h-4 text-sky-400" />
            <span className="text-xs text-slate-400">Streak:</span>
            <span className="text-xs font-mono font-semibold text-sky-300">{streak}x</span>
          </div>
        </div>
      </div>

      {!isCompleted ? (
        <div className="flex flex-col gap-5">
          <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
            <div
              className="bg-indigo-500 h-full transition-all duration-300"
              style={{
                width: `${((currentIndex + 1) / QUIZ_QUESTIONS.length) * 100}%`,
              }}
            />
          </div>

          <div className="p-6 rounded-2xl bg-[#101424] border border-slate-800">
            <div className="flex items-center justify-between text-xs text-slate-400 mb-2 font-medium">
              <span className="text-indigo-400">
                Question {currentIndex + 1} of {QUIZ_QUESTIONS.length}
              </span>
              <span>{currentQ.category}</span>
            </div>

            <h3 className="text-base sm:text-lg font-semibold font-display text-white leading-snug">
              {currentQ.question}
            </h3>

            <div className="grid grid-cols-1 gap-2.5 mt-5">
              {currentQ.options.map((opt, idx) => {
                const isSelected = selectedOption === idx;
                const isCorrect = idx === currentQ.correctIndex;
                let optionStyle = 'bg-[#141a2e] hover:bg-[#1a223c] border-slate-800 text-slate-200';

                if (isAnswered) {
                  if (isCorrect) {
                    optionStyle = 'bg-emerald-950/40 border-emerald-500/80 text-emerald-200 shadow-sm';
                  } else if (isSelected) {
                    optionStyle = 'bg-rose-950/40 border-rose-500/80 text-rose-200 shadow-sm';
                  } else {
                    optionStyle = 'bg-[#141a2e] opacity-40 border-slate-800 text-slate-400';
                  }
                }

                return (
                  <button
                    key={idx}
                    disabled={isAnswered}
                    onClick={() => handleSelectOption(idx)}
                    className={`p-4 rounded-xl border text-left text-xs sm:text-sm font-medium transition-all flex items-center justify-between group ${optionStyle}`}
                  >
                    <span>{opt}</span>
                    {isAnswered && (
                      <span>
                        {isCorrect ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                        ) : isSelected ? (
                          <XCircle className="w-4 h-4 text-rose-400 shrink-0" />
                        ) : null}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {isAnswered && (
              <div className="mt-5 p-4 rounded-2xl bg-[#141d33] border border-indigo-500/20 animate-in fade-in duration-300">
                <span className="text-xs font-semibold text-indigo-300 uppercase flex items-center gap-1.5 mb-1">
                  <Sparkles className="w-3.5 h-3.5" /> Scientific Insight
                </span>
                <p className="text-xs text-slate-300 leading-relaxed">
                  {currentQ.explanation}
                </p>

                <button
                  onClick={nextQuestion}
                  className="mt-4 px-5 py-2.5 rounded-xl font-medium text-xs bg-indigo-600 text-white hover:bg-indigo-500 transition shadow-sm"
                >
                  {currentIndex + 1 < QUIZ_QUESTIONS.length ? 'Next Question →' : 'Complete Quiz'}
                </button>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="p-8 rounded-3xl bg-[#101424] border border-slate-800 text-center flex flex-col items-center justify-center gap-4">
          <div className="p-4 rounded-2xl bg-amber-500/10 text-amber-400">
            <Trophy className="w-10 h-10" />
          </div>

          <h3 className="text-2xl font-semibold font-display text-white">
            Curiosities Complete
          </h3>
          <p className="text-xs text-slate-300 max-w-md">
            You achieved a final Chronos score of <strong className="text-amber-300 font-mono">{score}</strong> points.
          </p>

          <div className="p-4 rounded-2xl bg-[#141a2e] border border-slate-800 text-xs text-slate-300 flex items-center gap-4">
            <span>Accuracy: {Math.round((score / (QUIZ_QUESTIONS.length * 100)) * 100)}%</span>
            <span>·</span>
            <span className="text-indigo-400 font-medium">Harmonic Observer</span>
          </div>

          <button
            onClick={restartQuiz}
            className="mt-2 px-6 py-3 rounded-xl font-medium text-xs bg-indigo-600 text-white hover:bg-indigo-500 shadow-sm flex items-center gap-2 transition"
          >
            <RotateCcw className="w-4 h-4" />
            Explore Again
          </button>
        </div>
      )}
    </div>
  );
};
