/* Worth — private net worth tracker.
 * All data lives in this device's localStorage. No network requests are made
 * (and the page's Content-Security-Policy forbids them: connect-src 'none'). */
'use strict';

/* ---------------- Icons ---------------- */
const I = (d, extra = '') => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" ${extra}>${d}</svg>`;
const ICONS = {
  overview: I('<path d="M3 3v18h18"/><path d="M7 15l4-4 3 3 5-6"/>'),
  accounts: I('<path d="M3 10l9-6 9 6"/><path d="M5 10v8M9.5 10v8M14.5 10v8M19 10v8"/><path d="M3 21h18"/>'),
  assets: I('<path d="M12 2l9 5v10l-9 5-9-5V7z"/><path d="M3 7l9 5 9-5M12 12v10"/>'),
  settings: I('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>'),
  plus: I('<path d="M12 5v14M5 12h14"/>', 'stroke-width="2.4"'),
  eye: I('<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'),
  eyeoff: I('<path d="M17.9 17.9A10.4 10.4 0 0 1 12 19c-6.5 0-10-7-10-7a18.5 18.5 0 0 1 5.1-5.9M9.9 5.2A9.6 9.6 0 0 1 12 5c6.5 0 10 7 10 7a18.6 18.6 0 0 1-2.2 3.2M14.1 14.1a3 3 0 1 1-4.2-4.2"/><path d="M2 2l20 20"/>'),
  chev: '<svg class="chev" viewBox="0 0 8 14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 1l6 6-6 6"/></svg>',
  bank: I('<path d="M3 10l9-6 9 6"/><path d="M5 10v8M9.5 10v8M14.5 10v8M19 10v8"/><path d="M3 21h18"/>'),
  wallet: I('<path d="M20 7V5a2 2 0 0 0-2-2H5a2 2 0 0 0 0 4h15v13H5a2 2 0 0 1-2-2V5"/><circle cx="16" cy="13.5" r="1.3" fill="currentColor"/>'),
  cash: I('<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M6 12h.01M18 12h.01"/>'),
  trend: I('<path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/>'),
  card: I('<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20M6 15h4"/>'),
  loan: I('<path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>'),
  home: I('<path d="M3 11l9-8 9 8"/><path d="M5 9.5V21h14V9.5"/><path d="M10 21v-6h4v6"/>'),
  car: I('<path d="M5 17h14M5 17a2 2 0 1 0 4 0M15 17a2 2 0 1 0 4 0"/><path d="M3 17v-4l2-5h14l2 5v4"/><path d="M3 13h18"/>'),
  stocks: I('<path d="M3 3v18h18"/><rect x="7" y="11" width="3" height="6" rx=".5"/><rect x="12" y="7" width="3" height="10" rx=".5"/><rect x="17" y="4" width="3" height="13" rx=".5"/>'),
  briefcase: I('<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2M2 13h20"/>'),
  coin: I('<circle cx="12" cy="12" r="9"/><path d="M9.5 8h4a2 2 0 0 1 0 4h-4h4.5a2 2 0 0 1 0 4h-4.5zM11 6.5V8M11 16v1.5M13 6.5V8M13 16v1.5"/>'),
  gem: I('<path d="M6 3h12l4 6-10 12L2 9z"/><path d="M2 9h20M12 21L8 9l4-6 4 6z"/>'),
  box: I('<path d="M21 8l-9-5-9 5v8l9 5 9-5z"/><path d="M3 8l9 5 9-5M12 13v8"/>'),
  globe: I('<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20"/>'),
  swap: I('<path d="M7 4L3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7"/>'),
  lock: I('<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>'),
  download: I('<path d="M12 3v12M7 10l5 5 5-5M5 21h14"/>'),
  upload: I('<path d="M12 15V3M7 8l5-5 5 5M5 21h14"/>'),
  trash: I('<path d="M3 6h18M8 6V4h8v2M6 6l1 15h10l1-15"/>'),
  shield: I('<path d="M12 2l8 3v7c0 5-3.5 8.5-8 10-4.5-1.5-8-5-8-10V5z"/><path d="M9 12l2 2 4-4"/>'),
  share: I('<path d="M12 3v13M7 8l5-5 5 5"/><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/>'),
};

const TYPES = {
  bank:       { label: 'Bank',        color: '#0A84FF', icon: 'bank' },
  ewallet:    { label: 'E-Wallet',    color: '#32ADE6', icon: 'wallet' },
  cash:       { label: 'Cash',        color: '#30B94D', icon: 'cash' },
  investment: { label: 'Investment',  color: '#5E5CE6', icon: 'trend' },
  credit:     { label: 'Credit Card', color: '#FF453A', icon: 'card', liability: true },
  loan:       { label: 'Loan',        color: '#FF9F0A', icon: 'loan', liability: true },
};
const CATS = {
  property:    { label: 'Property',    color: '#FF9F0A', icon: 'home' },
  vehicle:     { label: 'Vehicle',     color: '#40C8E0', icon: 'car' },
  stocks:      { label: 'Stocks',      color: '#5E5CE6', icon: 'stocks' },
  business:    { label: 'Business',    color: '#BF5AF2', icon: 'briefcase' },
  crypto:      { label: 'Crypto',      color: '#E8A400', icon: 'coin' },
  collectible: { label: 'Collectible', color: '#FF375F', icon: 'gem' },
  other:       { label: 'Other',       color: '#8E8E93', icon: 'box' },
};
const NAME_HINTS = {
  bank: 'e.g. BDO Savings', ewallet: 'e.g. GCash', cash: 'e.g. Wallet', investment: 'e.g. MP2 Savings',
  credit: 'e.g. BPI Visa', loan: 'e.g. Car Loan',
  property: 'e.g. Condo in Makati', vehicle: 'e.g. Toyota Vios 2021', stocks: 'e.g. Jollibee (JFC) shares',
  business: 'e.g. 20% of ABC Corp.', crypto: 'e.g. Bitcoin', collectible: 'e.g. Rolex Submariner', other: 'e.g. Equipment',
};

/* ---------------- Account templates ----------------
 * Name + type + a colored initials badge. Colors are approximate; no logos are bundled. */
const T = (name, type, color, badge, group, inst) => ({ name, type, color, badge, group, inst: inst ?? name });
const TEMPLATES = [
  T('GCash', 'ewallet', '#0070E0', 'G', 'E-Wallets'),
  T('Maya', 'ewallet', '#111111', 'M', 'E-Wallets'),
  T('GoTyme', 'bank', '#00A99D', 'GT', 'Digital Banks'),
  T('SeaBank', 'bank', '#F05A28', 'SB', 'Digital Banks'),
  T('Tonik', 'bank', '#6B2BD9', 'T', 'Digital Banks'),
  T('CIMB', 'bank', '#D7141A', 'C', 'Digital Banks'),
  T('UNO Digital', 'bank', '#2E3192', 'U', 'Digital Banks'),
  T('ShopeePay', 'ewallet', '#EE4D2D', 'SP', 'E-Wallets'),
  T('GrabPay', 'ewallet', '#00B14F', 'GP', 'E-Wallets'),
  T('Coins.ph', 'ewallet', '#1E63D6', 'C', 'E-Wallets'),
  T('PayPal', 'ewallet', '#003087', 'P', 'E-Wallets'),
  T('BDO', 'bank', '#0033A0', 'BDO', 'Banks'),
  T('BPI', 'bank', '#B11116', 'BPI', 'Banks'),
  T('Metrobank', 'bank', '#0047BA', 'MB', 'Banks'),
  T('Landbank', 'bank', '#00843D', 'LB', 'Banks'),
  T('PNB', 'bank', '#00306E', 'PNB', 'Banks'),
  T('Security Bank', 'bank', '#0098D7', 'SB', 'Banks'),
  T('UnionBank', 'bank', '#F26722', 'UB', 'Banks'),
  T('RCBC', 'bank', '#0B5AA6', 'R', 'Banks'),
  T('China Bank', 'bank', '#C8102E', 'CB', 'Banks'),
  T('EastWest', 'bank', '#6E2A8D', 'EW', 'Banks'),
  T('PSBank', 'bank', '#1D4F9C', 'PS', 'Banks'),
  T('Pag-IBIG MP2', 'investment', '#0054A6', 'MP2', 'Savings & Investments', 'Pag-IBIG'),
  T('COL Financial', 'investment', '#1C3F94', 'COL', 'Savings & Investments'),
  T('GInvest', 'investment', '#0070E0', 'GI', 'Savings & Investments', 'GCash'),
  T('Digital Bank Time Deposit', 'investment', '#5E5CE6', 'TD', 'Savings & Investments', ''),
  T('BPI Credit Card', 'credit', '#B11116', 'BPI', 'Credit Cards', 'BPI'),
  T('BDO Credit Card', 'credit', '#0033A0', 'BDO', 'Credit Cards', 'BDO'),
  T('Metrobank Credit Card', 'credit', '#0047BA', 'MB', 'Credit Cards', 'Metrobank'),
  T('Security Bank Credit Card', 'credit', '#0098D7', 'SB', 'Credit Cards', 'Security Bank'),
  T('RCBC Credit Card', 'credit', '#0B5AA6', 'R', 'Credit Cards', 'RCBC'),
  T('UnionBank Credit Card', 'credit', '#F26722', 'UB', 'Credit Cards', 'UnionBank'),
  T('GCredit', 'credit', '#0070E0', 'GC', 'Credit Cards', 'GCash'),
  T('SPayLater', 'credit', '#EE4D2D', 'SPL', 'Loans & Pay Later', 'Shopee'),
  T('Atome', 'loan', '#F0C808', 'A', 'Loans & Pay Later'),
  T('BillEase', 'loan', '#2B59C3', 'BE', 'Loans & Pay Later'),
  T('Home Credit', 'loan', '#E11B22', 'HC', 'Loans & Pay Later'),
  T('Maya Credit', 'credit', '#111111', 'MC', 'Loans & Pay Later', 'Maya'),
  T('Pag-IBIG Housing Loan', 'loan', '#0054A6', 'HL', 'Loans & Pay Later', 'Pag-IBIG'),
  T('Car Loan', 'loan', '#FF9F0A', null, 'Loans & Pay Later', ''),
  T('Cash on Hand', 'cash', '#30B94D', null, 'Other', ''),
  T('Savings Jar', 'cash', '#34C759', null, 'Other', ''),
];
const LOGO_FOR = { GCash: 'gcash', GInvest: 'gcash', GCredit: 'gcash', GoTyme: 'gotyme', SeaBank: 'seabank', Tonik: 'tonik', CIMB: 'cimb',
  ShopeePay: 'shopee', SPayLater: 'shopee', GrabPay: 'grab', PayPal: 'paypal', BDO: 'bdo', 'BDO Credit Card': 'bdo', BPI: 'bpi', 'BPI Credit Card': 'bpi',
  Metrobank: 'metrobank', 'Metrobank Credit Card': 'metrobank', Landbank: 'landbank', PNB: 'pnb', RCBC: 'rcbc', 'RCBC Credit Card': 'rcbc',
  'China Bank': 'chinabank', Atome: 'atome', BillEase: 'billease', 'Home Credit': 'homecredit' };
