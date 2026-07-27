import { useState } from 'react';
import { motion } from 'motion/react';
import { Lightbulb, ListOrdered, ChevronUp, ChevronDown, Lock } from 'lucide-react';
import { playUiClick } from '../../playUiClick';

export type SequenceStep = {
  id: string;
  label: string;
  order: number;
};

interface SequencePuzzleGameProps {
  steps: SequenceStep[];
  title: string;
  /** Friendly tip shown above the list (helps younger players). */
  coachTip?: string;
  /** Extra guidance when the order is wrong. */
  wrongHint?: string;
  /** Keep the correct first step locked at the top — students only sort the rest. */
  lockFirstStep?: boolean;
  onAllComplete: () => void;
  onCorrect: (message: string) => void;
  onWrong: (message: string, mistakeId: string) => void;
}

export function SequencePuzzleGame({
  steps,
  title,
  coachTip,
  wrongHint,
  lockFirstStep = false,
  onAllComplete,
  onCorrect,
  onWrong,
}: SequencePuzzleGameProps) {
  const firstStep = steps.find((s) => s.order === 1);
  const restSteps = steps.filter((s) => s.order !== 1);

  const [order, setOrder] = useState(() => {
    const shuffledRest = [...restSteps].sort(() => Math.random() - 0.5).map((s) => s.id);
    if (lockFirstStep && firstStep) return [firstStep.id, ...shuffledRest];
    return [...steps].sort(() => Math.random() - 0.5).map((s) => s.id);
  });

  const move = (index: number, dir: -1 | 1) => {
    if (lockFirstStep && (index === 0 || index + dir === 0)) return;
    const next = index + dir;
    if (next < 0 || next >= order.length) return;
    playUiClick(0.25);
    const copy = [...order];
    [copy[index], copy[next]] = [copy[next], copy[index]];
    setOrder(copy);
  };

  const submit = () => {
    const correct = order.every((id, i) => {
      const step = steps.find((s) => s.id === id)!;
      return step.order === i + 1;
    });

    if (correct) {
      onCorrect('Great job! You put the safety steps in the right order.');
      setTimeout(onAllComplete, 1500);
    } else {
      onWrong(
        wrongHint ||
          'Not quite — put the steps in order from first to last. What should happen first?',
        'sequence_wrong',
      );
    }
  };

  const stepMap = Object.fromEntries(steps.map((s) => [s.id, s]));

  return (
    <div className="cq-game-panel p-5 sm:p-6">
      <div className="flex items-center gap-2 mb-3 text-cyan-200">
        <ListOrdered className="w-5 h-5 shrink-0" />
        <span className="font-semibold text-sm">{title}</span>
      </div>
      <p className="text-white/80 text-sm mb-3">
        Put the steps in order. <span className="text-cyan-200 font-semibold">#1 at the top</span> happens first.
      </p>

      {coachTip && (
        <div className="mb-4 flex items-start gap-2 rounded-xl border border-amber-400/35 bg-amber-500/10 px-3 py-2.5 text-xs sm:text-sm text-amber-100 leading-snug">
          <Lightbulb className="w-4 h-4 shrink-0 mt-0.5 text-amber-300" />
          <span>{coachTip}</span>
        </div>
      )}

      <div className="space-y-2 mb-5">
        {order.map((id, index) => {
          const locked = lockFirstStep && index === 0;
          return (
            <div
              key={id}
              className={`flex items-center gap-2 rounded-xl p-3 ${
                locked ? 'bg-emerald-500/15 border border-emerald-400/35' : 'bg-white/10'
              }`}
            >
              <span className="w-6 h-6 rounded-full bg-cyan-500/30 flex items-center justify-center text-xs font-bold shrink-0">
                {index + 1}
              </span>
              <span className="flex-1 text-sm leading-snug">{stepMap[id].label}</span>
              {locked ? (
                <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wide text-emerald-300 shrink-0">
                  <Lock className="w-3 h-3" />
                  First
                </span>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => move(index, -1)}
                    disabled={index === 0 || (lockFirstStep && index === 1)}
                    className="p-1 rounded hover:bg-white/10 disabled:opacity-30"
                    aria-label="Move up"
                  >
                    <ChevronUp className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => move(index, 1)}
                    disabled={index === order.length - 1}
                    className="p-1 rounded hover:bg-white/10 disabled:opacity-30"
                    aria-label="Move down"
                  >
                    <ChevronDown className="w-4 h-4" />
                  </button>
                </>
              )}
            </div>
          );
        })}
      </div>

      <motion.button
        whileTap={{ scale: 0.97 }}
        onClick={submit}
        className="w-full py-3 rounded-xl bg-gradient-to-r from-violet-500 to-purple-600 font-bold"
      >
        Confirm Order
      </motion.button>
    </div>
  );
}
