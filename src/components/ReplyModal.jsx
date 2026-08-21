import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { CATEGORIES } from '../data/fakeEmails';

/* ── Suggestion generator ─────────────────────────────────────── */
function generateSuggestions(email) {
  const text = `${email.subject} ${email.snippet}`.toLowerCase();
  const cat  = email.category;

  if (cat === 'DEV' || text.includes('pull request') || text.includes('deploy') || text.includes('commit')) {
    return [
      "Thanks for the heads up! I'll review it shortly.",
      "Looks good — feel free to merge when ready.",
      "Can you add more context to the description?",
      "I'll take a look and get back to you today.",
    ];
  }
  if (cat === 'FINANCE' || text.includes('statement') || text.includes('payment') || text.includes('invoice')) {
    return [
      "Thanks, I'll review this right away.",
      "Noted — I'll follow up if I have any questions.",
      "Could you send me the full breakdown?",
      "Received, thanks for the update.",
    ];
  }
  if (cat === 'SOCIAL' || text.includes('recruiter') || text.includes('profile') || text.includes('connect')) {
    return [
      "Thanks for reaching out! I'd love to connect.",
      "Appreciate the message — let's schedule a call.",
      "Thanks! I'll take a look and follow up soon.",
    ];
  }
  if (cat === 'SHOPPING' || text.includes('order') || text.includes('shipped') || text.includes('delivery')) {
    return [
      "Thanks for the update!",
      "Got it — looking forward to the delivery.",
      "Could you provide a tracking number?",
    ];
  }
  if (cat === 'SECURITY' || text.includes('sign-in') || text.includes('security') || text.includes('password')) {
    return [
      "Yes, that was me — no action needed.",
      "I didn't authorize this, please help me secure my account.",
      "Thanks for the alert, I'll review my account now.",
    ];
  }
  if (cat === 'ENTERTAINMENT' || text.includes('music') || text.includes('spotify') || text.includes('rewind')) {
    return [
      "Thanks for sharing! Love the update.",
      "Awesome, I'll check it out later.",
      "Noted, thanks!",
    ];
  }
  return [
    "Thanks for reaching out — I'll get back to you shortly.",
    "Got it, thanks for the update!",
    "Could you provide more details on this?",
    "Sounds good, let's move forward.",
  ];
}

