/** Achievement tier visual styles */
export const TIER = {
  bronze: { color: '#B45309', bg: 'rgba(180,83,9,0.08)',   border: 'rgba(180,83,9,0.22)',   label: 'Bronze' },
  silver: { color: '#475569', bg: 'rgba(71,85,105,0.08)',  border: 'rgba(71,85,105,0.22)',  label: 'Silver' },
  gold:   { color: '#D97706', bg: 'rgba(217,119,6,0.09)',  border: 'rgba(217,119,6,0.28)',  label: 'Gold'   },
};

/**
 * Each achievement:
 *   statKey  — key in the stats object to measure
 *   target   — value needed to unlock
 *   xp       — bonus XP awarded on unlock
 */
export const ACHIEVEMENTS = [
  { id: 'first_clear', icon: '🌟', label: 'First Steps',       desc: 'Clear your first 10 emails',     statKey: 'totalCleared',   target: 10,  xp: 25,  tier: 'bronze' },
  { id: 'cleared_50',  icon: '🧹', label: 'Speed Sweeper',     desc: 'Clear 50 emails total',           statKey: 'totalCleared',   target: 50,  xp: 50,  tier: 'silver' },
  { id: 'delete_100',  icon: '⚔️', label: 'Inbox Warrior',     desc: 'Delete 100 emails',               statKey: 'totalDeleted',   target: 100, xp: 50,  tier: 'silver' },
  { id: 'delete_500',  icon: '🏆', label: 'Inbox Legend',      desc: 'Delete 500 emails',               statKey: 'totalDeleted',   target: 500, xp: 100, tier: 'gold'   },
  { id: 'reply_10',    icon: '↩️', label: 'Quick Responder',   desc: 'Reply to 10 emails',              statKey: 'totalReplied',   target: 10,  xp: 25,  tier: 'bronze' },
  { id: 'reply_25',    icon: '📬', label: 'Responsive',        desc: 'Reply to 25 emails',              statKey: 'totalReplied',   target: 25,  xp: 50,  tier: 'silver' },
  { id: 'star_20',     icon: '⭐', label: 'Star Collector',    desc: 'Star 20 emails',                  statKey: 'totalFavorited', target: 20,  xp: 25,  tier: 'bronze' },
  { id: 'keep_50',     icon: '📁', label: 'Curator',           desc: 'Keep 50 important emails',        statKey: 'totalKept',      target: 50,  xp: 50,  tier: 'silver' },
  { id: 'inbox_zero',  icon: '🎉', label: 'Inbox Zero',        desc: 'Clear your entire inbox',         statKey: 'inboxZeroCount', target: 1,   xp: 50,  tier: 'silver' },
  { id: 'streak_3',    icon: '🔥', label: 'On Fire',           desc: 'Use SwipeMail 3 days in a row',  statKey: 'streakDays',     target: 3,   xp: 25,  tier: 'bronze' },
  { id: 'streak_7',    icon: '⚡', label: 'Unstoppable',       desc: 'Use SwipeMail 7 days in a row',  statKey: 'streakDays',     target: 7,   xp: 100, tier: 'gold'   },
  { id: 'xp_500',      icon: '💎', label: 'XP Master',         desc: 'Earn 500 total XP',               statKey: 'totalXP',        target: 500, xp: 100, tier: 'gold'   },
];
