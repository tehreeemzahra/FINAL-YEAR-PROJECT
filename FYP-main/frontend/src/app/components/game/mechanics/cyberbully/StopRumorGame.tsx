import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { playUiClick } from '../../../playUiClick';
import '@/styles/cyberbully-minigames.css';

export type RumorRound = {
  id: string;
  title: string;
  rumorText: string;
  bubbles: { id: string; label: string; x: number; y: number; isRumor: boolean }[];
  truthCards: { id: string; label: string; isCorrect: boolean }[];
  explanation: string;
};

interface StopRumorGameProps {
  rounds: RumorRound[];
  onRoundComplete: () => void;
  onAllComplete: () => void;
  onCorrect: (message: string) => void;
  onWrong: (message: string, mistakeId: string) => void;
}

type Phase = 'burst' | 'truth';

export function StopRumorGame({
  rounds,
  onRoundComplete,
  onAllComplete,
  onCorrect,
  onWrong,
}: StopRumorGameProps) {
  const [index, setIndex] = useState(0);
  const [phase, setPhase] = useState<Phase>('burst');
  const [burstIds, setBurstIds] = useState<string[]>([]);
  const [locked, setLocked] = useState(false);
  const [shakeId, setShakeId] = useState<string | null>(null);
  const round = rounds[index];

  const rumorBubbles = useMemo(
    () => round.bubbles.filter((b) => b.isRumor),
    [round.bubbles],
  );
  const remainingRumors = useMemo(
    () => rumorBubbles.filter((b) => !burstIds.includes(b.id)),
    [rumorBubbles, burstIds],
  );
  const visibleBubbles = useMemo(
    () =>
      phase === 'burst'
        ? round.bubbles.filter((b) => !burstIds.includes(b.id))
        : [],
    [round.bubbles, burstIds, phase],
  );

  const resetRound = (nextIndex: number) => {
    setIndex(nextIndex);
    setPhase('burst');
    setBurstIds([]);
    setLocked(false);
    setShakeId(null);
  };

  const burst = (bubble: RumorRound['bubbles'][number]) => {
    if (locked || phase !== 'burst') return;
    playUiClick(0.25);

    if (!bubble.isRumor) {
      setShakeId(bubble.id);
      onWrong(
        'That message is kind or neutral — leave it. Only burst rumor bubbles.',
        `${round.id}_${bubble.id}_kind`,
      );
      setTimeout(() => setShakeId(null), 450);
      return;
    }

    const next = [...burstIds, bubble.id];
    setBurstIds(next);
    if (next.length >= rumorBubbles.length) {
      setTimeout(() => setPhase('truth'), 350);
    }
  };

  const applyTruth = (cardId: string, isCorrect: boolean) => {
    if (locked || phase !== 'truth') return;
    playUiClick();
    setLocked(true);
    if (isCorrect) {
      onCorrect(round.explanation);
      setTimeout(() => {
        onRoundComplete();
        if (index >= rounds.length - 1) onAllComplete();
        else resetRound(index + 1);
      }, 1500);
    } else {
      onWrong('That is not the full truth — pick the card that corrects the rumor.', `${round.id}_${cardId}`);
      setTimeout(() => setLocked(false), 900);
    }
  };

  return (
    <div className="cq-game-panel cb-panel p-3 sm:p-5 space-y-3">
      <div>
        <p className="text-xs text-white/60 font-semibold uppercase tracking-wide">Stop the Rumor</p>
        <h3 className="text-base sm:text-lg font-extrabold text-white">{round.title}</h3>
        <p className="text-xs sm:text-sm text-rose-200/90 mt-1 font-medium">“{round.rumorText}”</p>
      </div>

      <div className="cb-school-map">
        <div className="absolute top-2 left-2 text-[0.65rem] font-bold text-white/50 uppercase tracking-wide">
          School map
        </div>
        <AnimatePresence>
          {visibleBubbles.map((b) => (
            <motion.button
              key={b.id}
              type="button"
              initial={{ scale: 0 }}
              animate={
                shakeId === b.id
                  ? { scale: 1, x: [0, -6, 6, -4, 4, 0] }
                  : { scale: 1, x: 0 }
              }
              exit={{ scale: 0, opacity: 0 }}
              className="cb-rumor-bubble"
              style={{ left: `${b.x}%`, top: `${b.y}%` }}
              onClick={() => burst(b)}
            >
              {b.label}
            </motion.button>
          ))}
        </AnimatePresence>
        {phase === 'truth' && remainingRumors.length === 0 && (
          <div className="absolute inset-0 flex items-center justify-center p-3">
            <p className="text-center text-sm font-bold text-emerald-200 bg-black/40 rounded-xl px-3 py-2">
              Rumors cleared! Drop the truth on the source.
            </p>
          </div>
        )}
      </div>

      {phase === 'burst' ? (
        <p className="text-xs text-center text-white/60">
          Read each bubble. Tap only rumor messages — leave kind or normal chats alone (
          {remainingRumors.length} rumor{remainingRumors.length === 1 ? '' : 's'} left).
        </p>
      ) : (
        <div className="space-y-2">
          <p className="text-xs font-bold text-amber-200">Truth Cards — tap the best one</p>
          <div className="cb-truth-grid">
            {round.truthCards.map((c) => (
              <button
                key={c.id}
                type="button"
                disabled={locked}
                onClick={() => applyTruth(c.id, c.isCorrect)}
                className="min-h-[2.75rem] rounded-xl px-3 py-2 text-left text-xs sm:text-sm font-semibold bg-sky-500/20 border border-sky-400/40 text-sky-100 touch-manipulation"
              >
                {c.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
