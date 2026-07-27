import { AnimatePresence, motion } from 'motion/react';
import { AlertTriangle, CheckCircle, XCircle } from 'lucide-react';
import { playUiClick } from '../../playUiClick';
import { GlowButton } from '../../visual/GlowButton';
import { fadeInScale } from '../../visual/motionPresets';

interface FeedbackToastProps {
  message: string | null;
  tone?: 'correct' | 'wrong' | 'neutral';
}

/** Inline toast for correct / neutral feedback. */
export function FeedbackToast({ message, tone = 'neutral' }: FeedbackToastProps) {
  if (tone === 'wrong') return null;

  const styles = {
    correct: 'cq-feedback-success border text-emerald-100',
    wrong: 'cq-feedback-error border text-red-100',
    neutral: 'bg-blue-500/20 border-blue-400/30 text-blue-100 border',
  };

  return (
    <AnimatePresence>
      {message && (
        <motion.div
          initial={{ opacity: 0, y: 16, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -8, scale: 0.98 }}
          className={`mt-4 p-4 rounded-xl ${styles[tone]} flex items-start gap-2 shadow-lg max-w-3xl mx-auto relative z-10`}
          role="status"
        >
          {tone === 'correct' && <CheckCircle className="w-5 h-5 shrink-0 text-green-300" />}
          <span className="text-sm sm:text-base">{message}</span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

interface WrongAnswerModalProps {
  message: string | null;
  open: boolean;
  onClose: () => void;
}

/** Modal popup shown when the player picks a wrong answer. */
export function WrongAnswerModal({ message, open, onClose }: WrongAnswerModalProps) {
  return (
    <AnimatePresence>
      {open && message && (
        <motion.div
          className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="wrong-answer-title"
        >
          <motion.div
            className="w-full max-w-sm cq-panel cq-panel-glow rounded-2xl p-5 sm:p-6 shadow-2xl border border-rose-400/35"
            {...fadeInScale}
          >
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-rose-500/20 border border-rose-400/40">
              <XCircle className="w-7 h-7 text-rose-300" />
            </div>
            <h3 id="wrong-answer-title" className="text-center text-lg font-extrabold text-white mb-2">
              Not quite!
            </h3>
            <div className="mb-5 flex items-start gap-2 rounded-xl border border-rose-400/25 bg-rose-500/10 p-3 text-sm text-rose-50/95 leading-snug">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-300" />
              <span>{message}</span>
            </div>
            <GlowButton
              className="w-full"
              onClick={() => {
                playUiClick();
                onClose();
              }}
            >
              Try again
            </GlowButton>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
