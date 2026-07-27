import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Heart, Mail, Radar, RefreshCw, ShieldAlert, Sparkles } from 'lucide-react';
import { playUiClick } from '../../playUiClick';
import { GlowButton } from '../../visual/GlowButton';
import { fadeInScale } from '../../visual/motionPresets';
import '@/styles/mailbox-intercept.css';

export type MailEnvelope = {
  id: string;
  isScam: boolean;
  label: string;
  badge: string;
  /** Palette tone class for multicolored envelopes. */
  tone: string;
  lane: number;
  duration: number;
};

interface MailboxInterceptGameProps {
  targetIntercepts?: number;
  maxLives?: number;
  onProgress?: (caught: number) => void;
  onAllComplete: () => void;
  onCorrect: (message: string) => void;
  onWrong: (message: string, mistakeId: string) => void;
}

/** Scam tones use warm CyberQuest palette accents; safe uses emerald/cyan. */
const SCAM_TEMPLATES = [
  { label: 'You won a FREE prize!', badge: 'FAKE PRIZE', tone: 'orange' },
  { label: 'Act in 60 seconds!', badge: 'URGENCY', tone: 'rose' },
  { label: 'Tap this weird link', badge: 'SUS LINK', tone: 'purple' },
  { label: 'Unknown sender', badge: 'UNKNOWN', tone: 'gold' },
  { label: 'Send your school ID', badge: 'PERSONAL INFO', tone: 'rose' },
  { label: 'Claim 1000 coins!', badge: 'FAKE PRIZE', tone: 'orange' },
  { label: 'Account closes — click', badge: 'URGENCY', tone: 'rose' },
  { label: 'Share your password', badge: 'PERSONAL INFO', tone: 'purple' },
];

const SAFE_TEMPLATES = [
  { label: 'School homework reminder', badge: 'SAFE', tone: 'emerald' },
  { label: 'Mom: pick you up at 4', badge: 'SAFE', tone: 'cyan' },
  { label: 'Club meeting tomorrow', badge: 'SAFE', tone: 'emerald' },
  { label: 'Library book is ready', badge: 'SAFE', tone: 'cyan' },
  { label: 'Thanks for helping!', badge: 'SAFE', tone: 'emerald' },
  { label: 'Team practice at 5pm', badge: 'SAFE', tone: 'cyan' },
];

/** Mobile-first: fewer letters, slower fall, 3 columns so cards don’t stack. */
const FLIGHT_MS_MIN = 7800;
const FLIGHT_MS_RANGE = 1800;
const SPAWN_EVERY_MS = 2600;
const MAX_ON_SCREEN = 2;
const LANE_COUNT = 3;

