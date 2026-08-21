import { memo } from 'react';
import { SiGmail, SiSlack } from 'react-icons/si';
import { FaYahoo } from 'react-icons/fa';

/* ── Inline SVG icons for generic email actions ───────────────── */
const EnvelopeIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ width: '100%', height: '100%' }}>
    <rect x="2" y="5" width="20" height="14" rx="2.5" fill="rgba(139,92,246,0.85)" />
    <path d="M2 8l10 6.5L22 8" stroke="white" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const InboxIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ width: '100%', height: '100%' }}>
    <path d="M4 6h16M4 10h10M4 14h7" stroke="rgba(96,165,250,0.9)" strokeWidth="1.8" strokeLinecap="round" />
    <rect x="2" y="15" width="20" height="6" rx="2" fill="rgba(96,165,250,0.85)" />
    <path d="M9 18h6" stroke="white" strokeWidth="1.8" strokeLinecap="round" />
  </svg>
);

const SendIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ width: '100%', height: '100%' }}>
    <path d="M3 12L21 3l-4.5 18L12 13 3 12z" fill="rgba(34,197,94,0.85)" />
    <path d="M12 13l9-10" stroke="white" strokeWidth="1.4" strokeLinecap="round" />
  </svg>
);

const OutlookIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ width: '100%', height: '100%' }}>
    <rect x="2" y="4" width="13" height="16" rx="2" fill="rgba(0,120,212,0.85)" />
    <rect x="9" y="7" width="13" height="12" rx="2" fill="rgba(0,164,239,0.90)" />
    <ellipse cx="15.5" cy="13" rx="3" ry="3.5" fill="white" opacity="0.92" />
  </svg>
);

const BadgeIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ width: '100%', height: '100%' }}>
    <rect x="2" y="5" width="20" height="14" rx="2.5" fill="rgba(232,105,74,0.85)" />
    <path d="M2 8l10 6.5L22 8" stroke="white" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    <circle cx="18" cy="6" r="4" fill="#EF4444" />
    <path d="M17 4.5h2M18 4.5v2" stroke="white" strokeWidth="1.2" strokeLinecap="round" />
  </svg>
);

/* ── Provider icon components with soft-palette tinting ───────── */
const Icons = {
  gmail:    () => <SiGmail          style={{ width: '100%', height: '100%', color: 'rgba(234,67,53,0.80)'   }} />,
  outlook:  () => <OutlookIcon />,
  yahoo:    () => <FaYahoo          style={{ width: '100%', height: '100%', color: 'rgba(96,1,210,0.75)'    }} />,
  slack:    () => <SiSlack          style={{ width: '100%', height: '100%', color: 'rgba(74,21,75,0.70)'    }} />,
  envelope: () => <EnvelopeIcon />,
  inbox:    () => <InboxIcon />,
  send:     () => <SendIcon />,
  badge:    () => <BadgeIcon />,
};

/* Glow color mapped per icon for the bubble box-shadow */
const ICON_GLOW = {
  gmail:    '234,67,53',
  outlook:  '0,120,212',
  yahoo:    '96,1,210',
  slack:    '74,21,75',
  envelope: '139,92,246',
  inbox:    '96,165,250',
  send:     '34,197,94',
  badge:    '232,105,74',
};

/* ── Ring config ──────────────────────────────────────────────── */
// period = 2π / |speed| from the original JS-driven animation
// inner:  2π / 0.45 ≈ 13.96s  clockwise
// middle: 2π / 0.30 ≈ 20.94s  counter-clockwise
// outer:  2π / 0.20 ≈ 31.42s  clockwise
const TWO_PI = 2 * Math.PI;

const RINGS = [
  {
    radius:    240,
    size:      40,
    period:    13.963,
    direction: 'cw',
    glowColor: 'blue',
    glowDelay: 0,
    items: [
      { id: 'gmail-i',    icon: 'gmail',    phase: 0              },
      { id: 'outlook-i',  icon: 'outlook',  phase: TWO_PI / 3     },
      { id: 'envelope-i', icon: 'envelope', phase: TWO_PI * 2 / 3 },
    ],
  },
  {
    radius:    340,
    size:      44,
    period:    20.944,
    direction: 'ccw',
    glowColor: 'purple',
    glowDelay: 1.2,
    items: [
      { id: 'yahoo-m',  icon: 'yahoo',  phase: Math.PI / 6                     },
      { id: 'inbox-m',  icon: 'inbox',  phase: Math.PI / 6 + TWO_PI / 3        },
      { id: 'send-m',   icon: 'send',   phase: Math.PI / 6 + (TWO_PI * 2) / 3  },
    ],
  },
  {
    radius:    440,
    size:      36,
    period:    31.416,
    direction: 'cw',
    glowColor: 'blue',
    glowDelay: 2.4,
    items: [
      { id: 'gmail-o',    icon: 'gmail',    phase: 0                  },
      { id: 'outlook-o',  icon: 'outlook',  phase: TWO_PI / 4         },
      { id: 'slack-o',    icon: 'slack',    phase: TWO_PI / 2         },
      { id: 'badge-o',    icon: 'badge',    phase: (TWO_PI * 3) / 4   },
    ],
  },
];

