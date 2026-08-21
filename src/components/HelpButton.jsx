import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const INSTRUCTIONS = [
  { gesture: '→',  direction: 'Swipe right',  action: 'Keep email',              color: '#22C55E', bg: '#F0FDF4', border: '#BBF7D0' },
  { gesture: '←',  direction: 'Swipe left',   action: 'Delete email',            color: '#EF4444', bg: '#FFF0EE', border: '#FECACA' },
  { gesture: '↑',  direction: 'Swipe up',     action: 'Reply',                   color: '#3B82F6', bg: '#EFF6FF', border: '#BFDBFE' },
  { gesture: '↓',  direction: 'Swipe down',   action: 'Star email',              color: '#F59E0B', bg: '#FFFBEB', border: '#FDE68A' },
  { gesture: '👆👆', direction: 'Double tap',  action: 'Open original email',     color: '#8B5CF6', bg: '#F5F3FF', border: '#C4B5FD' },
];

export default function HelpButton() {
  const [open, setOpen] = useState(false);

  return (
    <>
      {/* ── Info button ─────────────────────────────────── */}
      <motion.button
        style={styles.btn}
        onClick={() => setOpen(true)}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.92 }}
        transition={{ type: 'spring', stiffness: 400, damping: 22 }}
        aria-label="Show swipe instructions"
      >
        i
      </motion.button>

      {/* ── Modal ───────────────────────────────────────── */}
      <AnimatePresence>
        {open && (
          <>
            {/* Backdrop */}
            <motion.div
              style={styles.backdrop}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              onClick={() => setOpen(false)}
            />

            {/* Centering wrapper */}
            <div style={styles.centerWrap} onClick={() => setOpen(false)}>
              <motion.div
                style={styles.modal}
                initial={{ opacity: 0, scale: 0.92, y: 16 }}
                animate={{ opacity: 1, scale: 1,    y: 0  }}
                exit={{    opacity: 0, scale: 0.94, y: 8  }}
                transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                onClick={e => e.stopPropagation()}
              >
                {/* Header */}
                <div style={styles.header}>
                  <span style={styles.title}>How to use SwipeMail</span>
                  <button style={styles.closeBtn} onClick={() => setOpen(false)} aria-label="Close">✕</button>
                </div>

                {/* Instructions */}
                <div style={styles.list}>
                  {INSTRUCTIONS.map(({ gesture, direction, action, color, bg, border }) => (
                    <div key={direction} style={styles.row}>
                      <div style={{ ...styles.gestureBadge, background: bg, border: `1.5px solid ${border}` }}>
                        <span style={{ ...styles.gestureArrow, color }}>{gesture}</span>
                      </div>
                      <div style={styles.rowText}>
                        <span style={styles.rowDirection}>{direction}</span>
                        <span style={{ ...styles.rowAction, color }}>{action}</span>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Footer tip */}
                <div style={styles.tip}>
                  Tap the action buttons below the card to do the same thing.<br />
                  Double tap the front card to open the original email.
                </div>
              </motion.div>
            </div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}

const styles = {
  btn: {
    position:      'fixed',
    bottom:        24,
    left:          20,
    zIndex:        50,
    width:         34,
    height:        34,
    borderRadius:  '50%',
    background:    'rgba(255,255,255,0.88)',
    border:        '1.5px solid rgba(0,0,0,0.10)',
    boxShadow:     '0 2px 10px rgba(0,0,0,0.10)',
    cursor:        'pointer',
    fontSize:      15,
    fontWeight:    700,
    fontStyle:     'italic',
    color:         '#6B7280',
    display:       'flex',
    alignItems:    'center',
    justifyContent:'center',
    backdropFilter:'blur(8px)',
    WebkitBackdropFilter: 'blur(8px)',
    letterSpacing: 0,
    lineHeight:    1,
  },
  backdrop: {
    position:   'fixed',
    inset:      0,
    zIndex:     150,
    background: 'rgba(0,0,0,0.35)',
    backdropFilter: 'blur(3px)',
    WebkitBackdropFilter: 'blur(3px)',
  },
  centerWrap: {
    position:       'fixed',
    inset:          0,
    zIndex:         200,
    display:        'flex',
    alignItems:     'center',
    justifyContent: 'center',
    padding:        16,
    pointerEvents:  'none',
  },
  modal: {
    pointerEvents:  'auto',
    width:          '100%',
    maxWidth:       340,
    background:     'rgba(255,255,255,0.97)',
    backdropFilter: 'blur(32px)',
    WebkitBackdropFilter: 'blur(32px)',
    borderRadius:   24,
    boxShadow:      '0 24px 64px rgba(0,0,0,0.14), 0 4px 16px rgba(0,0,0,0.07)',
    border:         '1px solid rgba(255,255,255,0.9)',
    padding:        '22px 22px 18px',
    display:        'flex',
    flexDirection:  'column',
    gap:            16,
  },
  header: {
    display:        'flex',
    alignItems:     'center',
    justifyContent: 'space-between',
  },
  title: {
    fontSize:      16,
    fontWeight:    800,
    color:         '#111827',
    letterSpacing: -0.3,
  },
  closeBtn: {
    background:    'rgba(0,0,0,0.06)',
    border:        'none',
    borderRadius:  8,
    width:         28,
    height:        28,
    cursor:        'pointer',
    fontSize:      12,
    color:         '#6B7280',
    display:       'flex',
    alignItems:    'center',
    justifyContent:'center',
    fontWeight:    700,
  },
  list: {
    display:       'flex',
    flexDirection: 'column',
    gap:           10,
  },
  row: {
    display:    'flex',
    alignItems: 'center',
    gap:        14,
  },
  gestureBadge: {
    width:         44,
    height:        44,
    borderRadius:  12,
    display:       'flex',
    alignItems:    'center',
    justifyContent:'center',
    flexShrink:    0,
  },
  gestureArrow: {
    fontSize:   22,
    fontWeight: 800,
    lineHeight: 1,
  },
  rowText: {
    display:       'flex',
    flexDirection: 'column',
    gap:           1,
  },
  rowDirection: {
    fontSize:   13,
    fontWeight: 700,
    color:      '#374151',
  },
  rowAction: {
    fontSize:   12,
    fontWeight: 600,
  },
  tip: {
    fontSize:     11,
    color:        '#9CA3AF',
    textAlign:    'center',
    lineHeight:   1.5,
    borderTop:    '1px solid rgba(0,0,0,0.06)',
    paddingTop:   12,
    marginTop:    -4,
  },
};
