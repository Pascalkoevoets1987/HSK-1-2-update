
// Persistent local keys
const LS_REVIEW = 'hanziFlash_review';
const LS_MODE = 'hanziFlash_mode'; // 'all' | 'review'
const LS_DONE_ALL = 'hanziFlash_done_all';
const LS_DONE_REVIEW = 'hanziFlash_done_review';
const LS_THEME = 'hanziFlash_theme'; // 'light' | 'dark' | 'system'

// State
const state = {
  mode: localStorage.getItem(LS_MODE) || 'all',
  reviewSet: new Set(JSON.parse(localStorage.getItem(LS_REVIEW) || '[]')),
  doneAll: new Set(JSON.parse(localStorage.getItem(LS_DONE_ALL) || '[]')),
  doneReview: new Set(JSON.parse(localStorage.getItem(LS_DONE_REVIEW) || '[]')),
  theme: localStorage.getItem(LS_THEME) || 'system',
  current: null,
};

function applyTheme() {
  document.documentElement.setAttribute('data-theme', state.theme);
  const sel = document.getElementById('themeSelect');
  if (sel) sel.value = state.theme;
}

function setTheme(t) {
  state.theme = t; localStorage.setItem(LS_THEME, t); applyTheme();
}

function poolBase(mode) {
  return mode === 'review' ? WORDS.filter(w => state.reviewSet.has(w.id)) : WORDS;
}
function doneSet(mode) { return mode === 'review' ? state.doneReview : state.doneAll; }
function poolRemaining() {
  const base = poolBase(state.mode);
  const dset = doneSet(state.mode);
  const remaining = base.filter(w => !dset.has(w.id));
  return { base, remaining };
}

function pickRandom() {
  const { base, remaining } = poolRemaining();
  updateStats(base, remaining);
  if (base.length === 0) {
    document.getElementById('hanzi').textContent = '—';
    document.getElementById('pinyin').textContent = state.mode === 'review' ? 'No words in Review folder.' : '';
    document.getElementById('english').textContent = state.mode === 'review' ? 'Tap “All” to study the full set.' : '';
    state.current = null; return;
  }
  if (remaining.length === 0) {
    document.getElementById('hanzi').textContent = '✔ Session complete';
    document.getElementById('pinyin').textContent = 'All words have been shown once.';
    document.getElementById('english').textContent = 'Tap “Restart session” to go again.';
    state.current = null; return;
  }
  const w = remaining[Math.floor(Math.random() * remaining.length)];
  state.current = w; renderWord(w, false);
}

function renderWord(w, revealed) {
  document.getElementById('hanzi').textContent = w.Hanzi;
  document.getElementById('pinyin').textContent = revealed ? w.Pinyin : 'Tap the Hanzi to reveal →';
  document.getElementById('english').textContent = revealed ? w.English : '';
}
function reveal(){ if(!state.current) return; renderWord(state.current, true); }

function consumeCurrent(){ if(!state.current) return; const dset = doneSet(state.mode); dset.add(state.current.id); saveDone(); }
function markKnow(){ if(!state.current) return; consumeCurrent(); pickRandom(); }
function markReview(){ if(!state.current) return; state.reviewSet.add(state.current.id); saveReview(); consumeCurrent(); pickRandom(); }
function nextRandom(){ if(!state.current){ pickRandom(); return; } consumeCurrent(); pickRandom(); }

function saveReview(){ localStorage.setItem(LS_REVIEW, JSON.stringify(Array.from(state.reviewSet))); }
function saveDone(){
  localStorage.setItem(LS_DONE_ALL, JSON.stringify(Array.from(state.doneAll)));
  localStorage.setItem(LS_DONE_REVIEW, JSON.stringify(Array.from(state.doneReview)));
  const { base, remaining } = poolRemaining(); updateStats(base, remaining);
}
function setMode(m){ state.mode=m; localStorage.setItem(LS_MODE, m); document.getElementById('modeAll').checked=(m==='all'); document.getElementById('modeReview').checked=(m==='review'); pickRandom(); }
function updateStats(base, remaining){
  const total = base.length; const done = total - remaining.length;
  document.getElementById('stats').textContent = `Mode: ${state.mode} · Progress: ${done} / ${total} · In Review: ${state.reviewSet.size}`;
  const pct = total===0 ? 0 : Math.round((done/total)*100);
  const bar = document.getElementById('bar'); if(bar) bar.style.width = pct + '%';
}
function restartSession(){ if(state.mode==='review'){ state.doneReview.clear(); localStorage.setItem(LS_DONE_REVIEW,'[]'); } else { state.doneAll.clear(); localStorage.setItem(LS_DONE_ALL,'[]'); } pickRandom(); }
function resetReview(){ if(confirm('Clear your Review folder? This will also reset Review progress.')){ state.reviewSet.clear(); saveReview(); state.doneReview.clear(); localStorage.setItem(LS_DONE_REVIEW,'[]'); pickRandom(); } }

if('serviceWorker' in navigator){ window.addEventListener('load', ()=>{ navigator.serviceWorker.register('service-worker.js'); }); }

window.app = { reveal, markKnow, markReview, nextRandom, setMode, restartSession, resetReview, setTheme };
