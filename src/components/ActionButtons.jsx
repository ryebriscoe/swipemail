import { useState } from 'react';
import { motion } from 'framer-motion';

const BUTTONS = [
  {
    icon: '🗑', label: 'Delete',
    from: '#FF6B6B', to: '#EF4444',
    shadow: 'rgba(239,68,68,0.45)',
  },
  {
    icon: '↩', label: 'Reply',
    from: '#60A5FA', to: '#3B82F6',
    shadow: 'rgba(59,130,246,0.45)',
  },
  {
    icon: '★', label: 'Star',
    from: '#FCD34D', to: '#F59E0B',
    shadow: 'rgba(245,158,11,0.45)',
  },
  {
    icon: '✓', label: 'Keep',
    from: '#4ADE80', to: '#22C55E',
    shadow: 'rgba(34,197,94,0.45)',
  },
];

/**
 * ActionButtons — four tap targets below the card deck.
 * Gradient expand animation on hover/press.
 */
export default function ActionButtons({ onDelete, onReply, onFavorite, onKeep }) {
  const actions = [onDelete, onReply, onFavorite, onKeep];

  return (
    <div style={styles.row}>
      {BUTTONS.map(({ icon, label, from, to, shadow }, i) => (
        <GradientButton
          key={label}
          icon={icon}
          label={label}
          from={from}
          to={to}
          shadow={shadow}
          onClick={actions[i]}
        />
      ))}
    </div>
  );
}

function GradientButton({ icon, label, from, to, shadow, onClick }) {
  const [active, setActive] = useState(false);

  return (
    <div style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      {/* Glow layer — appears behind the button */}
      <motion.div
        style={{
          position:     'absolute',
          top:          8,
          left:         '50%',
          x:            '-50%',
          borderRadius: 40,
          background:   `linear-gradient(45deg, ${from}, ${to})`,
          filter:       'blur(12px)',
          zIndex:       0,
          pointerEvents:'none',
        }}
        animate={{
          width:   active ? 110 : 62,
          height:  active ? 48 : 48,
          opacity: active ? 0.55 : 0,
        }}
        transition={{ duration: 0.3, ease: 'easeOut' }}
      />

      {/* Button */}
      <motion.button
        onClick={onClick}
        onHoverStart={() => setActive(true)}
        onHoverEnd={() => setActive(false)}
        onTapStart={() => setActive(true)}
        onTap={() => { setActive(false); }}
        onTapCancel={() => setActive(false)}
        style={{
          position:      'relative',
          zIndex:        1,
          height:        56,
          borderRadius:  40,
          border:        'none',
          cursor:        'pointer',
          display:       'flex',
          alignItems:    'center',
          justifyContent:'center',
          overflow:      'hidden',
          boxShadow:     active
            ? `0 8px 24px ${shadow}`
            : '0 3px 10px rgba(0,0,0,0.07), 0 1px 3px rgba(0,0,0,0.04)',
        }}
        animate={{
          width:      active ? 110 : 56,
          background: active
            ? `linear-gradient(45deg, ${from}, ${to})`
            : 'rgba(255,255,255,0.94)',
        }}
        whileTap={{ scale: 0.86 }}
        transition={{
          width:      { duration: 0.28, ease: 'easeOut' },
          background: { duration: 0.28, ease: 'easeOut' },
          scale:      { type: 'spring', stiffness: 500, damping: 22 },
        }}
      >
        {/* Icon — shrinks out on active */}
        <motion.span
          style={{ position: 'absolute', fontSize: 20, lineHeight: 1 }}
          animate={{ scale: active ? 0 : 1, opacity: active ? 0 : 1 }}
          transition={{ duration: 0.18 }}
        >
          {icon}
        </motion.span>

        {/* Label — scales in on active */}
        <motion.span
          style={{
            position:      'absolute',
            color:         '#fff',
            fontSize:      12,
            fontWeight:    800,
            letterSpacing: 0.8,
            textTransform: 'uppercase',
            whiteSpace:    'nowrap',
          }}
          animate={{ scale: active ? 1 : 0, opacity: active ? 1 : 0 }}
          transition={{ duration: 0.18, delay: active ? 0.1 : 0 }}
        >
          {label}
        </motion.span>
      </motion.button>
    </div>
  );
}

const styles = {
  row: {
    display:        'flex',
    gap:            10,
    justifyContent: 'center',
    alignItems:     'center',
  },
};