function makeId() {
  return `env-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function spawnEnvelope(busyLanes: Set<number>): MailEnvelope {
  const free = Array.from({ length: LANE_COUNT }, (_, i) => i).filter((l) => !busyLanes.has(l));
  const lane = free.length
    ? free[Math.floor(Math.random() * free.length)]
    : Math.floor(Math.random() * LANE_COUNT);
  const isScam = Math.random() < 0.55;
  const template = isScam
    ? SCAM_TEMPLATES[Math.floor(Math.random() * SCAM_TEMPLATES.length)]
    : SAFE_TEMPLATES[Math.floor(Math.random() * SAFE_TEMPLATES.length)];
  return {
    id: makeId(),
    isScam,
    label: template.label,
    badge: template.badge,
    tone: template.tone,
    lane,
    duration: FLIGHT_MS_MIN + Math.random() * FLIGHT_MS_RANGE,
  };
}

export function MailboxInterceptGame({
  targetIntercepts = 5,
  maxLives = 3,
  onProgress,
  onAllComplete,
  onCorrect,
  onWrong,
}: MailboxInterceptGameProps) {
  const [envelopes, setEnvelopes] = useState<MailEnvelope[]>([]);
  const [caught, setCaught] = useState(0);
  const [lives, setLives] = useState(maxLives);
  const [flash, setFlash] = useState<'good' | 'bad' | null>(null);
  const [burstKey, setBurstKey] = useState(0);
  const [burstGood, setBurstGood] = useState(true);
  const [showBurst, setShowBurst] = useState(false);
  const [done, setDone] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [scannerPulse, setScannerPulse] = useState(false);
  const [runId, setRunId] = useState(0);

  const caughtRef = useRef(0);
  const livesRef = useRef(maxLives);
  const doneRef = useRef(false);
  const pausedRef = useRef(false);
  const activeIds = useRef(new Set<string>());
  const laneById = useRef(new Map<string, number>());
  const timers = useRef(new Map<string, number>());
  const onArriveRef = useRef<(env: MailEnvelope) => void>(() => {});

  const clearAllMail = useCallback(() => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current.clear();
    activeIds.current.clear();
    laneById.current.clear();
    setEnvelopes([]);
  }, []);

  const clearTimer = useCallback((id: string) => {
    const t = timers.current.get(id);
    if (t) window.clearTimeout(t);
    timers.current.delete(id);
  }, []);

  const removeEnvelope = useCallback(
    (id: string) => {
      clearTimer(id);
      activeIds.current.delete(id);
      laneById.current.delete(id);
      setEnvelopes((list) => list.filter((e) => e.id !== id));
    },
    [clearTimer],
  );

  const finishIfReady = useCallback(() => {
    if (doneRef.current || pausedRef.current) return;
    if (caughtRef.current >= targetIntercepts) {
      doneRef.current = true;
      setDone(true);
      clearAllMail();
      setTimeout(onAllComplete, 650);
    }
  }, [clearAllMail, onAllComplete, targetIntercepts]);

  const triggerGameOver = useCallback(() => {
    if (doneRef.current || pausedRef.current) return;
    pausedRef.current = true;
    setGameOver(true);
    clearAllMail();
  }, [clearAllMail]);

  const loseLife = useCallback(
    (message: string, mistakeId: string) => {
      if (doneRef.current || pausedRef.current) return;
      onWrong(message, mistakeId);
      setFlash('bad');
      setTimeout(() => setFlash(null), 320);

      const next = Math.max(0, livesRef.current - 1);
      livesRef.current = next;
      setLives(next);
      if (next <= 0) triggerGameOver();
    },
    [onWrong, triggerGameOver],
  );

  const onArrive = useCallback(
    (env: MailEnvelope) => {
      if (doneRef.current || pausedRef.current || !activeIds.current.has(env.id)) return;
      removeEnvelope(env.id);
      if (env.isScam) {
        loseLife('A scam letter reached the mailbox! Stop the next one.', `delivered_${env.id}`);
      }
    },
    [loseLife, removeEnvelope],
  );

  onArriveRef.current = onArrive;

  const intercept = useCallback(
    (env: MailEnvelope) => {
      if (doneRef.current || pausedRef.current || !activeIds.current.has(env.id)) return;
      playUiClick(0.4);
      removeEnvelope(env.id);
      setScannerPulse(true);
      setTimeout(() => setScannerPulse(false), 380);

      setBurstGood(env.isScam);
      setBurstKey((k) => k + 1);
      setShowBurst(true);
      setTimeout(() => setShowBurst(false), 520);

      if (env.isScam) {
        const next = caughtRef.current + 1;
        caughtRef.current = next;
        setCaught(next);
        onProgress?.(next);
        setFlash('good');
        setTimeout(() => setFlash(null), 320);
        onCorrect(`Scam stopped! ${env.badge} — great detective work.`);
        if (next >= targetIntercepts) finishIfReady();
      } else {
        loseLife('That was a safe letter — only tap scam envelopes (orange, rose, purple, gold)!', `safe_tap_${env.id}`);
      }
    },
    [finishIfReady, loseLife, onCorrect, onProgress, removeEnvelope, targetIntercepts],
  );

  const playAgain = useCallback(() => {
    playUiClick();
    clearAllMail();
    livesRef.current = maxLives;
    setLives(maxLives);
    pausedRef.current = false;
    setGameOver(false);
    setFlash(null);
    setRunId((n) => n + 1);
  }, [clearAllMail, maxLives]);

  useEffect(() => {
    if (done || gameOver) return;

    const spawn = () => {
      if (doneRef.current || pausedRef.current) return;
      if (activeIds.current.size >= MAX_ON_SCREEN) return;
      const busy = new Set(laneById.current.values());
      const env = spawnEnvelope(busy);
      activeIds.current.add(env.id);
      laneById.current.set(env.id, env.lane);
      setEnvelopes((list) => [...list, env]);
      const timer = window.setTimeout(() => onArriveRef.current(env), env.duration);
      timers.current.set(env.id, timer);
    };

    spawn();
    const interval = window.setInterval(spawn, SPAWN_EVERY_MS);
    return () => {
      window.clearInterval(interval);
    };
  }, [done, gameOver, runId]);

  const missionPct = Math.min(100, (caught / targetIntercepts) * 100);

  return (
    <div className={`mbx-arena ${flash === 'good' ? 'mbx-arena--good' : ''} ${flash === 'bad' ? 'mbx-arena--bad' : ''}`}>
      <div className="mbx-hud">
        <div className="mbx-hud__mission">
          <div className="mbx-hud__row">
            <span className="mbx-hud__label">
              <Radar className={`w-3.5 h-3.5 ${scannerPulse ? 'mbx-scanner-spin' : ''}`} />
              {caught}/{targetIntercepts} stopped
            </span>
            <div className="mbx-hud__lives" aria-label={`${lives} lives left`}>
              {Array.from({ length: maxLives }).map((_, i) => (
                <Heart
                  key={i}
                  className={`w-4 h-4 sm:w-5 sm:h-5 ${i < lives ? 'text-rose-400 fill-rose-400' : 'text-white/25'}`}
                />
              ))}
            </div>
          </div>
          <div className="mbx-meter" role="progressbar" aria-valuenow={caught} aria-valuemax={targetIntercepts}>
            <motion.div
              className="mbx-meter__fill"
              animate={{ width: `${missionPct}%` }}
              transition={{ type: 'spring', stiffness: 140, damping: 18 }}
            />
          </div>
        </div>
      </div>

      <div className="mbx-legend" aria-hidden>
        <span className="mbx-legend__item mbx-legend__item--scam">
          <span className="mbx-legend__swatch mbx-legend__swatch--orange" />
          <span className="mbx-legend__swatch mbx-legend__swatch--rose" />
          <span className="mbx-legend__swatch mbx-legend__swatch--purple" />
          Warm = scam — tap
        </span>
        <span className="mbx-legend__item mbx-legend__item--safe">
          <span className="mbx-legend__swatch mbx-legend__swatch--emerald" />
          <span className="mbx-legend__swatch mbx-legend__swatch--cyan" />
          Cool = safe — let go
        </span>
      </div>

      <div className="mbx-play">
        <div className="mbx-field" aria-label="Flying mail field">
          <div className="mbx-skyline" aria-hidden>
            <span className="mbx-particle" />
            <span className="mbx-particle" />
            <span className="mbx-particle" />
          </div>

          <AnimatePresence>
            {envelopes.map((env) => (
              <motion.button
                key={env.id}
                type="button"
                className={`mbx-envelope ${env.isScam ? 'mbx-envelope--scam' : 'mbx-envelope--safe'} mbx-tone-${env.tone}`}
                style={{ left: `calc(${env.lane} * 33.33% + 1.5%)` }}
                initial={{ top: '-18%', opacity: 0, scale: 0.92 }}
                animate={{ top: '58%', opacity: 1, scale: 1 }}
                exit={{ scale: 0.5, opacity: 0, transition: { duration: 0.18 } }}
                transition={{
                  top: { duration: env.duration / 1000, ease: 'linear' },
                  opacity: { duration: 0.2 },
                }}
                onClick={() => intercept(env)}
              >
                <div className="mbx-envelope__icon">
                  {env.isScam ? <ShieldAlert className="w-4 h-4" /> : <Mail className="w-4 h-4" />}
                </div>
                <div className="mbx-envelope__body">
                  <span className="mbx-envelope__badge">{env.badge}</span>
                  <span className="mbx-envelope__label">{env.label}</span>
                </div>
              </motion.button>
            ))}
          </AnimatePresence>
        </div>

        <div className={`mbx-mailbox ${scannerPulse ? 'mbx-mailbox--scan' : ''}`} aria-hidden>
          <div className="mbx-mailbox__glow" />
          <div className="mbx-mailbox__body">
            <div className="mbx-mailbox__slot" />
            <div className="mbx-mailbox__flag" />
            <Sparkles className="mbx-mailbox__spark w-4 h-4" />
          </div>
          <p className="mbx-mailbox__caption">Cyber Mailbox</p>
        </div>
      </div>

      <AnimatePresence>
        {showBurst && (
          <motion.div
            key={burstKey}
            className={`mbx-burst ${burstGood ? 'mbx-burst--good' : 'mbx-burst--bad'}`}
            initial={{ scale: 0.5, opacity: 0.9 }}
            animate={{ scale: 1.8, opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {gameOver && (
          <motion.div
            className="mbx-over"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="mbx-over-title"
          >
            <motion.div className="mbx-over__card cq-panel cq-panel-glow" {...fadeInScale}>
              <div className="mbx-over__icon" aria-hidden>
                <Heart className="w-8 h-8 text-rose-400 fill-rose-400" />
              </div>
              <h3 id="mbx-over-title" className="mbx-over__title">
                Lives over!
              </h3>
              <p className="mbx-over__text">
                Refill your lives and try again. Your mission progress stays saved.
              </p>
              <p className="mbx-over__progress">
                Scams stopped: <strong>{caught}/{targetIntercepts}</strong>
              </p>
              <GlowButton onClick={playAgain} className="w-full flex items-center justify-center gap-2">
                <RefreshCw className="w-4 h-4" />
                Play again
              </GlowButton>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
