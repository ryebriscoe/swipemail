import { useState, useRef, useEffect, useMemo } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import SearchComponent from './ui/animated-glowing-search-bar';

const STORAGE_KEY = 'swipemail_recent_searches';

function loadRecent() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]'); }
  catch { return []; }
}

function saveRecent(searches) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(searches));
}

// Highlight matching portion of text
function Highlight({ text, query }) {
  if (!query.trim()) return <span>{text}</span>;
  const idx = text.toLowerCase().indexOf(query.toLowerCase());
  if (idx === -1) return <span>{text}</span>;
  return (
    <span>
      {text.slice(0, idx)}
      <mark style={{ background: 'rgba(124,58,237,0.12)', color: '#7C3AED', borderRadius: 3, padding: '0 1px' }}>
        {text.slice(idx, idx + query.length)}
      </mark>
      {text.slice(idx + query.length)}
    </span>
  );
}

export default function SearchBar({ value, onChange, emails }) {
  const [focused, setFocused] = useState(false);
  const [recent, setRecent]   = useState(loadRecent);
  const wrapRef               = useRef(null);

  // Close dropdown on outside click
  useEffect(() => {
    function handleClick(e) {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) {
        setFocused(false);
      }
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  // Build suggestions from email data
  const suggestions = useMemo(() => {
    const q = value.trim().toLowerCase();
    if (!q) return [];
    const seen = new Set();
    const results = [];

    emails.forEach(e => {
      if (e.senderName.toLowerCase().includes(q) && !seen.has(e.senderName)) {
        seen.add(e.senderName);
        results.push({ type: 'sender', primary: e.senderName, secondary: e.senderEmail });
      }
    });
    emails.forEach(e => {
      if (e.subject.toLowerCase().includes(q) && !seen.has(e.subject)) {
        seen.add(e.subject);
        results.push({ type: 'subject', primary: e.subject, secondary: null });
      }
    });
    return results.slice(0, 6);
  }, [value, emails]);

  const showRecent = focused && !value.trim() && recent.length > 0;
  const showSuggestions = focused && value.trim() && suggestions.length > 0;
  const showDropdown = showRecent || showSuggestions;

  function commitSearch(text) {
    onChange({ target: { value: text } });
    const updated = [text, ...recent.filter(s => s !== text)].slice(0, 5);
    setRecent(updated);
    saveRecent(updated);
    setFocused(false);
  }

  function clearRecent() {
    setRecent([]);
    saveRecent([]);
  }

  // Intercept onChange from SearchComponent to track focus via input events
  function handleChange(e) {
    onChange(e);
    setFocused(true);
  }

  function handleKeyDown(e) {
    if (e.key === 'Enter' && value.trim()) {
      commitSearch(value.trim());
    }
    if (e.key === 'Escape') {
      setFocused(false);
    }
  }

  return (
    <div ref={wrapRef} style={{ position: 'relative', width: '100%', display: 'flex', justifyContent: 'center' }}>
      {/* The animated search bar — intercept onChange and add focus/keydown */}
      <div onFocus={() => setFocused(true)} onKeyDown={handleKeyDown}>
        <SearchComponent value={value} onChange={handleChange} />
      </div>

      {/* Dropdown */}
      <AnimatePresence>
        {showDropdown && (
          <motion.div
            style={dropdownStyles.container}
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0,  scale: 1    }}
            exit={{    opacity: 0, y: -4, scale: 0.98 }}
            transition={{ duration: 0.15, ease: 'easeOut' }}
          >
            {/* Recent searches */}
            {showRecent && (
              <>
                <div style={dropdownStyles.sectionHeader}>
                  <span style={dropdownStyles.sectionLabel}>Recent</span>
                  <button style={dropdownStyles.clearBtn} onClick={clearRecent}>Clear</button>
                </div>
                {recent.map((r, i) => (
                  <button key={i} style={dropdownStyles.item} onClick={() => commitSearch(r)}>
                    <span style={dropdownStyles.iconRecent}>🕐</span>
                    <span style={dropdownStyles.itemText}>{r}</span>
                  </button>
                ))}
              </>
            )}

            {/* Live suggestions */}
            {showSuggestions && (
              <>
                {suggestions.map((s, i) => (
                  <button key={i} style={dropdownStyles.item} onClick={() => commitSearch(s.primary)}>
                    <span style={dropdownStyles.iconType}>
                      {s.type === 'sender' ? '👤' : '✉️'}
                    </span>
                    <div style={dropdownStyles.itemContent}>
                      <span style={dropdownStyles.itemText}>
                        <Highlight text={s.primary} query={value} />
                      </span>
                      {s.secondary && (
                        <span style={dropdownStyles.itemSub}>{s.secondary}</span>
                      )}
                    </div>
                  </button>
                ))}
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

const dropdownStyles = {
  container: {
    position:       'absolute',
    top:            'calc(100% + 6px)',
    left:           '50%',
    transform:      'translateX(-50%)',
    width:          340,
    background:     'rgba(255,255,255,0.97)',
    backdropFilter: 'blur(20px)',
    WebkitBackdropFilter: 'blur(20px)',
    borderRadius:   14,
    boxShadow:      '0 8px 32px rgba(0,0,0,0.12), 0 2px 8px rgba(0,0,0,0.06)',
    border:         '1px solid rgba(0,0,0,0.07)',
    overflow:       'hidden',
    zIndex:         100,
    paddingTop:     4,
    paddingBottom:  4,
  },
  sectionHeader: {
    display:        'flex',
    justifyContent: 'space-between',
    alignItems:     'center',
    padding:        '6px 14px 4px',
  },
  sectionLabel: {
    fontSize:      10,
    fontWeight:    700,
    color:         '#9CA3AF',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  clearBtn: {
    background: 'none',
    border:     'none',
    cursor:     'pointer',
    fontSize:   10,
    fontWeight: 600,
    color:      '#7C3AED',
    padding:    0,
  },
  item: {
    width:      '100%',
    display:    'flex',
    alignItems: 'center',
    gap:        10,
    padding:    '8px 14px',
    background: 'none',
    border:     'none',
    cursor:     'pointer',
    textAlign:  'left',
    transition: 'background 0.1s',
  },
  iconRecent: { fontSize: 13 },
  iconType:   { fontSize: 13 },
  itemContent: {
    display:       'flex',
    flexDirection: 'column',
    gap:           1,
    minWidth:      0,
    overflow:      'hidden',
  },
  itemText: {
    fontSize:     13,
    fontWeight:   600,
    color:        '#111827',
    whiteSpace:   'nowrap',
    overflow:     'hidden',
    textOverflow: 'ellipsis',
  },
  itemSub: {
    fontSize:     11,
    color:        '#9CA3AF',
    whiteSpace:   'nowrap',
    overflow:     'hidden',
    textOverflow: 'ellipsis',
  },
};
