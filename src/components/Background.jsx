import { MeshGradient } from '@paper-design/shaders-react';
import OrbitingSkills from './ui/orbiting-skills';
import AnimatedShinyText from './ui/animated-shiny-text';
import { BGPattern } from './ui/bg-pattern';

export default function Background() {
  return (
    <div style={styles.root}>

      {/* Layer 1 — MeshGradient shader */}
      <MeshGradient
        colors={['#dff6ff', '#f5eaff', '#e6f4f1', '#fff4e6', '#cde7f0', '#eafcff']}
        speed={0.4}
        distortion={0.35}
        swirl={0.06}
        grainOverlay={0.02}
        style={styles.shader}
      />

      {/* Layer 2 — subtle grid texture for depth */}
      <BGPattern
        variant="grid"
        mask="none"
        size={44}
        fill="rgba(139,92,246,0.055)"
        style={styles.gridPattern}
      />

      {/* Layer 3 — soft noise texture overlay */}
      <div style={styles.noise} />

      {/* Layer 3 — radial bloom: warm centre glow */}
      <div style={styles.bloomCenter} />

      {/* Layer 4 — cool radial bloom top-right */}
      <div style={styles.bloomTopRight} />

      {/* Layer 5 — cool radial bloom bottom-left */}
      <div style={styles.bloomBottomLeft} />

      {/* Layer 6 — vignette to pull focus inward */}
      <div style={styles.vignette} />

      {/* Layer 7 — white veil to soften everything under orbit */}
      <div style={styles.veil} />

      {/* Layer 8 — OrbitingSkills centered around the card area */}
      <div style={styles.orbitWrap}>
        <OrbitingSkills />
      </div>

      {/* Layer 9 — primary: large vertical shiny wordmark on the left (above orbit) */}
      <div style={styles.wordmarkLeft} aria-hidden="true">
        <AnimatedShinyText
          duration={11}
          shimmerWidth={160}
          style={styles.wordmarkPrimary}
        >
          SwipeMail
        </AnimatedShinyText>
      </div>

      {/* Layer 9b — secondary: faint "MAIL" accent on the right (above orbit) */}
      <div style={styles.wordmarkRight} aria-hidden="true">
        <AnimatedShinyText
          duration={16}
          shimmerWidth={100}
          gradient="linear-gradient(90deg, rgba(96,165,250,0.35) 0%, rgba(167,139,250,0.55) 40%, rgba(255,255,255,0.82) 50%, rgba(244,114,182,0.45) 60%, rgba(96,165,250,0.30) 100%)"
          style={styles.wordmarkSecondary}
        >
          MAIL
        </AnimatedShinyText>
      </div>

      {/* Layer 10 — faint envelope / badge symbols */}
      <div style={styles.symbolsWrap} aria-hidden="true">
        <span style={{ ...styles.symbol, top: '8%',  left: '6%',  fontSize: 48, transform: 'rotate(-18deg)' }}>✉</span>
        <span style={{ ...styles.symbol, top: '14%', right: '8%', fontSize: 32, transform: 'rotate(12deg)'  }}>★</span>
        <span style={{ ...styles.symbol, top: '72%', left: '4%',  fontSize: 26, transform: 'rotate(-8deg)'  }}>✓</span>
        <span style={{ ...styles.symbol, top: '78%', right: '6%', fontSize: 40, transform: 'rotate(20deg)'  }}>✉</span>
        <span style={{ ...styles.symbol, top: '88%', left: '18%', fontSize: 20, transform: 'rotate(-5deg)'  }}>★</span>
        <span style={{ ...styles.symbol, top: '6%',  left: '42%', fontSize: 22, transform: 'rotate(8deg)'   }}>✓</span>
      </div>

    </div>
  );
}

