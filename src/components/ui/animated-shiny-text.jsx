/**
 * AnimatedShinyText
 * A text element with a smooth shimmer sweep animation.
 *
 * Props:
 *   children      — text content
 *   style         — override / extend container styles
 *   shimmerWidth  — px width of the light sweep (default 120)
 *   duration      — animation duration in seconds (default 8)
 *   gradient      — full CSS gradient string for the text fill
 */
export default function AnimatedShinyText({
  children,
  style = {},
  shimmerWidth = 120,
  duration = 8,
  gradient,
}) {
  const defaultGradient = [
    'rgba(139,92,246,0.22) 0%',
    'rgba(167,139,250,0.30) 20%',
    'rgba(255,255,255,0.82) 40%',
    'rgba(244,114,182,0.30) 60%',
    'rgba(96,165,250,0.22) 80%',
    'rgba(139,92,246,0.18) 100%',
  ].join(', ');

  const fill = gradient ?? `linear-gradient(90deg, ${defaultGradient})`;

  return (
    <span
      style={{
        '--shimmer-width': `${shimmerWidth}px`,
        display: 'inline-block',
        background: fill,
        backgroundSize: '300% 100%',
        WebkitBackgroundClip: 'text',
        WebkitTextFillColor: 'transparent',
        backgroundClip: 'text',
        animation: `shimmer-swipemail ${duration}s linear infinite`,
        userSelect: 'none',
        lineHeight: 1,
        ...style,
      }}
    >
      {children}
    </span>
  );
}
