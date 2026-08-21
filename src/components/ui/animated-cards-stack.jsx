import * as React from 'react';
import { cva } from 'class-variance-authority';
import {
  motion,
  useMotionTemplate,
  useScroll,
  useTransform,
} from 'motion/react';
import { cn } from '@/lib/utils';

/**
 * cardVariants — CVA variant definitions for card visual style.
 * - dark: dark glassmorphism card (for dark backgrounds)
 * - light: light glassmorphism card (for light/cream backgrounds)
 */
const cardVariants = cva('absolute will-change-transform', {
  variants: {
    variant: {
      dark: 'flex size-full flex-col items-center justify-center gap-6 rounded-2xl border border-stone-700/50 bg-accent-foreground/80 p-6 backdrop-blur-md',
      light: 'flex size-full flex-col items-center justify-center gap-6 rounded-2xl border bg-accent bg-background/80 p-6 backdrop-blur-md',
    },
  },
  defaultVariants: {
    variant: 'light',
  },
});

const ContainerScrollContext = React.createContext(undefined);

/**
 * useContainerScrollContext — accesses the scroll progress from the nearest ContainerScroll.
 * Throws if used outside of ContainerScroll.
 */
function useContainerScrollContext() {
  const context = React.useContext(ContainerScrollContext);
  if (context === undefined) {
    throw new Error('useContainerScrollContext must be used within a ContainerScroll');
  }
  return context;
}

/**
 * ContainerScroll — scroll-aware wrapper that tracks vertical scroll progress
 * and provides it to child CardTransformed components via context.
 *
 * @param {object} props - Standard div props + className
 */
export const ContainerScroll = ({ children, style, className, ...props }) => {
  const scrollRef = React.useRef(null);
  const { scrollYProgress } = useScroll({
    target: scrollRef,
    offset: ['start center', 'end end'],
  });

  return (
    <ContainerScrollContext.Provider value={{ scrollYProgress }}>
      <div
        ref={scrollRef}
        className={cn('relative min-h-svh w-full', className)}
        style={{ perspective: '1000px', ...style }}
        {...props}
      >
        {children}
      </div>
    </ContainerScrollContext.Provider>
  );
};
ContainerScroll.displayName = 'ContainerScroll';

/**
 * CardsContainer — perspective wrapper for the card stack.
 * All CardTransformed components should be direct children.
 *
 * @param {object} props - Standard div props + className
 */
export const CardsContainer = ({ children, className, ...props }) => {
  const containerRef = React.useRef(null);

  return (
    <div
      ref={containerRef}
      className={cn('relative', className)}
      style={{ perspective: '1000px', ...props.style }}
      {...props}
    >
      {children}
    </div>
  );
};
CardsContainer.displayName = 'CardsContainer';

/**
 * CardTransformed — a single card in the animated stack.
 * Animates via scroll position: fans in from a rotated state, translates upward when passed.
 *
 * @param {object}  props
 * @param {number}  props.arrayLength       - Total number of cards in the stack
 * @param {number}  props.index             - This card's position (1-based)
 * @param {number}  [props.incrementY=10]   - Vertical offset per card (stacking depth)
 * @param {number}  [props.incrementZ=10]   - Z-depth increment per card
 * @param {number}  [props.incrementRotation] - Initial rotation angle before scroll
 * @param {string}  [props.variant]         - 'light' | 'dark'
 * @param {string}  [props.className]       - Additional Tailwind classes
 */