TEMPLATES.forEach(t => { t.logo = LOGO_FOR[t.name] || null; });
const badgeHTML = (a) => {
  if (a.logo) return `<span class="ico logo"><img src="icons/brands/${encodeURIComponent(a.logo)}.png" alt="" draggable="false"></span>`;
  const m = TYPES[a.type] || TYPES.bank;
  if (a.badge) {
    const fs = a.badge.length >= 3 ? 10 : a.badge.length === 2 ? 13 : 17;
    return `<span class="ico badge" style="background:${a.color || m.color};font-size:${fs}px">${esc(a.badge)}</span>`;
  }
  return `<span class="ico" style="background:${a.color || m.color}">${ICONS[m.icon]}</span>`;
};

/* ---------------- Mascot: Pip the owl ---------------- */
const OWL = (cls = '') => `<div class="owl ${cls}" aria-hidden="true"><span class="owl-shadow"></span><img class="owl-img" src="img/pip.png" alt="" draggable="false"></div>`;
function cheer() {
  document.querySelectorAll('.owl').forEach(o => { o.classList.remove('happy'); void o.offsetWidth; o.classList.add('happy'); });
  const colors = ['#34C759', '#0A84FF', '#FF9F0A', '#BF5AF2', '#FF375F', '#FFD60A'];
  const layer = document.createElement('div'); layer.className = 'confetti'; document.body.appendChild(layer);
  for (let i = 0; i < 36; i++) {
    const p = document.createElement('i');
    p.style.background = colors[i % colors.length];
    p.style.left = (35 + Math.random() * 30) + '%';
    layer.appendChild(p);
    const dx = (Math.random() - .5) * 360, up = 220 + Math.random() * 260, rot = (Math.random() - .5) * 720;
    p.animate([
      { transform: 'translate(0,0) rotate(0)', opacity: 1 },
      { transform: `translate(${dx * .6}px,${-up}px) rotate(${rot / 2}deg)`, opacity: 1, offset: .45 },
      { transform: `translate(${dx}px,${-up + 420}px) rotate(${rot}deg)`, opacity: 0 },
    ], { duration: 1300 + Math.random() * 500, easing: 'cubic-bezier(.2,.7,.4,1)', fill: 'forwards' });
  }
  setTimeout(() => layer.remove(), 2000);
}

/* ---------------- Store ---------------- */
const KEY = 'worth.v1';
const defaults = () => ({
  version: 1, currency: 'PHP', usdRate: 58, hidden: false, acctView: 'grid', accounts: [], assets: [], history: [], installDismissed: false,
});
function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return defaults();
    const s = Object.assign(defaults(), JSON.parse(raw));
    if (!Array.isArray(s.accounts)) s.accounts = [];
    if (!Array.isArray(s.assets)) s.assets = [];
    if (!Array.isArray(s.history)) s.history = [];
    return s;
  } catch { return defaults(); }
}
let state = load();
function save() {
  snapshot();
  try { localStorage.setItem(KEY, JSON.stringify(state)); }
  catch { toast('Could not save — storage is full or blocked'); }
}
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

/* ---------------- Money ---------------- */
const SYM = { PHP: '₱', USD: '$' };
const toPHP = (amt, cur) => cur === 'USD' ? amt * state.usdRate : amt;
const toDisplay = (php) => state.currency === 'USD' ? php / state.usdRate : php;
const fmtCache = {};
function fmtIn(amount, cur, { compact = false, sign = false } = {}) {
  const k = cur + compact + sign;
  const f = fmtCache[k] || (fmtCache[k] = new Intl.NumberFormat(cur === 'PHP' ? 'en-PH' : 'en-US', {
    style: 'currency', currency: cur, notation: compact ? 'compact' : 'standard',
    minimumFractionDigits: compact ? 0 : 2, maximumFractionDigits: compact ? 1 : 2,
    signDisplay: sign ? 'exceptZero' : 'auto',
  }));
  return f.format(amount);
}
const money = (php, opts) => state.hidden ? SYM[state.currency] + ' ••••••' : fmtIn(toDisplay(php), state.currency, opts);
const moneyRaw = (amt, cur) => state.hidden ? SYM[cur] + ' ••••' : fmtIn(amt, cur);

function totals() {
  const t = { liquid: 0, invest: 0, liab: 0, assets: 0, excluded: 0, excludedCount: 0, byCat: {} };
  for (const a of state.accounts) {
    const v = toPHP(+a.balance || 0, a.currency);
    if (TYPES[a.type]?.liability) t.liab += v;
    else if (a.type === 'investment') t.invest += v;
    else t.liquid += v;
  }
  for (const a of state.assets) {
    const v = toPHP(+a.value || 0, a.currency);
    if (a.include) { t.assets += v; t.byCat[a.category] = (t.byCat[a.category] || 0) + v; }
    else { t.excluded += v; t.excludedCount++; }
  }
  t.gross = t.liquid + t.invest + t.assets;
  t.net = t.gross - t.liab;
  return t;
}

/* history: one point per day, stored in PHP */
const dayKey = (d = new Date()) => { const z = new Date(d.getTime() - d.getTimezoneOffset() * 6e4); return z.toISOString().slice(0, 10); };
function snapshot() {
  const today = dayKey(), net = Math.round(totals().net * 100) / 100;
  const last = state.history[state.history.length - 1];
  if (last && last.d === today) last.v = net;
  else if (state.accounts.length || state.assets.length || state.history.length) state.history.push({ d: today, v: net });
  if (state.history.length > 2000) state.history = state.history.slice(-2000);
}

/* ---------------- Helpers ---------------- */
const $ = (s, r = document) => r.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const parseAmt = (s) => { const n = parseFloat(String(s).replace(/[^0-9.]/g, '')); return isFinite(n) ? n : 0; };
let toastT;
function toast(msg) {
  const el = $('#toast'); el.textContent = msg; el.classList.add('show');
  clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('show'), 2000);
}
const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const isStandalone = window.navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;

/* ---------------- Tabs & views ---------------- */
const TABS = [
  { id: 'overview', label: 'Home', color: '#1F5C45', render: renderOverview },
  { id: 'accounts', label: 'Wallet', color: '#1F5C45', render: renderAccounts },
  { id: 'settings', label: 'Settings', color: '#1F5C45', render: renderSettings },
];
let current = (() => { try { return localStorage.getItem('worth.tab') || 'overview'; } catch { return 'overview'; } })();
if (current === 'assets') current = 'accounts';
if (!TABS.find(t => t.id === current)) current = 'overview';
const animate = new Set(TABS.map(t => t.id)); // views that should play entrance animations on next render

