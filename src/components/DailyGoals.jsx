import { motion, AnimatePresence } from 'framer-motion';
import { useResetCountdown } from '../hooks/useGoals';

export default function DailyGoals({ goals, allDone, onClose }) {
  const resetIn   = useResetCountdown();
  const doneCount = goals.filter(g => g.completed).length;

  return (
    <>
      {/* Backdrop */}
      <motion.div
        style={styles.backdrop}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
        onClick={onClose}
      />

      {/* Slide-up panel */}
      <motion.div
        style={styles.panel}
        initial={{ y: '100%' }}
        animate={{ y: 0 }}
        exit={{ y: '100%' }}
        transition={{ type: 'spring', stiffness: 340, damping: 34 }}
        onClick={e => e.stopPropagation()}
      >
        {/* Drag handle */}
        <div style={styles.handle} />

        {/* Header */}
        <div style={styles.header}>
          <div>
            <div style={styles.titleRow}>
              <span style={styles.title}>Daily Goals</span>
              {allDone && (
                <motion.span
                  style={styles.allDoneBadge}
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 400, damping: 20 }}
                >
                  All done! 🎉
                </motion.span>
              )}
            </div>
            <span style={styles.subtitle}>
              {doneCount}/{goals.length} completed · Resets in {resetIn}
            </span>
          </div>
          <button style={styles.closeBtn} onClick={onClose} aria-label="Close">✕</button>
        </div>

        {/* Overall progress bar */}
        <div style={styles.overallBarBg}>
          <motion.div
            style={styles.overallBarFill}
            initial={{ width: 0 }}
            animate={{ width: `${(doneCount / goals.length) * 100}%` }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
          />
        </div>

        {/* Goal list */}
        <div style={styles.list}>
          {goals.map((goal, i) => {
            const pct = Math.min(goal.progress / goal.target, 1);
            return (
              <motion.div
                key={goal.id}
                style={{
                  ...styles.goalRow,
                  background: goal.completed ? goal.bg : 'rgba(249,250,251,0.8)',
                  border: `1.5px solid ${goal.completed ? goal.border : 'rgba(0,0,0,0.06)'}`,
                }}
                initial={{ opacity: 0, x: -16 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05, duration: 0.25 }}
              >
                {/* Icon + text */}
                <div style={styles.goalLeft}>
                  <div style={{ ...styles.goalIcon, background: goal.completed ? goal.bg : '#F3F4F6', border: `1.5px solid ${goal.completed ? goal.border : 'transparent'}` }}>
                    <span style={{ fontSize: 18, lineHeight: 1 }}>{goal.icon}</span>
                  </div>
                  <div style={styles.goalText}>
                    <span style={{ ...styles.goalLabel, color: goal.completed ? goal.color : '#111827' }}>
                      {goal.label}
                    </span>
                    <span style={styles.goalDesc}>{goal.description}</span>

                    {/* Progress bar */}
                    <div style={styles.barBg}>
                      <motion.div
                        style={{ ...styles.barFill, background: goal.color }}
                        initial={{ width: 0 }}
                        animate={{ width: `${pct * 100}%` }}
                        transition={{ duration: 0.4, ease: 'easeOut' }}
                      />
                    </div>
                    <span style={{ ...styles.progressText, color: goal.completed ? goal.color : '#9CA3AF' }}>
                      {goal.progress}/{goal.target}
                    </span>
                  </div>
                </div>

                {/* Right side: XP reward + check */}
                <div style={styles.goalRight}>
                  {goal.completed ? (
                    <motion.div
                      style={styles.checkCircle}
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ type: 'spring', stiffness: 500, damping: 22 }}
                    >
                      ✓
                    </motion.div>
                  ) : (
                    <div style={styles.xpBadge}>+{goal.xp} XP</div>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* All done banner */}
        <AnimatePresence>
          {allDone && (
            <motion.div
              style={styles.allDoneBanner}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2, duration: 0.3 }}
            >
              🏆 Daily Goals Complete! Come back tomorrow for more.
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </>
  );
}

const styles = {
  backdrop: {
    position:   'fixed',
    inset:      0,
    zIndex:     150,
    background: 'rgba(0,0,0,0.35)',
    backdropFilter: 'blur(3px)',
    WebkitBackdropFilter: 'blur(3px)',
  },
  panel: {
    position:      'fixed',
    bottom:        0,
    left:          0,
    right:         0,
    zIndex:        200,
    background:    'rgba(255,255,255,0.98)',
    backdropFilter:'blur(32px)',
    WebkitBackdropFilter: 'blur(32px)',
    borderRadius:  '28px 28px 0 0',
    boxShadow:     '0 -8px 40px rgba(0,0,0,0.12)',
    padding:       '12px 22px 36px',
    maxHeight:     '82vh',
    overflowY:     'auto',
    display:       'flex',
    flexDirection: 'column',
    gap:           16,
  },
  handle: {
    width:        40,
    height:       4,
    borderRadius: 2,
    background:   'rgba(0,0,0,0.12)',
    alignSelf:    'center',
    marginBottom: 4,
    flexShrink:   0,
  },
  header: {
    display:        'flex',
    justifyContent: 'space-between',
    alignItems:     'flex-start',
  },
  titleRow: {
    display:    'flex',
    alignItems: 'center',
    gap:        8,
  },
  title: {
    fontSize:      20,
    fontWeight:    800,
    color:         '#111827',
    letterSpacing: -0.4,
  },
  allDoneBadge: {
    fontSize:     11,
    fontWeight:   700,
    color:        '#8B5CF6',
    background:   '#F5F3FF',
    border:       '1px solid #DDD6FE',
    borderRadius: 20,
    padding:      '3px 10px',
  },
  subtitle: {
    fontSize:  12,
    color:     '#9CA3AF',
    fontWeight: 500,
    marginTop:  2,
    display:   'block',
  },
  closeBtn: {
    background:    'rgba(0,0,0,0.06)',
    border:        'none',
    borderRadius:  10,
    width:         32,
    height:        32,
    cursor:        'pointer',
    fontSize:      13,
    color:         '#6B7280',
    display:       'flex',
    alignItems:    'center',
    justifyContent:'center',
    fontWeight:    700,
    flexShrink:    0,
  },
  overallBarBg: {
    height:       6,
    borderRadius: 3,
    background:   'rgba(0,0,0,0.07)',
    overflow:     'hidden',
    flexShrink:   0,
  },
  overallBarFill: {
    height:       '100%',
    borderRadius: 3,
    background:   'linear-gradient(90deg, #8B5CF6, #E8694A)',
  },
  list: {
    display:       'flex',
    flexDirection: 'column',
    gap:           10,
  },
  goalRow: {
    borderRadius: 16,
    padding:      '14px 14px',
    display:      'flex',
    alignItems:   'center',
    justifyContent: 'space-between',
    gap:          12,
    transition:   'background 0.3s, border-color 0.3s',
  },
  goalLeft: {
    display:    'flex',
    alignItems: 'flex-start',
    gap:        12,
    flex:       1,
    minWidth:   0,
  },
  goalIcon: {
    width:         44,
    height:        44,
    borderRadius:  12,
    display:       'flex',
    alignItems:    'center',
    justifyContent:'center',
    flexShrink:    0,
  },
  goalText: {
    display:       'flex',
    flexDirection: 'column',
    gap:           2,
    flex:          1,
    minWidth:      0,
  },
  goalLabel: {
    fontSize:   14,
    fontWeight: 700,
    lineHeight: 1.2,
  },
  goalDesc: {
    fontSize:  11,
    color:     '#9CA3AF',
    fontWeight: 500,
  },
  barBg: {
    height:       5,
    borderRadius: 3,
    background:   'rgba(0,0,0,0.07)',
    overflow:     'hidden',
    marginTop:    5,
    width:        '100%',
  },
  barFill: {
    height:       '100%',
    borderRadius: 3,
  },
  progressText: {
    fontSize:  10,
    fontWeight: 600,
    marginTop:  2,
  },
  goalRight: {
    flexShrink: 0,
    display:    'flex',
    alignItems: 'center',
  },
  checkCircle: {
    width:         28,
    height:        28,
    borderRadius:  '50%',
    background:    '#22C55E',
    color:         '#fff',
    fontSize:      13,
    fontWeight:    700,
    display:       'flex',
    alignItems:    'center',
    justifyContent:'center',
  },
  xpBadge: {
    fontSize:     11,
    fontWeight:   700,
    color:        '#8B5CF6',
    background:   '#F5F3FF',
    border:       '1px solid #DDD6FE',
    borderRadius: 20,
    padding:      '4px 10px',
    whiteSpace:   'nowrap',
  },
  allDoneBanner: {
    background:   'linear-gradient(135deg, #F5F3FF, #EFF6FF)',
    border:       '1.5px solid #DDD6FE',
    borderRadius: 14,
    padding:      '14px 18px',
    fontSize:     13,
    fontWeight:   700,
    color:        '#7C3AED',
    textAlign:    'center',
  },
};
