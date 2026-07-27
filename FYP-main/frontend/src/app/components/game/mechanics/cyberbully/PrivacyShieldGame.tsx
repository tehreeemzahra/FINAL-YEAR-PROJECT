import { useState } from 'react';
import { motion } from 'motion/react';
import { Globe, Lock } from 'lucide-react';
import { playUiClick } from '../../../playUiClick';
import '@/styles/cyberbully-minigames.css';

export type PrivacyItem = {
  id: string;
  emoji: string;
  label: string;
  bucket: 'private' | 'share';
  explanation: string;
};

interface PrivacyShieldGameProps {
  items: PrivacyItem[];
  onRoundComplete: () => void;
  onAllComplete: () => void;
  onCorrect: (message: string) => void;
  onWrong: (message: string, mistakeId: string) => void;
}

export function PrivacyShieldGame({
  items,
  onRoundComplete,
  onAllComplete,
  onCorrect,
  onWrong,
}: PrivacyShieldGameProps) {
  const [index, setIndex] = useState(0);
  const [locked, setLocked] = useState(false);
  const item = items[index];

  const place = (bucket: 'private' | 'share') => {
    if (locked) return;
    playUiClick();
    setLocked(true);
    const ok = item.bucket === bucket;

    if (ok) {
      onCorrect(item.explanation);
      setTimeout(() => {
        onRoundComplete();
        if (index >= items.length - 1) onAllComplete();
        else {
          setIndex((i) => i + 1);
          setLocked(false);
        }
      }, 1400);
    } else {
      onWrong(
        item.bucket === 'private'
          ? 'That should stay private — personal details need protection.'
          : 'That one is safe to share — it is not personal or secret.',
        `${item.id}_sort`,
      );
      setTimeout(() => setLocked(false), 900);
    }
  };

  return (
    <div className="cq-game-panel cb-panel p-3 sm:p-5 space-y-3">
      <div>
        <p className="text-xs text-white/60 font-semibold uppercase tracking-wide">Privacy Shield</p>
        <h3 className="text-base sm:text-lg font-extrabold text-white">
          Sort item {index + 1} of {items.length}
        </h3>
        <p className="text-xs sm:text-sm text-white/65 mt-1">
          Drag or tap: Keep Private vs Safe to Share.
        </p>
      </div>

      <motion.div
        key={item.id}
        initial={{ y: -16, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="cb-fly-item text-white text-sm sm:text-base"
      >
        <span className="text-2xl">{item.emoji}</span>
        <span>{item.label}</span>
      </motion.div>

      <div className="cb-bucket-row">
        <button
          type="button"
          disabled={locked}
          onClick={() => place('private')}
          className="cb-bucket cb-bucket--private"
        >
          <Lock className="w-5 h-5" />
          Keep Private
        </button>
        <button
          type="button"
          disabled={locked}
          onClick={() => place('share')}
          className="cb-bucket cb-bucket--share"
        >
          <Globe className="w-5 h-5" />
          Safe to Share
        </button>
      </div>
    </div>
  );
}