function buildShell() {
  $('#views').innerHTML = TABS.map(t => `<div class="view" id="v-${t.id}" style="--accent:${t.color}"></div>`).join('');
  $('#app').insertAdjacentHTML('beforeend', `<div class="pop-scrim" id="popScrim" data-action="menu-close"></div>
    <div class="pop-menu" id="popMenu" role="menu">
      ${[['add-account', 'bank', 'Add account', 'GCash, banks, cards, loans', '#1D5541'],
         ['add-asset', 'assets', 'Add asset', 'Car, property, stocks, business', '#2F7A5B'],
         ['quick-update', 'swap', 'Update balances', 'Edit every balance at once', '#4C9A74'],
         ['export', 'download', 'Back up data', 'Save a copy to Files', '#7FB89A']]
        .map(([a, ic, t, sub, c], i) => `<button class="pm-item" data-action="${a}" style="--c:${c};--i:${i}"><span class="pm-ico">${ICONS[ic]}</span><span><b>${t}</b><small>${sub}</small></span></button>`).join('')}
    </div>`);
  const tabBtn = t => `<button class="tab" data-tab="${t.id}" style="--c:${t.color}"><span class="tab-ico">${ICONS[t.id]}</span><span>${t.label}</span></button>`;
  $('#tabbar').innerHTML = `<span class="tab-ind" id="tabInd"></span>` + TABS.slice(0, 2).map(tabBtn).join('')
    + `<button class="tab tab-add" data-action="add-menu" aria-label="Add"><span class="add-orb">${ICONS.plus}</span></button>`
    + TABS.slice(2).map(tabBtn).join('');
  addEventListener('resize', moveInd);
  for (const t of TABS) {
    const v = $('#v-' + t.id);
    v.addEventListener('scroll', () => v.classList.toggle('scrolled', v.scrollTop > 34), { passive: true });
  }
}
function setTab(id) {
  if (id === current) { const v = $('#v-' + id); v.scrollTo({ top: 0, behavior: 'smooth' }); return; }
  current = id; try { localStorage.setItem('worth.tab', id); } catch {}
  animate.add(id);
  renderView(id);
  applyTabs();
}
function applyTabs() {
  const idx = TABS.findIndex(t => t.id === current);
  TABS.forEach((t, i) => {
    const v = $('#v-' + t.id);
    v.classList.toggle('active', i === idx);
    v.classList.toggle('left', i < idx);
  });
  document.querySelectorAll('.tab[data-tab]').forEach(b => {
    const on = b.dataset.tab === current;
    if (on && !b.classList.contains('active') && moveInd.ready) { const ic = b.querySelector('.tab-ico'); ic.classList.remove('pop'); void ic.offsetWidth; ic.classList.add('pop'); }
    b.classList.toggle('active', on);
  });
  moveInd();
}
function moveInd() {
  const b = document.querySelector('.tab.active'), ind = $('#tabInd'); if (!b || !ind) return;
  ind.style.width = b.offsetWidth + 'px';
  ind.style.transform = `translateX(${b.offsetLeft}px)`;
  ind.style.setProperty('--c', b.style.getPropertyValue('--c'));
  if (!moveInd.ready) requestAnimationFrame(() => { moveInd.ready = true; ind.classList.add('ready'); });
}
function renderView(id) {
  const t = TABS.find(x => x.id === id); const v = $('#v-' + id);
  const anim = animate.has(id); animate.delete(id);
  v.innerHTML = t.render(anim);
  v.classList.toggle('scrolled', v.scrollTop > 34);
  if (id === 'overview') mountOverview(anim);
  v.querySelectorAll('.seg').forEach(placeThumb);
}
function renderAll() { TABS.forEach(t => renderView(t.id)); }

const nav = (title, right = '', left = '') => `<div class="aurora"></div>
  <header class="nav"><div class="nav-inner"><div>${left}</div><div>${right}</div></div><div class="nav-title">${title}</div></header>
  <h1 class="large-title">${title}</h1>`;
const addBtn = (action) => `<button class="nav-btn round tinted" data-action="${action === 'add-menu' ? 'add-menu' : action}" aria-label="Add">${ICONS.plus}</button>`;
const eyeBtn = () => `<button class="nav-btn round tinted" data-action="toggle-hidden" aria-label="Hide balances">${state.hidden ? ICONS.eyeoff : ICONS.eye}</button>`;
const segHTML = (name, options, value, cls = '') => `
  <div class="seg ${cls}" data-seg="${name}">
    <span class="thumb"></span>
    ${options.map(([v, l]) => `<button type="button" data-val="${v}" class="${v === value ? 'on' : ''}">${l}</button>`).join('')}
  </div>`;
function placeThumb(seg) {
  const btns = [...seg.querySelectorAll('button')]; const i = Math.max(0, btns.findIndex(b => b.classList.contains('on')));
  const th = seg.querySelector('.thumb');
  th.style.width = `calc((100% - 4px) / ${btns.length})`;
  th.style.transform = `translateX(${i * 100}%)`;
}

