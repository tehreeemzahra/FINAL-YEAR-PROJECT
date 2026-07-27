import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { Clock, Heart, Shield } from 'lucide-react';
import { playUiClick } from '../../../playUiClick';
import '@/styles/cyberbully-minigames.css';

export type ShieldActionId = 'report' | 'support' | 'block' | 'join';

export type ShieldRound = {
  id: string;
  title: string;
  messages: { from: string; text: string }[];
  harmfulText: string;
  correctActions: ShieldActionId[];
  explanationCorrect: string;
  explanationWrong: string;
  timeLimit?: number;
};

const ACTIONS: { id: ShieldActionId; label: string; good: boolean }[] = [
  { id: 'report', label: '🟢 Report', good: true },
  { id: 'support', label: '🟢 Support Friend', good: true },
  { id: 'block', label: '🟢 Block User', good: true },
  { id: 'join', label: '🔴 Join In', good: false },
];

interface ShieldFriendGameProps {
  rounds: ShieldRound[];
  onRoundComplete: () => void;
  onAllComplete: () => void;
  onCorrect: (message: string) => void;
  onWrong: (message: string, mistakeId: string) => void;
}

export function ShieldFriendGame({
  rounds,
  onRoundComplete,
  onAllComplete,
  onCorrect,
  onWrong,
}: ShieldFriendGameProps) {
  const [index, setIndex] = useState(0);
  const [locked, setLocked] = useState(false);
  const [selected, setSelected] = useState<ShieldActionId | null>(null);
  const [safety, setSafety] = useState(40);
  const [confidence, setConfidence] = useState(55);
  const round = rounds[index];
  const limit = round.timeLimit ?? 14;
  const [timeLeft, setTimeLeft] = useState(limit);
  const onWrongRef = useRef(onWrong);
  onWrongRef.current = onWrong;

  useEffect(() => {
    if (locked) return;
    setTimeLeft(limit);
    setSelected(null);
    let timedOut = false;
    const timer = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          if (!timedOut) {
            timedOut = true;
            setConfidence((c) => Math.max(5, c - 12));
            onWrongRef.current(
              'Too slow — the bullying spread. Tap a green action faster next time.',
              `${round.id}_timeout`,
            );
          }
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [index, locked, limit, round.id]);

  const advance = () => {
    onRoundComplete();
    if (index >= rounds.length - 1) onAllComplete();
    else {
      setIndex((i) => i + 1);
      setLocked(false);
      setSelected(null);
    }
  };

  const applyAction = (actionId: ShieldActionId) => {
    if (locked) return;
    playUiClick();
    setLocked(true);
    const action = ACTIONS.find((a) => a.id === actionId)!;
    const ok = round.correctActions.includes(actionId) && action.good;

    if (ok) {
      setSafety((s) => Math.min(100, s + 12));
      setConfidence((c) => Math.min(100, c + 10));
      onCorrect(round.explanationCorrect);
      setTimeout(advance, 1600);
    } else {
      setSafety((s) => Math.max(5, s - 10));
      setConfidence((c) => Math.max(5, c - 14));
      onWrong(round.explanationWrong, `${round.id}_${actionId}`);
      setTimeout(() => setLocked(false), 900);
    }
  };

  const onDropMessage = () => {
    if (selected) applyAction(selected);
  };

  return (
    <div className="cq-game-panel cb-panel p-3 sm:p-5 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-xs text-white/60 font-semibold uppercase tracking-wide">Shield the Friend</p>
          <h3 className="text-base sm:text-lg font-extrabold text-white">{round.title}</h3>
        </div>
        <span className={`cb-timer ${timeLeft <= 4 ? 'is-low' : ''}`}>
          <Clock className="w-3.5 h-3.5" />
          {timeLeft}s
        </span>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div>
          <div className="flex items-center gap-1 text-[0.7rem] text-cyan-200 font-bold mb-1">
            <Shield className="w-3.5 h-3.5" /> Safety Meter
          </div>
          <div className="cb-meter-track">
            <div className="cb-meter-fill cb-meter-fill--safe" style={{ width: `${safety}%` }} />
          </div>
        </div>
        <div>
          <div className="flex items-center gap-1 text-[0.7rem] text-amber-200 font-bold mb-1">
            <Heart className="w-3.5 h-3.5" /> Friend Confidence
          </div>
          <div className="cb-meter-track">
            <div className="cb-meter-fill cb-meter-fill--friend" style={{ width: `${confidence}%` }} />
          </div>
        </div>
      </div>

      <div className="cb-chat-stage space-y-2">
        {round.messages.map((m, i) => (
          <div key={i} className="text-xs sm:text-sm text-white/70">
            <span className="font-bold text-white/90">{m.from}: </span>
            {m.text}
          </div>
        ))}
        <motion.button
          type="button"
          layout
          onClick={onDropMessage}
          className={`w-full text-left rounded-xl p-3 text-sm sm:text-base text-white font-semibold cb-msg-harm ${
            selected ? 'ring-2 ring-yellow-400' : ''
          }`}
        >
          💬 {round.harmfulText}
          {selected && (
            <span className="block text-[0.7rem] text-amber-200 mt-1 font-bold">
              Tap again to apply your action
            </span>
          )}
        </motion.button>
      </div>

      <p className="text-[0.7rem] sm:text-xs text-white/55 text-center">
        Tap a green action, then tap the hurtful message (or tap the action twice on mobile).
      </p>

      <div className="cb-action-grid">
        {ACTIONS.map((a) => (
          <button
            key={a.id}
            type="button"
            disabled={locked}
            onClick={() => {
              if (locked) return;
              playUiClick(0.2);
              if (selected === a.id) applyAction(a.id);
              else setSelected(a.id);
            }}
            className={`cb-action-btn ${a.good ? 'cb-action-btn--good' : 'cb-action-btn--bad'} ${
              selected === a.id ? 'is-selected' : ''
            }`}
          >
            {a.label}
          </button>
        ))}
      </div>
    </div>
  );
}
