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
  building: I('<path d="M4 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16M16 9h3a1 1 0 0 1 1 1v11M2 21h20M8 7h4M8 11h4M8 15h4"/>'),
  spend: I('<path d="M6 2h12v20l-3-2-3 2-3-2-3 2z"/><path d="M9 7h6M9 11h6M9 15h3"/>'),
  food: I('<path d="M7 2v8a2 2 0 0 0 4 0V2M9 10v12M17 2c-2 0-3 2-3 6s1 5 3 5v9"/>'),
  bolt: I('<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>'),
  bag: I('<path d="M5 8h14l-1 13H6z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>'),
  heart: I('<path d="M20.8 5.6a5.5 5.5 0 0 0-7.8 0L12 6.6l-1-1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 22l7.8-7.6 1-1a5.5 5.5 0 0 0 0-7.8z"/>'),
  film: I('<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M7 3v18M17 3v18M3 8h4M3 16h4M17 8h4M17 16h4"/>'),
  gift: I('<rect x="3" y="8" width="18" height="5" rx="1"/><path d="M5 13v8h14v-8M12 8v13M12 8S10 3 7.5 4 9 8 12 8zm0 0s2-5 4.5-4S15 8 12 8z"/>'),
  users: I('<circle cx="9" cy="8" r="3.5"/><path d="M2 20c0-3.5 3-6 7-6s7 2.5 7 6M16 4.5a3.5 3.5 0 0 1 0 7M18 14c2.4.6 4 2.8 4 6"/>'),
  minus: I('<path d="M5 12h14"/>', 'stroke-width="2.4"'),
  arrowup: I('<path d="M12 19V5M5 12l7-7 7 7"/>', 'stroke-width="2.2"'),
  arrowdown: I('<path d="M12 5v14M5 12l7 7 7-7"/>', 'stroke-width="2.2"'),
  chevL: I('<path d="M15 5l-7 7 7 7"/>', 'stroke-width="2.4"'),
  chevR: I('<path d="M9 5l7 7-7 7"/>', 'stroke-width="2.4"'),
  handcoin: I('<circle cx="15" cy="7" r="3.5"/><path d="M2 15h4l4 2h5a1.5 1.5 0 0 0 0-3h-3M6 21l3-2h7l5-4a1.6 1.6 0 0 0-2.2-2.3L15 15"/>'),
  share: I('<path d="M12 3v13M7 8l5-5 5 5"/><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/>'),
};

const TYPES = {
  bank:       { label: 'Bank',        color: '#1D5541', icon: 'bank' },
  ewallet:    { label: 'E-Wallet',    color: '#2F7A5B', icon: 'wallet' },
  cash:       { label: 'Cash',        color: '#3D8B66', icon: 'cash' },
  investment: { label: 'Investment',  color: '#4E7D66', icon: 'trend' },
  credit:     { label: 'Credit Card', color: '#A4553F', icon: 'card', liability: true },
  loan:       { label: 'Loan',        color: '#B07A3E', icon: 'loan', liability: true },
};
const CATS = {
  property:    { label: 'Property',        color: '#1D5541', icon: 'home' },
  vehicle:     { label: 'Vehicle',         color: '#2F7A5B', icon: 'car' },
  stocks:      { label: 'Stocks',          color: '#3D8B66', icon: 'stocks' },
  company:     { label: 'Company (Owner)', color: '#163F30', icon: 'building' },
  business:    { label: 'Business Stake',  color: '#4E7D66', icon: 'briefcase' },
  crypto:      { label: 'Crypto',          color: '#6F8F4E', icon: 'coin' },
  collectible: { label: 'Collectible',     color: '#5E7F70', icon: 'gem' },
  receivable:  { label: 'Receivable',      color: '#3F6F5A', icon: 'handcoin' },
  other:       { label: 'Other',           color: '#7C9486', icon: 'box' },
};
const XCATS = {
  food:      { label: 'Food & Drinks', icon: 'food' },
  transport: { label: 'Transport',     icon: 'car' },
  bills:     { label: 'Bills',         icon: 'bolt' },
  shopping:  { label: 'Shopping',      icon: 'bag' },
  health:    { label: 'Health',        icon: 'heart' },
  fun:       { label: 'Leisure',       icon: 'film' },
  family:    { label: 'Family',        icon: 'users' },
  other:     { label: 'Other',         icon: 'box' },
};
const ICATS = {
  salary:     { label: 'Salary',     icon: 'briefcase' },
  business:   { label: 'Business',   icon: 'building' },
  investment: { label: 'Investment', icon: 'trend' },
  gift:       { label: 'Gift',       icon: 'gift' },
  other:      { label: 'Other',      icon: 'box' },
};
const PASTELS = ['#1D5541', '#3D8B66', '#7DA68C', '#A9C4B2', '#5E7F70', '#C6D6CA', '#2B6E52', '#94AE9F'];
const NAME_HINTS = {
  bank: 'e.g. BDO Savings', ewallet: 'e.g. GCash', cash: 'e.g. Wallet', investment: 'e.g. MP2 Savings',
  credit: 'e.g. BPI Visa', loan: 'e.g. Car Loan',
  property: 'e.g. Condo in Makati', vehicle: 'e.g. Toyota Vios 2021', stocks: 'e.g. Jollibee (JFC) shares',
  business: 'e.g. 20% of ABC Corp.', company: 'e.g. ABC Trading Inc. (your share)', crypto: 'e.g. Bitcoin', collectible: 'e.g. Rolex Submariner', receivable: 'e.g. Loan to a friend, unpaid invoice', other: 'e.g. Equipment',
};

/* ---------------- Account templates ----------------
 * Name + type + a colored initials badge. Colors are approximate; no logos are bundled. */