/* ---------------- Overview ---------------- */
let range = '1M';
let shownNet = null; // for count-up animation
function renderOverview(anim) {
  const t = totals();
  const empty = !state.accounts.length && !state.assets.length;
  const eye = `<button class="hero-eye" data-action="toggle-hidden" aria-label="Hide balances">${state.hidden ? ICONS.eyeoff : ICONS.eye}</button>`;
  const ch = changeOver(30);
  const pill = ch ? `<span class="pill ${ch.diff >= 0 ? 'up' : 'down'}">${ch.diff >= 0 ? '▲' : '▼'} ${state.hidden ? '••' : Math.abs(ch.pct).toFixed(1) + '%'}</span><span class="hero-sub">${state.hidden ? '' : money(ch.diff, { sign: true })} · ${ch.label}</span>` : `<span class="hero-sub" style="margin:0">Updated today</span>`;
  const install = (isIOS && !isStandalone && !state.installDismissed) ? `
    <div class="banner">${ICONS.share}<div><b>Install Worth</b><br>Tap Share, then “Add to Home Screen”.</div><button class="x" data-action="dismiss-install" aria-label="Dismiss">×</button></div>` : '';

  let body;
  if (empty) {
    body = `<div class="empty ${anim ? 'stagger' : ''}">
      ${OWL('big')}
      <h3>Track everything you own</h3>
      <p>Add bank accounts, e-wallets, cards and loans — plus cars, property, stocks or business stakes.</p>
      <button class="btn" data-action="add-account">${ICONS.plus.replace('<svg', '<svg width="18" height="18"')} Add Account</button>
      <div style="height:10px"></div>
      <button class="btn plain" data-action="add-asset">Add an Asset</button>
    </div>`;
  } else {
    const groups = [];
    if (t.liquid) groups.push({ label: 'Bank & Cash', v: t.liquid });
    if (t.invest) groups.push({ label: 'Investments', v: t.invest });
    for (const [k, v] of Object.entries(t.byCat)) if (v) groups.push({ label: CATS[k]?.label || k, v });
    groups.sort((a, b) => b.v - a.v);
    const SHADES = ['#1D5541', '#3D8B66', '#7DBB97', '#A9D3B8', '#5E7F70', '#CFE6D6', '#2B6E52', '#94B8A4'];
    groups.forEach((g, i) => g.color = SHADES[i % SHADES.length]);
    const pos = groups.filter(g => g.v > 0); const sum = pos.reduce((a, g) => a + g.v, 0) || 1;
    body = `<div class="${anim ? 'stagger' : ''}">
      <div class="section"><div class="card chart-card">
        <div class="chart-head"><div class="big num" id="chartVal">${money(t.net)}</div><div class="small" id="chartLbl">Today</div></div>
        <div class="chart" id="chart"></div>
        ${segHTML('range', [['1W', '1W'], ['1M', '1M'], ['3M', '3M'], ['1Y', '1Y'], ['ALL', 'All']], range)}
      </div></div>
      <div class="section"><div class="section-head"><span>Breakdown</span></div>
        <div class="card">
          <div class="donut-wrap">${donutSVG(pos, sum)}<div class="donut-c"><div class="num">${money(sum, { compact: true })}</div><small>Total assets</small></div></div>
          <div class="list legend">
            ${groups.map(g => `<div class="row"><span class="dotc" style="background:${g.color}"></span><div class="main"><div class="t">${esc(g.label)}</div></div><div class="v num">${money(g.v)}<div class="s">${g.v > 0 ? (g.v / sum * 100).toFixed(1) + '%' : ''}</div></div></div>`).join('')}
            ${t.liab ? `<div class="row"><span class="dotc" style="background:var(--red)"></span><div class="main"><div class="t">Liabilities</div></div><div class="v num neg">−${money(t.liab).replace('-', '')}</div></div>` : ''}
          </div>
        </div>
        ${t.excludedCount ? `<div class="section-foot">${t.excludedCount} asset${t.excludedCount > 1 ? 's' : ''} worth ${money(t.excluded)} ${t.excludedCount > 1 ? 'are' : 'is'} not counted in net worth.</div>` : ''}
      </div>
      ${topList()}
    </div>`;
  }
  const hr = new Date().getHours();
  const greet = hr < 12 ? 'Good morning' : hr < 18 ? 'Good afternoon' : 'Good evening';
  const quick = `<div class="quick ${anim ? 'stagger' : ''}">${[['add-account', 'bank', 'Account'], ['add-asset', 'assets', 'Asset'], ['quick-update', 'swap', 'Update'], ['export', 'download', 'Back up']]
    .map(([a, ic, l]) => `<button class="qa" data-action="${a}"><span class="qa-ico">${ICONS[ic]}</span><span>${l}</span></button>`).join('')}</div>`;
  return `${nav(greet, eyeBtn() + ' ' + addBtn('add-menu'))}<p class="subtitle">Here’s where your money stands today</p>
    <div class="hero ${anim ? '' : 'no-sheen'}">${OWL('hero-owl')}
      <div class="hero-top"><span class="hero-label">Total Net Worth</span>${eye}</div>
      <div class="hero-value num" id="heroVal">${money(shownNet ?? t.net)}</div>
      <div>${pill}</div>
      <div class="hero-stats">
        <div class="hero-stat"><div class="k">Assets</div><div class="n num">${money(t.gross)}</div></div>
        <div class="hero-stat"><div class="k">Liabilities</div><div class="n num">${t.liab ? '−' + money(t.liab) : money(0)}</div></div>
      </div>
    </div>
    ${quick}${install}${body}`;
}
function donutSVG(parts, sum) {
  const R = 58, C = 2 * Math.PI * R, gap = parts.length > 1 ? 3 : 0;
  let off = 0;
  const arcs = parts.map(g => {
    const len = Math.max(0, g.v / sum * C - gap);
    const el = `<circle class="arc" r="${R}" cx="80" cy="80" stroke="${g.color}" data-len="${len.toFixed(2)}" stroke-dasharray="0 ${C}" stroke-dashoffset="${(-off).toFixed(2)}"/>`;
    off += g.v / sum * C; return el;
  }).join('');
  return `<svg class="donut" viewBox="0 0 160 160" data-c="${C}"><circle r="${R}" cx="80" cy="80" class="donut-track"/>${arcs}</svg>`;
}
function topList() {
  const items = [
    ...state.accounts.filter(a => !TYPES[a.type]?.liability).map(a => ({ kind: 'account', id: a.id, name: a.name, sub: TYPES[a.type]?.label, meta: TYPES[a.type], icon: badgeHTML(a), php: toPHP(+a.balance || 0, a.currency) })),
    ...state.assets.filter(a => a.include).map(a => ({ kind: 'asset', id: a.id, name: a.name, sub: CATS[a.category]?.label, meta: CATS[a.category], php: toPHP(+a.value || 0, a.currency) })),
  ].sort((a, b) => b.php - a.php).slice(0, 5);
  if (!items.length) return '';
  return `<div class="section"><div class="section-head"><span>Largest Holdings</span></div><div class="card list">
    ${items.map(it => `<button class="row" data-action="edit-${it.kind}" data-id="${it.id}">
      ${it.icon || `<span class="ico" style="background:${it.meta?.color}">${ICONS[it.meta?.icon] || ICONS.box}</span>`}
      <div class="main"><div class="t">${esc(it.name)}</div><div class="s">${esc(it.sub)}</div></div>
      <div class="v num">${money(it.php)}</div>${ICONS.chev}</button>`).join('')}
  </div></div>`;
}
function changeOver(days) {
  const h = state.history; if (h.length < 2) return null;
  const now = h[h.length - 1];
  const cutoff = dayKey(new Date(Date.now() - days * 864e5));
  let base = h.find(p => p.d >= cutoff) || h[0];
  if (base === now) base = h[h.length - 2];
  const diff = now.v - base.v;
  const pct = base.v ? diff / Math.abs(base.v) * 100 : 0;
  const n = Math.round((new Date(now.d) - new Date(base.d)) / 864e5);
  return { diff, pct, label: n <= 1 ? 'since yesterday' : `past ${n} days` };
}
function mountOverview(anim) {
  const t = totals();
  // count-up
  const el = $('#heroVal');
  if (el) {
    const from = shownNet ?? (anim ? 0 : t.net), to = t.net;
    el.classList.toggle('long', money(to).length > 14);
    if (from !== to && !state.hidden) {
      const start = performance.now(), dur = 900;
      const step = (now) => {
        const p = Math.min(1, (now - start) / dur), e = 1 - Math.pow(2, -10 * p);
        el.textContent = money(from + (to - from) * (p === 1 ? 1 : e));
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }
    shownNet = to;
  }
  // breakdown bar
  requestAnimationFrame(() => requestAnimationFrame(() => {
    document.querySelectorAll('.donut').forEach(svg => { const C = +svg.dataset.c; svg.querySelectorAll('.arc').forEach(a => a.setAttribute('stroke-dasharray', `${a.dataset.len} ${C}`)); });
  }));
  drawChart(anim);
}

/* ---------------- Chart ---------------- */
function drawChart(anim) {
  const box = $('#chart'); if (!box) return;
  const days = { '1W': 7, '1M': 30, '3M': 91, '1Y': 365, ALL: 1e5 }[range];
  const cutoff = dayKey(new Date(Date.now() - days * 864e5));
  let pts = state.history.filter(p => p.d >= cutoff);
  if (!pts.length) pts = state.history.slice(-1);
  if (!pts.length) { box.innerHTML = ''; return; }
  if (pts.length === 1) pts = [{ d: range === 'ALL' ? pts[0].d : cutoff, v: pts[0].v, synthetic: true }, pts[0]];

  const W = box.clientWidth || 340, H = box.clientHeight || 170, padX = 16, padT = 14, padB = 14;
  const t0 = +new Date(pts[0].d), t1 = +new Date(pts[pts.length - 1].d) || t0 + 1;
  const vals = pts.map(p => toDisplay(p.v));
  let lo = Math.min(...vals), hi = Math.max(...vals);
  if (hi - lo < 1e-9) { const pad = Math.abs(hi) * .05 || 1; lo -= pad; hi += pad; }
  const X = (p) => padX + (t1 === t0 ? 0 : (+new Date(p.d) - t0) / (t1 - t0)) * (W - padX * 2);
  const Y = (v) => padT + (1 - (v - lo) / (hi - lo)) * (H - padT - padB);
  const xy = pts.map((p, i) => [X(p), Y(vals[i])]);
  let d = `M${xy[0][0]},${xy[0][1]}`;
  for (let i = 1; i < xy.length; i++) {
    const [x0, y0] = xy[i - 1], [x1, y1] = xy[i], mx = (x0 + x1) / 2;
    d += ` C${mx},${y0} ${mx},${y1} ${x1},${y1}`;
  }
  const area = `${d} L${xy[xy.length - 1][0]},${H} L${xy[0][0]},${H} Z`;
  const up = vals[vals.length - 1] >= vals[0];
  const col = up ? 'var(--green)' : 'var(--red)';
  box.innerHTML = `<svg viewBox="0 0 ${W} ${H}">
    <defs><linearGradient id="ga" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${up ? '#34C759' : '#FF3B30'}" stop-opacity=".28"/><stop offset="1" stop-color="${up ? '#34C759' : '#FF3B30'}" stop-opacity="0"/></linearGradient></defs>
    <path class="area" d="${area}" fill="url(#ga)" ${anim ? '' : 'style="opacity:1;animation:none"'}/>
    <path class="line" d="${d}" style="stroke:${col}"/>
    <line class="cursor" x1="0" x2="0" y1="0" y2="${H}"/>
    <circle class="dot" r="5" cx="0" cy="0" style="fill:${col}"/>
  </svg>`;
  const line = box.querySelector('.line');
  if (anim) { const len = line.getTotalLength(); line.style.strokeDasharray = len; line.style.setProperty('--len', len); line.style.strokeDashoffset = len; line.classList.add('draw'); }

  const real = pts.map((p, i) => ({ p, x: xy[i][0], y: xy[i][1], v: vals[i] })).filter(o => !o.p.synthetic);
  const cur = box.querySelector('.cursor'), dot = box.querySelector('.dot');
  const valEl = $('#chartVal'), lblEl = $('#chartLbl');
  const reset = () => { box.classList.remove('scrub'); valEl.textContent = money(totals().net); lblEl.textContent = 'Today'; };
  const move = (e) => {
    const r = box.getBoundingClientRect(), x = e.clientX - r.left;
    let best = real[0]; for (const o of real) if (Math.abs(o.x - x) < Math.abs(best.x - x)) best = o;
    box.classList.add('scrub');
    cur.setAttribute('x1', best.x); cur.setAttribute('x2', best.x);
    dot.setAttribute('cx', best.x); dot.setAttribute('cy', best.y);
    valEl.textContent = state.hidden ? money(0) : fmtIn(best.v, state.currency);
    lblEl.textContent = new Date(best.p.d + 'T00:00').toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
  };
  box.onpointerdown = (e) => { box.setPointerCapture(e.pointerId); move(e); };
  box.onpointermove = (e) => { if (e.buttons || e.pointerType === 'touch') move(e); };
  box.onpointerup = box.onpointercancel = box.onpointerleave = reset;
}

/* ---------------- Accounts ---------------- */
function accountRow(a) {
  const m = TYPES[a.type] || TYPES.bank, liab = m.liability;
  const php = toPHP(+a.balance || 0, a.currency);
  const primary = state.hidden ? moneyRaw(0, a.currency) : (liab ? '−' : '') + fmtIn(+a.balance || 0, a.currency);
  const sub = [a.institution, a.currency !== state.currency && !state.hidden ? '≈ ' + money(php) : ''].filter(Boolean).join(' · ') || m.label;
  return `<button class="row" data-action="edit-account" data-id="${a.id}">
    ${badgeHTML(a)}
    <div class="main"><div class="t">${esc(a.name)}</div><div class="s">${esc(sub)}</div></div>
    <div class="v num ${liab ? 'neg' : ''}">${primary}</div>${ICONS.chev}</button>`;
}
function accountCard(a) {
  const m = TYPES[a.type] || TYPES.bank, liab = m.liability, col = a.color || m.color;
  const bal = state.hidden ? moneyRaw(0, a.currency) : (liab ? '−' : '') + fmtIn(+a.balance || 0, a.currency);
  return `<button class="acard" data-action="edit-account" data-id="${a.id}" style="--c:${col}">
    <div class="acard-top">${badgeHTML(a)}<div class="acard-name">${esc(a.name)}</div></div>
    <div class="acard-sub">${esc(m.label)} · ${a.currency}</div>
    <div class="acard-k">${liab ? 'Owed' : 'Balance'}</div>
    <div class="acard-v num">${bal}</div>
  </button>`;
}
function weekBars() {
  const out = []; const h = state.history;
  for (let i = 6; i >= 0; i--) {
    const d = new Date(Date.now() - i * 864e5), k = dayKey(d);
    let v = null; for (const p of h) { if (p.d <= k) v = p.v; else break; }
    out.push({ k, v, l: d.toLocaleDateString(undefined, { weekday: 'narrow' }), today: i === 0 });
  }
  const vals = out.map(o => o.v).filter(v => v != null), mn = Math.min(...vals), mx = Math.max(...vals), lo = mn - (mx - mn || Math.abs(mx) || 1) * .6, hi = mx;
  return `<div class="week">${out.map((o, i) => `<div class="wk ${o.today ? 'today' : ''}"><i style="--h:${o.v == null ? 6 : Math.max(10, (o.v - lo) / ((hi - lo) || 1) * 100)}%;animation-delay:${i * 50}ms"></i><span>${o.l}</span></div>`).join('')}</div>`;
}
function renderAccounts(anim) {
  const owlBanner = (label, val) => `<div class="mascot-band ${anim ? 'enter' : ''}">${OWL('peek')}
    <div class="mascot-card"><div class="k">${label}</div><div class="v num">${val}</div>
    <button class="hero-eye mini" data-action="toggle-hidden" aria-label="Hide balances">${state.hidden ? ICONS.eyeoff : ICONS.eye}</button></div></div>`;
  if (!state.accounts.length && !state.assets.length) return `${nav('Wallet', addBtn('add-menu'))}<p class="subtitle">Your accounts and everything you own</p>
    <div class="empty ${anim ? 'stagger' : ''}">${OWL('big')}<h3>Your wallet is empty</h3>
    <p>Add GCash, Maya, BDO, BPI and more — plus cars, property or shares. There’s no limit.</p>
    <button class="btn tactile" data-action="add-account">Add account</button><div style="height:12px"></div>
    <button class="btn plain tactile" data-action="add-asset">Add an asset</button></div>`;
  const t = totals();
  const grid = state.acctView !== 'list';
  const groups = Object.keys(TYPES).map(k => ({ k, m: TYPES[k], items: state.accounts.filter(a => a.type === k) })).filter(g => g.items.length);
  const ch = changeOver(7);
  const insight = ch ? (ch.diff >= 0 ? `You’re up <b>${state.hidden ? '••' : money(ch.diff)}</b> ${ch.label}. Nice — keep it going.` : `You’re down <b>${state.hidden ? '••' : money(-ch.diff)}</b> ${ch.label}. A quick review might help.`)
    : `Update balances regularly and Pip will track your trend here.`;
  return `${nav('Wallet', eyeBtn() + ' ' + addBtn('add-menu'))}<p class="subtitle">Your accounts and everything you own</p>
    ${owlBanner('Net worth', money(t.net))}
    <div class="${anim ? 'stagger' : ''}">
    <div class="section duo">
      <div class="card tip"><div class="tip-k">Pip says</div><p>${insight}</p></div>
      <div class="card wkcard"><div class="tip-k muted">This week</div>${weekBars()}</div>
    </div>
    <div class="section block-head"><div><h2>Accounts</h2><p>${state.accounts.length} account${state.accounts.length === 1 ? '' : 's'} · ${t.liab ? '−' + money(t.liab) + ' owed' : 'nothing owed'}</p></div>
      <div class="vt"><button data-action="acct-view" data-v="grid" class="${grid ? 'on' : ''}" aria-label="Cards"><svg viewBox="0 0 24 24" fill="currentColor"><rect x="3" y="3" width="8" height="8" rx="2"/><rect x="13" y="3" width="8" height="8" rx="2"/><rect x="3" y="13" width="8" height="8" rx="2"/><rect x="13" y="13" width="8" height="8" rx="2"/></svg></button><button data-action="acct-view" data-v="list" class="${grid ? '' : 'on'}" aria-label="List"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M4 6h16M4 12h16M4 18h16"/></svg></button></div></div>
    ${grid ? `<div class="section agrid">${state.accounts.map(accountCard).join('')}
      <button class="acard add" data-action="add-account">${ICONS.plus}<span>Add account</span></button></div>`
    : groups.map(g => {
      const sum = g.items.reduce((s, a) => s + toPHP(+a.balance || 0, a.currency), 0);
      return `<div class="section"><div class="section-head"><span>${g.m.label}${g.items.length > 1 ? 's' : ''} · ${g.items.length}</span><span class="num">${g.m.liability ? '−' : ''}${money(sum)}</span></div>
        <div class="card list">${g.items.map(accountRow).join('')}</div></div>`;
    }).join('')}
    ${assetsSection()}
    </div>`;
}

/* ---------------- Assets ---------------- */
function assetRow(a) {
  const m = CATS[a.category] || CATS.other;
  const php = toPHP(+a.value || 0, a.currency);
  const sub = a.include ? (a.currency !== state.currency && !state.hidden ? `${m.label} · ≈ ${money(php)}` : m.label) : `${m.label} · Not in net worth`;
  return `<div class="row ${a.include ? '' : 'excluded'}" data-action="edit-asset" data-id="${a.id}" role="button">
    <span class="ico" style="background:${m.color}">${ICONS[m.icon]}</span>
    <div class="main"><div class="t">${esc(a.name)}</div><div class="s">${esc(sub)}</div></div>
    <div class="v num">${state.hidden ? moneyRaw(0, a.currency) : fmtIn(+a.value || 0, a.currency, { compact: (+a.value || 0) >= 1e5 })}</div>
    <button class="switch ${a.include ? 'on' : ''}" data-action="toggle-include" data-id="${a.id}" aria-label="Include in net worth" aria-pressed="${!!a.include}"></button>
  </div>`;
}
function assetsSection() {
  const t = totals();
  const head = `<div class="section block-head"><div><h2>Other assets</h2><p>${state.assets.length ? `${money(t.assets)} counted${t.excludedCount ? ` · ${money(t.excluded)} not counted` : ''}` : 'Cars, property, stocks, business stakes…'}</p></div>
    <button class="mini-add" data-action="add-asset" aria-label="Add asset">${ICONS.plus}</button></div>`;
  if (!state.assets.length) return `${head}<div class="section"><button class="asset-empty" data-action="add-asset">
    <span class="ae-icons">${['home', 'car', 'stocks', 'briefcase'].map((k, i) => `<span class="ico" style="background:${Object.values(CATS)[i].color}">${ICONS[k]}</span>`).join('')}</span>
    <b>Add a car, property or shares</b><small>Choose whether each one counts toward your net worth.</small></button></div>`;
  return `${head}<div class="section"><div class="card list">${state.assets.slice().sort((a, b) => toPHP(+b.value || 0, b.currency) - toPHP(+a.value || 0, a.currency)).map(assetRow).join('')}</div>
    <div class="section-foot">Flip the switch to include or exclude an asset from your net worth.</div></div>`;
}

/* ---------------- Settings ---------------- */
function renderSettings(anim) {
  const sw = (on, action) => `<button class="switch ${on ? 'on' : ''}" data-action="${action}"></button>`;
  return `${nav('Settings')}
    <div class="${anim ? 'stagger' : ''}">
    <div class="section"><div class="section-head"><span>Currency</span></div><div class="card">
      <div class="set-row static"><span class="ico" style="background:#30B94D">${ICONS.globe}</span><span class="lbl">Display in</span>${segHTML('currency', [['PHP', '₱ PHP'], ['USD', '$ USD']], state.currency, 'in-form')}</div>
      <div class="set-row static"><span class="ico" style="background:#0A84FF">${ICONS.swap}</span><span class="lbl">1 USD =</span><span class="val">₱</span><input class="rate num" id="rate" inputmode="decimal" value="${state.usdRate}" aria-label="Pesos per US dollar"></div>
    </div><div class="section-foot">Set the exchange rate yourself — Worth never connects to the internet, so it can’t fetch live rates.</div></div>

    <div class="section"><div class="section-head"><span>Privacy</span></div><div class="card">
      <div class="set-row static"><span class="ico" style="background:#5E5CE6">${ICONS.eyeoff}</span><span class="lbl">Hide balances</span>${sw(state.hidden, 'toggle-hidden')}</div>
      <div class="set-row static"><span class="ico" style="background:#34C759">${ICONS.lock}</span><span class="lbl">Stored on this device only</span></div>
    </div><div class="section-foot">No accounts, no servers, no analytics. The app is blocked from making any network request.</div></div>

    <div class="section"><div class="section-head"><span>Data</span></div><div class="card">
      <button class="set-row" data-action="export"><span class="ico" style="background:#0A84FF">${ICONS.download}</span><span class="lbl">Export Backup</span>${ICONS.chev}</button>
      <button class="set-row" data-action="import"><span class="ico" style="background:#FF9F0A">${ICONS.upload}</span><span class="lbl">Restore from Backup</span>${ICONS.chev}</button>
      <button class="set-row red" data-action="erase"><span class="ico" style="background:#FF453A">${ICONS.trash}</span><span class="lbl">Erase All Data</span></button>
    </div><div class="section-foot">Back up regularly. If you delete the app from your Home Screen, its data is deleted too.</div></div>

    <div class="section-foot" style="text-align:center;padding:24px 16px">Worth 1.0 · ${state.accounts.length} accounts · ${state.assets.length} assets</div>
    </div>`;
}

/* ---------------- Sheet ---------------- */
let sheetCtx = null;
function openSheet(html, ctx) {
  sheetCtx = ctx || {};
  $('#sheet').style.setProperty('--accent', (TABS.find(t => t.id === current) || TABS[0]).color);
  $('#sheetBody').innerHTML = html;
  $('#sheetBody').scrollTop = 0;
  $('#sheet').style.transform = '';
  document.body.classList.add('sheet-open');
  $('#sheetBody').querySelectorAll('.seg').forEach(placeThumb);
  sheetCtx.mount?.($('#sheetBody'));
}
function closeSheet() {
  document.body.classList.remove('sheet-open');
  $('#sheet').style.transform = '';
  document.activeElement?.blur?.();
  sheetCtx = null;
}
// drag to dismiss
(() => {
  let y0 = null, dy = 0, t0 = 0;
  const sheet = () => $('#sheet');
  document.addEventListener('pointerdown', (e) => {
    if (!document.body.classList.contains('sheet-open')) return;
    if (!e.target.closest('.grabber-zone, .sheet-nav, .form-top') || e.target.closest('button')) return;
    y0 = e.clientY; dy = 0; t0 = performance.now(); sheet().classList.add('dragging');
  });
  document.addEventListener('pointermove', (e) => {
    if (y0 == null) return;
    dy = Math.max(0, e.clientY - y0);
    const eased = dy;
    sheet().style.transform = `translateY(${eased}px)`;
    const p = Math.min(1, dy / 500);
    $('#backdrop').style.opacity = String(1 - p);
  });
  const end = () => {
    if (y0 == null) return;
    sheet().classList.remove('dragging'); $('#backdrop').style.opacity = '';
    const v = dy / Math.max(1, performance.now() - t0);
    if (dy > 140 || v > .6) closeSheet(); else sheet().style.transform = '';
    y0 = null;
  };
  document.addEventListener('pointerup', end); document.addEventListener('pointercancel', end);
})();

const CLOSE_ICO = I('<path d="M6 6l12 12M18 6L6 18"/>', 'stroke-width="2.6"');
const sheetNav = (title, saveLabel = 'Save') => `<div class="sheet-nav form-top"><button class="circle-btn" data-action="close-sheet" aria-label="Close">${CLOSE_ICO}</button><span class="ttl">${title}</span><button class="pill-btn" data-action="save-sheet" id="saveBtn">${saveLabel}</button></div>`;
const formTop = (title) => `<div class="form-top"><button class="circle-btn" data-action="close-sheet" aria-label="Close">${CLOSE_ICO}</button><span class="ttl">${title}</span><span class="circle-spacer"></span></div>`;
const saveBar = (label) => `<div class="save-bar"><button class="btn tactile block" data-action="save-sheet">${label}</button></div>`;
function chipsHTML(map, sel) {
  return `<div class="chips" data-chips>${Object.entries(map).map(([k, m]) => `<button type="button" class="chip ${k === sel ? 'sel' : ''}" data-val="${k}"><span class="ci" style="background:${m.color}">${ICONS[m.icon]}</span>${m.label}</button>`).join('')}</div>`;
}
function fmtTyping(str) {
  let s = String(str).replace(/[^0-9.]/g, '');
  const i = s.indexOf('.'); if (i >= 0) s = s.slice(0, i + 1) + s.slice(i + 1).replace(/\./g, '').slice(0, 2);
  let [int, dec] = s.split('.'); int = (int || '').replace(/^0+(?=\d)/, '');
  int = int.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return dec !== undefined ? `${int || '0'}.${dec}` : int;
}
const numForInput = (n) => n ? fmtTyping(String(Math.round(n * 100) / 100)) : '';

function wireForm(root, kind) {
  const amt = root.querySelector('#f-amt');
  const ctx = document.createElement('canvas').getContext('2d');
  const fit = () => {
    if (amt.closest('.f-box')) return;
    const txt = amt.value || amt.placeholder;
    amt.style.fontSize = txt.length > 12 ? '34px' : '';
    const cs = getComputedStyle(amt); ctx.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    amt.style.width = Math.ceil(ctx.measureText(txt).width + 6) + 'px';
  };
  amt.addEventListener('input', () => { amt.value = fmtTyping(amt.value); fit(); });
  fit();
  root.querySelector('[data-chips]').addEventListener('click', (e) => {
    const c = e.target.closest('.chip'); if (!c) return;
    root.querySelectorAll('.chip').forEach(x => x.classList.toggle('sel', x === c));
    const k = c.dataset.val;
    root.querySelector('#f-name').placeholder = NAME_HINTS[k] || 'Name';
    if (kind === 'account') {
      const liab = TYPES[k].liability;
      root.querySelector('#amtCap').textContent = liab ? 'Amount Owed' : 'Current Balance';
    }
  });
  root.querySelector('.seg').addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    root.querySelectorAll('.seg button').forEach(x => x.classList.toggle('on', x === b));
    placeThumb(root.querySelector('.seg'));
    root.querySelector('#amtSym').textContent = SYM[b.dataset.val];
  });
  const inc = root.querySelector('#f-include');
  inc?.addEventListener('click', () => inc.classList.toggle('on'));
}
function readForm(root) {
  return {
    name: root.querySelector('#f-name').value.trim(),
    type: root.querySelector('.chip.sel')?.dataset.val,
    currency: root.querySelector('.seg button.on')?.dataset.val || 'PHP',
    amount: parseAmt(root.querySelector('#f-amt').value),
    institution: root.querySelector('#f-inst')?.value.trim() || '',
    notes: root.querySelector('#f-notes')?.value.trim() || '',
    include: root.querySelector('#f-include')?.classList.contains('on'),
  };
}

