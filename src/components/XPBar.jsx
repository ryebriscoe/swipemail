import { motion } from 'framer-motion';
import { RANKS, getRankInfo } from './RankModal';

/**
 * XPBar — sticky bottom bar showing rank, XP, and progress.
 * Clicking it opens the Rank Progression modal.
 * @param {{ xp: number, onClick: function }} props
 */
export default function XPBar({ xp, onClick }) {
  const { rank, next, progress } = getRankInfo(xp);

  return (
    <motion.div
      style={styles.container}
      onClick={onClick}
      whileHover={{ scale: 1.012, boxShadow: '0 6px 32px rgba(0,0,0,0.13), inset 0 1px 0 rgba(255,255,255,0.9)' }}
      whileTap={{ scale: 0.985 }}
      transition={{ type: 'spring', stiffness: 400, damping: 24 }}
      title="View rank progression"
    >
      <div style={styles.top}>
        <div style={styles.left}>
          <div style={{ ...styles.levelIcon, background: rank.gradient }}>
            {rank.icon}
          </div>
          <span style={styles.levelName}>{rank.name}</span>
          <span style={styles.xpCount}>{xp} XP</span>
        </div>
        <span style={styles.nextLabel}>
          {next ? `${next.minXp - xp} to ${next.name}` : '🏆 Max Rank'}
        </span>
      </div>

      <div style={styles.track}>
        <motion.div
          style={{ ...styles.fill, background: rank.gradient }}
          initial={{ width: 0 }}
          animate={{ width: `${Math.min(progress * 100, 100)}%` }}
          transition={{ duration: 0.7, ease: [0.25, 0.46, 0.45, 0.94] }}
        />
      </div>

      {/* subtle "tap to expand" hint */}
      <div style={styles.hint}>tap to view all ranks ↑</div>
    </motion.div>
  );
}

const styles = {
  container: {
    background: 'rgba(255,255,255,0.88)',
    backdropFilter: 'blur(20px)',
    WebkitBackdropFilter: 'blur(20px)',
    borderRadius: 22,
    padding: '14px 18px 12px',
    boxShadow: '0 4px 24px rgba(0,0,0,0.08), inset 0 1px 0 rgba(255,255,255,0.9)',
    border: '1px solid rgba(255,255,255,0.85)',
    width: '100%',
    maxWidth: 390,
    display: 'flex',
    flexDirection: 'column',
    gap: 9,
    cursor: 'pointer',
    userSelect: 'none',
  },
  top: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  left: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
  },
  levelIcon: {
    width: 24,
    height: 24,
    borderRadius: 7,
    flexShrink: 0,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: 13,
  },
  levelName: {
    fontSize: 14,
    fontWeight: 800,
    color: '#1A1A1A',
    letterSpacing: -0.2,
  },
  xpCount: {
    fontSize: 12,
    fontWeight: 600,
    color: '#9CA3AF',
    marginLeft: 2,
  },
  nextLabel: {
    fontSize: 12,
    color: '#9CA3AF',
    fontWeight: 500,
  },
  track: {
    height: 7,
    background: '#F3F4F6',
    borderRadius: 8,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: 8,
    minWidth: 8,
  },
  hint: {
    fontSize: 10,
    color: '#C4C9D4',
    fontWeight: 600,
    textAlign: 'center',
    letterSpacing: 0.3,
    marginTop: -2,
  },
};
