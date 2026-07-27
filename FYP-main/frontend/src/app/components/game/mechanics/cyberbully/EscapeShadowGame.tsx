import { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { playUiClick } from '../../../playUiClick';
import '@/styles/cyberbully-minigames.css';

export type ShadowStage = {
  id: string;
  title: string;
  pickups: {
    id: string;
    label: string;
    isSafe: boolean;
    lane: number;
    delayMs: number;
    explanation: string;
  }[];
};

interface EscapeShadowGameProps {
  stages: ShadowStage[];
  onRoundComplete: () => void;
  onAllComplete: () => void;
  onCorrect: (message: string) => void;
  onWrong: (message: string, mistakeId: string) => void;
}

export function EscapeShadowGame({
  stages,
  onRoundComplete,
  onAllComplete,
  onCorrect,
  onWrong,
}: EscapeShadowGameProps) {
  const [index, setIndex] = useState(0);
  const [shadowPower, setShadowPower] = useState(35);
  const [safety, setSafety] = useState(50);
  const [taken, setTaken] = useState<string[]>([]);
  const [locked, setLocked] = useState(false);
  const stage = stages[index];

  const neededSafe = useMemo(
    () => Math.max(1, stage.pickups.filter((p) => p.isSafe).length),
    [stage.pickups],
  );
  const caughtSafe = stage.pickups.filter((p) => p.isSafe && taken.includes(p.id)).length;

  const finishStage = () => {
    onRoundComplete();
    if (index >= stages.length - 1) onAllComplete();
    else {
      setIndex((i) => i + 1);
      setTaken([]);
      setLocked(false);
    }
  };

  const collect = (pickup: ShadowStage['pickups'][number]) => {
    if (locked || taken.includes(pickup.id)) return;
    playUiClick();
    const nextTaken = [...taken, pickup.id];
    setTaken(nextTaken);

    if (pickup.isSafe) {
      setSafety((s) => Math.min(100, s + 12));
      setShadowPower((s) => Math.max(5, s - 10));
      const safeCount = stage.pickups.filter((p) => p.isSafe && nextTaken.includes(p.id)).length;
      if (safeCount >= neededSafe) {
        setLocked(true);
        onCorrect(pickup.explanation);
        setTimeout(finishStage, 1200);
      }
    } else {
      setSafety((s) => Math.max(5, s - 10));
      setShadowPower((s) => Math.min(100, s + 14));
      onWrong(pickup.explanation, `${stage.id}_${pickup.id}`);
    }
  };

  return (
    <div className="cq-game-panel cb-panel p-3 sm:p-5 space-y-3">
      <div>
        <p className="text-xs text-white/60 font-semibold uppercase tracking-wide">Escape the Shadow</p>
        <h3 className="text-base sm:text-lg font-extrabold text-white">{stage.title}</h3>
        <p className="text-xs text-white/65 mt-1">
          Read every action. Choose only the safe responses that help you escape — traps look the same until you pick them.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div>
          <p className="text-[0.7rem] text-cyan-200 font-bold mb-1">Escape Power</p>
          <div className="cb-meter-track">
            <div className="cb-meter-fill cb-meter-fill--protect" style={{ width: `${safety}%` }} />
          </div>
        </div>
        <div>
          <p className="text-[0.7rem] text-slate-300 font-bold mb-1">Shadow Strength</p>
          <div className="cb-meter-track">
            <div className="cb-meter-fill cb-meter-fill--shadow" style={{ width: `${shadowPower}%` }} />
          </div>
        </div>
      </div>

      <div className="cb-runner cb-runner--choices">
        <div className="cb-runner-choice-grid">
          {stage.pickups.map((p, i) => {
            const gone = taken.includes(p.id);
            return (
              <motion.button
                key={p.id}
                type="button"
                initial={{ y: -12, opacity: 0 }}
                animate={{ y: gone ? 10 : 0, opacity: gone ? 0.35 : 1 }}
                transition={{ delay: i * 0.06 }}
                disabled={gone || locked}
                className={`cb-runner-pickup cb-runner-pickup--neutral ${gone ? 'pointer-events-none' : ''}`}
                onClick={() => collect(p)}
              >
                {p.label}
              </motion.button>
            );
          })}
        </div>
        <div className="cb-runner-track" aria-hidden>
          <div className="cb-shadow" style={{ left: `${8 + shadowPower * 0.35}%` }}>
            👤
          </div>
          <div className="cb-hero">🏃</div>
        </div>
      </div>

      <p className="text-[0.7rem] text-center text-white/55">
        Safe actions collected: {caughtSafe}/{neededSafe}
      </p>
    </div>
  );
}