function templatePicker() {
  const groups = [...new Set(TEMPLATES.map(t => t.group))];
  openSheet(`<div class="sheet-nav"><button class="nav-btn" data-action="close-sheet">Cancel</button><span class="ttl">Add Account</span><span style="width:60px"></span></div>
    <div class="search"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg><input id="tplSearch" placeholder="Search banks, e-wallets, cards" autocomplete="off"></div>
    <div class="section" style="margin-top:12px"><div class="card list">
      <button class="row" data-action="pick-template" data-i="-1"><span class="ico" style="background:var(--tint)">${ICONS.plus}</span><div class="main"><div class="t">Custom Account</div><div class="s">Any bank, wallet, card or loan</div></div>${ICONS.chev}</button>
    </div></div>
    ${groups.map(g => `<div class="section tpl-group"><div class="section-head"><span>${g}</span></div><div class="tpl-grid">
      ${TEMPLATES.map((t, i) => t.group !== g ? '' : `<button class="tpl" data-action="pick-template" data-i="${i}" data-q="${esc((t.name + ' ' + t.inst + ' ' + TYPES[t.type].label).toLowerCase())}">${badgeHTML(t)}<span>${esc(t.name)}</span></button>`).join('')}
    </div></div>`).join('')}
    <div class="empty tpl-none" hidden><p>No matches — use <b>Custom Account</b>.</p></div>`, {
    mount: (root) => {
      const q = root.querySelector('#tplSearch');
      q.addEventListener('input', () => {
        const v = q.value.trim().toLowerCase(); let any = false;
        root.querySelectorAll('.tpl').forEach(b => { const ok = !v || b.dataset.q.includes(v); b.hidden = !ok; any ||= ok; });
        root.querySelectorAll('.tpl-group').forEach(s => s.hidden = ![...s.querySelectorAll('.tpl')].some(b => !b.hidden));
        root.querySelector('.tpl-none').hidden = any;
      });
    },
  });
}