/* ── Glowing orbit ring (static) ──────────────────────────────── */
const GlowingOrbitPath = memo(({ radius, glowColor, glowDelay }) => {
  const c = glowColor === 'purple'
    ? { ring: 'rgba(167,139,250,0.15)', glow: 'rgba(167,139,250,0.06)', pulse: 'rgba(167,139,250,0.08)' }
    : { ring: 'rgba(99,179,237,0.15)',  glow: 'rgba(99,179,237,0.06)',  pulse: 'rgba(99,179,237,0.10)'  };

  return (
    <div style={{
      position: 'absolute', top: '50%', left: '50%',
      width: radius * 2, height: radius * 2,
      transform: 'translate(-50%, -50%)',
      borderRadius: '50%', pointerEvents: 'none',
    }}>
      <div style={{
        position: 'absolute', inset: 0, borderRadius: '50%',
        background: `radial-gradient(circle, transparent 40%, ${c.glow} 70%, ${c.pulse} 100%)`,
        animation: `orbit-pulse 5s ease-in-out infinite`,
        animationDelay: `${glowDelay}s`,
      }} />
      <div style={{
        position: 'absolute', inset: 0, borderRadius: '50%',
        border: `1px solid ${c.ring}`,
      }} />
    </div>
  );
});
GlowingOrbitPath.displayName = 'GlowingOrbitPath';

/* ── Single orbit ring (CSS-animated) ─────────────────────────── */
const OrbitRing = memo(({ ring }) => {
  const { radius, size, period, direction, items } = ring;
  const spinAnim    = direction === 'cw'  ? `orbit-cw  ${period}s linear infinite`
                                          : `orbit-ccw ${period}s linear infinite`;
  const counterAnim = direction === 'cw'  ? `orbit-ccw ${period}s linear infinite`
                                          : `orbit-cw  ${period}s linear infinite`;

  return (
    /* Centering wrapper — translate only, never animated */
    <div style={{
      position:      'absolute',
      top:           '50%',
      left:          '50%',
      width:         radius * 2,
      height:        radius * 2,
      marginTop:     -(radius),
      marginLeft:    -(radius),
      pointerEvents: 'none',
    }}>
    {/* Spinning inner — rotate only, no translate */}
    <div style={{
      width:           '100%',
      height:          '100%',
      transformOrigin: 'center center',
      animation:       spinAnim,
    }}>
      {items.map(({ id, icon, phase }) => {
        const Icon = Icons[icon];
        const glowRgb = ICON_GLOW[icon] ?? '139,92,246';
        const x = Math.cos(phase) * radius;
        const y = Math.sin(phase) * radius;

        return (
          <div key={id} style={{
            position:  'absolute',
            top:       '50%',
            left:      '50%',
            width:     size,
            height:    size,
            transform: `translate(calc(${x}px - 50%), calc(${y}px - 50%))`,
          }}>
            {/* Visual: counter-rotates to stay upright */}
            <div style={{
              width:           '100%',
              height:          '100%',
              animation:       counterAnim,
              transformOrigin: 'center center',
            }}>
              <div style={{
                width:               '100%',
                height:              '100%',
                padding:             6,
                background:          'rgba(255,255,255,0.72)',
                backdropFilter:      'blur(8px)',
                WebkitBackdropFilter:'blur(8px)',
                borderRadius:        '50%',
                display:             'flex',
                alignItems:          'center',
                justifyContent:      'center',
                boxShadow:           `0 2px 12px rgba(${glowRgb},0.18), 0 0 0 1px rgba(255,255,255,0.55)`,
              }}>
                {Icon && <Icon />}
              </div>
            </div>
          </div>
        );
      })}
    </div>
    </div>
  );
});
OrbitRing.displayName = 'OrbitRing';

/* ── Main component ───────────────────────────────────────────── */
export default function OrbitingSkills() {
  return (
    <div className="orbiting-skills-root" style={{
      position:       'relative',
      width:          920,
      height:         920,
      display:        'flex',
      alignItems:     'center',
      justifyContent: 'center',
      pointerEvents:  'none',
      flexShrink:     0,
    }}>
      {/* Static glowing ring paths */}
      {RINGS.map(r => (
        <GlowingOrbitPath key={r.radius} radius={r.radius} glowColor={r.glowColor} glowDelay={r.glowDelay} />
      ))}

      {/* CSS-animated orbit rings */}
      {RINGS.map(r => (
        <OrbitRing key={r.radius} ring={r} />
      ))}

      <style>{`
        @keyframes orbit-cw  { from { transform: rotate(0deg);    } to { transform: rotate(360deg);  } }
        @keyframes orbit-ccw { from { transform: rotate(0deg);    } to { transform: rotate(-360deg); } }
        @keyframes orbit-pulse {
          0%, 100% { opacity: 0.5; }
          50%      { opacity: 1;   }
        }
        @media (max-width: 900px) { .orbiting-skills-root { transform: scale(0.75); } }
        @media (max-width: 600px) { .orbiting-skills-root { transform: scale(0.55); } }
        @media (max-width: 400px) { .orbiting-skills-root { transform: scale(0.42); } }
      `}</style>
    </div>
  );
}
