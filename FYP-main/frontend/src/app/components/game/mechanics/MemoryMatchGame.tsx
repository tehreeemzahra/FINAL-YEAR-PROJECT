import { useState } from 'react';
import { motion } from 'motion/react';
import { Brain } from 'lucide-react';
import { playUiClick } from '../../playUiClick';

export type MemoryPair = {
  id: string;
  term: string;
  definition: string;
};

interface MemoryMatchGameProps {
  pairs: MemoryPair[];
  onAllComplete: () => void;
  onCorrect: (message: string) => void;
  onWrong: (message: string, mistakeId: string) => void;
}

function shuffle<T>(list: T[]): T[] {
  return [...list].sort(() => Math.random() - 0.5);
}

export function MemoryMatchGame({ pairs, onAllComplete, onCorrect, onWrong }: MemoryMatchGameProps) {
  // Shuffle once on mount so columns stay static while playing.
  const [terms] = useState(() => shuffle(pairs.map((p) => ({ id: p.id, text: p.term }))));
  const [defs] = useState(() => shuffle(pairs.map((p) => ({ id: p.id, text: p.definition }))));

  const [selectedTerm, setSelectedTerm] = useState<string | null>(null);
  const [selectedDef, setSelectedDef] = useState<string | null>(null);
  const [matched, setMatched] = useState<Set<string>>(new Set());
  const [lock, setLock] = useState(false);
  const [wrongPair, setWrongPair] = useState<{ term?: string; def?: string } | null>(null);

  const tryMatch = (termId: string | null, defId: string | null) => {
    if (!termId || !defId || lock) return;
    setLock(true);
    playUiClick(0.3);

    if (termId === defId) {
      onCorrect('Match found! You connected the concept to its meaning.');
      const next = new Set(matched);
      next.add(termId);
      setMatched(next);
      setSelectedTerm(null);
      setSelectedDef(null);
      setLock(false);
      if (next.size === pairs.length) {
        setTimeout(onAllComplete, 1000);
      }
    } else {
      onWrong('Not a match — try pairing the warning sign with the right meaning.', `memory_${termId}`);
      setWrongPair({ term: termId, def: defId });
      setTimeout(() => {
        setWrongPair(null);
        setSelectedTerm(null);
        setSelectedDef(null);
        setLock(false);
      }, 900);
    }
  };

  const pickTerm = (id: string) => {
    if (lock || matched.has(id)) return;
    playUiClick(0.2);
    const nextTerm = selectedTerm === id ? null : id;
    setSelectedTerm(nextTerm);
    if (nextTerm && selectedDef) tryMatch(nextTerm, selectedDef);
  };

  const pickDef = (id: string) => {
    if (lock || matched.has(id)) return;
    playUiClick(0.2);
    const nextDef = selectedDef === id ? null : id;
    setSelectedDef(nextDef);
    if (selectedTerm && nextDef) tryMatch(selectedTerm, nextDef);
  };

  const tileClass = (id: string, selected: boolean, side: 'term' | 'def') => {
    const base =
      'min-h-[3.25rem] sm:min-h-[3.5rem] w-full p-2.5 sm:p-3 rounded-xl text-[0.7rem] sm:text-sm font-semibold leading-snug text-left transition-colors touch-manipulation disabled:opacity-80';
    const isMatched = matched.has(id);
    const isWrong =
      (side === 'term' && wrongPair?.term === id) || (side === 'def' && wrongPair?.def === id);
    if (isMatched) return `${base} bg-emerald-500/30 border border-emerald-400/50 text-emerald-100`;
    if (isWrong) return `${base} bg-rose-500/30 border border-rose-400/60 text-white`;
    if (selected) return `${base} bg-cyan-500/25 border border-cyan-400/70 text-white shadow-[0_0_0_1px_rgba(34,211,238,0.35)]`;
    return `${base} bg-slate-800/90 border border-slate-500/40 text-white hover:bg-slate-700/90`;
  };

  return (
    <div className="cq-game-panel p-3 sm:p-5">
      <div className="flex items-center gap-2 mb-3 text-cyan-200">
        <Brain className="w-5 h-5 shrink-0" />
        <span className="font-semibold text-sm sm:text-base">
          Match concepts to meanings ({matched.size}/{pairs.length})
        </span>
      </div>

      <p className="text-white/70 text-xs mb-3 leading-snug">
        Tap one card on the left, then its meaning on the right.
      </p>

      <div className="grid grid-cols-2 gap-2 sm:gap-3 mb-2">
        <p className="text-[10px] sm:text-xs font-bold uppercase tracking-wide text-orange-300/90 text-center">
          Warning signs
        </p>
        <p className="text-[10px] sm:text-xs font-bold uppercase tracking-wide text-cyan-300/90 text-center">
          Meanings
        </p>
      </div>

      <div className="grid grid-cols-2 gap-2 sm:gap-3">
        <div className="flex flex-col gap-2">
          {terms.map((item) => (
            <motion.button
              key={`t-${item.id}`}
              type="button"
              whileTap={{ scale: matched.has(item.id) ? 1 : 0.97 }}
              disabled={matched.has(item.id) || lock}
              onClick={() => pickTerm(item.id)}
              className={tileClass(item.id, selectedTerm === item.id, 'term')}
            >
              {item.text}
            </motion.button>
          ))}
        </div>
        <div className="flex flex-col gap-2">
          {defs.map((item) => (
            <motion.button
              key={`d-${item.id}`}
              type="button"
              whileTap={{ scale: matched.has(item.id) ? 1 : 0.97 }}
              disabled={matched.has(item.id) || lock}
              onClick={() => pickDef(item.id)}
              className={tileClass(item.id, selectedDef === item.id, 'def')}
            >
              {item.text}
            </motion.button>
          ))}
        </div>
      </div>
    </div>
  );
}