const T = (name, type, color, badge, group, inst) => ({ name, type, color, badge, group, inst: inst ?? name });
const TEMPLATES = [
  // E-wallets
  T('GCash', 'ewallet', '#0070E0', 'G', 'E-Wallets'),
  T('Maya', 'ewallet', '#111111', 'M', 'E-Wallets'),
  T('ShopeePay', 'ewallet', '#EE4D2D', 'SP', 'E-Wallets'),
  T('GrabPay', 'ewallet', '#00B14F', 'GP', 'E-Wallets'),
  T('Coins.ph', 'ewallet', '#1E63D6', 'C', 'E-Wallets'),
  T('Lazada', 'ewallet', '#0F146D', 'LZ', 'E-Wallets', 'Lazada'),
  T('PalawanPay', 'ewallet', '#0B7A3E', 'PP', 'E-Wallets'),
  T('DiskarTech', 'ewallet', '#E4002B', 'DT', 'E-Wallets', 'RCBC'),
  T('PayPal', 'ewallet', '#003087', 'P', 'E-Wallets'),
  T('Wise', 'ewallet', '#9FE870', 'W', 'E-Wallets'),
  T('Payoneer', 'ewallet', '#FF4800', 'PY', 'E-Wallets'),
  // Digital banks
  T('GoTyme', 'bank', '#00A99D', 'GT', 'Digital Banks'),
  T('MariBank', 'bank', '#F05A28', 'MB', 'Digital Banks'),
  T('Maya Savings', 'bank', '#111111', 'MS', 'Digital Banks', 'Maya Bank'),
  T('Tonik', 'bank', '#6B2BD9', 'T', 'Digital Banks'),
  T('CIMB', 'bank', '#D7141A', 'C', 'Digital Banks'),
  T('UNO Digital', 'bank', '#2E3192', 'U', 'Digital Banks'),
  T('Komo', 'bank', '#7B2D8E', 'K', 'Digital Banks', 'EastWest'),
  T('Netbank', 'bank', '#1D4F9C', 'N', 'Digital Banks'),
  T('OFBank', 'bank', '#E31B23', 'OF', 'Digital Banks', 'Landbank'),
  // Universal & commercial banks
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
  T('AUB', 'bank', '#E41E26', 'AUB', 'Banks', 'Asia United Bank'),
  T('Bank of Commerce', 'bank', '#0D3B66', 'BC', 'Banks'),
  T('Maybank', 'bank', '#FFC72C', 'MY', 'Banks'),
  T('HSBC', 'bank', '#DB0011', 'H', 'Banks'),
  T('Standard Chartered', 'bank', '#0473EA', 'SC', 'Banks'),
  T('Sterling Bank', 'bank', '#F39200', 'SB', 'Banks'),
  T('Veterans Bank', 'bank', '#0B6B3A', 'VB', 'Banks', 'Philippine Veterans Bank'),
  T('DBP', 'bank', '#0033A0', 'DBP', 'Banks', 'Development Bank of the Philippines'),
  T('PBCom', 'bank', '#1F3B73', 'PBC', 'Banks'),
  T('CTBC', 'bank', '#0F7B6C', 'CT', 'Banks'),
  // Savings, government & investments
  T('Pag-IBIG MP2', 'investment', '#0054A6', 'MP2', 'Savings & Investments', 'Pag-IBIG'),
  T('SSS', 'investment', '#0038A8', 'SSS', 'Savings & Investments', 'Social Security System'),
  T('GSIS', 'investment', '#1F4E9C', 'GS', 'Savings & Investments'),
  T('IBKR', 'investment', '#D81222', 'IB', 'Savings & Investments', 'Interactive Brokers'),
  T('COL Financial', 'investment', '#1C3F94', 'COL', 'Savings & Investments'),
  T('BPI Trade', 'investment', '#B11116', 'BT', 'Savings & Investments', 'BPI'),
  T('First Metro Sec', 'investment', '#0047BA', 'FM', 'Savings & Investments'),
  T('Philstocks', 'investment', '#0B5AA6', 'PS', 'Savings & Investments'),
  T('Tiger Brokers', 'investment', '#F7C600', 'TB', 'Savings & Investments'),
  T('Moomoo', 'investment', '#FF6A00', 'MM', 'Savings & Investments'),
  T('eToro', 'investment', '#13C636', 'eT', 'Savings & Investments'),
  T('GInvest', 'investment', '#0070E0', 'GI', 'Savings & Investments', 'GCash'),
  T('Binance', 'investment', '#F0B90B', 'BN', 'Savings & Investments'),
  T('PDAX', 'investment', '#0E1B4D', 'PX', 'Savings & Investments'),
  T('Time Deposit', 'investment', '#4E7D66', 'TD', 'Savings & Investments', ''),
  // Credit cards
  T('BPI Credit Card', 'credit', '#B11116', 'BPI', 'Credit Cards', 'BPI'),
  T('BDO Credit Card', 'credit', '#0033A0', 'BDO', 'Credit Cards', 'BDO'),
  T('Metrobank Credit Card', 'credit', '#0047BA', 'MB', 'Credit Cards', 'Metrobank'),
  T('Security Bank Credit Card', 'credit', '#0098D7', 'SB', 'Credit Cards', 'Security Bank'),
  T('RCBC Credit Card', 'credit', '#0B5AA6', 'R', 'Credit Cards', 'RCBC'),
  T('UnionBank Credit Card', 'credit', '#F26722', 'UB', 'Credit Cards', 'UnionBank'),
  T('EastWest Credit Card', 'credit', '#6E2A8D', 'EW', 'Credit Cards', 'EastWest'),
  T('HSBC Credit Card', 'credit', '#DB0011', 'H', 'Credit Cards', 'HSBC'),
  T('AUB Credit Card', 'credit', '#E41E26', 'AUB', 'Credit Cards', 'AUB'),
  T('GCredit', 'credit', '#0070E0', 'GC', 'Credit Cards', 'GCash'),
  T('Maya Credit', 'credit', '#111111', 'MC', 'Credit Cards', 'Maya'),
  // Loans & pay later
  T('SPayLater', 'credit', '#EE4D2D', 'SPL', 'Loans & Pay Later', 'Shopee'),
  T('Atome', 'loan', '#F0C808', 'A', 'Loans & Pay Later'),
  T('BillEase', 'loan', '#2B59C3', 'BE', 'Loans & Pay Later'),
  T('Home Credit', 'loan', '#E11B22', 'HC', 'Loans & Pay Later'),
  T('Tala', 'loan', '#FF6B3D', 'TL', 'Loans & Pay Later'),
  T('Cashalo', 'loan', '#FDB913', 'CL', 'Loans & Pay Later'),
  T('JuanHand', 'loan', '#7C3AED', 'JH', 'Loans & Pay Later'),
  T('Pag-IBIG Housing Loan', 'loan', '#0054A6', 'HL', 'Loans & Pay Later', 'Pag-IBIG'),
  T('SSS Salary Loan', 'loan', '#0038A8', 'SL', 'Loans & Pay Later', 'SSS'),
  T('Car Loan', 'loan', '#B07A3E', null, 'Loans & Pay Later', ''),
  T('Personal Loan', 'loan', '#B07A3E', null, 'Loans & Pay Later', ''),
  // Other
  T('Cash on Hand', 'cash', '#3D8B66', null, 'Other', ''),
  T('Savings Jar', 'cash', '#2F7A5B', null, 'Other', ''),
];
const LOGO_FOR = { 'GCash': 'gcash', 'GInvest': 'gcash', 'GCredit': 'gcash', 'GoTyme': 'gotyme', 'MariBank': 'maribank', 'Tonik': 'tonik', 'CIMB': 'cimb', 'ShopeePay': 'shopee', 'SPayLater': 'shopee', 'GrabPay': 'grab', 'PayPal': 'paypal', 'BDO': 'bdo', 'BDO Credit Card': 'bdo', 'BPI': 'bpi', 'BPI Credit Card': 'bpi', 'BPI Trade': 'bpitrade', 'Metrobank': 'metrobank', 'Metrobank Credit Card': 'metrobank', 'Landbank': 'landbank', 'PNB': 'pnb', 'RCBC': 'rcbc', 'RCBC Credit Card': 'rcbc', 'China Bank': 'chinabank', 'Atome': 'atome', 'BillEase': 'billease', 'Home Credit': 'homecredit', 'IBKR': 'ibkr', 'Security Bank': 'securitybank', 'Security Bank Credit Card': 'securitybank', 'Bank of Commerce': 'bankcom', 'HSBC': 'hsbc', 'HSBC Credit Card': 'hsbc', 'Sterling Bank': 'sterling', 'Veterans Bank': 'veterans', 'DBP': 'dbp', 'Standard Chartered': 'stanchart', 'Komo': 'komo', 'Netbank': 'netbank', 'OFBank': 'ofbank', 'Wise': 'wise', 'Payoneer': 'payoneer', 'Lazada': 'lazada', 'PalawanPay': 'palawanpay', 'DiskarTech': 'diskartech', 'SSS': 'sss', 'SSS Salary Loan': 'sss', 'Binance': 'binance', 'PDAX': 'pdax', 'Tiger Brokers': 'tiger', 'eToro': 'etoro', 'Tala': 'tala', 'Cashalo': 'cashalo', 'JuanHand': 'juanhand' };
TEMPLATES.forEach(t => { t.logo = LOGO_FOR[t.name] || null; });
TEMPLATES.forEach(t => { if (/^Maya/.test(t.name)) { t.color = '#0B0B0B'; t.fg = '#00D17F'; t.badge = 'm'; } });
const badgeHTML = (a) => {
  if (a.logo) return `<span class="ico logo"><img src="icons/brands/${encodeURIComponent(a.logo)}.png" alt="" draggable="false"></span>`;
  const m = TYPES[a.type] || TYPES.bank;
  if (a.badge) {
    const fs = a.badge.length >= 3 ? 10 : a.badge.length === 2 ? 13 : 17;
    return `<span class="ico badge ${a.fg ? 'fgm' : ''}" style="background:${a.color || m.color};color:${a.fg || '#fff'};font-size:${fs}px">${esc(a.badge)}</span>`;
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
  tx: [],
  version: 1, theme: 'auto', name: '', currency: 'PHP', usdRate: 58, hidden: false, acctView: 'grid', accounts: [], assets: [], history: [], installDismissed: false,
});
function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return defaults();
    const s = Object.assign(defaults(), JSON.parse(raw));
    if (!Array.isArray(s.accounts)) s.accounts = [];
    if (!Array.isArray(s.assets)) s.assets = [];
    if (!Array.isArray(s.history)) s.history = [];
    if (!Array.isArray(s.tx)) s.tx = [];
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
const centsHTML = (str) => { const m = str.match(/^(.*?)([.,]\d{2})$/); return m ? `${esc(m[1])}<small class="cents">${m[2]}</small>` : esc(str); };
const moneyHTML = (php, opts) => state.hidden ? esc(money(php)) : centsHTML(money(php, opts));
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
  { id: 'spend', label: 'Spend', color: '#1F5C45', render: renderSpend },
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
      ${[['add-income', 'plus', 'Add income', 'Salary, sales, gifts', '#3D8B66'],
         ['add-account', 'bank', 'Add account', 'GCash, banks, cards, loans', '#1D5541'],
         ['add-asset', 'assets', 'Add asset', 'Car, property, stocks, business', '#2F7A5B'],
         ['quick-update', 'swap', 'Update balances', 'Edit every balance at once', '#4C9A74'],
         ['add-expense', 'minus', 'Add expense', 'Log what you spent', '#8A4A35']]
        .map(([a, ic, t, sub, c], i) => `<button class="pm-item" data-action="${a}" style="--c:${c};--i:${i}"><span class="pm-ico">${ICONS[ic]}</span><span><b>${t}</b><small>${sub}</small></span></button>`).join('')}
    </div>`);
  const tabBtn = t => `<button class="tab" data-tab="${t.id}" style="--c:${t.color}"><span class="tab-ico">${ICONS[t.id]}</span><span>${t.label}</span></button>`;
  $('#tabbar').innerHTML = `<span class="tab-ind" id="tabInd"></span>` + TABS.slice(0, 2).map(tabBtn).join('')
    + `<button class="tab tab-add" data-action="add-menu" aria-label="Add"><span class="add-orb">${ICONS.plus}</span></button>`
    + TABS.slice(2).map(tabBtn).join('');
  addEventListener('resize', moveInd);
  if (window.ResizeObserver) new ResizeObserver(() => moveInd()).observe($('#tabbar'));
  for (const t of TABS) {
    const v = $('#v-' + t.id);
    let lastY = 0;
    v.addEventListener('scroll', () => {
      const y = v.scrollTop;
      v.classList.toggle('scrolled', y > 34);
      // iOS 26-style: the floating tab bar compacts while scrolling down, expands on scroll up
      if (y > lastY + 6 && y > 120) document.body.classList.add('tab-compact');
      else if (y < lastY - 6 || y < 60) document.body.classList.remove('tab-compact');
      lastY = y;
    }, { passive: true });
  }
}
function setTab(id) {
  if (id === current) { const v = $('#v-' + id); v.scrollTo({ top: 0, behavior: 'smooth' }); return; }
  current = id; try { localStorage.setItem('worth.tab', id); } catch {}
  document.body.classList.remove('tab-compact');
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
    const SHADES = ['#1D5541', '#3D8B66', '#7DA68C', '#A9C4B2', '#5E7F70', '#C6D6CA', '#2B6E52', '#94AE9F'];
    groups.forEach((g, i) => g.color = SHADES[i % SHADES.length]);
    const pos = groups.filter(g => g.v > 0); const sum = pos.reduce((a, g) => a + g.v, 0) || 1;
    body = `<div class="${anim ? 'stagger' : ''}">
      ${holdings()}
      <div class="section"><div class="section-head"><span>Net worth over time</span></div><div class="card chart-card">
        <div class="chart-head"><div class="big num" id="chartVal">${money(t.net)}</div><div class="small" id="chartLbl">Today</div></div>
        <div class="chart" id="chart"></div>
        ${segHTML('range', [['1W', '1W'], ['1M', '1M'], ['3M', '3M'], ['1Y', '1Y'], ['ALL', 'All']], range)}
      </div></div>
      <div class="section"><div class="section-head"><span>Breakdown</span></div>
        <div class="card">
          <div class="donut-wrap">${donutSVG(pos, sum)}<div class="donut-c"><div class="num">${money(sum, { compact: true })}</div><small>Total assets</small></div></div>
          <div class="list legend">
            ${groups.map(g => `<div class="row"><span class="dotc" style="background:${g.color}"></span><div class="main"><div class="t">${esc(g.label)}</div></div><div class="v num">${money(g.v)}<div class="s">${g.v > 0 ? (g.v / sum * 100).toFixed(1) + '%' : ''}</div></div></div>`).join('')}
            ${t.liab ? `<div class="row"><span class="dotc" style="background:#8A4A35"></span><div class="main"><div class="t">Liabilities</div></div><div class="v num neg">−${money(t.liab).replace('-', '')}</div></div>` : ''}
          </div>
        </div>
      </div>
    </div>`;
  }
  const hr = new Date().getHours();
  const isDark = document.documentElement.dataset.theme === 'dark';
  const greet = (isDark || hr >= 18 ? 'Good evening' : hr < 12 ? 'Good morning' : 'Good afternoon') + (state.name ? ', ' + esc(state.name.split(' ')[0]) : '');
  return `${nav(greet, eyeBtn())}<p class="subtitle">Here’s where your money stands today</p>
    <div class="hero ${anim ? '' : 'no-sheen'}">${OWL('hero-owl')}
      <div class="hero-top"><span class="hero-label">Total Net Worth</span>${eye}</div>
      <div class="hero-value num" id="heroVal">${moneyHTML(shownNet ?? t.net)}</div>
      <div>${pill}</div>
      <div class="hero-stats">
        <div class="hero-stat"><div class="k">Assets</div><div class="n num">${money(t.gross)}</div></div>
        <div class="hero-stat"><div class="k">Liabilities</div><div class="n num">${t.liab ? '−' + money(t.liab) : money(0)}</div></div>
      </div>
    </div>
    ${install}${body}`;
}
function holdRow(kind, x) {
  const isAcct = kind === 'account';
  const m = isAcct ? (TYPES[x.type] || TYPES.bank) : (CATS[x.category] || CATS.other);
  const amt = +(isAcct ? x.balance : x.value) || 0, php = toPHP(amt, x.currency);
  const liab = isAcct && m.liability, off = !isAcct && !x.include;
  const ico = isAcct ? badgeHTML(x) : `<span class="ico" style="background:${m.color}">${ICONS[m.icon]}</span>`;
  const sub = [isAcct ? (x.institution && x.institution !== x.name ? x.institution : m.label) : m.label, off ? 'Not counted' : '', x.currency !== state.currency ? x.currency : ''].filter(Boolean).join(' · ');
  return `<button class="row hold ${off ? 'excluded' : ''}" data-action="edit-${kind}" data-id="${x.id}">${ico}
    <div class="main"><div class="t">${esc(x.name)}</div><div class="s">${esc(sub)}</div></div>
    <div class="v num ${liab ? 'neg' : ''}">${liab ? '−' : ''}${money(php)}</div></button>`;
}
function holdings() {
  const val = (kind) => (x) => toPHP(+(kind === 'account' ? x.balance : x.value) || 0, x.currency);
  const own = state.accounts.filter(a => !TYPES[a.type]?.liability).sort((a, b) => val('account')(b) - val('account')(a));
  const owe = state.accounts.filter(a => TYPES[a.type]?.liability).sort((a, b) => val('account')(b) - val('account')(a));
  const ast = state.assets.slice().sort((a, b) => (b.include - a.include) || val('asset')(b) - val('asset')(a));
  const t = totals();
  const block = (title, total, rows, neg) => rows ? `<div class="section"><div class="section-head"><span>${title}</span><span class="num">${neg ? '−' : ''}${money(total)}</span></div><div class="card list">${rows}</div></div>` : '';
  return block('Accounts', t.liquid + t.invest, own.map(a => holdRow('account', a)).join(''))
    + block('Assets', t.assets, ast.map(a => holdRow('asset', a)).join(''))
    + block('Owed', t.liab, owe.map(a => holdRow('account', a)).join(''), true);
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
        el.innerHTML = moneyHTML(from + (to - from) * (p === 1 ? 1 : e));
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
  const owlBanner = (label, val) => { const tt = totals(); return `<div class="nw-card ${anim ? 'enter' : ''}">
    <div class="nw-top"><span class="nw-k">${label}</span><button class="nw-eye" data-action="toggle-hidden" aria-label="Hide balances">${state.hidden ? ICONS.eyeoff : ICONS.eye}</button></div>
    <div class="nw-v num">${val}</div>
    <div class="nw-row"><div><small>Accounts</small><b class="num">${money(tt.liquid + tt.invest, { compact: true })}</b></div><div><small>Assets</small><b class="num">${money(tt.assets, { compact: true })}</b></div><div><small>Owed</small><b class="num">${tt.liab ? '−' : ''}${money(tt.liab, { compact: true })}</b></div></div>
    ${OWL('nw-owl')}</div>`; };
  if (!state.accounts.length && !state.assets.length) return `${nav('Wallet', addBtn('add-menu'))}<p class="subtitle">Accounts and assets</p>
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
  return `${nav('Wallet', eyeBtn() + ' ' + addBtn('add-menu'))}<p class="subtitle">Accounts and assets</p>
    ${owlBanner('Net worth', moneyHTML(t.net))}
    <div class="${anim ? 'stagger' : ''}">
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
  const head = `<div class="section block-head"><div><h2>Other assets</h2><p>${state.assets.length ? `${money(t.assets, { compact: true })} counted${t.excludedCount ? ` · ${money(t.excluded, { compact: true })} excluded` : ''}` : 'Cars, property, stocks, business stakes…'}</p></div>
    <button class="mini-add" data-action="add-asset" aria-label="Add asset">${ICONS.plus}</button></div>`;
  if (!state.assets.length) return `${head}<div class="section"><button class="asset-empty" data-action="add-asset">
    <span class="ae-icons">${['home', 'car', 'stocks', 'briefcase'].map((k, i) => `<span class="ico" style="background:${Object.values(CATS)[i].color}">${ICONS[k]}</span>`).join('')}</span>
    <b>Add a car, property or shares</b><small>Choose whether each one counts toward your net worth.</small></button></div>`;
  return `${head}<div class="section"><div class="card list">${state.assets.slice().sort((a, b) => toPHP(+b.value || 0, b.currency) - toPHP(+a.value || 0, a.currency)).map(assetRow).join('')}</div>
    <div class="section-foot">Flip the switch to include or exclude an asset from your net worth.</div></div>`;
}

/* ---------------- Spend (expense tracker) ---------------- */
let spendMonth = dayKey().slice(0, 7);
const monthLabel = (ym) => new Date(ym + '-01T00:00').toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
const shiftMonth = (ym, n) => { const d = new Date(ym + '-01T00:00'); d.setMonth(d.getMonth() + n); return dayKey(d).slice(0, 7); };
const txPHP = (x) => toPHP(+x.amount || 0, x.currency);
function monthStats(ym) {
  const list = state.tx.filter(x => x.date.slice(0, 7) === ym);
  const spent = list.filter(x => x.kind === 'expense').reduce((a, x) => a + txPHP(x), 0);
  const income = list.filter(x => x.kind === 'income').reduce((a, x) => a + txPHP(x), 0);
  return { list, spent, income };
}
function txIcon(x) {
  const m = (x.kind === 'income' ? ICATS : XCATS)[x.category] || XCATS.other;
  return `<span class="bub ${x.kind}">${ICONS[m.icon]}</span>`;
}
function txRow(x) {
  const m = (x.kind === 'income' ? ICATS : XCATS)[x.category] || XCATS.other;
  const acct = state.accounts.find(a => a.id === x.accountId);
  const amt = state.hidden ? '••••' : (x.kind === 'income' ? '+' : '−') + fmtIn(+x.amount || 0, x.currency);
  return `<button class="row tx" data-action="edit-tx" data-id="${x.id}">${txIcon(x)}
    <div class="main"><div class="t">${esc(x.note || m.label)}</div><div class="s">${esc([m.label, acct?.name].filter(Boolean).join(' · '))}</div></div>
    <div class="v num ${x.kind === 'income' ? 'pos' : ''}">${amt}</div></button>`;
}
function dayTitle(d) {
  const today = dayKey(), y = dayKey(new Date(Date.now() - 864e5));
  return d === today ? 'Today' : d === y ? 'Yesterday' : new Date(d + 'T00:00').toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
}
function renderSpend(anim) {
  const cur = monthStats(spendMonth), prev = monthStats(shiftMonth(spendMonth, -1));
  const net = cur.income - cur.spent;
  const vs = prev.spent ? (cur.spent - prev.spent) / prev.spent * 100 : null;
  const byCat = {};
  cur.list.filter(x => x.kind === 'expense').forEach(x => byCat[x.category] = (byCat[x.category] || 0) + txPHP(x));
  const cats = Object.entries(byCat).sort((a, b) => b[1] - a[1]);
  const max = Math.max(1, ...cats.map(c => c[1]));
  const days = {};
  cur.list.slice().sort((a, b) => b.date.localeCompare(a.date) || (b.createdAt || 0) - (a.createdAt || 0)).forEach(x => (days[x.date] ||= []).push(x));
  const isNow = spendMonth === dayKey().slice(0, 7);
  return `${nav('Spending', addBtn('add-menu'))}<p class="subtitle">Track where your money goes</p>
    <div class="month-sw"><button class="msw" data-action="month-prev" aria-label="Previous month">${ICONS.chevL}</button><b>${monthLabel(spendMonth)}</b><button class="msw" data-action="month-next" aria-label="Next month" ${isNow ? 'disabled' : ''}>${ICONS.chevR}</button></div>
    <div class="${anim ? 'stagger' : ''}">
    <div class="section"><div class="iris-card">
      <div class="ic-k">Spent ${isNow ? 'this month' : 'in ' + monthLabel(spendMonth).split(' ')[0]}</div>
      <div class="ic-v num">${moneyHTML(cur.spent)}</div>
      ${vs != null ? `<span class="ic-pill ${vs <= 0 ? 'good' : 'bad'}">${vs <= 0 ? '▼' : '▲'} ${Math.abs(vs).toFixed(0)}% vs last month</span>` : ''}
      <div class="ic-row"><div><small>Income</small><b class="num">${money(cur.income)}</b></div><div><small>Left over</small><b class="num">${net < 0 ? '−' : ''}${money(Math.abs(net))}</b></div></div>
    </div></div>
    <div class="section tiles">
      <button class="tile" data-action="add-expense"><span class="t-circ">${ICONS.minus}</span><small>Add</small><b>Expense</b></button>
      <button class="tile" data-action="add-income"><span class="t-circ">${ICONS.plus}</span><small>Add</small><b>Income</b></button>
    </div>
    ${cats.length ? `<div class="section"><div class="card report"><div class="rp-head"><b>Where it went</b><small>${cur.list.filter(x => x.kind === 'expense').length} expenses</small></div>
      <div class="bars">${cats.slice(0, 6).map(([k, v], i) => `<div class="bar-col"><small>${Math.round(v / (cur.spent || 1) * 100)}%</small><div class="bar-track"><i style="--h:${Math.max(6, v / max * 100)}%;background:${PASTELS[i % PASTELS.length]};animation-delay:${i * 60}ms"></i></div></div>`).join('')}</div>
      <div class="rp-legend">${cats.slice(0, 6).map(([k, v], i) => `<span><i style="background:${PASTELS[i % PASTELS.length]}"></i>${esc(XCATS[k]?.label || k)}<b class="num">${money(v, { compact: v >= 1e5 })}</b></span>`).join('')}</div>
    </div></div>` : ''}
    ${cur.list.length ? Object.entries(days).map(([d, xs]) => `<div class="section"><div class="section-head"><span>${dayTitle(d)}</span><span class="num">${(() => { const out = xs.filter(x => x.kind === 'expense').reduce((a, x) => a + txPHP(x), 0); return out ? '−' + money(out) : ''; })()}</span></div>
      <div class="card list">${xs.map(txRow).join('')}</div></div>`).join('')
    : `<div class="empty">${OWL('big')}<h3>Nothing logged ${isNow ? 'yet' : 'this month'}</h3><p>Add an expense and Pip will show where your money goes.</p></div>`}
    </div>`;
}
function convAmt(amt, from, to) { return from === to ? amt : from === 'USD' ? amt * state.usdRate : amt / state.usdRate; }
function applyTx(x, sign) {
  if (!x || !x.accountId || !x.affects) return;
  const a = state.accounts.find(z => z.id === x.accountId); if (!a) return;
  let d = convAmt(+x.amount || 0, x.currency, a.currency) * (x.kind === 'expense' ? -1 : 1);
  if (TYPES[a.type]?.liability) d = -d;
  a.balance = Math.round((+a.balance + d * sign) * 100) / 100; a.updatedAt = Date.now();
}
function txForm(kind, tx) {
  const x = tx || { kind, amount: 0, currency: state.currency, category: kind === 'income' ? 'salary' : 'food', note: '', date: dayKey(), accountId: state.accounts.find(a => !TYPES[a.type]?.liability)?.id || null, affects: true };
  const catChips = (k) => { const map = k === 'income' ? ICATS : XCATS; return `<div class="chips pills" data-xc>${Object.entries(map).map(([id, m]) => `<button type="button" class="chip ${id === x.category ? 'sel' : ''}" data-val="${id}"><span class="ci bub ${k}">${ICONS[m.icon]}</span>${m.label}</button>`).join('')}</div>`; };
  const acctChips = `<div class="chips pills" data-ac><button type="button" class="chip ${!x.accountId ? 'sel' : ''}" data-val="">No account</button>${state.accounts.map(a => `<button type="button" class="chip ${a.id === x.accountId ? 'sel' : ''}" data-val="${a.id}">${badgeHTML(a).replace('class="ico', 'class="ci ico')}${esc(a.name)}</button>`).join('')}</div>`;
  openSheet(`${formTop(tx ? 'Edit ' + (x.kind === 'income' ? 'Income' : 'Expense') : 'New ' + (x.kind === 'income' ? 'Income' : 'Expense'))}
    <div class="tx-amt ${x.kind}"><div class="seg pills" data-seg="kind"><span class="thumb"></span><button type="button" data-val="expense" class="${x.kind === 'expense' ? 'on' : ''}">Expense</button><button type="button" data-val="income" class="${x.kind === 'income' ? 'on' : ''}">Income</button></div>
      <div class="amount-input"><span class="sym" id="amtSym">${SYM[x.currency]}</span><input id="f-amt" inputmode="decimal" placeholder="0" value="${numForInput(+x.amount)}" autocomplete="off"></div>
      <button type="button" class="cur-toggle" id="curTog">${x.currency}</button></div>
    <div class="form">
      <div class="f-label">Category</div><div id="catWrap">${catChips(x.kind)}</div>
      <div class="f-label">Note <i>optional</i></div>
      <div class="f-box"><input id="f-note" placeholder="e.g. Jollibee lunch, Meralco bill" value="${esc(x.note)}" maxlength="80" autocomplete="off"></div>
      <div class="f-label">Date</div>
      <div class="f-box"><input id="f-date" type="date" value="${x.date}"></div>
      <div class="f-label">${x.kind === 'income' ? 'Received in' : 'Paid from'}</div>${acctChips}
      <div class="f-box toggle-box"><div><b>Update account balance</b><small>Adjust the chosen account automatically.</small></div><button type="button" class="switch ${x.affects ? 'on' : ''}" id="f-aff"></button></div>
      ${tx ? `<button class="btn danger tactile block" data-action="delete-tx" data-id="${tx.id}">Delete</button>` : ''}
    </div>
    ${saveBar(tx ? 'Save changes' : 'Save')}`, {
    mount: (root) => {
      let k = x.kind, cur = x.currency;
      const amt = root.querySelector('#f-amt');
      amt.addEventListener('input', () => { amt.value = fmtTyping(amt.value); });
      const seg = root.querySelector('[data-seg="kind"]');
      seg.addEventListener('click', (e) => {
        const b = e.target.closest('button'); if (!b || b.dataset.val === k) return;
        k = b.dataset.val; seg.querySelectorAll('button').forEach(z => z.classList.toggle('on', z === b)); placeThumb(seg);
        root.querySelector('.tx-amt').className = 'tx-amt ' + k;
        x.category = k === 'income' ? 'salary' : 'food';
        root.querySelector('#catWrap').innerHTML = catChips(k);
        root.querySelector('.form-top .ttl').textContent = (tx ? 'Edit ' : 'New ') + (k === 'income' ? 'Income' : 'Expense');
      });
      root.querySelector('#curTog').addEventListener('click', (e) => { cur = cur === 'PHP' ? 'USD' : 'PHP'; e.target.textContent = cur; root.querySelector('#amtSym').textContent = SYM[cur]; });
      root.addEventListener('click', (e) => {
        const c = e.target.closest('[data-xc] .chip, [data-ac] .chip'); if (!c) return;
        c.parentElement.querySelectorAll('.chip').forEach(z => z.classList.toggle('sel', z === c));
      });
      root.querySelector('#f-aff').addEventListener('click', (e) => e.currentTarget.classList.toggle('on'));
      root._read = () => ({ kind: k, currency: cur, amount: parseAmt(amt.value), category: root.querySelector('[data-xc] .chip.sel')?.dataset.val || 'other',
        note: root.querySelector('#f-note').value.trim(), date: root.querySelector('#f-date').value || dayKey(),
        accountId: root.querySelector('[data-ac] .chip.sel')?.dataset.val || null, affects: root.querySelector('#f-aff').classList.contains('on') });
      if (!tx) setTimeout(() => amt.focus(), 450);
    },
    save: (root) => {
      const f = root._read();
      if (!f.amount) { root.querySelector('#f-amt').focus(); toast('Enter an amount'); return false; }
      if (tx) { applyTx(tx, -1); Object.assign(tx, f, { updatedAt: Date.now() }); applyTx(tx, 1); }
      else { const rec = { id: uid(), ...f, createdAt: Date.now() }; state.tx.push(rec); applyTx(rec, 1); }
      spendMonth = f.date.slice(0, 7);
      toast(tx ? 'Saved' : f.kind === 'income' ? 'Income added' : 'Expense added');
      if (!tx && f.kind === 'income') setTimeout(cheer, 350);
      return true;
    },
  });
}

/* ---------------- Settings ---------------- */
function renderSettings(anim) {
  const sw = (on, action) => `<button class="switch ${on ? 'on' : ''}" data-action="${action}"></button>`;
  return `${nav('Settings')}
    <div class="${anim ? 'stagger' : ''}">
    <div class="section"><div class="section-head"><span>You</span></div><div class="card">
      <div class="set-row static"><span class="ico" style="background:#17442F">${ICONS.users}</span><span class="lbl">Your name</span><input class="name-in" id="nameIn" value="${esc(state.name || '')}" placeholder="Add name" maxlength="30" autocomplete="off"></div>
    </div><div class="section-foot">Used for your greeting on Home. Stays on this device.</div></div>

    <div class="section"><div class="section-head"><span>Appearance</span></div><div class="card">
      <div class="set-row static"><span class="ico" style="background:#24493A">${ICONS.eye}</span><span class="lbl">Theme</span>${segHTML('theme', [['auto', 'Auto'], ['light', 'Light'], ['dark', 'Dark']], state.theme || 'auto', 'in-form theme-seg')}</div>
    </div></div>

    <div class="section"><div class="section-head"><span>Currency</span></div><div class="card">
      <div class="set-row static"><span class="ico" style="background:#1D5541">${ICONS.globe}</span><span class="lbl">Display in</span>${segHTML('currency', [['PHP', '₱ PHP'], ['USD', '$ USD']], state.currency, 'in-form')}</div>
      <div class="set-row static"><span class="ico" style="background:#2F7A5B">${ICONS.swap}</span><span class="lbl">Exchange rate</span><label class="rate-box"><span>$1 = ₱</span><input class="rate num" id="rate" inputmode="decimal" value="${state.usdRate}" aria-label="Pesos per US dollar"></label></div>
    </div><div class="section-foot">Set the exchange rate yourself — Worth never connects to the internet, so it can’t fetch live rates.</div></div>

    <div class="section"><div class="section-head"><span>Privacy</span></div><div class="card">
      <div class="set-row static"><span class="ico" style="background:#3D6B57">${ICONS.eyeoff}</span><span class="lbl">Hide balances</span>${sw(state.hidden, 'toggle-hidden')}</div>
      <div class="set-row static"><span class="ico" style="background:#4E7D66">${ICONS.lock}</span><span class="lbl">Stored on this device only</span></div>
    </div><div class="section-foot">No accounts, no servers, no analytics. The app is blocked from making any network request.</div></div>

    <div class="section"><div class="section-head"><span>Data</span></div><div class="card">
      <button class="set-row" data-action="export"><span class="ico" style="background:#1D5541">${ICONS.download}</span><span class="lbl">Export Backup</span>${ICONS.chev}</button>
      <button class="set-row" data-action="import"><span class="ico" style="background:#4E7D66">${ICONS.upload}</span><span class="lbl">Restore from Backup</span>${ICONS.chev}</button>
      <button class="set-row red" data-action="erase"><span class="ico" style="background:#8A4A35">${ICONS.trash}</span><span class="lbl">Erase All Data</span></button>
    </div><div class="section-foot">Back up regularly. If you delete the app from your Home Screen, its data is deleted too.</div></div>

    <div class="section-foot" style="text-align:center;padding:24px 16px">Worth 1.0 · ${state.accounts.length} accounts · ${state.assets.length} assets · ${state.tx.length} entries</div>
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
  openSheet(`${formTop('Add Account')}
    <div class="search"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg><input id="tplSearch" placeholder="Search banks, e-wallets, cards" autocomplete="off"></div>
    <div class="section" style="margin-top:12px"><div class="card list">
      <button class="row" data-action="add-receivable"><span class="ico" style="background:#3F6F5A">${ICONS.handcoin}</span><div class="main"><div class="t">Receivable</div><div class="s">Money someone owes you</div></div>${ICONS.chev}</button>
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
  const a = acc || { type: preset?.type || 'bank', currency: state.currency, balance: 0, name: preset?.name || '', institution: preset?.inst || '', color: preset?.color, badge: preset?.badge, logo: preset?.logo, fg: preset?.fg };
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
      const rec = { id: acc?.id || uid(), name: f.name, type: f.type, currency: f.currency, balance: f.amount, institution: f.institution, color: a.color, badge: a.badge, logo: a.logo || null, fg: a.fg || null, createdAt: acc?.createdAt || Date.now(), updatedAt: Date.now() };
      if (acc) Object.assign(acc, rec); else { state.accounts.push(rec); setTimeout(cheer, 350); }
      toast(acc ? 'Account updated' : 'Account added');
      return true;
    },
  });
}
function assetForm(asset, presetCat) {
  const a = asset || { category: presetCat || 'property', currency: state.currency, value: 0, name: '', include: true, notes: '' };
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
  'add-receivable': () => swapSheet(() => assetForm(null, 'receivable')),
  'add-expense': () => swapSheet(() => txForm('expense')),
  'add-income': () => swapSheet(() => txForm('income')),
  'edit-tx': (el) => { const x = state.tx.find(z => z.id === el.dataset.id); if (x) swapSheet(() => txForm(x.kind, x)); },
  'delete-tx': (el) => {
    const x = state.tx.find(z => z.id === el.dataset.id);
    if (x && confirm('Delete this entry? Any account balance change it made will be undone.')) { applyTx(x, -1); state.tx = state.tx.filter(z => z !== x); closeSheet(); commit(); toast('Deleted'); }
  },
  'month-prev': () => { spendMonth = shiftMonth(spendMonth, -1); animate.add('spend'); renderView('spend'); },
  'month-next': () => { if (spendMonth < dayKey().slice(0, 7)) { spendMonth = shiftMonth(spendMonth, 1); animate.add('spend'); renderView('spend'); } },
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
    if (g === 'theme') { state.theme = v; applyTheme(); save(); return; }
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
  if (e.target.id === 'nameIn') { state.name = e.target.value.trim(); commit(); toast(state.name ? `Hi, ${state.name.split(' ')[0]}!` : 'Name removed'); return; }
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
        const keep = ['version', 'theme', 'name', 'currency', 'usdRate', 'hidden', 'acctView', 'accounts', 'assets', 'history', 'installDismissed', 'tx'];
        state = Object.assign(defaults(), Object.fromEntries(keep.filter(k => k in d).map(k => [k, d[k]])));
        shownNet = null; animate.add(current); commit(); toast('Backup restored');
      } catch { toast('That file isn’t a Worth backup'); }
    };
    r.readAsText(f);
  };
  inp.click();
}

/* ---------------- Theme ---------------- */
const darkMQ = matchMedia('(prefers-color-scheme: dark)');
function applyTheme() {
  const t = state.theme || 'auto';
  const dark = t === 'dark' || (t === 'auto' && darkMQ.matches);
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  document.querySelectorAll('meta[name="theme-color"]').forEach(m => m.setAttribute('content', dark ? '#080C0A' : '#EEF1EA'));
  if ($('#v-overview')?.innerHTML) renderView('overview');
  requestAnimationFrame(() => drawChart(false));
}
darkMQ.addEventListener?.('change', () => { if ((state.theme || 'auto') === 'auto') applyTheme(); });

/* ---------------- Boot ---------------- */
applyTheme();
buildShell();
snapshot();
renderAll();
applyTabs();
let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => drawChart(false), 150); });
navigator.storage?.persist?.().catch(() => {});
if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(() => {});
