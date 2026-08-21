import { useState, useCallback } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { fakeEmails, CATEGORIES } from '../data/fakeEmails';
import EmailCard from './EmailCard';
import ActionButtons from './ActionButtons';
import XPBar from './XPBar';
import SearchBar from './SearchBar';
import ReplyModal from './ReplyModal';
import HelpButton from './HelpButton';
import DailyGoals from './DailyGoals';
import { useGoals } from '../hooks/useGoals';
import RankModal from './RankModal';
import SortButton, { applySort } from './SortButton';

const XP_VALUES = { delete: 10, keep: 8, favorite: 15, reply: 25 };

/**
 * SwipeScreen — main screen.
 * Shows top 3 emails as a unified 3D stack. Cards animate forward on dismiss.
 */
export default function SwipeScreen() {
  const [emails, setEmails]         = useState(fakeEmails);
  const [xp, setXP]                 = useState(90);
  const [streak]                    = useState(4);
  const [search, setSearch]         = useState('');
  const [toast, setToast]           = useState(null);
  const [replyEmail, setReplyEmail] = useState(null);
  const [showGoals, setShowGoals]   = useState(false);
  const [showRanks, setShowRanks]   = useState(false);
  const [sort, setSort]             = useState('recent');

  function showToast(msg) {
    setToast(msg);
    setTimeout(() => setToast(null), 2000);
  }

  /* Goals — bonus XP callback fires when a goal completes */
  const handleGoalBonus = useCallback((bonusXP, completedGoals) => {
    setXP(prev => prev + bonusXP);
    const names = completedGoals.map(g => g.label).join(', ');
    showToast(`🎯 Goal done: ${names}  +${bonusXP} XP`);
  }, []);

  const { goals, allDone, recordAction } = useGoals(handleGoalBonus);

  /**
   * dismiss — removes top email, awards XP, records goal progress.
   * @param {'delete'|'keep'|'favorite'|'reply'} action
   */
  function dismiss(action) {
    setXP(prev => prev + XP_VALUES[action]);
    setEmails(prev => {
      const next = prev.slice(1);
      recordAction(action, next.length);
      return next;
    });
    const labels = {
      delete:   '🗑  Deleted  +10 XP',
      keep:     '✓  Kept  +8 XP',
      favorite: '★  Starred  +15 XP',
      reply:    '↩  Replied  +25 XP',
    };
    showToast(labels[action]);
  }

  function handleDoubleTap() {
    const top = visibleCards[0];
    if (!top) return;
    const url = top.messageUrl
      || (top.senderEmail
          ? `https://mail.google.com/mail/#search/from:${encodeURIComponent(top.senderEmail)}`
          : null);
    if (url) {
      window.open(url, '_blank', 'noopener,noreferrer');
    } else {
      showToast('📭 Original email not available');
    }
  }

  function openReply() {
    const top = (search.trim() === '' ? emails : emails.filter(e => {
      const q = search.toLowerCase();
      const catLabel = (CATEGORIES[e.category]?.label ?? e.category).toLowerCase();
      return e.senderName.toLowerCase().includes(q) || e.senderEmail.toLowerCase().includes(q) ||
        e.subject.toLowerCase().includes(q) || e.snippet.toLowerCase().includes(q) || catLabel.includes(q);
    }))[0];
    if (top) setReplyEmail(top);
  }

  const filtered = applySort(
    search.trim() === ''
      ? emails
      : emails.filter(e => {
          const q = search.toLowerCase();
          const catLabel = (CATEGORIES[e.category]?.label ?? e.category).toLowerCase();
          return (
            e.senderName.toLowerCase().includes(q) ||
            e.senderEmail.toLowerCase().includes(q) ||
            e.subject.toLowerCase().includes(q) ||
            e.snippet.toLowerCase().includes(q) ||
            catLabel.includes(q)
          );
        }),
    sort
  );
  const visibleCards = filtered.slice(0, 3);
  const remaining   = filtered.length;

  return (
    <div style={styles.screen}>

      {/* ── Header ──────────────────────────────────────── */}
      <div style={styles.header}>
        <div>
          <div style={styles.logoRow}>
            <span style={styles.logoIcon}>✉</span>
            <span style={styles.logoText}>SwipeMail</span>
          </div>
          <span style={styles.subtext}>
            {remaining > 0 ? `${remaining} email${remaining !== 1 ? 's' : ''} to review` : 'Inbox zero!'}
          </span>
        </div>
        <div style={styles.chips}>
          <StreakChip streak={streak} />
          <XPChip xp={xp} onClick={() => setShowRanks(true)} />
          <GoalsChip done={goals.filter(g => g.completed).length} total={goals.length} onClick={() => setShowGoals(true)} />
        </div>
      </div>

      {/* ── Search bar + sort ───────────────────────────── */}
      <div style={styles.searchRow}>
        <SearchBar value={search} onChange={e => setSearch(e.target.value)} emails={fakeEmails} />
        <SortButton value={sort} onChange={setSort} />
      </div>

      {/* ── Card deck ───────────────────────────────────── */}
      <div style={styles.deckArea}>
        {filtered.length === 0 ? (
          <AllDoneCard xp={xp} streak={streak} />
        ) : (
          <AnimatePresence>
            {visibleCards.map((email, stackIndex) => (
              <EmailCard
                key={email.id}
                email={email}
                stackIndex={stackIndex}
                onDelete={() => dismiss('delete')}
                onKeep={() => dismiss('keep')}
                onReply={openReply}
                onFavorite={() => dismiss('favorite')}
                onDoubleTap={stackIndex === 0 ? handleDoubleTap : undefined}
              />
            ))}
          </AnimatePresence>
        )}
      </div>

      {/* ── Action buttons ───────────────────────────────── */}
      {filtered.length > 0 && (
        <div style={{ marginTop: 12, width: '100%', display: 'flex', justifyContent: 'center' }}>
          <ActionButtons
            onDelete={() => dismiss('delete')}
            onReply={openReply}
            onFavorite={() => dismiss('favorite')}
            onKeep={() => dismiss('keep')}
          />
        </div>
      )}

      {/* ── XP bar ──────────────────────────────────────── */}
      <div style={styles.xpBarWrap}>
        <XPBar xp={xp} onClick={() => setShowRanks(true)} />
      </div>

      {/* ── Toast ───────────────────────────────────────── */}
      <AnimatePresence>
        {toast && (
          <motion.div
            key="toast"
            style={styles.toast}
            initial={{ opacity: 0, y: 16, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Help button ─────────────────────────────────── */}
      <HelpButton />

      {/* ── Daily goals panel ───────────────────────────── */}
      <AnimatePresence>
        {showGoals && (
          <DailyGoals
            key="daily-goals"
            goals={goals}
            allDone={allDone}
            onClose={() => setShowGoals(false)}
          />
        )}
      </AnimatePresence>

      {/* ── Rank progression modal ──────────────────────── */}
      <AnimatePresence>
        {showRanks && (
          <RankModal
            key="rank-modal"
            xp={xp}
            onClose={() => setShowRanks(false)}
          />
        )}
      </AnimatePresence>

      {/* ── Reply modal ─────────────────────────────────── */}
      <AnimatePresence>
        {replyEmail && (
          <ReplyModal
            key="reply-modal"
            email={replyEmail}
            onSend={() => {
              setReplyEmail(null);
              dismiss('reply');
            }}
            onCancel={() => setReplyEmail(null)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

/** Streak HUD badge */
function StreakChip({ streak }) {
  const [hovered, setHovered] = useState(false);
  return (
    <motion.div
      style={{
        position: 'relative',
        display: 'flex',
        alignItems: 'center',
        gap: 6,
        padding: '5px 12px 5px 7px',
        borderRadius: 22,
        background: hovered
          ? 'rgba(251,146,60,0.16)'
          : 'rgba(255,237,213,0.70)',
        border: `1.5px solid ${hovered ? 'rgba(249,115,22,0.40)' : 'rgba(249,115,22,0.18)'}`,
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
        boxShadow: hovered
          ? '0 0 14px rgba(249,115,22,0.20), 0 2px 8px rgba(0,0,0,0.06)'
          : '0 1px 4px rgba(0,0,0,0.05)',
        cursor: 'default',
        transition: 'background 0.2s, border 0.2s, box-shadow 0.2s',
      }}
      onHoverStart={() => setHovered(true)}
      onHoverEnd={() => setHovered(false)}
      whileTap={{ scale: 0.94 }}
      transition={{ type: 'spring', stiffness: 400, damping: 22 }}
    >
      {/* Icon badge */}
      <div style={{
        width: 22, height: 22, borderRadius: 8,
        background: 'linear-gradient(135deg,#F97316,#FB923C)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: 12,
        boxShadow: '0 1px 6px rgba(249,115,22,0.35)',
        flexShrink: 0,
      }}>🔥</div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 0, lineHeight: 1 }}>
        <span style={{ fontSize: 13, fontWeight: 800, color: '#C2410C', letterSpacing: -0.2 }}>
          {streak}
        </span>
        <span style={{ fontSize: 9, fontWeight: 600, color: '#FB923C', letterSpacing: 0.3, textTransform: 'uppercase' }}>
          day streak
        </span>
      </div>
      {/* Tooltip */}
      <AnimatePresence>
        {hovered && (
          <motion.div
            style={chipTooltipStyle}
            initial={{ opacity: 0, y: 6, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.95 }}
            transition={{ duration: 0.15 }}
          >
            Daily login streak
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

/** XP HUD badge */
function XPChip({ xp, onClick }) {
  const [hovered, setHovered] = useState(false);
  return (
    <motion.button
      onClick={onClick}
      style={{
        position: 'relative',
        display: 'flex',
        alignItems: 'center',
        gap: 6,
        padding: '5px 12px 5px 7px',
        borderRadius: 22,
        background: hovered
          ? 'rgba(232,105,74,0.16)'
          : 'rgba(255,237,230,0.75)',
        border: `1.5px solid ${hovered ? 'rgba(232,105,74,0.45)' : 'rgba(232,105,74,0.22)'}`,
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
        boxShadow: hovered
          ? '0 0 16px rgba(232,105,74,0.22), 0 2px 8px rgba(0,0,0,0.06)'
          : '0 1px 4px rgba(0,0,0,0.05)',
        cursor: 'pointer',
        transition: 'background 0.2s, border 0.2s, box-shadow 0.2s',
        outline: 'none',
      }}
      onHoverStart={() => setHovered(true)}
      onHoverEnd={() => setHovered(false)}
      whileHover={{ scale: 1.04 }}
      whileTap={{ scale: 0.93 }}
      transition={{ type: 'spring', stiffness: 420, damping: 22 }}
    >
      <div style={{
        width: 22, height: 22, borderRadius: 8,
        background: 'linear-gradient(135deg,#E8694A,#FB923C)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: 11,
        boxShadow: '0 1px 6px rgba(232,105,74,0.40)',
        flexShrink: 0,
      }}>⚡</div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 0, lineHeight: 1 }}>
        <motion.span
          key={xp}
          style={{ fontSize: 13, fontWeight: 800, color: '#C2410C', letterSpacing: -0.2, display: 'block' }}
          initial={{ y: -8, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 500, damping: 20 }}
        >
          {xp}
        </motion.span>
        <span style={{ fontSize: 9, fontWeight: 600, color: '#E8694A', letterSpacing: 0.3, textTransform: 'uppercase' }}>
          xp earned
        </span>
      </div>
      <AnimatePresence>
        {hovered && (
          <motion.div
            style={chipTooltipStyle}
            initial={{ opacity: 0, y: 6, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.95 }}
            transition={{ duration: 0.15 }}
          >
            Tap to view rank progress
          </motion.div>
        )}
      </AnimatePresence>
    </motion.button>
  );
}

/** Goals HUD badge */
function GoalsChip({ done, total, onClick }) {
  const allDone = done === total;
  const [hovered, setHovered] = useState(false);
  const pct = Math.round((done / total) * 100);
  return (
    <motion.button
      onClick={onClick}
      style={{
        position: 'relative',
        display: 'flex',
        alignItems: 'center',
        gap: 6,
        padding: '5px 12px 5px 7px',
        borderRadius: 22,
        background: allDone
          ? 'rgba(139,92,246,0.14)'
          : hovered
            ? 'rgba(139,92,246,0.10)'
            : 'rgba(237,233,254,0.75)',
        border: `1.5px solid ${allDone ? 'rgba(139,92,246,0.40)' : hovered ? 'rgba(139,92,246,0.30)' : 'rgba(139,92,246,0.16)'}`,
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
        boxShadow: allDone
          ? '0 0 16px rgba(139,92,246,0.22), 0 2px 8px rgba(0,0,0,0.06)'
          : hovered
            ? '0 0 12px rgba(139,92,246,0.14), 0 2px 8px rgba(0,0,0,0.05)'
            : '0 1px 4px rgba(0,0,0,0.05)',
        cursor: 'pointer',
        transition: 'background 0.2s, border 0.2s, box-shadow 0.2s',
        outline: 'none',
      }}
      onHoverStart={() => setHovered(true)}
      onHoverEnd={() => setHovered(false)}
      whileHover={{ scale: 1.04 }}
      whileTap={{ scale: 0.93 }}
      transition={{ type: 'spring', stiffness: 420, damping: 22 }}
    >
      {/* Icon with mini arc progress */}
      <div style={{
        width: 22, height: 22, borderRadius: 8,
        background: allDone
          ? 'linear-gradient(135deg,#8B5CF6,#C4B5FD)'
          : 'linear-gradient(135deg,#A78BFA,#DDD6FE)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: 11,
        boxShadow: allDone ? '0 1px 8px rgba(139,92,246,0.45)' : '0 1px 4px rgba(139,92,246,0.20)',
        flexShrink: 0,
      }}>
        {allDone ? '✓' : '🎯'}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 0, lineHeight: 1 }}>
        <span style={{ fontSize: 13, fontWeight: 800, color: allDone ? '#6D28D9' : '#7C3AED', letterSpacing: -0.2 }}>
          {done}/{total}
        </span>
        <span style={{ fontSize: 9, fontWeight: 600, color: '#8B5CF6', letterSpacing: 0.3, textTransform: 'uppercase' }}>
          {allDone ? 'all done!' : `${pct}% done`}
        </span>
      </div>
      <AnimatePresence>
        {hovered && (
          <motion.div
            style={chipTooltipStyle}
            initial={{ opacity: 0, y: 6, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.95 }}
            transition={{ duration: 0.15 }}
          >
            {allDone ? '🎉 All daily goals complete!' : 'Tap to view daily goals'}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.button>
  );
}

const chipTooltipStyle = {
  position: 'absolute',
  bottom: 'calc(100% + 8px)',
  left: '50%',
  transform: 'translateX(-50%)',
  background: 'rgba(17,24,39,0.88)',
  backdropFilter: 'blur(8px)',
  color: '#fff',
  fontSize: 11,
  fontWeight: 600,
  padding: '5px 10px',
  borderRadius: 8,
  whiteSpace: 'nowrap',
  pointerEvents: 'none',
  zIndex: 200,
  letterSpacing: 0.1,
  boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
};

/**
 * AllDoneCard — shown when inbox is empty.
 * @param {{ xp: number, streak: number }} props
 */
function AllDoneCard({ xp, streak }) {
  return (
    <motion.div
      style={styles.allDone}
      initial={{ opacity: 0, scale: 0.92 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
    >
      <span style={{ fontSize: 56 }}>🎉</span>
      <h2 style={{ fontSize: 24, fontWeight: 900, color: '#111827', letterSpacing: -0.5 }}>
        Inbox zero!
      </h2>
      <p style={{ fontSize: 14, color: '#9CA3AF', marginTop: -4 }}>You're all caught up.</p>
      <div style={{ display: 'flex', gap: 20, marginTop: 12 }}>
        <StatBox val={xp} label="Total XP" color="#E8694A" />
        <div style={{ width: 1, background: '#F3F4F6' }} />
        <StatBox val={`🔥 ${streak}`} label="Day Streak" color="#F97316" />
      </div>
    </motion.div>
  );
}

function StatBox({ val, label, color }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
      <span style={{ fontSize: 24, fontWeight: 900, color }}>{val}</span>
      <span style={{ fontSize: 12, color: '#9CA3AF', fontWeight: 500 }}>{label}</span>
    </div>
  );
}

const styles = {
  screen: {
    position: 'relative',
    zIndex: 1,
    height: '100%',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    padding: '24px 20px 18px',
    gap: 0,
    maxWidth: 520,
    margin: '0 auto',
    width: '100%',
  },
  header: {
    width: '100%',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  logoRow: {
    display: 'flex',
    alignItems: 'center',
    gap: 7,
  },
  logoIcon: {
    fontSize: 22,
  },
  logoText: {
    fontSize: 22,
    fontWeight: 900,
    color: '#111827',
    letterSpacing: -0.7,
  },
  subtext: {
    fontSize: 12,
    color: '#9CA3AF',
    fontWeight: 500,
    marginTop: 2,
    marginLeft: 29,
  },
  chips: {
    display: 'flex',
    gap: 7,
    alignItems: 'center',
  },
  searchRow: {
    width: '100%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginBottom: 8,
  },
  deckArea: {
    flex: 1,
    position: 'relative',
    width: '100%',
    maxWidth: 460,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 0,
  },
  xpBarWrap: {
    width: '100%',
    display: 'flex',
    justifyContent: 'center',
    marginTop: 10,
  },
  toast: {
    position: 'fixed',
    bottom: 148,
    left: '50%',
    transform: 'translateX(-50%)',
    background: 'rgba(17,24,39,0.90)',
    color: '#fff',
    padding: '10px 24px',
    borderRadius: 24,
    fontSize: 13,
    fontWeight: 700,
    backdropFilter: 'blur(12px)',
    whiteSpace: 'nowrap',
    zIndex: 100,
    letterSpacing: 0.1,
  },
  allDone: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: 10,
    background: 'rgba(255,255,255,0.92)',
    backdropFilter: 'blur(24px)',
    WebkitBackdropFilter: 'blur(24px)',
    borderRadius: 28,
    padding: '44px 36px',
    boxShadow: '0 12px 48px rgba(0,0,0,0.10)',
    border: '1px solid rgba(255,255,255,0.85)',
    width: '100%',
    textAlign: 'center',
  },
};