function previewCard(kind) {
  return `<div class="pv-wrap"><div class="acard pv" id="pv">
    <div class="acard-top"><span id="pvIco"></span><div class="acard-name" id="pvName"></div><span class="pv-tag" id="pvTag"></span></div>
    <div class="acard-sub" id="pvSub"></div>
    <div class="acard-k" id="pvK">${kind === 'asset' ? 'Value' : 'Balance'}</div>
    <div class="acard-v num" id="pvV"></div>
  </div></div>`;
}
function wirePreview(root, kind, base) {
  const upd = () => {
    const f = readForm(root);
    const pv = root.querySelector('#pv');
    let color, ico, tag, sub;
    if (kind === 'account') {
      const m = TYPES[f.type] || TYPES.bank;
      const branded = base.logo || base.badge;
      color = (branded && base.color) || m.color;
      ico = badgeHTML({ ...base, type: f.type, logo: branded ? base.logo : null, badge: branded ? base.badge : null });
      tag = m.label; sub = (f.institution || (m.liability ? 'Money you owe' : 'Your money')) + ' · ' + f.currency;
      root.querySelector('#pvK').textContent = m.liability ? 'Owed' : 'Balance';
    } else {
      const m = CATS[f.type] || CATS.other;
      color = m.color; ico = `<span class="ico" style="background:${m.color}">${ICONS[m.icon]}</span>`;
      tag = f.include ? 'In net worth' : 'Not counted'; sub = m.label + ' · ' + f.currency;
    }
    pv.style.setProperty('--c', color);
    root.querySelector('#pvIco').innerHTML = ico;
    root.querySelector('#pvName').textContent = f.name || (kind === 'asset' ? 'Asset preview' : 'Account preview');
    root.querySelector('#pvTag').textContent = tag;
    root.querySelector('#pvSub').textContent = sub;
    root.querySelector('#pvV').textContent = fmtIn(f.amount, f.currency);
  };
  root.addEventListener('input', upd);
  root.addEventListener('click', () => requestAnimationFrame(upd));
  upd();
}
const curSeg = (cur) => segHTML('cur', [['PHP', '₱  PHP'], ['USD', '$  USD']], cur, 'in-form pills');