const styles = {
  root: {
    position:      'fixed',
    inset:         0,
    zIndex:        0,
    pointerEvents: 'none',
    overflow:      'visible',
  },
  shader: {
    position: 'absolute',
    inset:    0,
    width:    '100%',
    height:   '100%',
  },

  gridPattern: {
    /* sit just above the shader so the gradient layers still paint over it */
    zIndex:    1,
    opacity:   0.9,
    /* fade-edges: full opacity centre, fades to nothing at viewport edges */
    maskImage: 'radial-gradient(ellipse 85% 85% at 50% 50%, rgba(0,0,0,1) 15%, rgba(0,0,0,0.6) 50%, transparent 80%)',
    WebkitMaskImage: 'radial-gradient(ellipse 85% 85% at 50% 50%, rgba(0,0,0,1) 15%, rgba(0,0,0,0.6) 50%, transparent 80%)',
  },

  /* SVG-based monochromatic noise — no external asset needed */
  noise: {
    position: 'absolute',
    inset: 0,
    opacity: 0.028,
    backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
    backgroundSize: '160px 160px',
  },

  /* warm soft glow behind card area */
  bloomCenter: {
    position: 'absolute',
    top:  '30%',
    left: '50%',
    transform: 'translate(-50%, -50%)',
    width:  '70vw',
    height: '60vh',
    borderRadius: '50%',
    background: 'radial-gradient(ellipse at center, rgba(255,240,225,0.55) 0%, transparent 70%)',
    filter: 'blur(40px)',
  },

  /* cool accent — top right */
  bloomTopRight: {
    position: 'absolute',
    top:   '-10%',
    right: '-10%',
    width:  '50vw',
    height: '50vw',
    borderRadius: '50%',
    background: 'radial-gradient(ellipse at center, rgba(200,220,255,0.35) 0%, transparent 65%)',
    filter: 'blur(50px)',
  },

  /* purple accent — bottom left */
  bloomBottomLeft: {
    position: 'absolute',
    bottom: '-8%',
    left:   '-8%',
    width:  '45vw',
    height: '45vw',
    borderRadius: '50%',
    background: 'radial-gradient(ellipse at center, rgba(220,210,255,0.30) 0%, transparent 65%)',
    filter: 'blur(48px)',
  },

  /* dark radial vignette to push eyes to centre */
  vignette: {
    position: 'absolute',
    inset: 0,
    background: 'radial-gradient(ellipse 90% 90% at 50% 50%, transparent 40%, rgba(180,185,210,0.22) 100%)',
  },

  /* Left side: primary large vertical wordmark */
  wordmarkLeft: {
    position:      'absolute',
    left:          'clamp(-120px, -8vw, -60px)',
    top:           '50%',
    transform:     'translateY(-50%) rotate(-90deg)',
    transformOrigin: 'center center',
    pointerEvents: 'none',
    overflow:      'visible',
    opacity:       0.72,
    filter:        'blur(0.3px)',
    zIndex:        2,
  },
  wordmarkPrimary: {
    fontFamily:    "'Segoe UI', system-ui, -apple-system, sans-serif",
    fontSize:      'clamp(64px, 11vw, 148px)',
    fontWeight:    900,
    letterSpacing: '-0.04em',
    whiteSpace:    'nowrap',
  },

  /* Right side: secondary "MAIL" accent */
  wordmarkRight: {
    position:      'absolute',
    right:         'clamp(-80px, -5vw, -36px)',
    bottom:        '22%',
    transform:     'rotate(90deg)',
    transformOrigin: 'center center',
    pointerEvents: 'none',
    overflow:      'visible',
    opacity:       0.78,
    zIndex:        2,
  },
  wordmarkSecondary: {
    fontFamily:    "'Segoe UI', system-ui, -apple-system, sans-serif",
    fontSize:      'clamp(48px, 8vw, 108px)',
    fontWeight:    900,
    letterSpacing: '0.06em',
    whiteSpace:    'nowrap',
  },

  /* Scattered faint symbols */
  symbolsWrap: {
    position:      'absolute',
    inset:         0,
    pointerEvents: 'none',
  },
  symbol: {
    position:       'absolute',
    color:          'rgba(139,92,246,0.07)',
    fontStyle:      'normal',
    lineHeight:     1,
    userSelect:     'none',
    filter:         'blur(0.4px)',
  },

  /* white softening veil above everything except orbits */
  veil: {
    position:   'absolute',
    inset:      0,
    background: 'rgba(255,255,255,0.22)',
  },

  orbitWrap: {
    position:       'absolute',
    inset:          0,
    zIndex:         1,
    display:        'flex',
    alignItems:     'center',
    justifyContent: 'center',
    opacity:        0.35,
  },
};
