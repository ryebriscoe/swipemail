import { useState, useRef, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CATEGORIES } from '../data/fakeEmails';

export const SORT_OPTIONS = [
  { id: 'recent',    label: 'Most Recent',    icon: '↓', desc: 'Newest first'        },
  { id: 'oldest',    label: 'Oldest',         icon: '↑', desc: 'Oldest first'        },
  { id: 'sender',    label: 'Sender A–Z',     icon: '🔤', desc: 'Alphabetical'       },
  { id: 'unread',    label: 'Unread First',   icon: '●', desc: 'Unread at top'       },
  { id: 'important', label: 'Important First',icon: '★', desc: 'Flagged at top'      },
  { id: 'category',  label: 'By Category',    icon: '⊞', desc: 'Grouped by type'    },
];

export function applySort(emails, sortId) {
  const arr = [...emails];
  switch (sortId) {
    case 'recent':
      return arr.sort((a, b) => b.dateOrder - a.dateOrder);
    case 'oldest':
      return arr.sort((a, b) => a.dateOrder - b.dateOrder);
    case 'sender':
      return arr.sort((a, b) => a.senderName.localeCompare(b.senderName));
    case 'unread':
      return arr.sort((a, b) => {
        if (a.isRead === b.isRead) return b.dateOrder - a.dateOrder;
        return a.isRead ? 1 : -1;
      });
    case 'important':
      return arr.sort((a, b) => {
        if (a.isImportant === b.isImportant) return b.dateOrder - a.dateOrder;
        return a.isImportant ? -1 : 1;
      });
    case 'category': {
      const catLabels = Object.fromEntries(
        Object.entries(CATEGORIES).map(([k, v]) => [k, v.label])
      );
      return arr.sort((a, b) => {
        const la = catLabels[a.category] ?? '';
        const lb = catLabels[b.category] ?? '';
        if (la !== lb) return la.localeCompare(lb);
        return b.dateOrder - a.dateOrder;
      });
    }
    default:
      return arr;
  }
}

