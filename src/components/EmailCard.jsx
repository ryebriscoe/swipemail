import { useState, useRef } from 'react';
import { motion, AnimatePresence, useMotionValue, useTransform } from 'framer-motion';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';
import { CATEGORIES } from '../data/fakeEmails';

/**
 * STACK_POSITIONS — 3D transform for each depth layer.
 * 0 = top (front), 1 = middle, 2 = back.
 */
const STACK_POSITIONS = [
  { y: 0,  scale: 1,     rotate: 0,    zIndex: 30, opacity: 1 },
  { y: 18, scale: 0.950, rotate: 2.5,  zIndex: 20, opacity: 1 },
  { y: 34, scale: 0.904, rotate: -2.5, zIndex: 10, opacity: 1 },
];

/**
 * EmailCard — single email in the swipe deck.
 * Top card is draggable. Cards behind animate forward on dismiss.
 *
 * @param {object}   props.email       - Email data
 * @param {number}   props.stackIndex  - 0=top, 1=mid, 2=back
 * @param {Function} props.onDelete    - Swipe left
 * @param {Function} props.onKeep      - Swipe right
 * @param {Function} props.onReply     - Swipe up
 * @param {Function} props.onFavorite  - Swipe down
 */
export default function EmailCard({ email, stackIndex, onDelete, onKeep, onReply, onFavorite, onDoubleTap }) {
  const isTop = stackIndex === 0;
  const pos   = STACK_POSITIONS[Math.min(stackIndex, 2)];

  const x          = useMotionValue(0);
  const dragRotate = useTransform(x, [-200, 200], [-15, 15]);
  const dragScale  = useTransform(x, [-220, 0, 220], [1.03, 1, 1.03]);

  /* Overlay hint opacities — driven by drag distance */
  const deleteOpacity = useTransform(x, [-160, -30, 0], [1, 0, 0]);
  const keepOpacity   = useTransform(x, [0, 30, 160],   [0, 0, 1]);

  const [dragYOffset, setDragYOffset] = useState(0);
  const [exitDir, setExitDir]         = useState(null);
  const [tapFlash, setTapFlash]       = useState(false);

  /* Double-tap detection */
  const lastTapRef    = useRef(0);
  const pointerDownRef = useRef(null);
  const isDraggingRef  = useRef(false);

  const cat = CATEGORIES[email.category] || CATEGORIES.OTHER;

  /**
   * handleDragEnd — dismisses card if drag exceeds threshold.
   * ±130px horizontal, -110px vertical.
   */
  function handleDragEnd(_, info) {
    const { offset } = info;
    if      (offset.x < -130) setExitDir('left');
    else if (offset.x >  130) setExitDir('right');
    else if (offset.y < -110) setExitDir('up');
    else if (offset.y >  110) setExitDir('down');
    setDragYOffset(0);
    if      (offset.x < -130) onDelete?.();
    else if (offset.x >  130) onKeep?.();
    else if (offset.y < -110) onReply?.();
    else if (offset.y >  110) onFavorite?.();
  }

  function handlePointerDown(e) {
    if (!isTop) return;
    pointerDownRef.current = { x: e.clientX, y: e.clientY };
    isDraggingRef.current  = false;
  }

  function handlePointerUp(e) {
    if (!isTop) return;
    if (isDraggingRef.current) return;
    const down = pointerDownRef.current;
    if (!down) return;
    if (Math.abs(e.clientX - down.x) > 10 || Math.abs(e.clientY - down.y) > 10) return;

    const now = Date.now();
    if (now - lastTapRef.current < 350) {
      lastTapRef.current = 0;
      setTapFlash(true);
      setTimeout(() => setTapFlash(false), 600);
      onDoubleTap?.();
    } else {
      lastTapRef.current = now;
    }
  }

  return (
    <motion.div
      className={cn(
        'absolute w-full overflow-hidden will-change-transform select-none',
        'rounded-[28px]',
        isTop ? 'cursor-grab active:cursor-grabbing' : 'cursor-default pointer-events-none'
      )}
      style={{
        maxWidth: 480,
        x: isTop ? x : 0,
        rotate: isTop ? dragRotate : pos.rotate,
        scale: isTop ? dragScale : undefined,
        boxShadow: isTop
          ? '0 32px 80px rgba(0,0,0,0.13), 0 8px 28px rgba(0,0,0,0.07), 0 2px 8px rgba(0,0,0,0.04)'
          : '0 8px 24px rgba(0,0,0,0.06), 0 2px 6px rgba(0,0,0,0.03)',
        background: 'rgba(255,255,255,0.97)',
        border: '1px solid rgba(255,255,255,0.85)',
        backdropFilter: 'blur(28px)',
        WebkitBackdropFilter: 'blur(28px)',
      }}
      /* ── Bug fix: opacity lives in animate so it animates from initial:0 ── */
      initial={{ y: pos.y + 50, scale: pos.scale - 0.05, opacity: 0 }}
      animate={{
        y: pos.y,
        scale: pos.scale,
        zIndex: pos.zIndex,
        opacity: pos.opacity,
      }}
      exit={isTop ? (
        exitDir === 'left'  ? { x: -600, rotate: -28, opacity: 0, transition: { duration: 0.3, ease: 'easeIn' } } :
        exitDir === 'right' ? { x:  600, rotate:  28, opacity: 0, transition: { duration: 0.3, ease: 'easeIn' } } :
        exitDir === 'up'    ? { y: -500, opacity: 0, scale: 0.9, transition: { duration: 0.28, ease: 'easeIn' } } :
        exitDir === 'down'  ? { y:  500, opacity: 0, scale: 0.9, transition: { duration: 0.28, ease: 'easeIn' } } :
        { opacity: 0, scale: 0.82, y: -50, transition: { duration: 0.22, ease: 'easeIn' } }
      ) : { opacity: 0, transition: { duration: 0.15 } }}
      transition={{ type: 'spring', stiffness: 260, damping: 28 }}
      drag={isTop ? true : false}
      dragConstraints={{ left: 0, right: 0, top: 0, bottom: 0 }}
      dragElastic={0.9}
      onDrag={(_, info) => {
        if (!isTop) return;
        setDragYOffset(info.offset.y);
        if (Math.abs(info.offset.x) > 8 || Math.abs(info.offset.y) > 8) {
          isDraggingRef.current = true;
        }
      }}
      onDragEnd={handleDragEnd}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      whileTap={isTop ? { scale: 1.015 } : {}}
    >
      {/* Category accent bar */}
      <div style={{ height: 4, background: `linear-gradient(90deg, ${cat.color}, ${cat.color}66)` }} />

      {/* ── Swipe hints ─────────────────────────────────── */}
      {isTop && (
        <>
          <motion.div
            className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center rounded-[28px]"
            style={{ background: 'rgba(239,68,68,0.07)', opacity: deleteOpacity }}
          >
            <span style={hintStyle('#EF4444')}>✕ DELETE</span>
          </motion.div>
          <motion.div
            className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center rounded-[28px]"
            style={{ background: 'rgba(107,175,146,0.07)', opacity: keepOpacity }}
          >
            <span style={hintStyle('#6BAF92')}>✓ KEEP</span>
          </motion.div>
          <div
            className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center rounded-[28px]"
            style={{
              background: 'rgba(59,130,246,0.07)',
              opacity: dragYOffset < -30 ? Math.min((Math.abs(dragYOffset) - 30) / 80, 1) : 0,
            }}
          >
            <span style={hintStyle('#3B82F6')}>↩ REPLY</span>
          </div>
        </>
      )}

      {/* ── Double-tap flash ring ───────────────────────── */}
      <AnimatePresence>
        {tapFlash && (
          <motion.div
            key="tap-flash"
            className="pointer-events-none absolute inset-0 rounded-[28px] z-20"
            style={{
              border: '2.5px solid rgba(139,92,246,0.75)',
              boxShadow: '0 0 0 8px rgba(139,92,246,0.10), inset 0 0 20px rgba(139,92,246,0.06)',
            }}
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.02 }}
            transition={{ duration: 0.18 }}
          />
        )}
      </AnimatePresence>

      {/* ── Card body ───────────────────────────────────── */}
      <div className="flex flex-col gap-5 px-7 py-6">

        {/* Sender row */}
        <div className="flex items-center gap-4">
          <Avatar className="!size-[58px] shrink-0 ring-2 ring-white shadow-md">
            <AvatarImage src={undefined} />
            <AvatarFallback
              className="text-[14px] font-bold text-white tracking-wide"
              style={{ background: `linear-gradient(135deg, ${cat.color}, ${cat.color}bb)` }}
            >
              {email.initials}
            </AvatarFallback>
          </Avatar>

          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
            <span className="truncate text-[17.5px] font-bold text-gray-900 leading-tight">
              {email.senderName}
            </span>
            <span className="truncate text-[12.5px] text-gray-400">
              {email.senderEmail}
            </span>
          </div>

          <div className="flex flex-col items-end gap-2 shrink-0">
            <span
              className="rounded-full px-2.5 py-1 text-[10px] font-bold tracking-wide uppercase"
              style={{ background: cat.bg, color: cat.color }}
            >
              {cat.label}
            </span>
            <span className="text-[11px] text-gray-300 font-medium">{email.date}</span>
          </div>
        </div>

        {/* Divider */}
        <div className="h-px" style={{ background: 'rgba(0,0,0,0.05)' }} />

        {/* Subject + snippet */}
        <div className="flex flex-col gap-2.5">
          <h2 className="text-[21px] font-extrabold leading-snug tracking-tight text-gray-900">
            {email.subject}
          </h2>
          <p
            className="text-[15px] leading-[1.65] text-gray-500"
            style={{
              display: '-webkit-box',
              WebkitLineClamp: 4,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
            }}
          >
            {email.snippet}
          </p>
        </div>

      </div>
    </motion.div>
  );
}

/** Inline hint label style during drag */
function hintStyle(color) {
  return {
    fontSize: 22,
    fontWeight: 900,
    letterSpacing: 3,
    color,
    textShadow: `0 0 20px ${color}44`,
  };
}
