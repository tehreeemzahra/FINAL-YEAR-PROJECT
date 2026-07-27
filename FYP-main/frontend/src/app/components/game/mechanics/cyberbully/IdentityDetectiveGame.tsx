import { useState } from 'react';
import { motion } from 'motion/react';
import { BadgeCheck, Users } from 'lucide-react';
import { playUiClick } from '../../../playUiClick';
import '@/styles/cyberbully-minigames.css';

export type DetectiveProfile = {
  id: string;
  displayName: string;
  username: string;
  followers: string;
  avatar: string;
  posts: string[];
  verified: boolean;
  isFake: boolean;
  explanation: string;
};

interface IdentityDetectiveGameProps {
  profiles: DetectiveProfile[];
  onRoundComplete: () => void;
  onAllComplete: () => void;
  onCorrect: (message: string) => void;
  onWrong: (message: string, mistakeId: string) => void;
}

export function IdentityDetectiveGame({
  profiles,
  onRoundComplete,
  onAllComplete,
  onCorrect,
  onWrong,
}: IdentityDetectiveGameProps) {
  const [index, setIndex] = useState(0);
  const [locked, setLocked] = useState(false);
  const profile = profiles[index];

  const stamp = (markFake: boolean) => {
    if (locked) return;
    playUiClick();
    setLocked(true);
    const correct = markFake === profile.isFake;

    if (correct) {
      onCorrect(profile.explanation);
      setTimeout(() => {
        onRoundComplete();
        if (index >= profiles.length - 1) onAllComplete();
        else {
          setIndex((i) => i + 1);
          setLocked(false);
        }
      }, 1500);
    } else {
      onWrong(
        profile.isFake
          ? 'That profile is fake — look at the username, posts, and missing verification.'
          : 'That profile looks real — long history and verification matter.',
        `${profile.id}_stamp`,
      );
      setTimeout(() => setLocked(false), 900);
    }
  };

  return (
    <div className="cq-game-panel cb-panel p-3 sm:p-5 space-y-3">
      <div>
        <p className="text-xs text-white/60 font-semibold uppercase tracking-wide">Identity Detective</p>
        <h3 className="text-base sm:text-lg font-extrabold text-white">
          Profile {index + 1} of {profiles.length}
        </h3>
        <p className="text-xs sm:text-sm text-white/70 mt-1">
          Study the clues, then stamp REAL or FAKE.
        </p>
      </div>

      <motion.div
        key={profile.id}
        initial={{ opacity: 0, x: 24 }}
        animate={{ opacity: 1, x: 0 }}
        className="cb-profile-card space-y-3"
      >
        <div className="flex items-center gap-3">
          <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-white/10 flex items-center justify-center text-3xl shrink-0">
            {profile.avatar}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 flex-wrap">
              <p className="font-extrabold text-white text-sm sm:text-base truncate">{profile.displayName}</p>
              {profile.verified ? (
                <BadgeCheck className="w-4 h-4 text-sky-400 shrink-0" />
              ) : (
                <span className="text-[0.65rem] font-bold text-rose-300 bg-rose-500/20 px-1.5 py-0.5 rounded">
                  No verify
                </span>
              )}
            </div>
            <p className="text-xs text-white/55 truncate">@{profile.username}</p>
            <p className="text-xs text-cyan-200/90 flex items-center gap-1 mt-0.5">
              <Users className="w-3 h-3" /> {profile.followers} followers
            </p>
          </div>
        </div>

        <div className="space-y-1.5">
          <p className="text-[0.65rem] uppercase tracking-wide text-white/45 font-bold">Recent posts</p>
          {profile.posts.map((p, i) => (
            <div key={i} className="rounded-lg bg-white/8 border border-white/10 px-2.5 py-2 text-xs sm:text-sm text-white/85">
              {p}
            </div>
          ))}
        </div>
      </motion.div>

      <div className="cb-stamp-row">
        <button type="button" disabled={locked} onClick={() => stamp(false)} className="cb-stamp cb-stamp--real">
          ✅ REAL
        </button>
        <button type="button" disabled={locked} onClick={() => stamp(true)} className="cb-stamp cb-stamp--fake">
          ❌ FAKE
        </button>
      </div>
    </div>
  );
}