export default function SortButton({ value, onChange }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const active = SORT_OPTIONS.find(o => o.id === value) ?? SORT_OPTIONS[0];
  const isDefault = value === 'recent';

  useEffect(() => {
    function onDown(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, []);

  useEffect(() => {
    function onKey(e) { if (e.key === 'Escape') setOpen(false); }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <div ref={ref} style={{ position: 'relative', flexShrink: 0 }}>
      {/* Trigger button */}
      <motion.button
        onClick={() => setOpen(v => !v)}
        style={{
          display:        'flex',
          alignItems:     'center',
          gap:            5,
          height:         38,
          padding:        '0 12px',
          borderRadius:   19,
          border:         open || !isDefault
            ? '1.5px solid rgba(124,58,237,0.35)'
            : '1.5px solid rgba(0,0,0,0.08)',
          background:     open || !isDefault
            ? 'rgba(237,233,254,0.85)'
            : 'rgba(255,255,255,0.80)',
          backdropFilter: 'blur(12px)',
          WebkitBackdropFilter: 'blur(12px)',
          boxShadow:      open || !isDefault
            ? '0 0 12px rgba(124,58,237,0.14), 0 2px 8px rgba(0,0,0,0.06)'
            : '0 1px 4px rgba(0,0,0,0.06)',
          cursor:         'pointer',
          outline:        'none',
          transition:     'background 0.18s, border 0.18s, box-shadow 0.18s',
        }}
        whileHover={{ scale: 1.04 }}
        whileTap={{ scale: 0.93 }}
        transition={{ type: 'spring', stiffness: 420, damping: 22 }}
        title="Sort emails"
      >
        {/* Sort icon */}
        <svg width="14" height="14" viewBox="0 0 16 16" fill="none" style={{ flexShrink: 0 }}>
          <path d="M2 4h12M4 8h8M6 12h4" stroke={open || !isDefault ? '#7C3AED' : '#6B7280'} strokeWidth="1.8" strokeLinecap="round"/>
        </svg>
        {/* Active sort label — only show when non-default */}
        {!isDefault && (
          <span style={{ fontSize: 11, fontWeight: 700, color: '#7C3AED', letterSpacing: -0.1, whiteSpace: 'nowrap' }}>
            {active.label}
          </span>
        )}
        {/* Chevron */}
        <motion.svg
          width="10" height="10" viewBox="0 0 10 10" fill="none"
          animate={{ rotate: open ? 180 : 0 }}
          transition={{ duration: 0.18 }}
          style={{ flexShrink: 0 }}
        >
          <path d="M2 3.5l3 3 3-3" stroke={open || !isDefault ? '#7C3AED' : '#9CA3AF'} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
        </motion.svg>
      </motion.button>

      {/* Dropdown */}
      <AnimatePresence>
        {open && (
          <motion.div
            style={styles.dropdown}
            initial={{ opacity: 0, y: -6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0,  scale: 1    }}
            exit={{    opacity: 0, y: -4, scale: 0.97 }}
            transition={{ duration: 0.16, ease: 'easeOut' }}
          >
            <div style={styles.dropdownHeader}>SORT BY</div>

            {SORT_OPTIONS.map(opt => {
              const isActive = opt.id === value;
              return (
                <motion.button
                  key={opt.id}
                  onClick={() => { onChange(opt.id); setOpen(false); }}
                  style={{
                    ...styles.option,
                    background: isActive ? 'rgba(124,58,237,0.08)' : 'transparent',
                  }}
                  whileHover={{ background: isActive ? 'rgba(124,58,237,0.12)' : 'rgba(0,0,0,0.03)' }}
                  transition={{ duration: 0.1 }}
                >
                  {/* Icon */}
                  <span style={{
                    ...styles.optionIcon,
                    color: isActive ? '#7C3AED' : '#9CA3AF',
                    background: isActive ? 'rgba(124,58,237,0.10)' : 'rgba(0,0,0,0.04)',
                  }}>
                    {opt.icon}
                  </span>

                  {/* Labels */}
                  <div style={styles.optionText}>
                    <span style={{ ...styles.optionLabel, color: isActive ? '#5B21B6' : '#111827', fontWeight: isActive ? 700 : 600 }}>
                      {opt.label}
                    </span>
                    <span style={styles.optionDesc}>{opt.desc}</span>
                  </div>

                  {/* Checkmark */}
                  {isActive && (
                    <motion.span
                      style={styles.check}
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ type: 'spring', stiffness: 500, damping: 20 }}
                    >
                      ✓
                    </motion.span>
                  )}
                </motion.button>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

const styles = {
  dropdown: {
    position:        'absolute',
    top:             'calc(100% + 8px)',
    right:           0,
    width:           210,
    background:      'rgba(255,255,255,0.97)',
    backdropFilter:  'blur(24px)',
    WebkitBackdropFilter: 'blur(24px)',
    borderRadius:    16,
    boxShadow:       '0 12px 40px rgba(0,0,0,0.13), 0 2px 8px rgba(0,0,0,0.06), 0 0 0 1px rgba(0,0,0,0.06)',
    overflow:        'hidden',
    zIndex:          150,
    padding:         '6px 0 6px',
  },
  dropdownHeader: {
    fontSize:      9,
    fontWeight:    800,
    color:         '#C4B5FD',
    letterSpacing: 1.5,
    padding:       '4px 14px 8px',
  },
  option: {
    width:      '100%',
    display:    'flex',
    alignItems: 'center',
    gap:        10,
    padding:    '8px 14px',
    border:     'none',
    cursor:     'pointer',
    textAlign:  'left',
    borderRadius: 0,
    outline:    'none',
  },
  optionIcon: {
    width:          28,
    height:         28,
    borderRadius:   8,
    display:        'flex',
    alignItems:     'center',
    justifyContent: 'center',
    fontSize:       13,
    flexShrink:     0,
    transition:     'background 0.15s, color 0.15s',
  },
  optionText: {
    flex:          1,
    display:       'flex',
    flexDirection: 'column',
    gap:           1,
    minWidth:      0,
  },
  optionLabel: {
    fontSize:    13,
    letterSpacing: -0.1,
  },
  optionDesc: {
    fontSize: 10,
    color:    '#9CA3AF',
    fontWeight: 500,
  },
  check: {
    fontSize:   12,
    color:      '#7C3AED',
    fontWeight: 800,
    flexShrink: 0,
  },
};
