import { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export const RANKS = [
  {
    name: 'Rookie',
    minXp: 0,
    icon: '📬',
    color: '#94A3B8',
    gradient: 'linear-gradient(135deg,#94A3B8,#CBD5E1)',
    glow: 'rgba(148,163,184,0.45)',
    description: 'Just getting started',
  },
  {
    name: 'Sorter',
    minXp: 100,
    icon: '📂',
    color: '#60A5FA',
    gradient: 'linear-gradient(135deg,#3B82F6,#93C5FD)',
    glow: 'rgba(96,165,250,0.45)',
    description: 'Learning the ropes',
  },
  {
    name: 'Cleaner',
    minXp: 250,
    icon: '🧹',
    color: '#34D399',
    gradient: 'linear-gradient(135deg,#10B981,#6EE7B7)',
    glow: 'rgba(52,211,153,0.45)',
    description: 'Keeping things tidy',
  },
  {
    name: 'Organizer',
    minXp: 500,
    icon: '🗂️',
    color: '#FBBF24',
    gradient: 'linear-gradient(135deg,#F59E0B,#FCD34D)',
    glow: 'rgba(251,191,36,0.45)',
    description: 'Master of categories',
  },
  {
    name: 'Inbox Slayer',
    minXp: 900,
    icon: '⚔️',
    color: '#F97316',
    gradient: 'linear-gradient(135deg,#E8694A,#FB923C)',
    glow: 'rgba(249,115,22,0.45)',
    description: 'Annihilating the inbox',
  },
  {
    name: 'Mail Master',
    minXp: 1400,
    icon: '👑',
    color: '#A78BFA',
    gradient: 'linear-gradient(135deg,#8B5CF6,#C4B5FD)',
    glow: 'rgba(167,139,250,0.50)',
    description: 'Commanding the flow',
  },
  {
    name: 'Swipe Legend',
    minXp: 2000,
    icon: '🌟',
    color: '#F472B6',
    gradient: 'linear-gradient(135deg,#EC4899,#F9A8D4)',
    glow: 'rgba(244,114,182,0.55)',
    description: 'The ultimate email god',
    isMax: true,
  },
];

export function getRankInfo(xp) {
  let rankIdx = 0;
  for (let i = 0; i < RANKS.length; i++) {
    if (xp >= RANKS[i].minXp) rankIdx = i;
  }
  const rank = RANKS[rankIdx];
  const next = RANKS[rankIdx + 1] ?? null;
  const progress = next
    ? (xp - rank.minXp) / (next.minXp - rank.minXp)
    : 1;
  return { rank, next, rankIdx, progress };
}

export default function RankModal({ xp, onClose }) {
  const { rank: currentRank, next, rankIdx, progress } = getRankInfo(xp);
  const panelRef = useRef(null);

  /* ESC to close */
  useEffect(() => {
    function onKey(e) { if (e.key === 'Escape') onClose(); }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  /* Click outside to close */
  function handleBackdrop(e) {
    if (panelRef.current && !panelRef.current.contains(e.target)) onClose();
  }

  return (
    <motion.div
      style={styles.backdrop}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      onMouseDown={handleBackdrop}
    >
      <motion.div
        ref={panelRef}
        style={styles.panel}
        initial={{ opacity: 0, scale: 0.92, y: 32 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.92, y: 24 }}
        transition={{ type: 'spring', stiffness: 380, damping: 32 }}
      >
        {/* Close button */}
        <motion.button
          style={styles.closeBtn}
          onClick={onClose}
          whileHover={{ scale: 1.1, background: 'rgba(0,0,0,0.10)' }}
          whileTap={{ scale: 0.92 }}
        >
          ✕
        </motion.button>

        {/* ── Hero: current rank ─────────────────────────── */}
        <div style={styles.hero}>
          <motion.div
            style={{
              ...styles.heroIcon,
              boxShadow: `0 0 0 6px ${currentRank.glow}, 0 0 32px ${currentRank.glow}`,
              background: currentRank.gradient,
            }}
            animate={{ boxShadow: [
              `0 0 0 6px ${currentRank.glow}, 0 0 24px ${currentRank.glow}`,
              `0 0 0 10px ${currentRank.glow}, 0 0 40px ${currentRank.glow}`,
              `0 0 0 6px ${currentRank.glow}, 0 0 24px ${currentRank.glow}`,
            ]}}
            transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
          >
            {currentRank.icon}
          </motion.div>

          <div style={styles.heroLabels}>
            <div style={styles.youAreHere}>YOU ARE HERE</div>
            <div style={{ ...styles.heroRankName, color: currentRank.color }}>
              {currentRank.name}
            </div>
            <div style={styles.heroDesc}>{currentRank.description}</div>
          </div>
        </div>

        {/* ── XP progress section ───────────────────────── */}
        <div style={styles.progressBox}>
          <div style={styles.progressTop}>
            <span style={styles.xpLabel}>
              <span style={{ fontWeight: 900, color: '#111827', fontSize: 18 }}>{xp}</span>
              <span style={{ color: '#9CA3AF', fontSize: 13, marginLeft: 3 }}>XP</span>
            </span>
            <span style={styles.nextLabel}>
              {next
                ? <><span style={{ color: currentRank.color, fontWeight: 700 }}>{next.minXp - xp}</span><span style={{ color: '#9CA3AF' }}> to {next.name}</span></>
                : <span style={{ color: currentRank.color, fontWeight: 700 }}>MAX RANK ✦</span>
              }
            </span>
          </div>
          <div style={styles.track}>
            <motion.div
              style={{ ...styles.fill, background: currentRank.gradient }}
              initial={{ width: 0 }}
              animate={{ width: `${Math.min(progress * 100, 100)}%` }}
              transition={{ duration: 0.9, ease: [0.25, 0.46, 0.45, 0.94], delay: 0.15 }}
            />
            {/* shine sweep */}
            <motion.div
              style={styles.fillShine}
              initial={{ left: '-40%', opacity: 0 }}
              animate={{ left: '110%', opacity: [0, 0.6, 0] }}
              transition={{ duration: 1.1, delay: 0.5, ease: 'easeOut' }}
            />
          </div>
          {next && (
            <div style={styles.progressSub}>
              {Math.round(progress * 100)}% toward {next.name}
            </div>
          )}
        </div>

        {/* ── Rank list ─────────────────────────────────── */}
        <div style={styles.listHeader}>ALL RANKS</div>
        <div style={styles.rankList}>
          {RANKS.map((r, i) => {
            const isCompleted = i < rankIdx;
            const isCurrent   = i === rankIdx;
            const isLocked    = i > rankIdx;

            return (
              <motion.div
                key={r.name}
                style={{
                  ...styles.rankRow,
                  ...(isCurrent ? {
                    background: `linear-gradient(135deg, ${r.glow.replace('0.45','0.08')}, rgba(255,255,255,0.5))`,
                    border: `1.5px solid ${r.color}44`,
                    boxShadow: `0 2px 16px ${r.glow.replace('0.45','0.18')}`,
                  } : {}),
                  ...(isLocked ? styles.rankRowLocked : {}),
                }}
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.055, duration: 0.28, ease: 'easeOut' }}
                whileHover={!isLocked ? { scale: 1.015, transition: { duration: 0.15 } } : {}}
              >
                {/* Icon badge */}
                <div style={{
                  ...styles.rankIcon,
                  background: isLocked ? '#F3F4F6' : r.gradient,
                  boxShadow: isCurrent ? `0 0 12px ${r.glow}` : 'none',
                  opacity: isLocked ? 0.4 : 1,
                  fontSize: isLocked ? 16 : 20,
                }}>
                  {isLocked ? '🔒' : r.icon}
                </div>

                {/* Name + description */}
                <div style={styles.rankMeta}>
                  <div style={{
                    ...styles.rankName,
                    color: isLocked ? '#9CA3AF' : isCurrent ? r.color : '#374151',
                    fontWeight: isCurrent ? 900 : isCompleted ? 700 : 600,
                  }}>
                    {r.name}
                    {r.isMax && !isLocked && (
                      <span style={{ marginLeft: 5, fontSize: 10, color: r.color, fontWeight: 800, letterSpacing: 0.5 }}>
                        MAX
                      </span>
                    )}
                    {isCurrent && (
                      <span style={{ marginLeft: 6, fontSize: 10, background: r.gradient, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', fontWeight: 800 }}>
                        ← CURRENT
                      </span>
                    )}
                  </div>
                  <div style={{ ...styles.rankDesc, color: isLocked ? '#D1D5DB' : '#9CA3AF' }}>
                    {r.description}
                  </div>
                </div>

                {/* XP threshold + status */}
                <div style={styles.rankRight}>
                  <div style={{
                    ...styles.rankXp,
                    color: isLocked ? '#D1D5DB' : isCompleted ? r.color : isCurrent ? r.color : '#9CA3AF',
                  }}>
                    {r.minXp} XP
                  </div>
                  <div style={styles.rankStatus}>
                    {isCompleted && (
                      <span style={{
                        ...styles.badge,
                        background: r.gradient,
                        color: '#fff',
                        boxShadow: `0 2px 8px ${r.glow}`,
                      }}>✓</span>
                    )}
                    {isCurrent && (
                      <motion.span
                        style={{ ...styles.badge, background: r.gradient, color: '#fff', boxShadow: `0 2px 10px ${r.glow}` }}
                        animate={{ scale: [1, 1.12, 1] }}
                        transition={{ duration: 1.8, repeat: Infinity }}
                      >★</motion.span>
                    )}
                    {isLocked && (
                      <span style={{ ...styles.badge, background: '#F3F4F6', color: '#D1D5DB' }}>
                        —
                      </span>
                    )}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Bottom motivational line */}
        <div style={styles.footer}>
          {next
            ? `${next.minXp - xp} more XP to reach ${next.name} 🚀`
            : '🏆 You have reached the highest rank!'}
        </div>
      </motion.div>
    </motion.div>
  );
}

const styles = {
  backdrop: {
    position: 'fixed',
    inset: 0,
    background: 'rgba(10,10,20,0.55)',
    backdropFilter: 'blur(8px)',
    WebkitBackdropFilter: 'blur(8px)',
    zIndex: 300,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '20px 16px',
  },
  panel: {
    position: 'relative',
    background: 'rgba(255,255,255,0.94)',
    backdropFilter: 'blur(32px)',
    WebkitBackdropFilter: 'blur(32px)',
    borderRadius: 28,
    padding: '28px 24px 20px',
    width: '100%',
    maxWidth: 420,
    maxHeight: '88vh',
    overflowY: 'auto',
    boxShadow: '0 24px 80px rgba(0,0,0,0.18), 0 0 0 1px rgba(255,255,255,0.8)',
    display: 'flex',
    flexDirection: 'column',
    gap: 20,
  },
  closeBtn: {
    position: 'absolute',
    top: 18,
    right: 18,
    width: 32,
    height: 32,
    borderRadius: '50%',
    border: 'none',
    background: 'rgba(0,0,0,0.06)',
    color: '#6B7280',
    fontSize: 13,
    fontWeight: 700,
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1,
  },
  hero: {
    display: 'flex',
    alignItems: 'center',
    gap: 18,
    paddingBottom: 4,
  },
  heroIcon: {
    width: 72,
    height: 72,
    borderRadius: 22,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: 34,
    flexShrink: 0,
  },
  heroLabels: {
    display: 'flex',
    flexDirection: 'column',
    gap: 3,
  },
  youAreHere: {
    fontSize: 10,
    fontWeight: 800,
    color: '#9CA3AF',
    letterSpacing: 1.2,
    textTransform: 'uppercase',
  },
  heroRankName: {
    fontSize: 26,
    fontWeight: 900,
    letterSpacing: -0.6,
    lineHeight: 1.1,
  },
  heroDesc: {
    fontSize: 13,
    color: '#9CA3AF',
    fontWeight: 500,
  },
  progressBox: {
    background: 'rgba(0,0,0,0.03)',
    borderRadius: 16,
    padding: '14px 16px',
    display: 'flex',
    flexDirection: 'column',
    gap: 8,
    border: '1px solid rgba(0,0,0,0.05)',
  },
  progressTop: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  xpLabel: {
    display: 'flex',
    alignItems: 'baseline',
    gap: 2,
  },
  nextLabel: {
    fontSize: 13,
    fontWeight: 600,
  },
  track: {
    height: 10,
    background: '#F3F4F6',
    borderRadius: 10,
    overflow: 'hidden',
    position: 'relative',
  },
  fill: {
    height: '100%',
    borderRadius: 10,
    minWidth: 8,
    position: 'relative',
  },
  fillShine: {
    position: 'absolute',
    top: 0,
    width: '40%',
    height: '100%',
    background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.7), transparent)',
    borderRadius: 10,
    pointerEvents: 'none',
  },
  progressSub: {
    fontSize: 11,
    color: '#9CA3AF',
    fontWeight: 500,
    textAlign: 'right',
  },
  listHeader: {
    fontSize: 10,
    fontWeight: 800,
    color: '#9CA3AF',
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    paddingLeft: 2,
    marginBottom: -8,
  },
  rankList: {
    display: 'flex',
    flexDirection: 'column',
    gap: 8,
  },
  rankRow: {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    padding: '10px 12px',
    borderRadius: 14,
    background: 'rgba(0,0,0,0.025)',
    border: '1.5px solid transparent',
    transition: 'background 0.2s, box-shadow 0.2s',
  },
  rankRowLocked: {
    opacity: 0.55,
  },
  rankIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  rankMeta: {
    flex: 1,
    minWidth: 0,
    display: 'flex',
    flexDirection: 'column',
    gap: 1,
  },
  rankName: {
    fontSize: 14,
    letterSpacing: -0.2,
    display: 'flex',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 2,
  },
  rankDesc: {
    fontSize: 11,
    fontWeight: 500,
  },
  rankRight: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-end',
    gap: 4,
    flexShrink: 0,
  },
  rankXp: {
    fontSize: 12,
    fontWeight: 700,
    letterSpacing: 0.1,
  },
  rankStatus: {
    display: 'flex',
    alignItems: 'center',
  },
  badge: {
    width: 20,
    height: 20,
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: 10,
    fontWeight: 800,
  },
  footer: {
    textAlign: 'center',
    fontSize: 12,
    color: '#9CA3AF',
    fontWeight: 600,
    paddingTop: 4,
    borderTop: '1px solid rgba(0,0,0,0.05)',
  },
};
