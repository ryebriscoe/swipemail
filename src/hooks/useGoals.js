import { useState, useCallback } from 'react';

/* ── Goal definitions ─────────────────────────────────────────── */
const GOAL_DEFS = [
  { id: 'delete_3',   icon: '🗑',  label: 'Delete 3 emails',    description: 'Clear out the clutter',     action: 'delete',   target: 3, xp: 25,  color: '#EF4444', bg: '#FFF0EE', border: '#FECACA' },
  { id: 'keep_3',     icon: '✓',   label: 'Keep 3 emails',      description: 'Save what matters',         action: 'keep',     target: 3, xp: 25,  color: '#22C55E', bg: '#F0FDF4', border: '#BBF7D0' },
  { id: 'reply_2',    icon: '↩',   label: 'Reply to 2 emails',  description: 'Stay on top of responses',  action: 'reply',    target: 2, xp: 50,  color: '#3B82F6', bg: '#EFF6FF', border: '#BFDBFE' },
  { id: 'star_2',     icon: '★',   label: 'Star 2 emails',      description: 'Mark your important ones',  action: 'favorite', target: 2, xp: 25,  color: '#F59E0B', bg: '#FFFBEB', border: '#FDE68A' },
  { id: 'inbox_zero', icon: '🎉',  label: 'Reach Inbox Zero',   description: 'Process every email today', action: 'all',      target: 8, xp: 100, color: '#8B5CF6', bg: '#F5F3FF', border: '#DDD6FE' },
];

const STORAGE_KEY = 'swipemail_goals_v1';
const DATE_KEY    = 'swipemail_goals_date';

function todayStr() {
  return new Date().toISOString().slice(0, 10); // "2026-03-29"
}

function loadState() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    const date  = localStorage.getItem(DATE_KEY);
    if (saved && date === todayStr()) return JSON.parse(saved);
  } catch {}
  // Fresh day — zero everything out
  return Object.fromEntries(GOAL_DEFS.map(g => [g.id, { progress: 0, rewarded: false }]));
}

function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    localStorage.setItem(DATE_KEY, todayStr());
  } catch {}
}

/* ── Countdown to midnight ────────────────────────────────────── */
export function useResetCountdown() {
  const now       = new Date();
  const midnight  = new Date(now);
  midnight.setHours(24, 0, 0, 0);
  const diffMs    = midnight - now;
  const h         = Math.floor(diffMs / 3600000);
  const m         = Math.floor((diffMs % 3600000) / 60000);
  return `${h}h ${m}m`;
}

/* ── Main hook ────────────────────────────────────────────────── */
export function useGoals(onBonusXP) {
  const [goalState, setGoalState] = useState(loadState);

  /* Build full goal list with live progress merged in */
  const goals = GOAL_DEFS.map(def => ({
    ...def,
    progress:  goalState[def.id]?.progress ?? 0,
    rewarded:  goalState[def.id]?.rewarded ?? false,
    completed: (goalState[def.id]?.progress ?? 0) >= def.target,
  }));

  const allDone = goals.every(g => g.completed);

  /* Record an action and check for newly completed goals */
  const recordAction = useCallback((action, emailsRemaining) => {
    setGoalState(prev => {
      const next = { ...prev };
      let bonusXP    = 0;
      const newlyDone = [];

      GOAL_DEFS.forEach(def => {
        const entry = { ...prev[def.id] };
        const alreadyRewarded = entry.rewarded;

        // Increment matching goals
        if (def.action === action || (def.action === 'all' && emailsRemaining === 0)) {
          if (def.action === 'all') {
            entry.progress = def.target; // inbox zero — snap to complete
          } else {
            entry.progress = Math.min((entry.progress ?? 0) + 1, def.target);
          }
        }

        // Award XP once on completion
        if (entry.progress >= def.target && !alreadyRewarded) {
          entry.rewarded = true;
          bonusXP += def.xp;
          newlyDone.push(def);
        }

        next[def.id] = entry;
      });

      saveState(next);
      if (bonusXP > 0) onBonusXP(bonusXP, newlyDone);
      return next;
    });
  }, [onBonusXP]);

  return { goals, allDone, recordAction };
}