function accountForm(acc, preset) {
  const a = acc || { type: preset?.type || 'bank', currency: state.currency, balance: 0, name: preset?.name || '', institution: preset?.inst || '', color: preset?.color, badge: preset?.badge, logo: preset?.logo };
  const liab = TYPES[a.type]?.liability;
  openSheet(`${formTop(acc ? 'Edit Account' : 'New Account')}
    ${previewCard('account')}
    <div class="form">
      <div class="f-label">Account type</div>
      ${chipsHTML(TYPES, a.type).replace('class="chips"', 'class="chips pills"')}
      <div class="f-label">Account name</div>
      <div class="f-box"><input id="f-name" placeholder="${NAME_HINTS[a.type]}" value="${esc(a.name)}" autocomplete="off" maxlength="60"></div>
      <div class="f-label">Bank or provider <i>optional</i></div>
      <div class="f-box"><input id="f-inst" placeholder="e.g. BDO, GCash" value="${esc(a.institution)}" autocomplete="off" maxlength="60"></div>
      <div class="f-label">Currency</div>
      ${curSeg(a.currency)}
      <div class="f-label" id="amtCap">${liab ? 'Amount owed' : 'Current balance'}</div>
      <div class="f-box amt"><span class="sym" id="amtSym">${SYM[a.currency]}</span><input id="f-amt" inputmode="decimal" placeholder="0.00" value="${numForInput(+a.balance)}" autocomplete="off"></div>
      <p class="f-hint">Update this anytime — or use <b>Update balances</b> from the + menu to edit all accounts at once.</p>
      ${acc ? `<button class="btn danger tactile block" data-action="delete-account" data-id="${acc.id}">Delete account</button>` : ''}
    </div>
    ${saveBar(acc ? 'Save changes' : 'Add account')}
  `, {
    mount: (root) => { wireForm(root, 'account'); wirePreview(root, 'account', a); },
    save: (root) => {
      const f = readForm(root);
      if (!f.name) { root.querySelector('#f-name').focus(); toast('Give the account a name'); return false; }
      const rec = { id: acc?.id || uid(), name: f.name, type: f.type, currency: f.currency, balance: f.amount, institution: f.institution, color: a.color, badge: a.badge, logo: a.logo || null, createdAt: acc?.createdAt || Date.now(), updatedAt: Date.now() };
      if (acc) Object.assign(acc, rec); else { state.accounts.push(rec); setTimeout(cheer, 350); }
      toast(acc ? 'Account updated' : 'Account added');
      return true;
    },
  });
}
function assetForm(asset) {
  const a = asset || { category: 'property', currency: state.currency, value: 0, name: '', include: true, notes: '' };
  openSheet(`${formTop(asset ? 'Edit Asset' : 'New Asset')}
    ${previewCard('asset')}
    <div class="form">
      <div class="f-label">Category</div>
      ${chipsHTML(CATS, a.category).replace('class="chips"', 'class="chips pills"')}
      <div class="f-label">Name</div>
      <div class="f-box"><input id="f-name" placeholder="${NAME_HINTS[a.category] || 'Name'}" value="${esc(a.name)}" autocomplete="off" maxlength="80"></div>
      <div class="f-label">Currency</div>
      ${curSeg(a.currency)}
      <div class="f-label">Estimated value</div>
      <div class="f-box amt"><span class="sym" id="amtSym">${SYM[a.currency]}</span><input id="f-amt" inputmode="decimal" placeholder="0.00" value="${numForInput(+a.value)}" autocomplete="off"></div>
      <div class="f-box toggle-box"><div><b>Count in net worth</b><small>Turn off for things you’d never sell, or values you’re unsure of.</small></div><button type="button" class="switch ${a.include ? 'on' : ''}" id="f-include" aria-label="Count in net worth"></button></div>
      <div class="f-label">Notes <i>optional</i></div>
      <div class="f-box"><textarea id="f-notes" placeholder="Plate no., title, ticker & shares, % ownership…" maxlength="500">${esc(a.notes)}</textarea></div>
      ${asset ? `<button class="btn danger tactile block" data-action="delete-asset" data-id="${asset.id}">Delete asset</button>` : ''}
    </div>
    ${saveBar(asset ? 'Save changes' : 'Add asset')}
  `, {
    mount: (root) => { wireForm(root, 'asset'); wirePreview(root, 'asset', a); },
    save: (root) => {
      const f = readForm(root);
      if (!f.name) { root.querySelector('#f-name').focus(); toast('Give the asset a name'); return false; }
      const rec = { id: asset?.id || uid(), name: f.name, category: f.type, currency: f.currency, value: f.amount, include: !!f.include, notes: f.notes, createdAt: asset?.createdAt || Date.now(), updatedAt: Date.now() };
      if (asset) Object.assign(asset, rec); else { state.assets.push(rec); setTimeout(cheer, 350); }
      toast(asset ? 'Asset updated' : 'Asset added');
      return true;
    },
  });
}
function addMenu() {
  openSheet(`<div class="sheet-nav"><span></span><span class="ttl">Add</span><button class="nav-btn" data-action="close-sheet">Close</button></div>
    <div class="section"><div class="card list">
      <button class="row" data-action="add-account"><span class="ico" style="background:#0A84FF">${ICONS.bank}</span><div class="main"><div class="t">Account</div><div class="s">Bank, e-wallet, cash, credit card, loan</div></div>${ICONS.chev}</button>
      <button class="row" data-action="add-asset"><span class="ico" style="background:#FF9F0A">${ICONS.assets}</span><div class="main"><div class="t">Asset</div><div class="s">Car, property, stocks, business, crypto…</div></div>${ICONS.chev}</button>
    </div></div>`);
}

