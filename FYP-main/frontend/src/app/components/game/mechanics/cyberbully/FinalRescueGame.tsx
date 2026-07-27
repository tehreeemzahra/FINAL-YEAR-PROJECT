import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { Clock, Shield } from 'lucide-react';
import { playUiClick } from '../../../playUiClick';
import '@/styles/cyberbully-minigames.css';

export type RescueAttack = {
  id: string;
  type: string;
  title: string;
  description: string;
  responses: { id: string; label: string; isCorrect: boolean; explanation: string }[];
  timeLimit?: number;
};

interface FinalRescueGameProps {
  attacks: RescueAttack[];
  onRoundComplete: () => void;
  onAllComplete: () => void;
  onCorrect: (message: string) => void;
  onWrong: (message: string, mistakeId: string) => void;
}

export function FinalRescueGame({
  attacks,
  onRoundComplete,
  onAllComplete,
  onCorrect,
  onWrong,
}: FinalRescueGameProps) {
  const [index, setIndex] = useState(0);
  const [protection, setProtection] = useState(72);
  const [locked, setLocked] = useState(false);
  const attack = attacks[index];
  const limit = attack.timeLimit ?? 12;
  const [timeLeft, setTimeLeft] = useState(limit);
  const onWrongRef = useRef(onWrong);
  onWrongRef.current = onWrong;

  useEffect(() => {
    if (locked) return;
    setTimeLeft(limit);
    let timedOut = false;
    const timer = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          if (!timedOut) {
            timedOut = true;
            setProtection((p) => Math.max(0, p - 14));
            onWrongRef.current(
              'Protection dropped — respond faster to save Cyber City!',
              `${attack.id}_timeout`,
            );
          }
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [index, locked, limit, attack.id]);

  const choose = (responseId: string, isCorrect: boolean, explanation: string) => {
    if (locked) return;
    playUiClick();
    setLocked(true);

    if (isCorrect) {
      setProtection((p) => Math.min(100, p + 8));
      onCorrect(explanation);
      setTimeout(() => {
        onRoundComplete();
        if (index >= attacks.length - 1) onAllComplete();
        else {
          setIndex((i) => i + 1);
          setLocked(false);
        }
      }, 1500);
    } else {
      setProtection((p) => Math.max(0, p - 12));
      onWrong(explanation, `${attack.id}_${responseId}`);
      setTimeout(() => setLocked(false), 900);
    }
  };

  return (
    <div className="cq-game-panel cb-panel p-3 sm:p-5 space-y-3">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="text-xs text-white/60 font-semibold uppercase tracking-wide">Final Rescue</p>
          <h3 className="text-base sm:text-lg font-extrabold text-white">
            Threat {index + 1} of {attacks.length}
          </h3>
        </div>
        <span className={`cb-timer ${timeLeft <= 4 ? 'is-low' : ''}`}>
          <Clock className="w-3.5 h-3.5" />
          {timeLeft}s
        </span>
      </div>

      <div>
        <div className="flex items-center gap-1 text-[0.7rem] text-cyan-200 font-bold mb-1">
          <Shield className="w-3.5 h-3.5" /> City Protection Meter
        </div>
        <div className="cb-meter-track">
          <div className="cb-meter-fill cb-meter-fill--protect" style={{ width: `${protection}%` }} />
        </div>
      </div>

      <motion.div
        key={attack.id}
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        className="cb-attack-card space-y-2"
      >
        <span className="inline-block text-[0.65rem] font-extrabold uppercase tracking-wide px-2 py-0.5 rounded bg-rose-500/30 text-rose-100 border border-rose-400/40">
          {attack.type}
        </span>
        <h4 className="font-extrabold text-white text-sm sm:text-base">{attack.title}</h4>
        <p className="text-xs sm:text-sm text-white/80 leading-relaxed">{attack.description}</p>
      </motion.div>

      <div className="cb-response-grid">
        {attack.responses.map((r) => (
          <button
            key={r.id}
            type="button"
            disabled={locked}
            onClick={() => choose(r.id, r.isCorrect, r.explanation)}
            className="min-h-[2.85rem] rounded-xl px-3 py-2.5 text-left text-xs sm:text-sm font-semibold bg-white/10 border border-white/15 text-white hover:bg-white/15 touch-manipulation disabled:opacity-60"
          >
            {r.label}
          </button>
        ))}
      </div>
    </div>
  );
}
