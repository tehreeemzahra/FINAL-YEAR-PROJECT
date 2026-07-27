import type { GameLevel } from '../../types';
import '@/styles/scam-safari-cards.css';

/** Decorative mini-scenes for Scam Safari level cards. Does not affect layout or tap targets. */
export function ScamSafariCardArt({ level }: { level: GameLevel }) {
  switch (level) {
    case 1:
      return (
        <div className="ss-card-art ss-art-mailbox" aria-hidden>
          <div className="ss-mbx" />
          <div className="ss-fly" />
          <div className="ss-fly" />
          <div className="ss-fly" />
          <div className="ss-radar" />
        </div>
      );
    case 2:
      return (
        <div className="ss-card-art ss-art-chat" aria-hidden>
          <div className="ss-avatar" />
          <div className="ss-bubble">Claim reward?</div>
          <div className="ss-bubble">Who is this…</div>
          <div className="ss-typing" aria-hidden>
            <span />
            <span />
            <span />
          </div>
          <div className="ss-heart">♥</div>
        </div>
      );
    case 3:
      return (
        <div className="ss-card-art ss-art-official" aria-hidden>
          <div className="ss-badge-glow" />
          <div className="ss-doc" />
          <div className="ss-stamp" />
          <div className="ss-scanner" />
        </div>
      );
    case 4:
      return (
        <div className="ss-card-art ss-art-memory" aria-hidden>
          <div className="ss-sms" />
          <div className="ss-tile" />
          <div className="ss-tile" />
          <div className="ss-tile" />
          <div className="ss-tile" />
        </div>
      );
    case 5:
      return (
        <div className="ss-card-art ss-art-call" aria-hidden>
          <div className="ss-flash" />
          <div className="ss-phone" />
          <div className="ss-caller" />
          <div className="ss-wave" />
          <div className="ss-wave" />
        </div>
      );
    case 6:
      return (
        <div className="ss-card-art ss-art-browser" aria-hidden>
          <div className="ss-window" />
          <div className="ss-tabs">
            <span />
            <span />
            <span />
          </div>
          <div className="ss-bar" />
          <div className="ss-lock" />
          <div className="ss-glass" />
        </div>
      );
    default:
      return null;
  }
}