export const CardTransformed = React.forwardRef(
  (
    {
      arrayLength,
      index,
      incrementY = 10,
      incrementZ = 10,
      incrementRotation,
      className,
      variant,
      style,
      ...props
    },
    ref
  ) => {
    const rotation = incrementRotation !== undefined ? incrementRotation : -index + 90;
    const { scrollYProgress } = useContainerScrollContext();

    const start = index / (arrayLength + 1);
    const end = (index + 1) / (arrayLength + 1);
    const range = React.useMemo(() => [start, end], [start, end]);
    const rotateRange = [range[0] - 1.5, range[1] / 1.5];

    const y = useTransform(scrollYProgress, range, ['0%', '-180%']);
    const rotate = useTransform(scrollYProgress, rotateRange, [rotation, 0]);
    const transform = useMotionTemplate`translateZ(${index * incrementZ}px) translateY(${y}) rotate(${rotate}deg)`;

    const dx = useTransform(scrollYProgress, rotateRange, [4, 0]);
    const dy = useTransform(scrollYProgress, rotateRange, [4, 12]);
    const blur = useTransform(scrollYProgress, rotateRange, [2, 24]);
    const alpha = useTransform(scrollYProgress, rotateRange, [0.15, 0.2]);
    const filter = variant === 'light'
      ? useMotionTemplate`drop-shadow(${dx}px ${dy}px ${blur}px rgba(0,0,0,${alpha}))`
      : 'none';

    const cardStyle = {
      top: index * incrementY,
      transform,
      backfaceVisibility: 'hidden',
      zIndex: (arrayLength - index) * incrementZ,
      filter,
      ...style,
    };

    return (
      <motion.div
        layout="position"
        ref={ref}
        style={cardStyle}
        className={cn(cardVariants({ variant, className }))}
        {...props}
      />
    );
  }
);
CardTransformed.displayName = 'CardTransformed';

/**
 * ReviewStars — renders a star rating with support for fractional (half) stars.
 *
 * @param {object} props
 * @param {number} props.rating    - Numeric rating (e.g. 4.5)
 * @param {number} [props.maxRating=5] - Maximum possible rating
 */
export const ReviewStars = React.forwardRef(({ rating, maxRating = 5, className, ...props }, ref) => {
  const filledStars = Math.floor(rating);
  const fractionalPart = rating - filledStars;
  const emptyStars = maxRating - filledStars - (fractionalPart > 0 ? 1 : 0);

  return (
    <div className={cn('flex items-center gap-2', className)} ref={ref} {...props}>
      <div className="flex items-center">
        {[...Array(filledStars)].map((_, i) => (
          <svg key={`filled-${i}`} className="size-4 text-inherit" fill="currentColor" viewBox="0 0 20 20">
            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.286 3.957a1 1 0 00.95.69h4.162c.969 0 1.371 1.24.588 1.81l-3.37 2.448a1 1 0 00-.364 1.118l1.287 3.957c.3.921-.755 1.688-1.54 1.118l-3.37-2.448a1 1 0 00-1.175 0l-3.37 2.448c-.784.57-1.838-.197-1.54-1.118l1.287-3.957a1 1 0 00-.364-1.118L2.05 9.384c-.783-.57-.38-1.81.588-1.81h4.162a1 1 0 00.95-.69l1.286-3.957z" />
          </svg>
        ))}
        {fractionalPart > 0 && (
          <svg className="size-4 text-inherit" fill="currentColor" viewBox="0 0 20 20">
            <defs>
              <linearGradient id="half">
                <stop offset={`${fractionalPart * 100}%`} stopColor="currentColor" />
                <stop offset={`${fractionalPart * 100}%`} stopColor="rgb(209 213 219)" />
              </linearGradient>
            </defs>
            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.286 3.957a1 1 0 00.95.69h4.162c.969 0 1.371 1.24.588 1.81l-3.37 2.448a1 1 0 00-.364 1.118l1.287 3.957c.3.921-.755 1.688-1.54 1.118l-3.37-2.448a1 1 0 00-1.175 0l-3.37 2.448c-.784.57-1.838-.197-1.54-1.118l1.287-3.957a1 1 0 00-.364-1.118L2.05 9.384c-.783-.57-.38-1.81.588-1.81h4.162a1 1 0 00.95-.69l1.286-3.957z" fill="url(#half)" />
          </svg>
        )}
        {[...Array(emptyStars)].map((_, i) => (
          <svg key={`empty-${i}`} className="size-4 text-gray-300" fill="currentColor" viewBox="0 0 20 20">
            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.286 3.957a1 1 0 00.95.69h4.162c.969 0 1.371 1.24.588 1.81l-3.37 2.448a1 1 0 00-.364 1.118l1.287 3.957c.3.921-.755 1.688-1.54 1.118l-3.37-2.448a1 1 0 00-1.175 0l-3.37 2.448c-.784.57-1.838-.197-1.54-1.118l1.287-3.957a1 1 0 00-.364-1.118L2.05 9.384c-.783-.57-.38-1.81.588-1.81h4.162a1 1 0 00.95-.69l1.286-3.957z" />
          </svg>
        ))}
      </div>
      <p className="sr-only">{rating}</p>
    </div>
  );
});
ReviewStars.displayName = 'ReviewStars';