function toggleMenu(force) {
  const open = force ?? !document.body.classList.contains('menu-open');
  document.body.classList.toggle('menu-open', open);
}
function quickUpdate() {
  if (!state.accounts.length) { toast('Add an account first'); return; }
  openSheet(`${sheetNav('Update Balances', 'Save')}
    <p class="hint" style="padding:0 20px 4px">Type today’s balance for each account. Unchanged ones stay as they are.</p>
    <div class="section" style="margin-top:8px"><div class="card list">
      ${state.accounts.map(a => `<label class="row qu"><span>${badgeHTML(a)}</span>
        <div class="main"><div class="t">${esc(a.name)}</div><div class="s">${TYPES[a.type]?.liability ? 'Owed' : 'Balance'} · ${a.currency}</div></div>
        <span class="qu-sym">${SYM[a.currency]}</span><input class="qu-in num" data-id="${a.id}" inputmode="decimal" value="${numForInput(+a.balance)}" placeholder="0"></label>`).join('')}
    </div></div>`, {
    mount: (root) => root.querySelectorAll('.qu-in').forEach(i => i.addEventListener('input', () => { i.value = fmtTyping(i.value); })),
    save: (root) => {
      let n = 0;
      root.querySelectorAll('.qu-in').forEach(i => {
        const a = state.accounts.find(x => x.id === i.dataset.id), v = parseAmt(i.value);
        if (a && v !== +a.balance) { a.balance = v; a.updatedAt = Date.now(); n++; }
      });
      toast(n ? `Updated ${n} balance${n > 1 ? 's' : ''}` : 'No changes');
      if (n) setTimeout(cheer, 350);
      return true;
    },
  });
}

/* ---------------- Actions ---------------- */
function commit() { save(); renderAll(); }
function swapSheet(fn) {
  if (document.body.classList.contains('sheet-open')) { closeSheet(); setTimeout(fn, 280); } else fn();
}
const actions = {
  'add-menu': () => toggleMenu(),
  'menu-close': () => toggleMenu(false),
  'quick-update': () => swapSheet(() => quickUpdate()),
  'add-account': () => swapSheet(() => templatePicker()),
  'pick-template': (el) => { const t = TEMPLATES[+el.dataset.i]; swapSheet(() => accountForm(null, t)); },
  'add-asset': () => swapSheet(() => assetForm()),
  'edit-account': (el) => { const a = state.accounts.find(x => x.id === el.dataset.id); if (a) swapSheet(() => accountForm(a)); },
  'edit-asset': (el) => { const a = state.assets.find(x => x.id === el.dataset.id); if (a) swapSheet(() => assetForm(a)); },
  'close-sheet': () => closeSheet(),
  'acct-view': (el) => { state.acctView = el.dataset.v; animate.add('accounts'); commit(); },
  'save-sheet': () => { if (sheetCtx?.save && sheetCtx.save($('#sheetBody')) !== false) { closeSheet(); commit(); } },
  'delete-account': (el) => {
    const a = state.accounts.find(x => x.id === el.dataset.id);
    if (a && confirm(`Delete “${a.name}”? This can’t be undone.`)) { state.accounts = state.accounts.filter(x => x !== a); closeSheet(); commit(); toast('Account deleted'); }
  },
  'delete-asset': (el) => {
    const a = state.assets.find(x => x.id === el.dataset.id);
    if (a && confirm(`Delete “${a.name}”? This can’t be undone.`)) { state.assets = state.assets.filter(x => x !== a); closeSheet(); commit(); toast('Asset deleted'); }
  },
  'toggle-include': (el) => {
    const a = state.assets.find(x => x.id === el.dataset.id); if (!a) return;
    a.include = !a.include;
    el.classList.toggle('on', a.include);
    // let the switch animate before re-rendering the list
    setTimeout(() => { commit(); toast(a.include ? 'Counted in net worth' : 'Excluded from net worth'); }, 260);
  },
  'toggle-hidden': () => { state.hidden = !state.hidden; commit(); },
  'dismiss-install': () => { state.installDismissed = true; commit(); },
  export: () => exportData(),
  import: () => importData(),
  erase: () => {
    if (!confirm('Erase all accounts, assets and history from this device? This can’t be undone.')) return;
    state = Object.assign(defaults(), { currency: state.currency, usdRate: state.usdRate, installDismissed: state.installDismissed });
    shownNet = null; commit(); toast('All data erased');
  },
};
document.addEventListener('click', (e) => {
  const tab = e.target.closest('[data-tab]'); if (tab) return setTab(tab.dataset.tab);
  if (e.target.id === 'backdrop') return closeSheet();
  const seg = e.target.closest('.view .seg button');
  if (seg) {
    const g = seg.closest('.seg').dataset.seg, v = seg.dataset.val;
    seg.closest('.seg').querySelectorAll('button').forEach(b => b.classList.toggle('on', b === seg)); placeThumb(seg.closest('.seg'));
    if (g === 'range') { range = v; drawChart(true); }
    if (g === 'currency') { state.currency = v; shownNet = null; animate.add('overview'); setTimeout(commit, 220); }
    return;
  }
  const el = e.target.closest('[data-action]');
  if (el && actions[el.dataset.action]) {
    e.stopPropagation();
    if (el.closest('#popMenu')) toggleMenu(false);
    actions[el.dataset.action](el);
  }
});
document.addEventListener('change', (e) => {
  if (e.target.id === 'rate') {
    const r = parseAmt(e.target.value);
    if (r > 0) { state.usdRate = r; commit(); toast(`1 USD = ₱${r}`); } else e.target.value = state.usdRate;
  }
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeSheet();
  if (e.key === 'Enter' && e.target.matches('#sheetBody input')) { e.preventDefault(); actions['save-sheet'](); }
  if (e.key === 'Enter' && e.target.id === 'rate') e.target.blur();
});

/* ---------------- Backup ---------------- */
async function exportData() {
  const json = JSON.stringify({ app: 'worth', exportedAt: new Date().toISOString(), ...state }, null, 2);
  const name = `worth-backup-${dayKey()}.json`;
  const file = new File([json], name, { type: 'application/json' });
  try {
    if (navigator.canShare?.({ files: [file] })) { await navigator.share({ files: [file], title: 'Worth backup' }); return; }
  } catch (err) { if (err?.name === 'AbortError') return; }
  const url = URL.createObjectURL(file);
  const a = Object.assign(document.createElement('a'), { href: url, download: name });
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000);
  toast('Backup saved');
}
function importData() {
  const inp = Object.assign(document.createElement('input'), { type: 'file', accept: 'application/json,.json' });
  inp.onchange = () => {
    const f = inp.files?.[0]; if (!f) return;
    const r = new FileReader();
    r.onload = () => {
      try {
        const d = JSON.parse(r.result);
        if (!Array.isArray(d.accounts) || !Array.isArray(d.assets)) throw new Error('bad');
        if (!confirm(`Replace current data with this backup (${d.accounts.length} accounts, ${d.assets.length} assets)?`)) return;
        const keep = ['version', 'currency', 'usdRate', 'hidden', 'acctView', 'accounts', 'assets', 'history', 'installDismissed'];
        state = Object.assign(defaults(), Object.fromEntries(keep.filter(k => k in d).map(k => [k, d[k]])));
        shownNet = null; animate.add(current); commit(); toast('Backup restored');
      } catch { toast('That file isn’t a Worth backup'); }
    };
    r.readAsText(f);
  };
  inp.click();
}

/* ---------------- Boot ---------------- */
buildShell();
snapshot();
renderAll();
applyTabs();
let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => drawChart(false), 150); });
navigator.storage?.persist?.().catch(() => {});
if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(() => {});