/* ── ReplyModal ───────────────────────────────────────────────── */
export default function ReplyModal({ email, onSend, onCancel }) {
  const [replyText, setReplyText]   = useState('');
  const [sending, setSending]       = useState(false);
  const [sent, setSent]             = useState(false);
  const textareaRef                 = useRef(null);
  const suggestions                 = generateSuggestions(email);
  const cat                         = CATEGORIES[email.category] || CATEGORIES.OTHER;
  const subject = email.subject.startsWith('Re:') ? email.subject : `Re: ${email.subject}`;

  useEffect(() => {
    setTimeout(() => textareaRef.current?.focus(), 300);
  }, []);

  function handleSuggestion(s) {
    setReplyText(s);
    textareaRef.current?.focus();
  }

  async function handleSend() {
    if (!replyText.trim() || sending || sent) return;
    setSending(true);
    await new Promise(r => setTimeout(r, 1200));
    setSending(false);
    setSent(true);
    await new Promise(r => setTimeout(r, 900));
    onSend();
  }

  function handleKeyDown(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
    if (e.key === 'Escape') onCancel();
  }

  return (
    <>
      {/* Backdrop */}
      <motion.div
        style={styles.backdrop}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
        onClick={onCancel}
      />

      {/* Centering wrapper — flex so modal never overflows viewport */}
      <div style={styles.centerWrap} onClick={onCancel}>
        <motion.div
          style={styles.modal}
          initial={{ opacity: 0, y: 48, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 24, scale: 0.97 }}
          transition={{ type: 'spring', stiffness: 340, damping: 30 }}
          onClick={e => e.stopPropagation()}
        >
          {/* ── Scrollable body ─────────────────────────────── */}
          <div style={styles.modalBody}>

            {/* Header */}
            <div style={styles.header}>
              <div style={styles.headerLeft}>
                <div style={{ ...styles.categoryDot, background: cat.color }} />
                <span style={styles.headerTitle}>Reply</span>
              </div>
              <button style={styles.closeBtn} onClick={onCancel} aria-label="Close">✕</button>
            </div>

            {/* Email context */}
            <div style={styles.context}>
              <div style={styles.contextRow}>
                <span style={styles.contextLabel}>To</span>
                <span style={styles.contextValue}>{email.senderName}</span>
                <span style={styles.contextEmail}>&lt;{email.senderEmail}&gt;</span>
              </div>
              <div style={styles.contextRow}>
                <span style={styles.contextLabel}>Subject</span>
                <span style={styles.contextValue}>{subject}</span>
              </div>
              <div style={styles.snippet}>{email.snippet}</div>
            </div>

            <div style={styles.divider} />

            {/* Suggested replies */}
            <div style={styles.suggestionsSection}>
              <span style={styles.suggestionsLabel}>Suggested replies</span>
              <div style={styles.chips}>
                {suggestions.map((s, i) => (
                  <button
                    key={i}
                    style={{ ...styles.chip, ...(replyText === s ? styles.chipActive : {}) }}
                    onClick={() => handleSuggestion(s)}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            {/* Textarea */}
            <textarea
              ref={textareaRef}
              value={replyText}
              onChange={e => setReplyText(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Write your reply…"
              maxLength={1000}
              style={styles.textarea}
            />
            <div style={styles.charCount}>{replyText.length}/1000</div>

          </div>

          {/* ── Sticky footer — always visible ──────────────── */}
          <div style={styles.footer}>
            <div style={styles.hint}>Enter to send · Shift+Enter for newline · Esc to close</div>
            <div style={styles.actions}>
              <button style={styles.cancelBtn} onClick={onCancel}>Cancel</button>
              <button
                style={{
                  ...styles.sendBtn,
                  opacity: (!replyText.trim() || sent) ? 0.5 : 1,
                  cursor:  (!replyText.trim() || sent) ? 'default' : 'pointer',
                }}
                onClick={handleSend}
                disabled={!replyText.trim() || sending || sent}
              >
                {sent ? '✓ Sent!' : sending ? (
                  <span style={styles.spinnerWrap}>
                    <span style={styles.spinner} />
                    Sending…
                  </span>
                ) : '↩ Send'}
              </button>
            </div>
          </div>

        </motion.div>
      </div>
    </>
  );
}

/* ── Styles ───────────────────────────────────────────────────── */
const styles = {
  backdrop: {
    position:   'fixed',
    inset:      0,
    zIndex:     150,
    background: 'rgba(0,0,0,0.45)',
    backdropFilter: 'blur(4px)',
    WebkitBackdropFilter: 'blur(4px)',
  },
  /* Flex centering wrapper — sits above backdrop, never clips */
  centerWrap: {
    position:       'fixed',
    inset:          0,
    zIndex:         200,
    display:        'flex',
    alignItems:     'center',
    justifyContent: 'center',
    padding:        16,
    pointerEvents:  'none', /* clicks pass through to backdrop */
  },
  /* Modal itself re-enables pointer events */
  modal: {
    pointerEvents:  'auto',
    width:          '100%',
    maxWidth:       460,
    maxHeight:      '90vh',
    display:        'flex',
    flexDirection:  'column',
    background:     'rgba(255,255,255,0.97)',
    backdropFilter: 'blur(32px)',
    WebkitBackdropFilter: 'blur(32px)',
    borderRadius:   28,
    boxShadow:      '0 32px 80px rgba(0,0,0,0.18), 0 4px 16px rgba(0,0,0,0.08)',
    border:         '1px solid rgba(255,255,255,0.9)',
    overflow:       'hidden',
  },
  /* Scrollable content area */
  modalBody: {
    overflowY:     'auto',
    flex:          1,
    padding:       '24px 24px 16px',
    display:       'flex',
    flexDirection: 'column',
    gap:           16,
  },
  /* Sticky footer — never scrolls away */
  footer: {
    flexShrink:  0,
    padding:     '14px 24px 20px',
    borderTop:   '1px solid rgba(0,0,0,0.07)',
    background:  'rgba(255,255,255,0.98)',
    display:     'flex',
    flexDirection: 'column',
    gap:         10,
  },
  header: {
    display:        'flex',
    alignItems:     'center',
    justifyContent: 'space-between',
  },
  headerLeft: {
    display:    'flex',
    alignItems: 'center',
    gap:        8,
  },
  categoryDot: {
    width:        10,
    height:       10,
    borderRadius: '50%',
  },
  headerTitle: {
    fontSize:   18,
    fontWeight: 800,
    color:      '#111827',
    letterSpacing: -0.4,
  },
  closeBtn: {
    background: 'rgba(0,0,0,0.06)',
    border:     'none',
    borderRadius: 10,
    width:      32,
    height:     32,
    cursor:     'pointer',
    fontSize:   13,
    color:      '#6B7280',
    display:    'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: 700,
    transition: 'background 0.15s',
  },
  context: {
    background:   'rgba(249,250,251,0.8)',
    borderRadius: 14,
    padding:      '12px 14px',
    display:      'flex',
    flexDirection: 'column',
    gap:          6,
  },
  contextRow: {
    display:    'flex',
    alignItems: 'baseline',
    gap:        6,
    flexWrap:   'wrap',
  },
  contextLabel: {
    fontSize:   11,
    fontWeight: 700,
    color:      '#9CA3AF',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    minWidth:   50,
  },
  contextValue: {
    fontSize:   13,
    fontWeight: 700,
    color:      '#111827',
  },
  contextEmail: {
    fontSize:   12,
    color:      '#9CA3AF',
  },
  snippet: {
    fontSize:   12,
    color:      '#6B7280',
    lineHeight: 1.5,
    marginTop:  4,
    borderTop:  '1px solid rgba(0,0,0,0.06)',
    paddingTop: 8,
    fontStyle:  'italic',
    display:    '-webkit-box',
    WebkitLineClamp: 2,
    WebkitBoxOrient: 'vertical',
    overflow:   'hidden',
  },
  divider: {
    height:     1,
    background: 'rgba(0,0,0,0.06)',
    margin:     '0 -4px',
  },
  suggestionsSection: {
    display:       'flex',
    flexDirection: 'column',
    gap:           8,
  },
  suggestionsLabel: {
    fontSize:   11,
    fontWeight: 700,
    color:      '#9CA3AF',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  chips: {
    display:   'flex',
    flexWrap:  'wrap',
    gap:       7,
  },
  chip: {
    background:   'rgba(59,130,246,0.07)',
    border:       '1px solid rgba(59,130,246,0.18)',
    borderRadius: 20,
    padding:      '6px 13px',
    fontSize:     12,
    fontWeight:   600,
    color:        '#3B82F6',
    cursor:       'pointer',
    transition:   'all 0.15s ease',
    textAlign:    'left',
    lineHeight:   1.4,
  },
  chipActive: {
    background: 'rgba(59,130,246,0.14)',
    border:     '1px solid rgba(59,130,246,0.40)',
    color:      '#2563EB',
  },
  textarea: {
    width:       '100%',
    minHeight:   110,
    resize:      'vertical',
    borderRadius: 14,
    border:      '1.5px solid rgba(0,0,0,0.10)',
    padding:     '12px 14px',
    fontSize:    14,
    fontFamily:  'inherit',
    color:       '#111827',
    background:  'rgba(249,250,251,0.8)',
    outline:     'none',
    lineHeight:  1.6,
    boxSizing:   'border-box',
    transition:  'border-color 0.15s',
  },
  charCount: {
    fontSize:  11,
    color:     '#D1D5DB',
    textAlign: 'right',
    marginTop: -8,
  },
  actions: {
    display:        'flex',
    gap:            10,
    justifyContent: 'flex-end',
    alignItems:     'center',
    flexShrink:     0,
  },
  cancelBtn: {
    background:   'transparent',
    border:       '1.5px solid rgba(0,0,0,0.10)',
    borderRadius: 14,
    padding:      '10px 20px',
    fontSize:     13,
    fontWeight:   700,
    color:        '#6B7280',
    cursor:       'pointer',
  },
  sendBtn: {
    background:   '#3B82F6',
    border:       'none',
    borderRadius: 14,
    padding:      '10px 24px',
    fontSize:     13,
    fontWeight:   700,
    color:        '#fff',
    cursor:       'pointer',
    display:      'flex',
    alignItems:   'center',
    gap:          6,
    transition:   'opacity 0.15s',
    minWidth:     90,
    justifyContent: 'center',
  },
  spinnerWrap: {
    display:    'flex',
    alignItems: 'center',
    gap:        8,
  },
  spinner: {
    width:       14,
    height:      14,
    borderRadius: '50%',
    border:      '2px solid rgba(255,255,255,0.35)',
    borderTopColor: '#fff',
    display:     'inline-block',
    animation:   'reply-spin 0.7s linear infinite',
  },
  hint: {
    fontSize:  10,
    color:     '#D1D5DB',
    textAlign: 'center',
  },
};
