'use strict';
/* Screens. Data lives in D and is written to the phone after every change. */
const $ = s => document.querySelector(s), esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const N = window.Native || window.MockNative;
let D, F = null, filter = { group: 'All', q: '', status: 'active' }, weekTab = 'plan', outStyle = 'Business casual', outN = 6, shopTab = 'list', Q = { cat: 'Polo', color: 'Olive' }, imp = null, swap = 0, comp = null, waiting = {}, busy = false;
const today = () => W.iso(new Date());
const I = { drop: '<path d="M2.500 21.500l1-1h3l8.500-8.500M3.500 20.500v-3l8.500-8.500M15 6l3.200-3.200a2 2 0 013 3L18 9l.4.4a2 2 0 01-3 3l-3.800-3.800a2 2 0 013-3z"/>', fresh: '<path d="M19 12a7 7 0 11-2-5M19 4v4h-4"/>', link: '<path d="M10 14a4 4 0 006 .500l3-3a4 4 0 00-5.700-5.700L12 7M14 10a4 4 0 00-6-.500l-3 3a4 4 0 005.700 5.700L12 17"/>', user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-5 4-7 8-7s7 2 8 7"/>', today: '<path d="M8 4L3 7l2 4 2-1v10h10V10l2 1 2-4-5-3c-1 3-7 3-8 0z"/>', wardrobe: '<path d="M12 8c0-1.500 2-1.500 2-3.200a2 2 0 10-4 0M12 8l9 7.500c1 .9.500 2.500-1 2.500H4c-1.500 0-2-1.600-1-2.500z"/>', week: '<path d="M4 6h16v14H4zM4 10h16M8 3v4M16 3v4"/>', shop: '<path d="M5 8h14l1 12H4zM8.500 10V7a3.500 3.500 0 017 0v3"/>', progress: '<path d="M5 20V12M12 20V5M19 20v-6"/>', gear: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>', back: '<path d="M15 5l-7 7 7 7"/>', edit: '<path d="M4 20l1-4L16 5l3 3L8 19zM14 7l3 3"/>', find: '<circle cx="11" cy="11" r="6"/><path d="M16 16l4 4"/>', check: '<path d="M5 12l5 5 9-10"/>', swap: '<path d="M4 9h14l-3-4M20 15H6l3 4"/>', heart: '<path d="M12 20C2 13 4 5 8.500 5 11 5 12 7.500 12 7.500S13 5 15.500 5C20 5 22 13 12 20z"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>', go: '<path d="M9 5l7 7-7 7"/>', add: '<path d="M12 5v14M5 12h14"/>', cam: '<path d="M3 8h4l2-3h6l2 3h4v11H3z"/><circle cx="12" cy="13" r="3.500"/>', pic: '<path d="M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4"/><circle cx="15.500" cy="9" r="1.300"/>', up: '<path d="M12 15V4M7 9l5-5 5 5M4 15v5h16v-5"/>', down: '<path d="M12 4v11M7 10l5 5 5-5M4 16v4h16v-4"/>', cloud: '<path d="M7 18a4 4 0 01-.500-8 6 6 0 0111.500 1.500A3.300 3.300 0 0117.500 18z"/>', spark: '<path d="M12 4l1.800 5.200L19 11l-5.200 1.800L12 18l-1.800-5.200L5 11l5.200-1.800zM19 17v3M17.500 18.500h3"/>', out: '<path d="M14 5H6v14h8M11 12h9M17 8l4 4-4 4"/>', ruler: '<path d="M3 8h18v8H3zM7 8v3M11 8v4M15 8v3M19 8v4"/>', lock: '<path d="M6 11h12v9H6zM8.500 11V8a3.500 3.500 0 017 0v3"/>' };
const i = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`;
const TINT = ['#c9d6d0', '#e9dfcf', '#d6dfe3', '#e4dccb', '#d9e0d3'];
const by = id => D.items.find(x => x.id === id);
const touch = () => { D.changedAt = Date.now(); save(); syncSoon(); };
const save = () => N.save(JSON.stringify(D));
const low = s => /^T-shirt/.test(s) ? s : s.charAt(0).toLowerCase() + s.slice(1);
const nameOf = it => it.name || (it.color ? [it.color, it.cat && low(it.cat)].filter(Boolean).join(' ') : it.cat) || 'Details needed';
const money = n => '₹' + Number(n || 0).toLocaleString('en-IN');
const count = (n, one, many) => n + ' ' + (n === 1 ? one : many || one + 's');
const nice = d => new Date(d + 'T12:00').toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'short' });
const ago = d => { const n = W.gap(d, today()); return n <= 0 ? 'today' : n === 1 ? 'yesterday' : n + ' days ago'; };
const pic = (it, full) => it.photo ? `<img src="${full ? 'photos' : 'thumbs'}/${!full && it.thumb || it.photo}" alt="${esc(nameOf(it))}" loading="lazy">` : drawing(it.cat, it.color, D.customCats[it.cat]);
const tile = (it, cls = '', extra = '', full) => `<div class="tile ${it.photo ? 'p' : ''} ${cls}" style="--t:${TINT[(it.id || it.name || '').split('').reduce((a, c) => a + c.charCodeAt(0), 0) % 5]}">${pic(it, full)}${extra}</div>`;
const act = (name, ...a) => `data-a="${name}"${a.map((v, n) => ` data-${n}="${esc(v)}"`).join('')}`;
const chip = (on, label, ...a) => `<button class="chip ${on ? 'on' : ''}" aria-pressed="${!!on}" ${act(...a)}>${esc(label)}</button>`;
/* The five main screens. Account is always at the top right. */
const head = (t, right = '') => `<div class="head"><h1>${t}</h1>${right}<button aria-label="Account" ${act('go', 'account')}>${avatar('')}</button></div>`;
const headB = (t, right = '') => `<div class="head b"><button class="ic" aria-label="Back" ${act('back')}>${i('back')}</button><h1>${t}</h1>${right}</div>`;
const stitch = p => `<div class="st"><i style="width:${p}%;${p < 15 ? '--c:var(--amber)' : ''}"></i></div>`;
const btn = (label, a, cls = '', ic = '') => `<button class="btn ${cls}" ${a}>${ic ? i(ic) : ''}${label}</button>`;
const li = (left, t, s, right, a) => `<${a ? 'button' : 'div'} class="li" ${a || ''}>${left}<p>${t}${s ? `<small>${s}</small>` : ''}</p>${right || ''}</${a ? 'button' : 'div'}>`;
const go = `<span class="m">${i('go')}</span>`;
function look(ids) {
  const p = ids.map(by).filter(Boolean), s = p.map(x => W.slotOf(D, x)), big = p.filter((x, n) => ['top', 'bottom', 'full'].includes(s[n])), rest = p.filter(x => !big.includes(x));
  const t = (x, st) => `<button aria-label="${esc(nameOf(x))}" style="display:contents" ${act('open', x.id)}>${tile(x, '', '', st)}</button>`;
  return `<div class="look">${big.map(x => t(x, !x.thumb)).join('')}${rest.length ? `<div class="s">${rest.map(x => t(x)).join('')}</div>` : ''}</div>`;
}
const names = ids => ids.map(by).filter(Boolean).map(nameOf).map((n, k) => k ? low(n) : n).join(', ');

/* ---------- routing: each screen has a #address, so Back always works ---------- */
const TABS = [['today', 'Today'], ['wardrobe', 'Wardrobe'], ['week', 'Week'], ['shop', 'Shop'], ['progress', 'Progress']];
let depth = 0, moving = 0; // taps are ignored while a screen is changing
const move = () => { moving = Date.now(); };
const route = () => (location.hash.slice(2) || 'today').split('/').map(decodeURIComponent);
function nav(to, replace) { const h = '#/' + to; if (location.hash === h) return render(); move(); if (replace) location.replace(h); else { depth++; location.hash = h; } }
function back() { if (depth > 0) { depth--; move(); history.back(); } else nav('today', true); }
window.AppBack = () => { if (Date.now() - moving < 1500) return true; if ($('#sheet').innerHTML) { closeSheet(); return true; } if (route()[0] === 'today') return false; if (TABS.some(t => t[0] === route()[0])) { depth = 0; nav('today', true); } else A.back(); return true; };
const scrolls = {}; let shown = '';
window.addEventListener('hashchange', () => { moving = 0; closeSheet(); render(); });
function render() {
  const [r, a] = route(), key = location.hash; if (shown) scrolls[shown] = $('#main').scrollTop;
  const V = { today: vToday, wardrobe: vWardrobe, week: vWeek, shop: vShop, progress: vProgress, item: vItem, edit: vEdit, settings: vSettings, export: vExport, import: vImport, list: vList, compose: vCompose, wears: vExpected, account: vAccount, profile: vProfile, ai: vAi, organise: vOrganise, connect: vConnect, advice: vAdvice, changed: vChanged, quick: vQuick, prefs: vPrefs, days: vDays, requests: vRequests };
  $('#main').innerHTML = (V[r] || vToday)(a);
  $('#nav').innerHTML = ['edit', 'compose', 'profile', 'quick'].includes(r) ? '' : TABS.map(([k, l]) => `<button class="${k === r || (r === 'item' && k === 'wardrobe') ? 'on' : ''}" ${act('tab', k)}><b>${i(k)}</b>${l}</button>`).join('');
  $('#main').scrollTop = key === shown || !['item', 'edit', 'settings', 'export', 'import', 'list', 'compose', 'account', 'profile', 'ai', 'organise', 'connect', 'advice', 'changed', 'quick', 'prefs', 'days', 'requests'].includes(r) ? scrolls[key] || 0 : 0; shown = key;
}
let tt; /* Most buttons can be undone: the app remembers how things were just before the tap */
const UNDO = { reqdel: 'Request removed', another: 'Outfit changed', setday: 'Day changed', replan: 'New plan ready', saveout: 'Saved outfits updated', useon: '', csave: '', unbuy: 'Moved back to the list', addshop: 'Added to your buying list', wearadd: 'Added to your buying list', clean: 'All marked as clean', sug: 'Done', qdel: 'Photo removed', goback: 'Earlier version restored', unwear: 'Marked as not worn', yes: '', fsave: '', fagain: '' };
function withUndo(name, run) {
  if (!(name in UNDO)) return run();
  const was = JSON.stringify(D), n0 = D.applied.length, t0 = toastN, k0 = K && JSON.stringify(K); run();
  if (JSON.stringify(D) === was || busy) return;
  const fresh = toastN > t0, text = fresh ? $('#toast').textContent.replace(/Undo$/, '') : UNDO[name] || 'Done';
  toast(text, () => { if (D.applied.length !== n0) return toast('New changes came in from Drive, so this can’t be undone here'); const now = D; D = JSON.parse(was); ['synced', 'advice', 'adviceMd5', 'upAt'].forEach(k => { D[k] = now[k]; }); if (k0 && route()[0] === 'quick') K = JSON.parse(k0); touch(); });
}
let toastN = 0;
function toast(t, undo) { toastN++; const e = $('#toast'); e.innerHTML = `<span class="sp">${esc(t)}</span>${undo ? '<button>Undo</button>' : ''}`; e.style.display = 'flex'; if (undo) e.querySelector('button').onclick = () => { const n = toastN; undo(); if (n === toastN) e.style.display = 'none'; render(); }; clearTimeout(tt); tt = setTimeout(() => e.style.display = 'none', undo ? 9000 : 3200); }
const sheet = h => $('#sheet').innerHTML = `<div class="sh" role="dialog">${h}</div>`, closeSheet = () => $('#sheet').innerHTML = '';
let onYes; const ask = (t, m, yes, fn, danger) => { onYes = fn; sheet(`<h1>${t}</h1><p class="m" style="margin-bottom:16px;font-size:15px">${m}</p><div class="row">${btn('Cancel', act('close'), 'o')}${btn(yes, act('yes'), danger ? 'd' : '')}</div>`); };

/* ---------- today ---------- */
const wornToday = () => D.wears.filter(w => w.date === today());
function ensurePlan() {
  const t = today(), L = W.lookup(D), days = Array.from({ length: 7 }, (_, n) => W.addDays(t, n));
  let ch = false;
  Object.keys(D.plan).forEach(k => { if (k < W.addDays(t, -30)) { delete D.plan[k]; ch = true; } });
  days.forEach(k => { const p = D.plan[k]; if (p && p.items.some(x => !L[x] || (k !== t && !W.usable(L[x])) || (k === t && !W.usable(L[x]) && !wornToday().length))) { D.plan[k] = { style: p.style, items: [] }; ch = true; } });
  if (days.some(k => !D.plan[k] || !D.plan[k].items.length)) { const p = W.planWeek(D, t, 7, true); if (JSON.stringify(days.map(k => D.plan[k])) !== JSON.stringify(days.map(k => p[k]))) { Object.assign(D.plan, p); ch = true; } }
  if (ch) save();
}
function missing() { const u = D.items.filter(W.usable), s = u.map(x => W.slotOf(D, x)); return !s.includes('full') && (!s.includes('top') || !s.includes('bottom')); }
function vToday() {
  ensurePlan();
  const t = today(), p = D.plan[t] || { items: [] }, a = W.attention(D, t), worn = wornToday(), nPend = W.pending(D).length, since = D.lastFull ? W.gap(W.iso(new Date(D.lastFull)), t) : null;
  const gear = refreshBtn();
  let h = head('Wear this today', gear) + installCard() + updateCard() + remoteCard() + autoCard();
  if (!D.items.length) return h + `<div class="empty"><div class="tile">${drawing('Shirt', 'Light blue')}</div><h1>Add your clothes</h1><p>Take photos of the clothes you want to keep, along with your shoes, belts and watches.</p>${btn('Add clothes', act('addmenu'), '', 'add')}<div style="height:10px"></div>${G.email ? '' : btn('Sign in with Google', act('go', 'account'), 'o', 'cloud') + '<div style="height:10px"></div>'}${btn('Import a file', act('import'), 'o', 'down')}</div>`;
  const rows = [['repair', 'Repair', 'Marked as needing a fix'], ['replace', 'Replace soon', 'Less than 15% life left'], ['donate', 'Donate', 'Ready to give away'], ['rare', 'Rarely worn', 'Not worn in 90 days'], ['wash', 'In the wash', 'Left out of outfits']].filter(r => a[r[0]].length);
  if (worn.length) h += look([...new Set(worn.flatMap(w => w.items))]) + `<p class="nm">Worn today</p>` + worn.map(w => `<div class="row"><small class="sp">${esc(names(w.items))}</small><button class="link" ${act('unwear', w.id)}>Not worn</button></div>`).join('');
  else if (p.items.length) h += look(p.items) + `<p class="nm">${esc(names(p.items))}</p><small>${esc(p.style)}. ${esc(p.why || '')}</small><div class="row" style="margin-top:13px">${btn('Wore this', act('wore', t), '', 'check')}${btn('Show another', act('another', t), 'o', 'swap')}</div><div class="row" style="justify-content:center"><button class="link" ${act('go', 'compose/' + t)}>Change a piece</button></div>`;
  else h += `<div class="note"><b>${missing() ? 'Outfits need a few more details' : 'No outfit fits today'}</b><small style="margin-top:4px">${missing() ? 'Add at least one top and one bottom with a category and colour. If you added photos in bulk, open To organise below.' : 'Your ' + esc((p.style || 'planned').toLowerCase()) + ' clothes may be in the wash or don’t match each other. Change the style for today in Week.'}</small></div>`;
  if (D.suggestions.some(s => !s.done)) h += `<h2>Suggestions</h2><div class="list">${D.suggestions.filter(s => !s.done).map(s => `<div class="li" style="flex-wrap:wrap">${by(s.itemId) ? tile(by(s.itemId), 'th') : ''}<p>${esc(s.text)}</p><button class="ic" aria-label="Dismiss" ${act('sug', s.id, 0)}>${i('x')}</button>${s.change ? `<button class="ic on" aria-label="Accept" ${act('sug', s.id, 1)}>${i('check')}</button>` : ''}</div>`).join('')}</div>`;
  if (D.items.length && !nPrefs()) h += `<h2>Make it personal</h2><div class="list">${li(`<span class="dot ok">${i('heart')}</span>`, 'Add your style preferences', 'Takes about a minute, and improves every suggestion', go, act('go', 'prefs'))}</div>`;
  if (D.advice && D.advice.sections.length) h += `<h2>Style advice</h2><div class="list">${li(`<span class="dot ok">${i('spark')}</span>`, esc(D.advice.sections[0].title), 'From Claude Code, updated ' + when(D.advice.updated), go, act('go', 'advice'))}</div>`;
  if (nPend) h += `<h2>To organise</h2><div class="list">${li(`<span class="th tile p">${pic(W.pending(D)[0])}</span>`, count(nPend, 'new item'), G.email ? 'Saved in your Drive. Tap to fill in the details.' : aiOn() ? 'Fill in the details with your AI key' : 'Export them to get details and outfits filled in', go, act('go', 'organise'))}</div>`;
  if (rows.length) h += `<h2>Needs attention</h2><div class="list">${rows.map(r => li(tile(a[r[0]][0], 'th'), r[1], r[2], `<span class="n">${a[r[0]].length}</span>`, act('go', 'list/' + r[0]))).join('')}</div>`;
  if (D.settings.remind && !(G.email && Date.now() - D.synced < 7 * 864e5) && D.changedAt > D.lastFull && D.items.length >= 5 && (since === null || since >= 7)) h += `<div class="note w" style="margin-top:22px"><b>${since === null ? 'You haven’t made a backup yet' : 'Last full backup was ' + since + ' days ago'}</b><small style="margin:3px 0 4px">Your wardrobe is stored only on this phone.</small><button class="link" ${act('go', 'export')}>Back up now</button></div>`;
  return h;
}

/* ---------- wardrobe ---------- */
function found() {
  const q = filter.q.trim().toLowerCase();
  return D.items.filter(x => {
    const c = W.catOf(D, x.cat);
    if (filter.group === 'Home only' ? x.status !== 'home' : filter.group !== 'All' && (!c || c.group !== filter.group)) return false;
    if (filter.style && !W.stylesOf(D, x).includes(filter.style)) return false;
    if (filter.color && x.color !== filter.color) return false;
    if (filter.season && !(x.seasons || []).includes(filter.season)) return false;
    if (filter.condition && x.condition !== filter.condition) return false;
    if (filter.quality && (x.quality || 0) < +filter.quality) return false;
    if (filter.pend && x.organised) return false;
    if (filter.status === 'active' ? ['gone', 'donate'].includes(x.status) : x.status !== filter.status) return false;
    return !q || [x.name, x.cat, x.color, x.brand, x.fabric, x.pattern, x.notes].join(' ').toLowerCase().includes(q);
  }).sort((a, b) => W.GROUPS.indexOf((W.catOf(D, a.cat) || {}).group) - W.GROUPS.indexOf((W.catOf(D, b.cat) || {}).group) || (a.cat || '').localeCompare(b.cat || '') || (a.color || '').localeCompare(b.color || ''));
}
const nFilters = () => ['style', 'color', 'season', 'condition', 'quality', 'pend'].filter(k => filter[k]).length + (filter.status !== 'active');
const card = x => { const l = W.life(D, x), t = x.status !== 'active' ? W.STATUS[x.status] : !x.cat || !x.color ? 'To organise' : ''; return `<button ${act('open', x.id)}>${tile(x, '', t ? `<span class="tag">${t}</span>` : '')}<p class="nm">${esc(nameOf(x))}</p>${l ? stitch(l.pct) + `<small style="margin-top:5px">${x.condition}, ${l.pct}% life left</small>` : `<small>${x.cat ? 'Set its condition to see life left' : 'Open to add details'}</small>`}</button>`; };
function gridHtml() { const f = found(); return f.length ? `<div class="grid">${f.map(card).join('')}</div>` : D.items.length ? `<div class="empty"><h1>Nothing here</h1><p>No clothes match this group or filter.</p>${nFilters() || filter.q ? btn('Clear filters', act('clearf'), 'o') : btn('Add an item', act('addmenu'), '', 'add')}</div>` : `<div class="empty"><div class="tile">${drawing('Polo', 'Olive')}</div><h1>Your wardrobe is empty</h1><p>Clothes, shoes, watches and belts you add will show up here.</p>${btn('Add items', act('addmenu'), '', 'add')}</div>`; }
const mine = () => D.items.filter(x => !['gone', 'donate'].includes(x.status));
function vWardrobe() {
  const c = {}, all = mine(); c['Home only'] = all.filter(x => x.status === 'home').length; all.forEach(x => { const g = (W.catOf(D, x.cat) || {}).group; if (g) c[g] = (c[g] || 0) + 1; });
  return head('Wardrobe', `<span class="m">${count(all.length, 'item')}</span>${refreshBtn()}`) +
    `<div class="row" style="margin-bottom:12px"><label class="search">${i('find')}<input id="q" placeholder="Search" aria-label="Search" value="${esc(filter.q)}"></label><button class="ic ${nFilters() ? 'on' : ''}" aria-label="Filters" ${act('filters')}>${i('gear')}</button></div>
    <div class="chips" style="margin-bottom:16px">${['All', ...(c['Home only'] || filter.group === 'Home only' ? ['Home only'] : []), ...W.GROUPS].map(g => chip(filter.group === g, g + (c[g] ? ' ' + c[g] : ''), 'group', g)).join('')}</div><div id="grid">${gridHtml()}</div><div style="height:60px"></div><button class="fab" aria-label="Add items" ${act('addmenu')}>${i('add')}</button>`;
}
function filterSheet() {
  const r = (k, l, a) => `<p class="lab">${l}</p><div class="chips w">${a.map(([v, t]) => chip(filter[k] === v, t, 'setf', k, v)).join('')}</div>`, z = a => a.map(x => [x, x]);
  sheet(`<h1>Filters</h1>${r('status', 'Show', [['active', 'Everything I own'], ['wash', 'In the wash'], ['repair', 'Needs repair'], ['home', 'Home only'], ['donate', 'To donate'], ['gone', 'Given away']])}${r('pend', 'Organised', [['1', 'Not organised yet']])}${r('style', 'Wear for', z(W.STYLES))}${r('color', 'Colour', z([...new Set(D.items.map(x => x.color).filter(Boolean))]))}${r('season', 'Season', z(W.SEASONS))}${r('condition', 'Condition', z(W.CONDITIONS))}${r('quality', 'Quality', [['3', '3 and above'], ['4', '4 and above'], ['5', '5 only']])}<div class="row" style="margin-top:22px">${btn('Clear', act('clearf'), 'o')}${btn('Show ' + count(found().length, 'item'), act('close'))}</div>`);
}
function vDays() {
  const m = {}; D.wears.forEach(w => (m[w.date] = m[w.date] || []).push(w)); const days = Object.keys(m).sort().reverse().slice(0, 120);
  return headB('Days logged') + (days.length ? days.map(d => `<h2>${d === today() ? 'Today' : nice(d)}</h2><div class="list">${m[d].flatMap(w => w.items.map(by).filter(Boolean).map(x => `<div class="li"><button class="row sp" style="text-align:left" ${act('open', x.id)}>${tile(x, 'th')}<p style="font-weight:500">${esc(nameOf(x))}</p></button><button class="link" style="padding:4px 0" ${act('unwear', w.id, x.id)}>Remove</button></div>`)).join('')}</div>`).join('') : '<div class="empty"><h1>Nothing logged yet</h1><p>Tap Wore this on Today, and the day will show up here.</p></div>');
}
/* The items behind the numbers on Progress */
const wearables = () => W.owned(D).filter(x => x.cat && !['watch', 'belt', 'extra'].includes(W.slotOf(D, x)));
const worn30 = () => { const s = new Set(D.wears.filter(w => W.gap(w.date, today()) < 30).flatMap(w => w.items)); return wearables().filter(x => s.has(x.id)); };
const neverWorn = () => wearables().filter(x => !W.lastWorn(D, x.id));
function vCost() {
  const l = W.owned(D).slice().sort((a, b) => (+b.price || 0) - (+a.price || 0)), sum = l.reduce((n, x) => n + (+x.price || 0), 0), no = l.filter(x => !+x.price).length;
  return headB('Wardrobe cost') + (l.length ? `<div class="card"><b style="font-size:22px">${money(sum)}</b><small>${no ? count(no, 'item') + ' without a price. Tap one to add it.' : 'Every item has a price.'}</small></div><div class="list" style="margin-top:14px">${l.map(x => li(tile(x, 'th'), esc(nameOf(x)), '', +x.price ? `<b>${money(+x.price)}</b>` : '<span class="use">Add price</span>', act('go', +x.price ? 'item/' + x.id : 'edit/' + x.id))).join('')}</div>` : '<div class="empty"><h1>No clothes yet</h1></div>');
}
function vList(k) {
  if (k === 'cost') return vCost();
  if (k === 'worn' || k === 'unworn') { const l = k === 'worn' ? worn30() : neverWorn(); return headB(k === 'worn' ? 'Worn in the last 30 days' : 'Not worn yet') + (l.length ? `<div class="grid">${l.map(card).join('')}</div>` : `<div class="empty"><h1>${k === 'worn' ? 'Nothing logged yet' : 'You’ve worn everything'}</h1><p>${k === 'worn' ? 'Tap Wore this on Today, and those clothes will show up here.' : 'Every item has been logged at least once.'}</p></div>`); }
  const T = { repair: 'Repair', replace: 'Replace soon', donate: 'Donate', rare: 'Rarely worn', wash: 'In the wash', details: 'Details needed' }, a = W.attention(D, today())[k] || [];
  return headB(T[k] || 'Items') + (a.length ? `<div class="grid">${a.map(card).join('')}</div>` + (k === 'wash' ? `<div style="height:18px"></div>${btn('Mark all as clean', act('clean'), '', 'check')}` : '') : '<div class="empty"><h1>All clear</h1><p>Nothing needs your attention here.</p></div>');
}

/* ---------- one item ---------- */
function vItem(id) {
  const x = by(id); if (!x) return headB('Not found') + '<p class="m">This item was removed.</p>';
  const l = W.life(D, x), n = W.wearsOf(D, id).length, lw = W.lastWorn(D, id), q = x.quality;
  const outs = !['active', 'wash'].includes(x.status) ? [] : W.suggest(Object.assign({}, D, { wears: [], items: D.items.map(y => y.id === id ? Object.assign({}, y, { status: 'active' }) : y) }), W.stylesOf(D, x)[0] || 'Casual', today(), { limit: 400 }).filter(o => o.ids.includes(id));
  const mates = [...new Set(outs.flatMap(o => o.ids))].filter(z => z !== id).slice(0, 8);
  const facts = [x.cat, x.color, x.fabric, x.pattern, ...(x.seasons || [])].filter(Boolean).map((s, k) => k ? s.toLowerCase() : s).join(', ');
  return headB('', `<button class="ic" aria-label="Edit" ${act('go', 'edit/' + id)}>${i('edit')}</button>`) + tile(x, '', '', 1).replace('style="', 'style="height:min(112vw,520px);border-radius:22px;') +
    `<h1 style="margin-top:16px">${esc(nameOf(x))}</h1><p class="m" style="font-size:15px;margin-top:2px">${esc(facts || 'No details yet')}</p>
    ${x.photo && x.cat ? `<div class="row" style="margin-top:12px">${x.thumb ? tile(x, 'th') : ''}<p class="sp" style="font-weight:600">Picture in lists<small>${Y && Y.now === id ? 'Drawing it now. This can take a minute.' : x.thumbAi && x.thumbAi === x.thumb ? 'Drawn by AI from your photo' : 'Cut out from your photo'}</small></p>${Y && Y.run ? '' : `<button class="link" ${act('pic1', id)}>${x.thumbAi && x.thumbAi === x.thumb ? 'Redraw' : 'Improve with AI'}</button>`}</div>` : ''}
    ${!x.cat || !x.color ? `<div class="note" style="margin-top:14px"><b>Not organised yet</b><small style="margin:3px 0 2px">Add the category and colour yourself, or get everything filled in from To organise on Today.</small><button class="link" ${act('go', 'edit/' + id)}>Add details</button></div>` : ''}
    ${l ? `<div class="card" style="margin-top:14px"><div class="row"><b class="sp">Life remaining</b><b>${l.pct}%</b></div>${stitch(l.pct)}<small style="margin-top:8px">About ${l.left} of ${l.total} wears left. This is an estimate.</small></div>` : ''}
    <div class="g2" style="margin-top:10px;grid-template-columns:1fr 1fr 1fr">${[['Quality', q ? q + ' of 5' : 'Not set'], ['Condition', x.condition || 'Not set'], ['Style', x.trend || 'Not set'], ['Worn', count(n, 'time')], ['Last worn', lw ? ago(lw) : 'Not yet'], ['Cost per wear', x.price && n ? money(Math.round(x.price / n)) : x.price ? money(x.price) : 'Not set']].map(f => `<div class="fld"><span>${f[0]}</span><b style="font-weight:600;font-size:14px">${f[1]}</b></div>`).join('')}</div>
    ${x.brand || x.notes ? `<div class="card" style="margin-top:10px">${x.brand ? `<b>${esc(x.brand)}</b>` : ''}${x.notes ? `<small>${esc(x.notes)}</small>` : ''}</div>` : ''}
    ${itemAdvice(id)}
    ${mates.length ? `<h2>Goes well with</h2><div class="chips">${mates.map(by).map(m => `<button ${act('open', m.id)} aria-label="${esc(nameOf(m))}">${tile(m, 'th').replace('style="', 'style="width:84px;height:84px;')}</button>`).join('')}</div>` : ''}
    <div class="row" style="margin-top:20px">${x.status === 'active' ? (wt => wt ? btn('Not worn today', act('unwear', wt.id, id), 'o', 'x') : btn('Wore this today', act('woreone', id), '', 'check'))(wornToday().find(w => w.items.includes(id))) + btn('Put in wash', act('status', id, 'wash'), 'o') : btn('Move back to wardrobe', act('status', id, 'active'))}</div>
    <div style="height:10px"></div>${btn('Edit details', act('go', 'edit/' + id), 'o', 'edit')}
    <h2>Where it belongs</h2><div class="chips w">${Object.entries(W.STATUS).map(([k, t]) => chip(x.status === k, t, 'status', id, k)).join('')}</div>${wearList(id)}${historyList(id)}`;
}
function wearList(id) { const l = D.wears.filter(w => w.items.includes(id)).sort((a, b) => a.date < b.date ? 1 : -1).slice(0, 5); return l.length ? `<h2>Worn on</h2><div class="list">${l.map(w => `<div class="li" style="min-height:50px"><p style="font-weight:500">${w.date === today() ? 'Today' : nice(w.date)}</p><button class="link" style="padding:4px 0" ${act('unwear', w.id, id)}>Remove</button></div>`).join('')}</div>` : ''; }
let histAll = false;
function historyList(id) {
  const v = W.versions(D, id); if (!v.length) return ''; const l = histAll ? v : v.slice(0, 4);
  return `<h2>Change history</h2><div class="list">${l.map(h => { const k = Object.keys(h.was).map(x => W.LABELS[x]); return li('', esc(k.slice(0, 3).join(', ').replace(/^./, c => c.toUpperCase())) + (k.length > 3 ? ' and ' + (k.length - 3) + ' more' : ''), esc(h.by) + ', ' + when(h.at), go, act('version', id, h.at)); }).join('')}</div>${v.length > l.length ? `<button class="link" ${act('morehist')}>Show all ${v.length}</button>` : ''}`;
}

/* ---------- add and edit ---------- */
/* x = the item or form, at = the attribute that says where typing goes, one/many = the actions for chips */
function detailFields(x, at, one, many) {
  const sl = (k, l, o) => `<label class="fld"><span>${l}</span><select data-${at}="${k}"><option value="">Not set</option>${o.map(v => `<option ${String(x[k]) === String(v) ? 'selected' : ''}>${esc(v)}</option>`).join('')}</select></label>`, ip = (k, l, t = 'text', a = '') => `<label class="fld"><span>${l}</span><input data-${at}="${k}" type="${t}" ${a} value="${esc(x[k])}"></label>`;
  return `<p class="lab">Condition</p><div class="chips w">${W.CONDITIONS.map(c => chip(x.condition === c, c, one, 'condition', c)).join('')}</div>
  <p class="lab">Wear for <span>(choose any)</span></p><div class="chips w">${W.STYLES.map(c => chip((x.styles || []).includes(c), c, many, 'styles', c)).join('')}</div>
  <p class="lab">Season <span>(choose any)</span></p><div class="chips w">${W.SEASONS.map(c => chip((x.seasons || []).includes(c), c, many, 'seasons', c)).join('')}</div>
  <div class="g2" style="margin-top:20px">${ip('name', 'Name', 'text', `placeholder="${esc(nameOf({ cat: x.cat, color: x.color }))}"`)}${ip('brand', 'Brand')}${sl('fabric', 'Material', W.FABRICS)}${sl('pattern', 'Pattern', W.PATTERNS)}${sl('color2', 'Second colour', Object.keys(W.COLORS))}${sl('quality', 'Quality out of 5', [1, 2, 3, 4, 5])}${sl('trend', 'Style today', ['Current', 'Classic', 'Dated'])}${ip('price', 'Price in ₹', 'number', 'inputmode="numeric" min="0"')}${ip('bought', 'Bought on', 'date', `max="${today()}"`)}</div><div style="height:10px"></div>${ip('notes', 'Notes')}`;
}
const moreRow = (x, open, a) => { const t = [x.condition, x.fabric, x.pattern, ...(x.styles || []), x.brand].filter(Boolean).join(', '); return `<div class="list" style="margin-top:18px"><button class="li" aria-expanded="${!!open}" ${act(a)}><p>More details<small>${open ? 'All optional' : esc(t || 'Condition, material, brand, price and more')}</small></p><span class="m" style="transform:rotate(${open ? 90 : 0}deg)">${i('go')}</span></button></div>`; };
const labClear = (t, v, a) => `<div class="row"><p class="lab sp">${t}</p>${v ? `<button class="link" style="padding:14px 0 0" ${act(a, v)}>Clear</button>` : ''}</div>`;
/* Tapping a chosen chip again clears it */
const flip = (list, v, k) => { const l = list || []; return l.includes(v) ? l.filter(x => x !== v) : k === 'seasons' && v === 'All year' ? [v] : l.filter(x => k !== 'seasons' || x !== 'All year').concat(v); };
function startForm(id) { const x = by(id); F = x ? JSON.parse(JSON.stringify(x)) : Object.assign({ id: W.uid(), isNew: true, status: 'active', styles: [], seasons: [], condition: 'Good' }, F && F.seed || {}); F.key = id; delete F.seed; }
/* Type and colour pickers: the usual choices first, everything else one tap away */
const COMMON = ['Shirt', 'T-shirt', 'Polo', 'Jeans', 'Chinos', 'Trousers', 'Jacket', 'Sweater', 'Kurta', 'Dress', 'Sneakers', 'Loafers', 'Watch', 'Belt', 'Other'], CC = ['White', 'Black', 'Grey', 'Navy', 'Blue', 'Light blue', 'Beige', 'Brown', 'Olive', 'Green', 'Maroon', 'Red'];
let allT = false, allC = false;
function typePick(v, a) {
  const all = Object.keys(W.CATS).concat(Object.keys(D.customCats)), top = COMMON.concat(v && !COMMON.includes(v) ? v : []);
  return allT ? W.GROUPS.map(g => { const l = all.filter(c => W.catOf(D, c).group === g); return l.length ? `<p class="m" style="margin:12px 0 7px">${g}</p><div class="chips w">${l.map(c => chip(v === c, c, a, c)).join('')}</div>` : ''; }).join('') + `<button class="link" style="margin-top:10px" ${act('newcat')}>Add your own type</button>` : `<div class="chips w">${top.map(c => chip(v === c, c, a, c)).join('')}<button class="chip" style="color:var(--green)" ${act('allt')}>More types</button></div>`;
}
/* The dropper: tap or drag on the photo to read the colour of the cloth */
let drop = null; const dropItem = () => drop && (drop.a === 'fcol' ? F : K && by(K.ids[K.n]));
const colourOf = a => a === 'fcol' ? F : K && by(K.ids[K.n]);
function dropSheet(a) {
  const x = colourOf(a); if (!x || !x.photo) return; drop = { a, hex: '', x: .5, y: .5, names: [] };
  sheet(`<h1>Pick the colour from the photo</h1><p class="m" style="margin:2px 0 12px">Tap the cloth, or drag the point. Avoid shadows and prints.</p><div class="drop" id="drop"><img id="dimg" src="photos/${x.photo}" alt="" draggable="false"><i id="dpt"></i></div><div id="dres"></div>`);
  const im = $('#dimg'), box = $('#drop'), start = () => {
    if (!im.naturalWidth || !drop) return; const k = Math.min(1, 700 / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement('canvas'); c.width = Math.round(im.naturalWidth * k); c.height = Math.round(im.naturalHeight * k);
    drop.g = c.getContext('2d', { willReadFrequently: true }); drop.g.drawImage(im, 0, 0, c.width, c.height); drop.w = c.width; drop.h = c.height; const p = dropStart(); dropAt(p[0], p[1]);
  };
  im.onload = start; if (im.complete) start();
  const go = e => { const r = im.getBoundingClientRect(); if (drop && drop.g) dropAt((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height); };
  box.onpointerdown = e => { e.preventDefault(); try { box.setPointerCapture(e.pointerId); } catch (_) { } go(e); }; box.onpointermove = e => { if (e.buttons) go(e); };
}
/* Where the point starts: the most common colour around the middle, so a label, button or print isn't picked first */
function dropStart() {
  const m = {}; for (let r = 0; r < 9; r++) for (let c = 0; c < 9; c++) { const x = .28 + c * .055, y = .3 + r * .055, n = W.nearestColours(patch(x, y).hex)[0]; (m[n] = m[n] || []).push([x, y, Math.hypot(x - .5, y - .52)]); }
  return Object.values(m).sort((a, b) => b.length - a.length)[0].sort((a, b) => a[2] - b[2])[0];
}
/* Averages a small patch, leaving out its brightest and darkest pixels, so one thread or speck doesn't decide it */
function patch(px, py) {
  const d = drop, r = 5, cx = Math.round(Math.max(0, Math.min(1, px)) * (d.w - 1)), cy = Math.round(Math.max(0, Math.min(1, py)) * (d.h - 1)), at = [cx / (d.w - 1), cy / (d.h - 1)];
  const x0 = Math.max(0, cx - r), y0 = Math.max(0, cy - r), b = d.g.getImageData(x0, y0, Math.min(d.w, cx + r + 1) - x0, Math.min(d.h, cy + r + 1) - y0).data, l = [];
  for (let n = 0; n < b.length; n += 4) l.push([b[n], b[n + 1], b[n + 2]]); l.sort((p, q) => p[0] + p[1] + p[2] - q[0] - q[1] - q[2]); const m = l.slice(Math.floor(l.length * .2), Math.ceil(l.length * .8));
  return { at, hex: '#' + [0, 1, 2].map(k => Math.round(m.reduce((s, p) => s + p[k], 0) / m.length).toString(16).padStart(2, '0')).join('') };
}
function dropAt(px, py) {
  const d = drop, s = patch(px, py); d.x = s.at[0]; d.y = s.at[1]; d.hex = s.hex;
  const it = dropItem() || {}; d.names = W.nearestColours(d.hex, ['Watch', 'Belt', 'Jewellery'].includes(it.cat)); const pt = $('#dpt'); pt.style.cssText = `left:${d.x * 100}%;top:${d.y * 100}%;background:${d.hex};display:block`;
  $('#dres').innerHTML = `<div class="row" style="margin:14px 0 12px"><span class="shade" style="background:${d.hex}"></span><p class="sp" style="font-weight:600">${d.names[0]}<small>${G.email ? 'Closest match. Claude Code confirms the name the next time you run it.' : 'Closest match to this point'}</small></p></div><div class="chips w">${d.names.map((n, k) => `<button class="chip ${k ? '' : 'on'}" ${act('dropuse', n)}><i class="sd" style="background:${W.COLORS[n].hex}"></i>${n}</button>`).join('')}</div><div class="row" style="margin-top:16px">${btn('Cancel', act('close'), 'o')}${btn('Use ' + d.names[0].toLowerCase(), act('dropuse', d.names[0]), '', 'check')}</div>`;
}
function colourPick(v, a) {
  const it = colourOf(a), ex = it && W.isHex(it.shade) ? it.shade : '';
  const l = allC ? Object.keys(W.COLORS) : CC.concat(v && !CC.includes(v) ? v : []);
  return `<div class="sw">${it && it.photo ? `<button aria-label="Pick the colour from the photo" ${act('drop', a)}><i class="dr" style="${ex ? 'background:' + ex + ';color:' + (parseInt(ex.slice(3, 5), 16) > 140 ? '#17211d' : '#fff') : ''}">${i('drop')}</i>From photo</button>` : ''}${l.map(c => `<button class="${v === c ? 'on' : ''}" aria-pressed="${v === c}" ${act(a, c)}><i style="background:${c === 'Multicolour' ? 'conic-gradient(#b8343f,#e6cf6b,#3f7a50,#5f86b5,#6c5488,#b8343f)' : W.COLORS[c].hex}"></i>${c}</button>`).join('')}</div>${allC ? '' : `<button class="link" ${act('allc')}>More colours</button>`}`;
}
function vEdit(id) {
  if (!F || F.key !== id) { startForm(id); F.more = !F.isNew; allT = allC = false; }
  const ok = F.cat;
  return headB(F.isNew ? 'Add item' : 'Edit details') + `<div class="row"><div style="width:44%">${F.photo || F.cat ? tile(F).replace('style="', 'style="aspect-ratio:1;') : `<div class="tile" style="aspect-ratio:1"><span class="m">No photo yet</span></div>`}</div><div class="sp" style="display:grid;gap:9px">${btn('Camera', act('cam'), 'o', 'cam')}${btn('Gallery', act('gal'), 'o', 'pic')}${F.photo && aiOn() ? btn(F.busy ? 'Looking at it…' : 'Fill with AI', act('aifill') + (F.busy ? ' disabled' : ''), '', 'spark') : ''}</div></div>${F.ai ? '<div class="note" style="margin-top:14px"><b>Filled in by AI</b><small>Check the details below, then save.</small></div>' : ''}
  ${labClear('What is it?', F.cat, 'fcat')}${typePick(F.cat, 'fcat')}
  ${labClear(F.cat === 'Watch' ? 'Strap colour' : 'Main colour', F.color, 'fcol')}${colourPick(F.color, 'fcol')}
  ${moreRow(F, F.more, 'fmore')}${F.more ? detailFields(F, 'f', 'fset', 'fmul') : ''}
  <div style="height:20px"></div>${btn(F.isNew ? 'Save to wardrobe' : 'Save changes', act('fsave') + (ok || F.photo ? '' : ' disabled'), '', 'check')}<small style="text-align:center;margin-top:9px">${F.isNew ? ok || F.photo ? 'You can change anything later.' : 'Choose what it is, or add a photo.' : 'The earlier version is kept, so you can go back to it.'}</small>
  ${F.isNew ? '' : `<div style="height:16px"></div>${btn('Delete item', act('del', id), 'd')}`}`;
}
/* Quick add: photos become items at once, then two taps each. Leaving early loses nothing. */
let K = null;
function vQuick() {
  if (K) K.ids = K.ids.filter(by); const x = K && by(K.ids[K.n]); if (!x) return headB('Add photos') + `<div class="empty"><h1>All added</h1><p>Your photos are in your wardrobe.</p>${btn('Open wardrobe', act('tab', 'wardrobe'))}</div>`;
  const last = K.n >= K.ids.length - 1, any = x.cat || x.color || K.touched[x.id];
  return headB(K.ids.length > 1 ? `Item ${K.n + 1} of ${K.ids.length}` : 'New item') + tile(x, 'fit', '', 1).replace('style="', 'style="height:min(52vw,230px);') + `${labClear('What is it?', x.cat, 'qcat')}${typePick(x.cat, 'qcat')}${labClear(x.cat === 'Watch' ? 'Strap colour' : 'Main colour', x.color, 'qcol')}${colourPick(x.color, 'qcol')}
    ${moreRow(x, K.more, 'qmore')}${K.more ? detailFields(x, 'qf', 'qset', 'qmul') : ''}
    <div style="height:18px"></div><div class="row">${K.n ? btn('Back', act('qprev'), 'o').replace('class="btn', 'style="flex:.6" class="btn') : ''}${btn(last ? any ? 'Done' : 'Skip and finish' : any ? 'Next' : 'Skip this one', act('qnext'), any ? '' : 'o', any ? 'check' : '')}</div>${!last ? `<div class="row" style="justify-content:center"><button class="link" ${act('qend')}>Fill in the rest later</button></div>` : ''}
    <small style="text-align:center;margin-top:8px">Already saved. Everything here is optional, and you can change it later.</small><div class="row" style="justify-content:center"><button class="link" style="color:var(--red)" ${act('qdel')}>Remove this photo</button></div>`;
}
function addPhotos(files) {
  delete D.wait; if (!files.length) return save(); const now = Date.now(), ids = files.map((f, n) => { const id = W.uid() + n; D.items.push({ id, photo: f, status: 'active', createdAt: now, condAt: now, condition: 'Good', edited: {}, organised: false, styles: [], seasons: [] }); return id; });
  touch(); K = { ids, n: 0, touched: {}, more: false }; allT = allC = false; filter = { group: 'All', q: '', status: 'active' }; if (route()[0] === 'quick') render(); else nav('quick');
}
/* One detail changed outside the full form */
function setField(x, o) { const now = Date.now(); if (!K || !K.ids.includes(x.id)) W.track(D, x.id, 'You', W.before(x, o), now); x.edited = x.edited || {}; Object.keys(o).forEach(k => { const v = o[k]; if (v == null || v === '' || Array.isArray(v) && !v.length && k !== 'styles' && k !== 'seasons') delete x[k]; else x[k] = v; x.edited[k] = now; if (k === 'condition') x.condAt = now; }); if (K && K.ids.includes(x.id)) K.touched[x.id] = 1; }
function saveForm(again) {
  const now = Date.now(), old = by(F.id), x = {}; W.FIELDS.forEach(k => { if (F[k] !== undefined && F[k] !== '') x[k] = F[k]; });
  if (x.price) x.price = Math.max(0, +x.price) || undefined; if (x.quality) x.quality = +x.quality;
  if (old) {
    const ch = W.FIELDS.filter(k => JSON.stringify(old[k] || null) !== JSON.stringify(x[k] || null)), big = ch.filter(k => ['photo', 'cat'].includes(k) || k === 'color' && !(ch.includes('shade') && x.shade));
    if (again === undefined && !F.ai && old.organised && big.length) {
      return sheet(`<h1>Organise this again?</h1><p class="m" style="margin-bottom:16px;font-size:15px">You changed its ${big.map(k => ({ photo: 'photo', cat: 'category', color: 'colour' }[k])).join(' and ')}. It can go in your next “new items” export.</p><div class="row">${btn('No, keep as is', act('fagain', 0), 'o')}${btn('Yes, include it', act('fagain', 1))}</div>`);
    }
    W.track(D, old.id, F.ai ? 'You, with AI' : 'You', W.before(old, Object.assign(Object.fromEntries(W.FIELDS.map(k => [k, null])), x)), now);
    W.FIELDS.forEach(k => { if (x[k] === undefined) delete old[k]; else old[k] = x[k]; }); old.edited = old.edited || {}; ch.forEach(k => old.edited[k] = now);
    if (ch.includes('condition')) old.condAt = now; if (again) old.organised = false; if (F.ai) old.organised = true;
  } else { D.items.push(Object.assign({ id: F.id, createdAt: now, condAt: now, edited: {}, organised: !!F.ai, status: 'active' }, x)); if (F.shopId) { const s = D.shop.find(z => z.id === F.shopId); if (s) s.status = 'bought'; } }
  const isNew = F.isNew; F = null; delete D.draft; replan(); touch(); closeSheet(); toast(isNew ? 'Saved to your wardrobe' : 'Changes saved'); if (isNew) { depth = 0; nav('wardrobe', true); } else back();
}
/* New or changed clothes refresh future days, never today or days the user fixed */
function replan() { const t = today(); Object.keys(D.plan).forEach(k => { if (k > t && !D.plan[k].locked) D.plan[k] = { style: D.plan[k].style, items: [] }; }); if (D.plan[t] && !D.plan[t].items.length) D.plan[t] = { style: D.plan[t].style, items: [] }; }
function addMenu() { sheet(`<h1>Add to your wardrobe</h1><div class="g2"><button class="card big" ${act('addgal')}>${i('pic')}<b>Gallery</b><small>Choose one or many</small></button><button class="card big" ${act('addcam')}>${i('cam')}<b>Camera</b><small>Take a photo now</small></button></div><p class="m" style="margin-top:12px;text-align:center">One item in each photo.</p><div class="row" style="justify-content:center"><button class="link" ${act('go', 'edit/new')}>Add without a photo</button></div>`); }

/* ---------- week and outfits ---------- */
function vWeek() {
  ensurePlan(); let h = head('Week') + `<div class="chips" style="margin-bottom:16px">${chip(weekTab === 'plan', 'Schedule', 'wtab', 'plan')}${chip(weekTab === 'out', 'Outfit ideas', 'wtab', 'out')}${chip(weekTab === 'saved', 'Saved ' + (D.outfits.length || ''), 'wtab', 'saved')}</div>`;
  if (weekTab === 'plan') {
    const t = today();
    h += Array.from({ length: 7 }, (_, n) => W.addDays(t, n)).map((d, n) => { const p = D.plan[d] || { items: [] }; return `<div class="day"><div class="row"><div class="sp"><b>${n === 0 ? 'Today' : n === 1 ? 'Tomorrow' : nice(d)}</b><button class="link" style="padding:0;min-height:30px;display:block;font-size:14px" ${act('daystyle', d)}>${esc(p.style || 'Casual')}</button></div>${p.locked ? `<span class="m" title="Fixed">${i('lock')}</span>` : ''}<button class="ic" aria-label="Show another outfit" ${act('another', d)}>${i('swap')}</button><button class="ic" aria-label="Change pieces" ${act('go', 'compose/' + d)}>${i('edit')}</button></div>${p.items.length ? `<div class="pics">${p.items.map(by).filter(Boolean).map(x => tile(x)).join('')}</div><small style="margin-top:9px">${esc(names(p.items))}</small>` : '<small style="margin-top:8px">No matching outfit. Try another style or add more clothes.</small>'}</div>`; }).join('');
    return h + btn('Plan the week again', act('replan'), 'o', 'swap');
  }
  if (weekTab === 'saved') return h + (D.outfits.length ? D.outfits.map(o => `<div style="margin-bottom:26px">${look(o.items)}<div class="row" style="margin-top:9px"><p class="sp" style="font-weight:600">${esc(o.name || names(o.items))}<small>${esc([o.style, o.why].filter(Boolean).join('. '))}</small></p><button class="ic" aria-label="Wear on a day" ${act('useday', o.id)}>${i('week')}</button><button class="ic" aria-label="Remove" ${act('unsave', o.id)}>${i('x')}</button></div></div>`).join('') : '<div class="empty"><h1>No saved outfits</h1><p>Tap the heart on an outfit idea to keep it here, or build your own.</p></div>') + btn('Build an outfit', act('go', 'compose/new'), 'o', 'add');
  const s = W.suggest(D, outStyle, today(), { limit: 40 }), seen = {}, list = s.filter(o => { const k = o.core[0]; seen[k] = (seen[k] || 0) + 1; return seen[k] <= 2; }), saved = new Set(D.outfits.map(o => W.keyOf(o.core || o.items)));
  return h + `<div class="chips" style="margin-bottom:16px">${W.STYLES.map(x => chip(outStyle === x, x, 'ostyle', x)).join('')}</div>` + (list.length ? list.slice(0, outN).map(o => `<div style="margin-bottom:26px">${look(o.ids)}<div class="row" style="margin-top:9px"><p class="sp" style="font-weight:600">${esc(names(o.ids))}<small>${esc(o.why)}</small></p><button class="ic" aria-label="Not for me" ${act('reject', o.key)}>${i('x')}</button><button class="ic ${saved.has(o.key) ? 'on' : ''}" aria-label="Save outfit" ${act('saveout', o.key)}>${i('heart')}</button></div></div>`).join('') + (list.length > outN ? btn('Show more', act('more'), 'o') : '') : `<div class="empty"><h1>No ${outStyle.toLowerCase()} outfits yet</h1><p>You need a matching top and bottom marked for this style.</p></div>`);
}
const SLOTS = [['top', 'Top'], ['bottom', 'Bottom'], ['full', 'Full outfit'], ['layer', 'Layer'], ['shoes', 'Shoes'], ['belt', 'Belt'], ['watch', 'Watch'], ['extra', 'Accessory']];
function vCompose(d) {
  if (!comp || comp.d !== d) comp = { d, ids: d === 'new' ? [] : ((D.plan[d] || {}).items || []).slice() };
  const notes = W.judge(D, comp.ids), at = s => comp.ids.map(by).find(x => x && W.slotOf(D, x) === s);
  return headB(d === 'new' ? 'Build an outfit' : d === today() ? 'Today’s outfit' : nice(d)) + `<div class="list">${SLOTS.map(([s, l]) => { const x = at(s); return li(x ? tile(x, 'th') : `<span class="th tile"></span>`, x ? esc(nameOf(x)) : 'None', l, go, act('slot', s)); }).join('')}</div>${notes.length ? `<div class="note w" style="margin-top:14px"><b>Worth checking</b>${notes.map(n => `<small>${esc(n)}</small>`).join('')}</div>` : comp.ids.length > 1 ? '<div class="note" style="margin-top:14px"><b>These work together</b></div>' : ''}<div style="height:18px"></div>${btn(d === 'new' ? 'Save outfit' : 'Use this outfit', act('csave') + (comp.ids.length ? '' : ' disabled'), '', 'check')}`;
}
function slotSheet(s) { const a = D.items.filter(x => W.usable(x) && W.slotOf(D, x) === s), o = comp.ids.map(by).filter(x => x && W.slotOf(D, x) !== s), bad = x => W.judge(D, o.map(z => z.id).concat(x.id)).length; a.sort((x, y) => bad(x) - bad(y)); sheet(`<h1>Choose ${SLOTS.find(x => x[0] === s)[1].toLowerCase()}</h1><div class="list">${li('<span class="th tile"></span>', 'None', '', '', act('pick', s, ''))}${a.map(x => li(tile(x, 'th'), esc(nameOf(x)), bad(x) ? 'Harder to match' : 'Matches', '', act('pick', s, x.id))).join('')}</div>${a.length ? '' : '<p class="m" style="margin-top:12px">You have nothing available for this yet.</p>'}`); }

/* ---------- shop ---------- */
function vShop() {
  let h = head('Shop') + `<div class="chips" style="margin-bottom:16px">${chip(shopTab === 'list', 'Buying list', 'stab', 'list')}${chip(shopTab === 'check', 'Should I buy this?', 'stab', 'check')}${chip(shopTab === 'size', 'My sizes', 'stab', 'size')}</div>`;
  if (shopTab === 'size') return h + `<div style="display:grid;gap:10px">${Object.entries(D.settings.sizes).map(([k, v]) => `<label class="fld"><span>${esc(k)}</span><input data-size="${esc(k)}" value="${esc(v)}" placeholder="Not set"></label>`).join('')}</div><div class="note" style="margin-top:18px"><b>Check before you pay</b><small>Shoulder seams sit at the edge of your shoulder.</small><small>T-shirts are 180 to 220 GSM, polos 220 or more.</small><small>Stitching is tight, with no loose threads.</small><small>Straight or regular fit, no big logos.</small></div>`;
  if (shopTab === 'check') {
    const r = W.check(D, Q), g = (W.catOf(D, Q.cat) || {}).group;
    return h + `<label class="fld"><span>What is it?</span><select data-q="cat">${W.GROUPS.map(G => `<optgroup label="${G}">${Object.keys(W.CATS).filter(c => W.CATS[c].group === G).map(c => `<option ${c === Q.cat ? 'selected' : ''}>${c}</option>`).join('')}</optgroup>`).join('')}</select></label><div style="height:10px"></div><label class="fld"><span>Main colour</span><select data-q="color">${Object.keys(W.COLORS).map(c => `<option ${c === Q.color ? 'selected' : ''}>${c}</option>`).join('')}</select></label>
    <div class="card" style="margin-top:16px"><div class="row" style="align-items:flex-start">${tile({ id: 'q', cat: Q.cat, color: Q.color }, 'th').replace('style="', 'style="width:92px;height:92px;')}<div class="sp"><p class="verdict ${r.verdict}">${{ buy: 'Yes, buy it', maybe: 'Think about it', skip: 'Skip it' }[r.verdict]}</p><p class="m" style="font-size:14px">${r.text}</p></div></div>
    ${r.unit ? `<p style="margin-top:12px"><b>${r.n}</b> ${r.unit === 'outfits' ? r.n === 1 ? 'outfit' : 'outfits' : r.unit} with what you own</p>` : ''}${r.works.length ? `<div class="row" style="margin-top:9px;overflow-x:auto">${r.works.slice(0, 5).map(x => tile(x, 'th')).join('')}</div>` : ''}${r.similar.length ? `<p style="margin-top:14px;font-weight:600">You already own</p><div class="row" style="margin-top:7px">${r.similar.slice(0, 5).map(x => tile(x, 'th')).join('')}</div>` : ''}</div><div style="height:14px"></div>${btn('Add to buying list', act('addshop'), 'o', 'add')}`;
  }
  const open = D.shop.filter(s => s.status === 'open'), done = D.shop.filter(s => s.status === 'bought'), rounds = [...new Set(open.map(s => s.round))];
  const sum = a => { const lo = a.reduce((n, s) => n + (s.lo || 0), 0), hi = a.reduce((n, s) => n + (s.hi || s.lo || 0), 0); return hi ? 'About ' + money(lo) + ' to ' + money(hi) : ''; };
  if (D.shop.some(s => /^s\d+$/.test(s.id)) && !D.items.some(x => x.organised)) h += '<div class="note" style="margin-bottom:6px"><b>This is a starting list</b><small>It will be adjusted once your own clothes are organised, so wait before buying everything.</small></div>';
  h += rounds.map(r => { const a = open.filter(s => s.round === r); return `<h2>${esc(r)}</h2><p class="m" style="margin:-6px 0 10px">${sum(a)}</p><div class="list">${a.map(s => li(tile(s, 'th').replace('style="', 'style="width:62px;height:62px;'), esc(s.name), esc(s.why || ''), '', act('shopitem', s.id))).join('')}</div>`; }).join('');
  if (!open.length) h += '<div class="empty"><h1>Nothing to buy</h1><p>Use “Should I buy this?” when something catches your eye.</p></div>';
  if (done.length) h += `<h2>Bought</h2><div class="list">${done.map(s => li(tile(s, 'th'), esc(s.name), 'Bought', '', act('shopitem', s.id))).join('')}</div>`;
  return h;
}
function shopSheet(id) { const s = D.shop.find(x => x.id === id), r = W.check(D, s); sheet(`<div class="row" style="margin-bottom:14px">${tile(s, 'th').replace('style="', 'style="width:96px;height:96px;')}<div class="sp"><h1 style="margin:0">${esc(s.name)}</h1><p class="m">${s.hi ? money(s.lo) + ' to ' + money(s.hi) : ''}</p></div></div><p>${esc(s.why || '')}</p>${r && D.items.some(W.usable) && r.unit && s.status === 'open' ? `<p class="m" style="margin-top:8px">Matches ${r.n} ${r.unit} right now.${r.similar.length ? ' You already own ' + count(r.similar.length, 'similar item') + '.' : ''}</p>` : ''}<div style="height:18px"></div>${s.status === 'open' ? btn('I bought this', act('bought', id), '', 'check') : btn('Move back to the list', act('unbuy', id), 'o')}<div style="height:10px"></div><div class="row">${btn('Close', act('close'), 'o')}${btn('Remove', act('delshop', id), 'd')}</div>`); }

/* ---------- progress ---------- */
function vProgress() {
  const m = W.mix(D), c = W.colours(D), tot = c.reduce((n, x) => n + x[1], 0), own = W.owned(D), t = today();
  if (!m.n) return head('Progress') + `<div class="empty"><div class="tile">${drawing('Kurta', 'Maroon')}</div><h1>Nothing to measure yet</h1><p>Your style balance and colour variety appear once your clothes have a category and colour.</p></div>`;
  const recent = D.wears.filter(w => W.gap(w.date, t) < 30);
  const top = own.map(x => [x, W.wearsOf(D, x.id).length]).filter(x => x[1]).sort((a, b) => b[1] - a[1]).slice(0, 5), top3 = c.slice(0, 3).reduce((n, x) => n + x[1], 0), spent = own.reduce((n, x) => n + (+x.price || 0), 0);
  const low = m.rows.slice().sort((a, b) => (b.target - b.pct) - (a.target - a.pct))[0];
  return head('Progress') + `<h2 style="margin-top:4px">Style balance</h2><div class="card">${m.rows.map(r => `<div style="margin-bottom:15px"><div class="row"><b class="sp" style="font-weight:600">${r.style}</b><span class="m">${r.pct}% of ${r.target}% target</span></div><div class="bar"><i style="width:${r.pct}%"></i><u style="left:${r.target}%"></u></div></div>`).join('')}<small>${low.target - low.pct > 4 ? 'You’re shortest on ' + low.style.toLowerCase() + ' clothes.' : 'Your wardrobe is close to its target.'}</small></div>
  <h2>Colours you own</h2><div class="card"><div class="cols">${c.map(x => `<span style="flex:${x[1]};background:${W.COLORS[x[0]].hex}"></span>`).join('')}</div><p style="margin-top:11px">${c.slice(0, 5).map(x => esc(x[0]) + ' ' + x[1]).join(', ')}</p><small>${tot >= 6 && top3 / tot > .6 ? `Three colours make up ${Math.round(top3 / tot * 100)}% of your clothes. Add something different next.` : count(c.length, 'colour') + ' across ' + count(tot, 'item') + '.'}</small></div>
  <h2>Last 30 days</h2><div class="g2">${[['Clothes and shoes worn', worn30().length + ' of ' + wearables().length, 'list/worn'], ['Days logged', new Set(recent.map(w => w.date)).size, 'days'], ['Not worn yet', neverWorn().length, 'list/unworn'], ['Wardrobe cost', spent ? money(spent) : 'Add prices', 'list/cost']].map(f => `<button class="fld tap" ${act('go', f[2])}><span>${f[0]}</span><b style="font-size:18px">${f[1]}</b></button>`).join('')}</div>
  ${top.length ? `<h2>Most worn</h2><div class="list">${top.map(([x, n]) => li(tile(x, 'th'), esc(nameOf(x)), x.price ? money(Math.round(x.price / n)) + ' per wear' : '', `<span class="n">${n}</span>`, act('open', x.id))).join('')}</div>` : ''}`;
}

/* ---------- settings, export, import ---------- */
const WD = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
function vSettings() {
  return headB('Settings') + `<h2 style="margin-top:6px">Reminders</h2><div class="list"><button class="li" role="switch" aria-checked="${D.settings.remind}" ${act('remind')}><p>Remind me to back up<small>Shown on Today, once a week after changes</small></p><span class="tog ${D.settings.remind ? 'on' : ''}"></span></button></div>
  <h2>Claude Code</h2><div class="list"><button class="li" role="switch" aria-checked="${D.settings.autoApply}" ${act('autoset')}><p>Apply its changes automatically<small>Keeps anything you changed yourself. You can undo.</small></p><span class="tog ${D.settings.autoApply ? 'on' : ''}"></span></button></div>
  <h2>My week</h2><p class="m" style="margin:-6px 0 10px">What you usually dress for on each day.</p><div class="list">${[1, 2, 3, 4, 5, 6, 0].map(n => `<label class="li"><p>${WD[n]}</p><select data-wd="${n}" style="border:0;background:none;font-weight:600;color:var(--green);min-height:40px">${W.STYLES.map(s => `<option ${D.settings.week[n] === s ? 'selected' : ''}>${s}</option>`).join('')}</select></label>`).join('')}</div>
  <h2>Wardrobe</h2><div class="list">${li('', 'Expected wears', 'How long each type should last', go, act('go', 'wears'))}${li('', 'Add a category', Object.keys(D.customCats).join(', ') || 'For anything missing from the list', go, act('newcat'))}</div>
  <h2>App version</h2>${N.web ? `<div class="list">${li('', 'My Wardrobe ' + esc(N.version()) + ' for the web', 'Updates by itself')}</div>` : updateCard(true) + `<div class="list">${li('', 'My Wardrobe ' + esc(N.version ? N.version() : ''), U.busy === 'check' ? 'Checking…' : 'Tap to check for a new version', go, act('upcheck'))}<button class="li" role="switch" aria-checked="${D.settings.autoUpdate}" ${act('upset')}><p>Look for new versions<small>Once a day, from the app’s website</small></p><span class="tog ${D.settings.autoUpdate ? 'on' : ''}"></span></button></div>`}
  <p class="m" style="margin-top:22px;text-align:center">Goes online only for Google Drive, your AI key and app updates.</p>`;
}
function vExpected() { const c = [...new Set(D.items.map(x => x.cat).filter(Boolean))]; return headB('Expected wears') + `<p class="m" style="margin-bottom:14px">Used to estimate life remaining. Material adjusts it slightly.</p>` + (c.length ? `<div class="g2">${c.map(k => `<label class="fld"><span>${esc(k)}</span><input type="number" inputmode="numeric" min="1" data-exp="${esc(k)}" value="${D.settings.expected[k] || W.catOf(D, k).exp}"></label>`).join('')}</div>` : '<p>Categories appear here once you add clothes.</p>'); }
function vExport() {
  const p = W.pending(D), n = p.length, two = k => `<div class="row" style="margin-top:14px">${btn('Save file', act('exp', k, 'save') + (busy ? ' disabled' : ''), '', 'down')}${btn('Share', act('exp', k, 'share') + (busy ? ' disabled' : ''), 'o', 'up')}</div>`;
  return headB('Export') + `<div class="card"><b>New items only</b><small style="margin-top:3px">${n ? 'Has photos of the ' + count(n, 'item') + ' not organised yet, a text list of the rest, and instructions. Give the file to Claude Code to get them organised.' : 'Everything is organised, so there’s nothing new to send.'}</small>${n ? `<div class="row" style="margin-top:11px;overflow:hidden">${p.slice(0, 5).map(x => tile(x, 'th')).join('')}${n > 5 ? `<b>+${n - 5}</b>` : ''}</div>${two('new')}` : ''}</div>
  <div class="card" style="margin-top:14px"><b>Full backup</b><small style="margin-top:3px">${count(D.items.length, 'item')} with all photos, outfits and wear history. Keep a copy somewhere other than this phone.</small><small style="margin-top:6px">${D.lastFull ? 'Last made ' + ago(W.iso(new Date(D.lastFull))) : 'You haven’t made one yet'}</small>${two('full')}</div><p class="m" style="margin-top:14px">Files aren’t password protected, so share them only with people you trust.</p>`;
}
const LAB = W.LABELS;
function vImport() {
  if (!imp) return headB('Import') + `<p class="m" style="margin-bottom:16px">Choose a wardrobe ZIP file.</p>${btn('Choose file', act('import'), '', 'down')}`;
  const p = imp.p, f = imp.f, L = [[p.added.length, 'new item', 'new items'], [p.updated.length, 'item updated', 'items updated'], [p.outfits, 'new outfit', 'new outfits'], [p.shop, 'buying list change', 'buying list changes'], [p.suggestions, 'suggestion', 'suggestions'], [p.wears, 'wear log entry', 'wear log entries']].filter(x => x[0]);
  const v = x => Array.isArray(x) ? x.join(', ') : x == null || x === '' ? 'Not set' : x;
  return headB(imp.drive ? 'From Google Drive' : 'Import') + `<div class="card"><b>What will change</b>${L.length ? L.map(x => `<p style="margin-top:7px"><b>${x[0]}</b> ${x[0] === 1 ? x[1] : x[2]}</p>`).join('') : '<p class="m" style="margin-top:6px">This file matches what you already have.</p>'}${p.skipped ? `<small style="margin-top:8px">${count(p.skipped, 'item')} you deleted will stay deleted.</small>` : ''}</div>
  ${p.updated.length ? `<h2>Updated items</h2><div class="list">${p.updated.slice(0, 60).map(u => [u, Object.assign({}, by(u.id), f.data.items.find(z => z.id === u.id), { photo: (by(u.id) || {}).photo })]).map(([u, x]) => li(tile(x, 'th'), esc(nameOf(x)), u.fields.length ? esc('Changes ' + u.fields.map(k => LAB[k]).join(', ')) : 'Marked as organised')).join('')}</div>` : ''}
  ${p.conflicts.length ? `<h2>You both changed these</h2>${p.conflicts.map(c => { const k = c.id + ':' + c.field, w = imp.c[k] || 'mine'; return `<div class="card" style="margin-bottom:10px"><b>${esc(c.name)}: ${LAB[c.field]}</b><div class="chips w" style="margin-top:9px">${c.field === 'photo' ? chip(w === 'mine', 'Keep my photo', 'conf', k, 'mine') + chip(w === 'theirs', 'Use the file’s photo', 'conf', k, 'theirs') : chip(w === 'mine', 'Mine: ' + v(c.mine), 'conf', k, 'mine') + chip(w === 'theirs', 'File: ' + v(c.theirs), 'conf', k, 'theirs')}</div></div>`; }).join('')}` : ''}
  <div style="height:20px"></div>${imp.first ? btn('Bring to this phone', act('dorestore') + (busy ? ' disabled' : ''), '', 'check')  : ''}${imp.first ? '' : btn('Merge into my wardrobe', act('domerge') + (busy ? ' disabled' : ''), '', 'check')}${imp.first ? '' : '<small style="text-align:center;margin:8px 0 14px">Keeps your wear history and anything you added since.</small>'}${f.kind === 'full' && !imp.first ? btn('Replace everything', act('doreplace') + (busy ? ' disabled' : ''), 'd') + '<small style="text-align:center;margin-top:8px">For a new phone. Removes what’s in the app now.</small>' : ''}`;
}

/* ---------- actions ---------- */
/* The worn buttons swap places, so a quick second tap would put back what was just undone */
let wornAt = 0, wornDo = ''; const tooSoon = k => { const n = Date.now(); if (n - wornAt < (k === wornDo ? 350 : 900)) return true; wornAt = n; wornDo = k; return false; };
const unlog = id => { D.wears = D.wears.filter(x => x.id !== id); D.unworn = (D.unworn || []).concat(id).slice(-300); };
function logWear(ids, d) { const w = { id: W.uid(), date: d, at: Date.now(), items: ids.slice() }; D.wears.push(w); touch(); toast('Logged for today', () => { unlog(w.id); touch(); }); }
function setStatus(id, s) { const x = by(id), o = x.status; if (o === s) return; x.status = s; (x.edited = x.edited || {}).status = Date.now(); replan(); touch(); toast(s === 'active' ? 'Back in your wardrobe' : 'Moved to ' + W.STATUS[s].toLowerCase().replace(/^to /, ''), () => { x.status = o; replan(); touch(); }); }
const req = (fn, cb) => { const id = W.uid(); waiting[id] = cb; fn(id); };
const setPhoto = files => { if (files.length && F) { F.photo = files[0]; delete F.thumb; render(); } };
const keepDraft = () => { D.draft = JSON.parse(JSON.stringify(F)); save(); };
const A = {
  tab: t => { depth = 0; scrolls['#/' + t] = 0; nav(t, true); }, go: r => { closeSheet(); if (r === 'edit/new') F = null; if (/^compose/.test(r)) comp = null; nav(r); }, back: () => { if (route()[0] === 'profile') P = null; if (route()[0] === 'edit') { F = null; if (D.draft) { delete D.draft; save(); } } back(); }, open: id => { closeSheet(); histAll = false; nav('item/' + id); }, close: () => { closeSheet(); render(); }, yes: () => { closeSheet(); onYes(); },
  wore: d => { if (tooSoon('on')) return; logWear(D.plan[d].items, today()); render(); }, woreone: id => { if (tooSoon('on')) return; if (wornToday().some(w => w.items.includes(id))) return toast('Already logged for today'); logWear([id], today()); render(); },
  another: d => { const p = D.plan[d], st = (p && p.style) || 'Casual', l = W.suggest(D, st, d, { limit: 12 }).filter(o => !p || o.key !== p.key); if (!l.length) return toast('No other outfit fits this day yet'); const o = l[swap++ % l.length]; D.plan[d] = { style: st, items: o.ids, key: o.key, why: o.why, at: Date.now() }; save(); render(); },
  sug: (id, y) => { const s = D.suggestions.find(x => x.id === id), x = by(s.itemId); s.done = true; if (+y && x && s.change) { W.FIELDS.forEach(k => { if (k in s.change) { x[k] = s.change[k]; (x.edited = x.edited || {})[k] = Date.now(); } }); replan(); } touch(); render(); },
  group: g => { filter.group = g; render(); }, filters: filterSheet, setf: (k, v) => { filter[k] = filter[k] === v ? (k === 'status' ? 'active' : '') : v; const s = $('.sh').scrollTop; filterSheet(); $('.sh').scrollTop = s; }, clearf: () => { filter = { group: filter.group, q: '', status: 'active' }; closeSheet(); render(); },
  clean: () => { D.items.forEach(x => { if (x.status === 'wash') x.status = 'active'; }); replan(); touch(); toast('All clean'); render(); }, status: (id, s) => { setStatus(id, s); render(); },
  addmenu: addMenu, addgal: () => { closeSheet(); D.wait = 'add'; save(); req(id => N.pickPhotos(id, true), addPhotos); }, addcam: () => { closeSheet(); D.wait = 'add'; save(); req(id => N.takePhoto(id), addPhotos); },
  unwear: (wid, id) => { const w = D.wears.find(x => x.id === wid); if (!w || tooSoon('off')) return; if (id) w.items = w.items.filter(x => x !== id); if (!id || !w.items.length) unlog(wid); touch(); render(); },
  allt: () => { allT = true; render(); }, allc: () => { allC = true; render(); }, fmore: () => { F.more = !F.more; render(); },
  qcat: c => { const x = by(K.ids[K.n]); if (x.cat === c) { setField(x, { cat: '' }); touch(); return render(); } const old = (W.catOf(D, x.cat) || { styles: [] }).styles, o = { cat: c }; if (!(x.styles || []).length || JSON.stringify(old) === JSON.stringify(x.styles)) o.styles = W.catOf(D, c).styles.slice(); if (!(x.seasons || []).length) o.seasons = ['Sweater', 'Hoodie'].includes(c) ? ['Winter'] : ['All year']; setField(x, o); allT = false; touch(); render(); },
  drop: a => dropSheet(a),
  dropuse: n => { const d = drop, x = dropItem(); if (!d || !x) return closeSheet(); const o = { color: n, shade: d.hex }; if (d.a === 'fcol') { Object.assign(F, o); hit('color'); hit('shade'); } else { setField(x, o); touch(); } drop = null; allC = false; closeSheet(); render(); },
  qcol: c => { const x = by(K.ids[K.n]); setField(x, { color: x.color === c ? '' : c, shade: '' }); allC = false; touch(); render(); },
  qset: (k, v) => { const x = by(K.ids[K.n]); setField(x, { [k]: x[k] === v ? '' : v }); touch(); render(); }, qmul: (k, v) => { const x = by(K.ids[K.n]); setField(x, { [k]: flip(x[k], v, k) }); touch(); render(); },
  qmore: () => { K.more = !K.more; render(); }, qprev: () => { K.n--; allT = allC = false; render(); $('#main').scrollTop = 0; },
  qnext: () => { if (K.n < K.ids.length - 1) { K.n++; allT = allC = false; $('#main').scrollTop = 0; render(); $('#main').scrollTop = 0; } else A.qend(); },
  qend: () => { const n = K ? K.ids.length : 0; K = null; replan(); touch(); depth = 0; nav('wardrobe', true); toast(count(n, 'item') + ' added'); },
  qdel: () => { const id = K.ids[K.n]; D.items = D.items.filter(x => x.id !== id); D.deleted.push({ id, at: Date.now() }); K.ids.splice(K.n, 1); if (K.n >= K.ids.length) K.n = Math.max(0, K.ids.length - 1); touch(); if (!K.ids.length) { K = null; depth = 0; nav('wardrobe', true); toast('Photo removed'); } else render(); },
  version: (id, at) => { const h = W.versions(D, id).find(x => x.at === +at), x = by(id), v = W.versionAt(D, id, +at), show = (k, y) => k === 'photo' || k === 'thumb' ? (y ? `<img src="thumbs/${esc(y)}" alt="" style="width:64px;height:64px;border-radius:10px;object-fit:cover">` : 'None') : esc(W.shown(y)); sheet(`<h1>Before this change</h1><p class="m">${esc(h.by)}, ${when(h.at)}</p><div class="list" style="margin:14px 0">${Object.keys(v).filter(k => JSON.stringify(v[k]) !== JSON.stringify(x[k] == null ? null : x[k])).map(k => `<div class="li"><span class="m" style="width:30%">${W.LABELS[k].charAt(0).toUpperCase() + W.LABELS[k].slice(1)}</span><p style="font-weight:500">${show(k, v[k])}<small>Now: ${k === 'photo' || k === 'thumb' ? 'current picture' : show(k, x[k])}</small></p></div>`).join('') || '<div class="li"><p>This is the same as now.</p></div>'}</div><div class="row">${btn('Close', act('close'), 'o')}${btn('Go back to this', act('goback', id, at))}</div>`); },
  goback: (id, at) => { W.goBack(D, id, +at, Date.now()); closeSheet(); replan(); touch(); toast('Earlier version restored'); render(); }, morehist: () => { histAll = true; render(); },
  cam: () => { keepDraft(); req(id => N.takePhoto(id), setPhoto); }, gal: () => { keepDraft(); req(id => N.pickPhotos(id, false), setPhoto); },
  fg: g => { F.g = g; render(); }, fcat: c => { if (F.cat === c) { F.cat = ''; hit('cat'); return render(); } const old = (W.catOf(D, F.cat) || { styles: [] }).styles, auto = !F.styles.length || JSON.stringify(old) === JSON.stringify(F.styles); F.cat = c; F.g = ''; hit('cat'); if (auto) F.styles = W.catOf(D, c).styles.slice(); if (!F.seasons.length) F.seasons = ['Sweater', 'Hoodie'].includes(c) ? ['Winter'] : ['All year']; render(); }, fcol: c => { F.color = F.color === c ? '' : c; F.shade = ''; hit('color'); hit('shade'); render(); }, fset: (k, v) => { F[k] = F[k] === v ? '' : v; hit(k); render(); },
  fmul: (k, v) => { hit(k); F[k] = flip(F[k], v, k); render(); }, fsave: () => saveForm(), fagain: y => saveForm(!!+y),
  del: id => ask('Delete this item?', 'Its photo and details will be removed from the app. To stop wearing it but keep its history, use Given away instead.', 'Delete', () => { D.items = D.items.filter(x => x.id !== id); D.deleted.push({ id, at: Date.now() }); D.outfits = D.outfits.filter(o => !o.items.includes(id)); D.wears.forEach(w => w.items = w.items.filter(x => x !== id)); D.wears = D.wears.filter(w => w.items.length); D.history = D.history.filter(h => h.id !== id); F = null; delete D.draft; touch(); depth = 0; nav('wardrobe', true); toast('Item deleted'); }, true),
  wtab: t => { weekTab = t; scrolls[location.hash] = 0; $('#main').scrollTop = 0; render(); }, ostyle: s => { outStyle = s; outN = 6; render(); }, more: () => { outN += 6; render(); },
  daystyle: d => sheet(`<h1>${nice(d)}</h1><p class="m" style="margin-bottom:12px">What are you dressing for?</p><div class="chips w">${W.STYLES.map(s => chip((D.plan[d] || {}).style === s, s, 'setday', d, s)).join('')}</div>`),
  setday: (d, s) => { D.plan[d] = { style: s, items: [], at: Date.now() }; closeSheet(); ensurePlan(); save(); render(); },
  replan: () => { const t = today(); for (let n = 0; n < 7; n++) { const k = W.addDays(t, n); if (D.plan[k]) D.plan[k] = { style: D.plan[k].style, items: [] }; } D.plan = Object.assign(D.plan, W.planWeek(D, t, 7)); save(); toast('New plan ready'); render(); },
  saveout: k => { const n = D.outfits.findIndex(o => W.keyOf(o.core || o.items) === k); if (n >= 0) D.outfits.splice(n, 1); else { const o = W.suggest(D, outStyle, today(), { limit: 40 }).find(x => x.key === k); D.outfits.push({ id: W.uid(), items: o.ids, core: o.core, style: outStyle, why: o.why }); } touch(); render(); },
  unsave: id => { const n = D.outfits.findIndex(o => o.id === id), o = D.outfits.splice(n, 1)[0]; touch(); render(); toast('Outfit removed', () => { D.outfits.splice(n, 0, o); touch(); }); }, reject: k => { D.rejected.push(k); touch(); render(); toast('Won’t suggest this again', () => { D.rejected = D.rejected.filter(x => x !== k); touch(); }); },
  useday: id => sheet(`<h1>Wear it on</h1><div class="list">${Array.from({ length: 7 }, (_, n) => W.addDays(today(), n)).map((d, n) => li('', n ? nice(d) : 'Today', '', '', act('useon', id, d))).join('')}</div>`), useon: (id, d) => { const o = D.outfits.find(x => x.id === id); D.plan[d] = { style: o.style || 'Casual', items: o.items.slice(), key: W.keyOf(o.core || o.items), why: o.why || '', locked: true, at: Date.now() }; save(); closeSheet(); toast('Added to ' + (d === today() ? 'today' : nice(d))); },
  slot: slotSheet, pick: (s, id) => { comp.ids = comp.ids.filter(x => { const t = by(x) && W.slotOf(D, by(x)); return t && t !== s && !(id && s === 'full' && ['top', 'bottom'].includes(t)) && !(id && ['top', 'bottom'].includes(s) && t === 'full'); }); if (id) comp.ids.push(id); comp.ids.sort((a, b) => SLOTS.findIndex(x => x[0] === W.slotOf(D, by(a))) - SLOTS.findIndex(x => x[0] === W.slotOf(D, by(b)))); closeSheet(); render(); },
  csave: () => { const d = comp.d, ids = comp.ids; if (d === 'new') { D.outfits.push({ id: W.uid(), items: ids, core: ids, style: W.stylesOf(D, by(ids[0]))[0] || 'Casual', why: '' }); weekTab = 'saved'; touch(); toast('Outfit saved'); } else { D.plan[d] = { style: (D.plan[d] || {}).style || 'Casual', items: ids, key: W.keyOf(ids), why: 'Your own choice', locked: true, at: Date.now() }; save(); toast('Outfit set'); } comp = null; back(); },
  stab: t => { shopTab = t; render(); }, shopitem: shopSheet, addshop: () => { D.shop.push({ id: W.uid(), round: 'My picks', name: Q.color + ' ' + low(Q.cat), cat: Q.cat, color: Q.color, why: '', status: 'open' }); touch(); toast('Added to your buying list'); }, delshop: id => { const n = D.shop.findIndex(s => s.id === id), s = D.shop.splice(n, 1)[0]; touch(); closeSheet(); render(); toast('Removed', () => { D.shop.splice(n, 0, s); touch(); }); }, unbuy: id => { D.shop.find(s => s.id === id).status = 'open'; touch(); closeSheet(); render(); },
  bought: id => { const s = D.shop.find(x => x.id === id); F = { seed: { cat: s.cat, color: s.color, name: s.name, condition: 'New', bought: today(), styles: (W.catOf(D, s.cat) || { styles: [] }).styles.slice(), seasons: ['All year'], shopId: id } }; closeSheet(); startForm('new'); nav('edit/new'); },
  remind: () => { D.settings.remind = !D.settings.remind; save(); render(); },
  newcat: () => sheet(`<h1>Add a category</h1><label class="fld"><span>Name</span><input id="cn" maxlength="30"></label><div style="height:10px"></div><label class="fld"><span>Where does it go in an outfit?</span><select id="cs">${SLOTS.map(s => `<option value="${s[0]}">${s[1]}</option>`).join('')}</select></label><div style="height:16px"></div><div class="row">${btn('Cancel', act('close'), 'o')}${btn('Add', act('savecat'))}</div>`),
  savecat: () => { const n = $('#cn').value.trim(), s = $('#cs').value; if (!n) return toast('Enter a name first'); if (W.catOf(D, n)) return toast('That category already exists'); const like = { top: 'Shirt', bottom: 'Trousers', full: 'Dress', layer: 'Jacket', shoes: 'Sneakers', belt: 'Belt', watch: 'Watch', extra: 'Other' }[s]; D.customCats[n] = Object.assign({}, W.CATS[like], { styles: ['Casual'] }); touch(); closeSheet(); toast('Category added'); render(); },
  exp: (k, how) => { const now = Date.now(), e = W.exportData(D, k, now); busy = true; render(); req(id => N.exportZip(id, `wardrobe-${k === 'new' ? 'new-items' : 'full'}-${today()}.zip`, JSON.stringify(e, null, 1), JSON.stringify(W.photosIn(e.data)), JSON.stringify(Object.assign({ 'about-me.txt': W.aboutText(D) }, k === 'new' ? { 'HOW-TO-ORGANISE.md': W.guide(D, N.kit(), null) } : {})), how), r => { busy = false; if (r.ok) { if (k === 'full') { D.lastFull = now; save(); } toast(how === 'save' ? 'File saved' : 'File ready to share'); } else if (r.error) toast(r.error); render(); }); },
  autoundo: () => { D = W.undoAuto(D); replan(); touch(); toast('Changes undone'); render(); }, autook: () => { D.auto = null; save(); render(); }, autoset: () => { D.settings.autoApply = !D.settings.autoApply; save(); render(); },
  wearadd: (l, k) => { const [cat, color] = k.split('|'); D.shop.push({ id: W.uid(), round: 'My picks', name: l, cat, color, why: '', status: 'open' }); touch(); toast('Added to your buying list'); render(); },
  pref: (k, v) => { const d = W.PREFS[k], o = { likeColors: 'avoidColors', avoidColors: 'likeColors', likePatterns: 'avoidPatterns', avoidPatterns: 'likePatterns', likeFabrics: 'avoidFabrics', avoidFabrics: 'likeFabrics' }[k]; if (d.one) D.prefs[k] = D.prefs[k] === v ? '' : v; else { const l = D.prefs[k] || []; D.prefs[k] = l.includes(v) ? l.filter(x => x !== v) : l.concat(v); if (o && D.prefs[o]) D.prefs[o] = D.prefs[o].filter(x => x !== v); } replan(); touch(); render(); }, prefc: k => { openC[k] = 1; render(); },
  install: () => { N.install.ask().then(done => { if (done) render(); else installSheet(); }); }, installed: () => { N.install.added(); closeSheet(); render(); toast('Open My Wardrobe from its icon from now on'); },
  upnow: () => upCheck(true, () => A.upget()), upcheck: () => upCheck(true), uplater: () => { U.hide = true; render(); }, upset: () => { D.settings.autoUpdate = !D.settings.autoUpdate; save(); render(); },
  upget: () => { if (U.busy) return; U.busy = 'get'; U.err = ''; save(); render(); req(id => N.updateInstall(id), r => { U.busy = ''; if (r.need) { U.wait = true; U.err = 'Turn on “Allow from this source”, then come back here.'; } else if (r.current) { U.v = null; toast('You have the latest version'); } else if (r.error) U.err = r.error; render(); }); },
  kit: how => { busy = true; render(); req(id => N.exportText(id, 'wardrobe-claude.md', W.guide(D, N.kit(), JSON.parse(N.googleSetup()), G.email), how), r => { busy = false; if (r.ok) toast(how === 'save' ? 'File saved' : 'File ready to share'); else if (r.error) toast(r.error); if (route()[0] === 'connect') render(); }); },
  review: () => { if (!remote) return; imp = remote; imp.p = W.preview(D, imp.f); imp.first = !imp.id && !D.items.length; nav('import'); },
  reqadd: () => { const t = ask1.trim(); if (!t) return toast('Type your request first'); D.requests.push({ id: 'r' + W.uid(), text: t, at: Date.now(), status: 'new', reply: '', updated: 0 }); ask1 = ''; if (document.activeElement) document.activeElement.blur(); touch(); render(); toast(G.email ? 'Request saved. Sending it to your Drive.' : 'Request saved'); if (G.email && !G.stale) { clearTimeout(syT); syT = setTimeout(() => sync(), 1500); } },
  reqdel: id => { D.requests = D.requests.filter(r => r.id !== id); D.deleted.push({ id, at: Date.now() }); touch(); render(); },
  pic1: id => { const p = picAi(); if (!p) return ask('Make an AI picture', 'An image model redraws your photo as a neat product picture for your lists. It needs your own OpenAI or Gemini API key. A ChatGPT subscription doesn’t include one.', 'Add a key', () => A.go('ai')); startPics([id]); },
  picall: () => { const l = needPic(); ask('Make ' + count(l.length, 'AI picture') + '?', AIS[picAi()].name + ' charges your key for each one, usually ₹2 to ₹5. Your original photos stay as they are.', 'Make pictures', () => startPics(l.map(x => x.id))); },
  picstop: () => { if (Y) Y.q = []; render(); },
  stat: k => { if (k === 'items') { filter = { group: 'All', q: '', status: 'active' }; nav('wardrobe'); } else if (k === 'outfits') { weekTab = 'saved'; nav('week'); } else nav('days'); },
  sync: () => { if (sy.busy) { sy.show = true; return render(); } if (!N.web && Date.now() - (D.upAt || 0) > 6e5) upCheck(); sy.err = ''; if (remote) return A.review(); sync(true); render(); if (sy.err) toast(sy.err); },
  gfile: () => req(id => N.googleClient(id), r => { if (r.error) return toast(r.error); loadG(); if (r.ok) toast('Setup file added'); render(); }),
  gin: () => { sy.sign = true; sy.err = ''; render(); req(id => N.googleSignIn(id), r => { sy.sign = false; loadG(); if (r.error) { sy.err = r.error; return redraw(); } if (!D.profile.name && r.name) D.profile.name = r.name; if (!D.profile.email) D.profile.email = r.email; save(); toast('Signed in as ' + r.email); redraw(); sync(); }); },
  gout: () => ask('Sign out of Google?', 'Your wardrobe stays on this phone and in your Drive, but it will stop syncing.', 'Sign out', () => { G.email = ''; remote = null; req(id => N.googleSignOut(id), () => { loadG(); toast('Signed out'); redraw(); }); render(); }),
  sizes: () => { shopTab = 'size'; depth = 0; nav('shop', true); },
  ppic: () => req(id => N.pickPhotos(id, false), f => { if (f.length && P) { P.photo = f[0]; render(); } }), pnopic: () => { P.photo = ''; render(); },
  psave: () => { if (!P) return; ['name', 'email', 'city', 'photo'].forEach(k => D.profile[k] = (P[k] || '').trim()); if (!D.profile.since) D.profile.since = Date.now(); P = null; touch(); toast('Profile saved'); back(); },
  aiopen: k => { const x = AI[k] || {}; S = S && S.id === k ? null : { id: k, key: '', base: x.base || '', model: x.model || AIS[k].models[0] || '', err: '', busy: '' }; render(); },
  ailist: () => { if (S.busy) return; S.busy = 'list'; S.err = ''; render(); const s0 = S; req(id => N.aiModels(id, s0.id, s0.key, s0.base), r => { s0.busy = ''; if (r.error) s0.err = r.error; else { s0.list = r.models; if (!r.models.length) s0.err = 'No model list here. Type the model name.'; else if (!r.models.includes(s0.model)) { s0.model = AIS[s0.id].models.find(m => r.models.includes(m)) || r.models[0]; s0.other = false; } } if (route()[0] === 'ai') render(); }); },
  aisave: () => { S.busy = 'save'; S.err = ''; render(); const s0 = S; req(id => N.aiSave(id, s0.id, s0.key, s0.model, s0.base), r => { s0.busy = ''; if (r.models) s0.list = r.models; if (r.error) s0.err = r.error; else { loadAi(); if (S === s0) S = null; toast(r.checked ? AIS[s0.id].name + ' is ready to use' : 'Saved. The key will be checked on first use'); } if (route()[0] === 'ai') render(); }); },
  aiuse: k => { N.aiUse(k); loadAi(); S = null; toast('Now using ' + AIS[k].name); render(); }, aiforget: k => ask('Remove this key?', 'The key will be deleted from this phone. You can add it again later.', 'Remove', () => { N.aiForget(k); loadAi(); S = null; toast('Key removed'); render(); }, true),
  aifill: () => { const f0 = F, ph = F.photo; F.busy = true; render(); askAi(F, (f, err) => { f0.busy = false; if (F !== f0) return; if (!f || F.photo !== ph) toast(err || 'The photo changed. Try again.'); else { Object.keys(f).forEach(k => { if (!(f0.hits || {})[k]) f0[k] = f[k]; }); f0.g = ''; f0.ai = true; } if (route()[0] === 'edit') render(); }); },
  zask: () => ask('Fill in ' + count(queue().length, 'item') + '?', 'Their photos will be sent to ' + AIS[AI.active].name + ' with your key, and you may be charged for each one. You can correct anything afterwards.', 'Start', () => { const q = queue().map(x => x.id); Z = { run: true, q, total: q.length, done: 0, bad: 0, live: 0, err: '' }; render(); zNext(); zNext(); zNext(); }),
  zstop: () => { Z.run = false; replan(); touch(); render(); },
  import: () => req(id => N.importZip(id), r => { if (r.error) return toast(r.error); if (!r.json) return; let f; try { f = JSON.parse(r.json); } catch (e) { return toast('This file is damaged.'); } const bad = W.validate(f); if (bad) return toast(bad); f.data = Object.assign({}, f.data); const have = new Set(r.photos), mine = new Set(W.photosIn(D)); const lost = W.photosIn(f.data).filter(p => !have.has(p) && !mine.has(p)); if (lost.length) return toast(count(lost.length, 'photo') + ' missing from this file. Nothing was changed.'); imp = { f, c: {}, p: W.preview(D, f), photos: r.photos }; if (route()[0] === 'import') render(); else nav('import'); }),
  conf: (k, w) => { imp.c[k] = w; render(); }, domerge: () => finishImport(() => W.merge(D, imp.f, imp.c, Date.now())), dorestore: () => finishImport(() => { const d = W.normalise(imp.f.data); d.lastFull = imp.f.exportedAt || 0; return d; }),
  doreplace: () => ask('Replace everything?', 'The ' + count(D.items.length, 'item') + ' in the app now will be removed and replaced with ' + count(imp.f.data.items.length, 'item') + ' from the file. This can’t be undone.', 'Replace', () => finishImport(() => { const d = W.normalise(imp.f.data); d.lastFull = imp.f.exportedAt || 0; return d; }), true)
};
function finishImport(make) {
  if (!imp || busy) return; busy = true; render(); const m = imp, fail = e => { busy = false; toast(e); render(); };
  const commit = () => req(id => N.commitImport(id), r => { if (r.error) return fail(r.error); busy = false; D = make(); if (m.id && !D.applied.includes(m.id)) D.applied.push(m.id); imp = null; if (remote === m) remote = null; replan(); touch(); tidy(); depth = 0; nav('today', true); toast(m.drive ? 'Updated from Google Drive' : 'Import finished'); if (m.drive) sync(true, !m.id); });
  if (!m.drive) return commit();
  req(id => N.drivePull(id, JSON.stringify(W.photosIn(m.f.data))), r => { if (r.error) return fail(r.error); const no = new Set(r.missing); m.f.data.items.forEach(x => { if (no.has(x.photo)) delete x.photo; if (no.has(x.thumb)) delete x.thumb; }); if (m.f.data.profile && no.has(m.f.data.profile.photo)) m.f.data.profile.photo = ''; (m.f.data.history || []).forEach(h => { if (no.has(h.was.photo)) delete h.was.photo; if (no.has(h.was.thumb)) delete h.was.thumb; }); commit(); });
}
const tidy = () => N.tidy(JSON.stringify(W.photosIn(D).concat(D.draft && D.draft.photo ? [D.draft.photo] : [])));
/* Results from the phone: photos picked, files written */
window.AppEvent = (id, res) => { const cb = waiting[id]; delete waiting[id]; if (cb) return cb(res); if (D.wait === 'add' && Array.isArray(res)) return addPhotos(res); if (D.draft && Array.isArray(res) && res.length) { F = D.draft; F.photo = res[0]; delete F.thumb; nav('edit/' + F.key); } };
document.addEventListener('click', e => { if (e.target.id === 'sheet') return closeSheet(); const b = e.target.closest('[data-a]'); if (!b) return; if (route()[0] === 'edit' && !F || route()[0] === 'compose' && !comp || route()[0] === 'quick' && !K && /^q/.test(b.dataset.a)) return render(); if (b.disabled || Date.now() - moving < 1500) return; withUndo(b.dataset.a, () => A[b.dataset.a](b.dataset[0], b.dataset[1])); });
document.addEventListener('input', e => { const t = e.target; if (t.id === 'ask1') ask1 = t.value; else if (t.id === 'q') { filter.q = t.value; $('#grid').innerHTML = gridHtml(); } else if (t.dataset.f) { F[t.dataset.f] = t.value; hit(t.dataset.f); } else if (t.dataset.qf && K) { const x = by(K.ids[K.n]), k = t.dataset.qf; let v = t.value; if (k === 'price') v = Math.max(0, +v) || ''; if (k === 'quality') v = +v || ''; if (x) { setField(x, { [k]: v }); touch(); } } else if (t.dataset.p) P[t.dataset.p] = t.value; else if (t.dataset.k) { S[t.dataset.k] = t.value; S.err = ''; } else if (t.dataset.pref) { D.prefs[t.dataset.pref] = t.type === 'number' ? +t.value || '' : t.value; touch(); } else if ('about' in t.dataset) { D.profile.about = t.value; touch(); } else if (t.dataset.size) { D.settings.sizes[t.dataset.size] = t.value; touch(); } else if (t.dataset.exp) { const n = Math.round(+t.value); if (n > 0) { D.settings.expected[t.dataset.exp] = n; save(); } } });
document.addEventListener('change', e => { const t = e.target; if (t.dataset.k === 'pick') { S.other = t.value === '__other'; S.model = S.other ? '' : t.value; render(); } else if (t.dataset.q) { Q[t.dataset.q] = t.value; render(); } else if (t.dataset.wd) { D.settings.week[t.dataset.wd] = t.value; Object.keys(D.plan).forEach(k => { if (k >= today() && W.weekday(k) === +t.dataset.wd && !D.plan[k].locked) delete D.plan[k]; }); touch(); } });
window.addEventListener('error', e => N.log && N.log('error ' + e.message + ' ' + e.lineno));
$('#defs').innerHTML = GARMENT_DEFS;
/* ---------- requests for Claude Code ---------- */
let ask1 = '';
const reqBox = () => `<div class="card"><label class="fld" style="border:0;padding:0;min-height:0"><textarea id="ask1" rows="3" style="font-weight:500" maxlength="1500" aria-label="Your request" placeholder="For example: suggest three outfits with the maroon T-shirt">${esc(ask1)}</textarea></label><div style="height:10px"></div>${btn('Send request', act('reqadd'), '', 'up')}</div>`;
const reqRow = r => `<div class="li" style="align-items:flex-start"><p style="font-weight:500;white-space:pre-line;overflow-wrap:anywhere">${esc(r.text)}<small style="margin-top:4px"><b class="${r.status === 'done' ? 'use' : ''}">${W.REQUEST[r.status]}</b>, ${when(r.updated || r.at)}</small>${r.reply ? `<small style="margin-top:4px;color:var(--ink);white-space:pre-line">${esc(r.reply)}</small>` : ''}</p><button class="ic" aria-label="Remove request" ${act('reqdel', r.id)}>${i('x')}</button></div>`;
const reqList = () => D.requests.slice().sort((a, b) => b.at - a.at);
function requestsCard() { const l = reqList(); return `<h2>Requests</h2><p class="m" style="margin:-4px 0 10px">Ask Claude Code to change something. ${G.email ? 'It reads this from your Drive the next time you run it, and its reply shows here.' : 'Sign in with Google so it can read them.'}</p>${reqBox()}${l.length ? `<div class="list" style="margin-top:12px">${l.slice(0, 3).map(reqRow).join('')}${l.length > 3 ? li('', 'See all ' + l.length + ' requests', '', go, act('go', 'requests')) : ''}</div>` : ''}`; }
function vRequests() { const l = reqList(); return headB('Requests') + reqBox() + (l.length ? `<div class="list" style="margin-top:16px">${l.map(reqRow).join('')}</div>` : ''); }
/* ---------- account ---------- */
let P = null;
function avatar(cls) { const p = D.profile, n = (p.name || G.email || '').trim(); return `<span class="av ${cls}">${p.photo ? `<img src="thumbs/${p.photo}" alt="">` : n ? esc(n.split(/[\s@]+/).slice(0, 2).map(x => x[0]).join('').toUpperCase()) : i('user')}</span>`; }
const when = t => { const m = Math.round((Date.now() - t) / 6e4); return !t ? 'not yet' : m < 1 ? 'just now' : m < 60 ? count(m, 'minute') + ' ago' : m < 1440 ? count(Math.round(m / 60), 'hour') + ' ago' : ago(W.iso(new Date(t))); };
function vAccount() {
  const p = D.profile, a = aiNow();
  const google = G.email ? `<div class="card"><div class="row"><span class="dot ok">${i('cloud')}</span><p class="sp" style="font-weight:600;overflow-wrap:anywhere">${esc(G.email)}<small>${sy.busy ? 'Syncing with Google Drive…' : sy.err ? `<span style="color:var(--red)">${esc(sy.err)}</span>` : G.stale ? 'Synced ' + when(D.synced) + '. Tap Sync now to reconnect.' : 'Synced ' + when(D.synced)}</small></p></div><div class="row" style="margin-top:13px">${btn('Sync now', act('sync') + (sy.busy ? ' disabled' : ''), '', 'swap')}${btn('Sign out', act('gout'), 'o')}</div></div>`
    : `<div class="card"><b>Keep your wardrobe in Google Drive</b><small style="margin:4px 0 13px">Your photos, sizes and style notes are saved in a “My Wardrobe” folder in your own Drive. The app can’t see your other files.</small>${sy.err ? `<small style="color:var(--red);margin-bottom:10px">${esc(sy.err)}</small>` : ''}${G.ready ? btn(sy.sign ? 'Waiting for your browser…' : 'Sign in with Google', act('gin'), '', 'cloud') : `<div class="note w" style="margin-bottom:12px"><b>One-time setup needed</b><small>Google sign-in needs a setup file from your Google Cloud account.</small></div>${btn('Add setup file', act('gfile'), '', 'down')}`}</div>`;
  return headB('Account', `<button class="ic" aria-label="Edit profile" ${act('go', 'profile')}>${i('edit')}</button>`) + installCard() + (U.v ? updateCard(true) : '') + remoteCard() +
    `<button class="who" ${act('go', 'profile')}>${avatar('l')}<span><b>${esc(p.name || 'Add your name')}</b><small>${esc([p.city, p.email].filter(Boolean).join(', ') || 'Tap to set up your profile')}</small></span></button>
    <div class="g2" style="grid-template-columns:1fr 1fr 1fr;margin-top:16px">${[['Items', mine().length, 'items'], ['Days logged', new Set(D.wears.map(w => w.date)).size, 'days'], ['Saved outfits', D.outfits.length, 'outfits']].map(f => `<button class="fld tap" ${act('stat', f[2])}><span>${f[0]}</span><b style="font-size:18px">${f[1]}</b></button>`).join('')}</div>
    ${requestsCard()}
    <h2>My style</h2><div class="list">${li(`<span class="dot ${nPrefs() ? 'ok' : ''}">${i('heart')}</span>`, 'Style preferences', nPrefs() ? esc(prefLine()) : 'Tell the app what you like for more personal advice', go, act('go', 'prefs'))}${li(`<span class="dot">${i('ruler')}</span>`, 'My sizes', esc(Object.entries(D.settings.sizes).filter(x => x[1]).map(x => x[0] + ' ' + x[1]).slice(0, 2).join(', ')) || 'Not set', go, act('sizes'))}</div>
    <h2>Google account</h2>${google}
    <h2>AI</h2><div class="list">${li(`<span class="dot ${a ? 'ok' : ''}">${i('spark')}</span>`, 'AI and API key', a ? esc(a.name + ', ' + a.model) : 'Optional. Add your own key to fill in details from photos.', go, act('go', 'ai'))}</div>
    <h2>Claude Code</h2><div class="list">${li(`<span class="dot">${i('link')}</span>`, 'Connect Claude Code', 'Make a file that lets it organise your wardrobe', go, act('go', 'connect'))}</div>
    <h2>Your data</h2><div class="list">${li(i('up'), 'Export', D.lastFull ? 'Last file backup ' + ago(W.iso(new Date(D.lastFull))) : 'Save your wardrobe as a file', go, act('go', 'export'))}${li(i('down'), 'Import a file', 'Restore a backup or load organised clothes', go, act('import'))}</div>
    <h2>App</h2><div class="list">${li(i('gear'), 'Settings', 'My week, reminders and categories', go, act('go', 'settings'))}</div>${N.web ? '' : `<div class="card" style="margin-top:12px"><b>My Wardrobe ${esc(N.version())}</b><small style="margin:3px 0 13px">Gets the newest version from the app’s GitHub page. Your clothes and login stay.</small>${btn(U.busy === 'check' ? 'Checking…' : U.busy === 'get' ? 'Updating…' : 'Update app', act('upnow') + (U.busy ? ' disabled' : ''), 'o', 'down')}</div>`}`;
}
const nPrefs = () => Object.keys(W.cleanPrefs(D.prefs)).length + (D.profile.about ? 1 : 0);
const prefLine = () => { const p = W.cleanPrefs(D.prefs); return [].concat(p.look || [], p.fit || [], p.bold || []).slice(0, 4).join(', ') || nPrefs() + ' filled in'; };
let openC = {};
function vPrefs() {
  const p = D.prefs, total = Object.keys(W.PREFS).length + 1, n = nPrefs();
  const field = ([k, d]) => { const v = p[k];
    if (d.swatch) { const l = openC[k] ? d.o : CC.concat((v || []).filter(c => !CC.includes(c))); return `<p class="lab">${d.label}</p><div class="sw">${l.map(c => `<button class="${(v || []).includes(c) ? 'on' : ''}" aria-pressed="${(v || []).includes(c)}" ${act('pref', k, c)}><i style="background:${c === 'Multicolour' ? 'conic-gradient(#b8343f,#e6cf6b,#3f7a50,#5f86b5,#6c5488,#b8343f)' : W.COLORS[c].hex}"></i>${c}</button>`).join('')}</div>${openC[k] ? '' : `<button class="link" ${act('prefc', k)}>More colours</button>`}`; }
    if (d.o || d.one) return `<p class="lab">${d.label}${d.o ? ' <span>(choose any)</span>' : ''}</p><div class="chips w">${(d.o || d.one).map(c => chip(d.o ? (v || []).includes(c) : v === c, c, 'pref', k, c)).join('')}</div>`;
    return `<label class="fld"><span>${d.label}</span><input data-pref="${k}" ${d.number ? `type="number" inputmode="numeric" min="${d.number[0]}" max="${d.number[1]}"` : `maxlength="${d.text}"`} value="${esc(v)}" placeholder="${{ never: 'For example, skinny jeans', brands: 'For example, Uniqlo, Myntra', events: 'For example, my wedding in March' }[k] || 'Not set'}"></label>`; };
  const E = Object.entries(W.PREFS), g = l => E.filter(x => l.includes(x[0])).map(field).join('');
  return headB('Style preferences') + `<p class="m" style="font-size:15px">Everything is optional and saves as you go. It shapes your outfits, and Claude Code reads it from your Drive.</p><div class="bar" style="margin:14px 0 6px"><i style="width:${Math.round(n / total * 100)}%"></i></div><small>${n} of ${total} filled in</small>
    ${g(['look', 'fit', 'bold', 'places'])}${g(['likeColors', 'avoidColors'])}${g(['likePatterns', 'avoidPatterns', 'likeFabrics', 'avoidFabrics'])}${g(['priority', 'budget'])}
    <p class="lab">In my own words</p><div style="display:grid;gap:10px">${g(['never', 'brands', 'events'])}<label class="fld"><span>Anything else about my style</span><textarea data-about rows="4" maxlength="600" placeholder="What you want to change, what you feel good in">${esc(D.profile.about)}</textarea></label></div>
    <p class="lab">About me <span>(helps with fit)</span></p><div class="g2">${g(['age', 'weight'])}</div><div style="height:20px"></div>${btn('Done', act('back'), '', 'check')}`;
}
function vConnect() {
  const n = W.pending(D).length, step = (k, t, s) => `<div class="li"><span class="dot ok"><b>${k}</b></span><p>${t}<small>${s}</small></p></div>`, can = !!N.googleSetup();
  return headB('Connect Claude Code') + `<p class="m" style="font-size:15px;margin-bottom:16px">Claude Code on your computer can look at your photos, fill in the details, and suggest outfits and what to buy.</p>
    <div class="card"><b>With Google Drive</b>${G.email ? `<small style="margin:3px 0 0">Make this file once. After that, just ask Claude Code to organise your new clothes.</small><div class="list" style="margin:13px 0">${step(1, 'Save or share the file', 'Get it to your computer')}${step(2, 'Give it to Claude Code', 'Say “Follow this file”')}${step(3, N.web ? 'Sign in on that computer' : 'Sign in on that computer once', 'A browser opens. Use ' + esc(G.email))}</div><div class="row">${btn('Save file', act('kit', 'save') + (busy ? ' disabled' : ''), '', 'down')}${btn('Share', act('kit', 'share') + (busy ? ' disabled' : ''), 'o', 'up')}</div><small style="margin-top:11px">The file has your Gmail address, sizes and style notes, and the goal of this app. It has no password and gives no access to your Google account. Later changes to your details reach Claude Code through Drive.</small>`
      : `<small style="margin:3px 0 13px">${can ? 'Sign in first, so your photos are in your Drive.' : 'Google sign-in isn’t set up in this version of the app yet. Use an export file for now.'}</small>${can ? btn('Go to sign-in', act('go', 'account'), '', 'cloud') : ''}`}</div>
    <div class="card" style="margin-top:14px"><b>Without Google</b><small style="margin:3px 0 13px">Export your new items. The ZIP has your photos and the instructions inside, so Claude Code knows what to do. Then import the ZIP it gives you.</small>${btn(n ? 'Export ' + count(n, 'new item') : 'No new items to export', act('go', 'export') + (n ? '' : ' disabled'), 'o', 'up')}</div>
    <div class="note" style="margin-top:14px"><b>${nPrefs() ? 'Your style preferences are included' : 'Tell it about your style'}</b><small>The more it knows, the more personal its advice.</small><button class="link" ${act('go', 'prefs')}>${nPrefs() ? 'Change preferences' : 'Add preferences'}</button></div>`;
}
function vProfile() {
  if (!P) P = Object.assign({}, D.profile, { sizes: Object.assign({}, D.settings.sizes) });
  const f = (k, l, t = 'text', x = '') => `<label class="fld"><span>${l}</span><input data-p="${k}" type="${t}" ${x} value="${esc(P[k])}"></label>`;
  return headB('Your profile') + `<div class="row" style="margin-bottom:18px"><span class="av l">${P.photo ? `<img src="thumbs/${P.photo}" alt="">` : i('user')}</span><div class="sp" style="display:grid;gap:8px">${btn(P.photo ? 'Change photo' : 'Add photo', act('ppic'), 'o', 'pic')}${P.photo ? `<button class="link" style="text-align:center;padding:4px" ${act('pnopic')}>Remove photo</button>` : ''}</div></div>
    <div style="display:grid;gap:10px">${f('name', 'Name', 'text', 'maxlength="40" autocomplete="name"')}${f('email', 'Email', 'email', 'maxlength="80" autocomplete="email"')}${f('city', 'City', 'text', 'maxlength="40"')}</div>
    <h2>My sizes</h2><div class="g2">${Object.entries(D.settings.sizes).map(([k, v]) => `<label class="fld"><span>${esc(k)}</span><input data-size="${esc(k)}" value="${esc(v)}" placeholder="Not set"></label>`).join('')}</div><div style="height:22px"></div>${btn('Save profile', act('psave'), '', 'check')}`;
}

/* ---------- Google Drive ---------- */
let G = {}, remote = null, lastTry = 0; const sy = { busy: false, err: '', sign: false };
const loadG = () => { try { G = JSON.parse(N.googleStatus()); } catch (e) { G = {}; } };
let syT; function syncSoon() { if (!G.email) return; clearTimeout(syT); syT = setTimeout(() => sync(), N.web ? 20000 : 60000); }
const unsent = () => D.changedAt > D.synced;
/* Checks Drive when the app is opened, at most every 10 minutes. Otherwise it only syncs after a change. */
const checkIn = () => { if (unsent() || Date.now() - Math.max(D.synced, lastTry) > 6e5) sync(); };
window.AppPause = () => { if (unsent() && !G.stale) sync(); };
const typing = () => { const e = document.activeElement; return !!e && /^(INPUT|TEXTAREA)$/.test(e.tagName) && $('#main').contains(e); };
const redraw = () => { const [r] = route(); if (typing()) return; if (['today', 'account', 'settings', 'organise', 'item', 'advice', 'wardrobe', 'shop', 'week', 'progress', 'days', 'requests', 'ai'].includes(r) && !$('#sheet').innerHTML) render(); };
/* ---------- app updates, from the project's website ---------- */
const U = { v: null, busy: '', err: '', hide: false };
function updateCard(always) { return U.v && (always || !U.hide) ? `<div class="note" style="margin-bottom:16px"><b>Version ${esc(U.v.version)} is ready</b>${U.v.notes.map(x => `<small>${esc(x)}</small>`).join('')}${U.err ? `<small style="color:var(--red)">${esc(U.err)}</small>` : ''}${U.busy === 'get' ? '<small style="margin-top:9px"><b>Updating…</b> The app closes when it’s done. Open it again.</small>' : `<div class="row" style="margin-top:12px">${btn('Update', act('upget'), '', 'down')}${always ? '' : btn('Later', act('uplater'), 'o')}</div>`}</div>` : ''; }
function upCheck(tell, then) {
  if (U.busy) return; U.busy = 'check'; D.upAt = Date.now(); if (tell) render();
  req(id => N.updateCheck(id), r => { U.busy = ''; if (r.newer) U.v = { version: String(r.version), notes: (Array.isArray(r.notes) ? r.notes : []).slice(0, 6).map(x => String(x).slice(0, 160)) }; else if (!r.error) U.v = null; if (tell) { if (r.newer) scrolls[location.hash] = $('#main').scrollTop = 0; toast(r.error || (r.newer ? 'Version ' + r.version + ' is ready' : 'You have the latest version')); render(); if (r.newer && then) then(); } else redraw(); });
}
/* Web app only: shown until it is opened from its own icon */
const installCard = () => N.install && N.install.need() ? `<div class="inst"><b>Install My Wardrobe</b><small>Keep it on your Home Screen, so it opens like an app and works offline.</small><button class="btn" ${act('install')}>${i('down')}Install app</button></div>` : '';
const installSheet = () => sheet(`<h1>Add it to your Home Screen</h1>${N.install.steps}<p class="m" style="font-size:15px;margin-bottom:16px">${G.email ? 'The app on your Home Screen starts empty. Sign in there with the same Google account, and your wardrobe comes back from your Drive.' : D.items.length ? 'The app on your Home Screen starts empty. Sign in with Google here first, so your clothes can move across.' : 'Open it from the new icon before you add clothes, as it keeps its own copy.'}</p><div class="row">${btn('Not now', act('close'), 'o')}${btn('I’ve added it', act('installed'), '', 'check')}</div>`);
window.AppRedraw = () => redraw();
const refreshBtn = () => G.email ? `<button class="ic ${sy.busy && sy.show ? 'spin' : ''} ${G.stale ? 'stale' : ''}" aria-label="${sy.busy && sy.show ? 'Refreshing' : 'Refresh from Google Drive'}" ${act('sync')}>${i('fresh')}</button>` : '';
function autoCard() { const a = D.auto; return a ? `<div class="note" style="margin-bottom:16px"><b>Updated by Claude Code</b><small>${esc(a.text)}, ${when(a.at)}.${a.kept ? ' Your own changes were kept.' : ''}</small><div class="row" style="margin-top:2px;gap:22px"><button class="link" ${act('go', 'changed')}>See items</button><button class="link" ${act('autoundo')}>Undo</button><button class="link" ${act('autook')}>OK</button></div></div>` : ''; }
function vChanged() { const a = D.auto, l = a ? a.items.map(by).filter(Boolean) : []; return headB('Updated items') + (l.length ? `<div class="grid">${l.map(card).join('')}</div>` : '<div class="empty"><h1>Nothing to show</h1><p>These changes were to your outfits or buying list.</p></div>'); }
/* ---------- recommendations, read from Drive ---------- */
function wearRow(w) {
  const own = w.color ? W.similar(D, w).filter(x => x.status !== 'gone')[0] : null, listed = !own && D.shop.some(s => s.status === 'open' && s.cat === w.cat && s.color === w.color);
  return li(own ? tile(own, 'th') : tile({ id: w.label, cat: w.cat, color: w.color }, 'th'), esc(w.label), esc(w.why), own ? '<b class="use">You own this</b>' : listed ? '<span class="m">On your list</span>' : w.color ? '<span class="m">Add to list</span>' : '', own ? act('open', own.id) : listed || !w.color ? '' : act('wearadd', w.label, w.cat + '|' + w.color));
}
function itemAdvice(id) {
  const a = D.advice && D.advice.items[id]; if (!a) return '';
  return `${a.summary ? `<div class="note" style="margin-top:14px"><b>Style advice</b><small style="font-size:14px;color:var(--ink)">${esc(a.summary)}</small></div>` : ''}${a.details.length ? `<h2>Details</h2><div class="list">${a.details.map(d => `<div class="li" style="min-height:48px"><span class="m" style="width:34%">${esc(d[0])}</span><p style="font-weight:500">${esc(d[1])}</p></div>`).join('')}</div>` : ''}${a.wearWith.length ? `<h2>Wear it with</h2><div class="list">${a.wearWith.map(wearRow).join('')}</div>` : ''}${a.avoid.length ? `<h2>Avoid</h2><div class="card">${a.avoid.map(x => `<p style="margin:3px 0">${esc(x)}</p>`).join('')}</div>` : ''}${a.care ? `<h2>Care</h2><div class="card">${esc(a.care)}</div>` : ''}`;
}
function vAdvice() {
  const a = D.advice; if (!a || !a.sections.length) return headB('Style advice') + '<div class="empty"><h1>No advice yet</h1><p>Recommendations from Claude Code show up here after a sync.</p></div>';
  return headB('Style advice') + `<p class="m">Updated ${when(a.updated)}</p>` + a.sections.map(s => `<h2>${esc(s.title)}</h2>${s.text ? `<p style="white-space:pre-line">${esc(s.text)}</p>` : ''}${s.points.length ? `<div class="card" style="margin-top:10px">${s.points.map(x => `<p style="margin:7px 0;padding-left:14px;text-indent:-14px">•&nbsp; ${esc(x)}</p>`).join('')}</div>` : ''}${s.wear.length ? `<div class="list" style="margin-top:10px">${s.wear.map(wearRow).join('')}</div>` : ''}`).join('');
}
function remoteCard() { return remote ? `<button class="note" style="display:block;width:100%;margin-bottom:16px" ${act('review')}><b>${remote.first ? 'Your wardrobe is in Google Drive' : 'Updates from Google Drive'}</b><small>${remote.first ? count(remote.f.data.items.length, 'item') + ' found. Tap to bring them to this phone.' : 'Tap to see what will change.'}</small></button>` : ''; }
function sync(now, force) {
  if (!G.email || sy.busy || busy || remote && !force) return; if (G.stale) { if (now) N.googleSignIn('', true); else redraw(); return; } lastTry = Date.now();
  clearTimeout(syT); sy.busy = true; sy.show = !!now; sy.err = ''; if (now) redraw(); const at = Date.now(), e = Object.assign(W.exportData(D, 'full', at), { appVersion: N.version() });
  req(id => N.driveSync(id, JSON.stringify(e), JSON.stringify({ about: ['about-me.txt', W.aboutText(D)], history: ['change-history.txt', W.historyText(D)], ...(D.requests.length ? { requests: ['requests.txt', W.requestsText(D)] } : {}) }), JSON.stringify(W.photosIn(D)), JSON.stringify(D.applied), D.adviceMd5 || '', !!force), r => {
    const told = now || sy.show, was = sy.err + D.adviceMd5 + G.stale + !!remote; sy.busy = sy.show = false; loadG();
    if (r.error) sy.err = r.error;
    else if (r.remote) offer(r.remote, null);
    else { D.synced = at; if (r.advice) { const a = W.cleanAdvice(r.advice); if (a) { D.advice = a; D.adviceMd5 = r.adviceMd5; } } save(); if (r.update) offer(r.update, r.updateId); if (D.changedAt > at) syncSoon(); }
    if (told || route()[0] === 'account' || was !== sy.err + D.adviceMd5 + G.stale + !!remote) redraw(); if (told && r.error) toast(r.error); else if (told && !remote && !r.update) toast(r.advice ? 'New style advice from Claude Code' : 'Up to date');
  });
}
/* Something newer is in Drive. It waits for the user, so nothing changes behind their back. */
function offer(f, id) {
  const bad = W.validate(f); if (bad) { if (id) { D.applied.push(id); save(); sy.err = 'An update in Drive was damaged, so it was skipped.'; } else sy.err = 'The copy in Drive is damaged. Export a backup, then contact whoever set this up.'; return; }
  // Claude Code's changes go straight in. Another phone's changes still wait for the user.
  if (id && D.settings.autoApply && !(Z && Z.run) && !busy && !imp) {
    const known = new Set(W.photosIn(D)), want = [...new Set(f.data.items.flatMap(x => [x.photo, x.thumb]).filter(p => p && !known.has(p)))];
    const apply = no => { f.data.items.forEach(x => { if (no.has(x.photo)) delete x.photo; if (no.has(x.thumb)) delete x.thumb; }); D = W.autoMerge(D, f, Date.now()); D.applied.push(id); replan(); touch(); toast('Updated by Claude Code'); redraw(); clearTimeout(syT); setTimeout(() => sync(), 800); };
    if (!want.length) return apply(new Set());
    // Improved photos: fetch them all before changing anything
    sy.busy = true; const stop = e => { sy.busy = false; sy.err = e; redraw(); };
    return req(q => N.drivePull(q, JSON.stringify(want)), r => { if (r.error) return stop(r.error); req(q => N.commitImport(q), c => { if (c.error) return stop(c.error); sy.busy = false; apply(new Set(r.missing)); }); });
  }
  remote = { f, c: {}, p: W.preview(D, f), photos: [], drive: true, id, first: !id && !D.items.length };
}

/* ---------- AI key ---------- */
const AIS = { anthropic: { name: 'Claude', by: 'Anthropic', where: 'platform.claude.com', ph: 'sk-ant-…', models: ['claude-opus-5-6', 'claude-sonnet-5-6', 'claude-haiku-5-5'] }, openai: { name: 'ChatGPT', by: 'OpenAI', where: 'platform.openai.com', ph: 'sk-…', models: [] }, gemini: { name: 'Gemini', by: 'Google', where: 'aistudio.google.com', ph: 'AIza…', models: [] }, custom: { name: 'Other service', by: 'LiteLLM, OpenRouter or your own server', where: '', ph: 'API key', models: [] } };
let AI = {}, S = null, Z = null;
const loadAi = () => { try { AI = JSON.parse(N.aiStatus()); } catch (e) { AI = {}; } };
const aiOn = () => !!AI.active, aiNow = () => AI.active ? { name: AIS[AI.active].name, model: AI[AI.active].model } : null;
function vAi() {
  return headB('AI and API key') + `<p class="m" style="font-size:15px;margin-bottom:16px">Optional. With your own key, the app can look at a photo and fill in its details. Your key is encrypted and stays on this phone.</p>` +
    Object.entries(AIS).map(([k, v]) => { const x = AI[k] || {}, open = S && S.id === k; return `<div class="list" style="margin-bottom:12px">${li(`<span class="dot ${AI.active === k ? 'ok' : ''}">${i('spark')}</span>`, v.name, x.hint ? esc(x.model) + ', key ' + esc(x.hint) : v.by, AI.active === k ? '<b class="use">In use</b>' : `<span class="m">${i(open ? 'x' : 'go')}</span>`, act('aiopen', k))}${open ? aiForm(k, v, x) : ''}</div>`; }).join('') +
    picCard() + `<p class="m" style="margin-top:16px">Your provider may charge for each photo. A Claude or ChatGPT subscription doesn’t include an API key.</p>`;
}
function aiForm(k, v, x) {
  const L = S.list || [], ms = L.length ? v.models.filter(m => L.includes(m)).concat(L.filter(m => !v.models.includes(m))) : v.models.concat(S.model && !v.models.includes(S.model) && !S.other ? [S.model] : []);
  return `<div style="padding:4px 14px 16px;display:grid;gap:10px">${k === 'custom' ? `<label class="fld"><span>Address</span><input data-k="base" type="url" inputmode="url" autocapitalize="off" autocomplete="off" placeholder="https://example.com/v1" value="${esc(S.base)}"></label>` : ''}
    <label class="fld"><span>API key${v.where ? ' from ' + v.where : ''}</span><input data-k="key" type="password" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="${x.hint ? 'Saved, ' + esc(x.hint) : v.ph}" value="${esc(S.key)}"></label>
    ${ms.length ? `<label class="fld"><span>Model</span><select data-k="pick">${ms.map(m => `<option ${m === S.model && !S.other ? 'selected' : ''}>${esc(m)}</option>`).join('')}<option value="__other" ${S.other ? 'selected' : ''}>Type another</option></select></label>` : ''}${!ms.length || S.other ? `<label class="fld"><span>Model name</span><input data-k="model" autocapitalize="off" autocomplete="off" spellcheck="false" placeholder="${k === 'custom' ? 'Must accept photos' : 'Load the list below to choose'}" value="${esc(S.model)}"></label>` : ''}
    ${S.err ? `<small style="color:var(--red)">${esc(S.err)}</small>` : ''}<button class="link" style="padding:2px 0;text-align:left" ${act('ailist')}>${S.busy === 'list' ? 'Loading models…' : 'Load models for this key'}</button>
    ${btn(S.busy === 'save' ? 'Checking your key…' : 'Save and use', act('aisave') + (S.busy ? ' disabled' : ''), '', 'check')}${x.hint && AI.active !== k ? btn('Use saved key', act('aiuse', k), 'o') : ''}${x.hint ? btn('Remove key', act('aiforget', k), 'd') : ''}</div>`;
}
const askAi = (it, cb) => req(id => N.aiAsk(id, W.AI_SYSTEM, W.aiText(D, it), JSON.stringify(W.aiSchema(D)), it.photo), r => { if (r.error) return cb(null, r.error, r.stop); const f = W.aiFields(D, r.answer); cb(f, f ? '' : 'The AI couldn’t tell what this is.', false); });
/* AI pictures: the photo is redrawn as a neat product picture, used in lists only. One at a time, saved as each finishes. */
let Y = null;
const picAi = () => ['openai', 'gemini'].includes(AI.active) ? AI.active : ['openai', 'gemini'].find(k => (AI[k] || {}).hint) || '';
const needPic = () => mine().filter(x => x.photo && x.cat && !(x.thumbAi && x.thumbAi === x.thumb));
function startPics(ids) { if (Y && Y.run) return toast('Already making pictures'); Y = { run: true, q: ids.slice(), total: ids.length, done: 0, bad: 0, err: '', now: '' }; nextPic(); }
function nextPic() {
  const x = by(Y.q[0]);
  if (!Y.q.length) { Y.run = false; Y.now = ''; render(); return toast(Y.done ? count(Y.done, 'AI picture') + ' ready' + (Y.err ? '. ' + Y.err : '') : Y.err || 'Stopped'); }
  Y.q.shift(); if (!x || !x.photo) return nextPic(); Y.now = x.id; render(); const from = x.photo;
  req(id => N.aiPicture(id, picAi(), W.picturePrompt(x), from), r => {
    const y = by(x.id); if (r.error) { Y.bad++; Y.err = r.error; if (r.stop) Y.q = []; }
    else if (y && y.photo === from) { setField(y, { thumb: r.photo }); y.thumbAi = r.photo; touch(); Y.done++; }
    nextPic();
  });
}
const picCard = () => { const p = picAi(), l = needPic(), run = Y && Y.run; return `<h2>AI pictures</h2><div class="card"><b>Neat pictures for your lists</b>${run ? `<div class="bar" style="margin:12px 0 7px"><i style="width:${Math.round((Y.done + Y.bad) / Y.total * 100)}%"></i></div><small style="margin-bottom:12px">${Y.done + Y.bad} of ${Y.total} done. Keep the app open.</small>${btn('Stop', act('picstop'), 'o')}` : `<small style="margin:3px 0 12px">Redraws each photo as a clean product picture. Open an item to see your original photo.${p ? '' : ' Needs an OpenAI or Gemini key.'}</small>${Y && Y.err ? `<small style="color:var(--red);margin-bottom:11px">${esc(Y.err)}</small>` : ''}${p ? btn(l.length ? 'Make ' + count(l.length, 'picture') : 'All done', act('picall') + (l.length ? '' : ' disabled'), 'o', 'spark') : ''}`}</div>`; };
const hit = k => { (F.hits = F.hits || {})[k] = 1; };
/* To organise: a queue of photos, three at a time. Each result is saved straight away, so stopping loses nothing. */
const queue = () => W.pending(D).filter(x => x.photo);
function vOrganise() {
  const p = W.pending(D), q = queue(), a = aiNow(), run = Z && Z.run;
  if (!p.length && !run) return headB('To organise') + `<div class="empty"><h1>All organised</h1><p>${Z && Z.done ? count(Z.done, 'item') + ' filled in. Check a few to be sure they’re right.' : 'New photos you add will wait here.'}</p>${btn('Open wardrobe', act('tab', 'wardrobe'))}</div>`;
  return headB('To organise') + `<p class="m" style="font-size:15px;margin-bottom:14px">${count(p.length, 'item')} still ${p.length === 1 ? 'needs' : 'need'} details. Tap one to fill it in yourself, or use one of these.</p>
    <div class="card" style="margin-bottom:12px"><b>Claude Code on a computer</b><small style="margin:3px 0 12px">${G.email ? 'Your new photos are in your Google Drive. Ask Claude Code on a linked computer to organise them, and the changes will appear here by themselves.' : 'Send new photos with an export file, or sign in with Google to sync them.'}</small>${G.email ? `<div class="row">${btn(sy.busy ? 'Syncing…' : 'Sync now', act('sync') + (sy.busy ? ' disabled' : ''), 'o', 'cloud')}${btn('Connect', act('go', 'connect'), 'o', 'link')}</div>` : `<div class="row">${btn('Export', act('go', 'export'), 'o', 'up')}${btn('Google', act('go', 'account'), 'o', 'cloud')}</div>`}</div>
    <div class="card" style="margin-bottom:20px"><b>${a ? esc(a.name) + ' on this phone' : 'AI on this phone'}</b>${run ? `<div class="bar" style="margin:12px 0 7px"><i style="width:${Math.round((Z.done + Z.bad) / Z.total * 100)}%"></i></div><small style="margin-bottom:12px">${Z.done + Z.bad} of ${Z.total} checked. Keep the app open.</small>${btn('Stop', act('zstop'), 'o')}` : `<small style="margin:3px 0 12px">${a ? 'Looks at each photo and fills in anything you left blank.' : 'Add your own API key to fill in details without Claude Code.'}</small>${Z && Z.err ? `<small style="color:var(--red);margin-bottom:11px">${esc(Z.err)}</small>` : ''}${a ? btn('Fill in ' + count(q.length, 'item'), act('zask') + (q.length ? '' : ' disabled'), '', 'spark') : btn('Add API key', act('go', 'ai'), 'o', 'spark')}`}</div>
    <div class="grid">${p.map(card).join('')}</div>`;
}
function zNext() {
  if (!Z.run) return; const x = by(Z.q[0]);
  if (!Z.q.length) { if (!Z.live) { Z.run = false; replan(); touch(); toast(count(Z.done, 'item') + ' filled in' + (Z.bad ? ', ' + Z.bad + ' skipped' : '')); redraw(); } return; }
  Z.q.shift(); if (!x || x.organised || !x.photo) { Z.total--; return zNext(); }
  Z.live++; const pic0 = x.photo;
  askAi(x, (f, err, stop) => {
    Z.live--; const y = by(x.id);
    if (f && y && y.photo === pic0) { const t = Date.now(), nw = {}; Object.keys(f).forEach(k => { if (y[k] == null || y[k] === '' || Array.isArray(y[k]) && !y[k].length) nw[k] = f[k]; }); W.track(D, y.id, 'AI on this phone', W.before(y, nw), t); y.edited = y.edited || {}; Object.keys(f).forEach(k => { if (y[k] == null || y[k] === '' || Array.isArray(y[k]) && !y[k].length) { y[k] = f[k]; y.edited[k] = t; if (k === 'condition') y.condAt = t; } }); y.organised = true; y.organisedAt = t; Z.done++; D.changedAt = t; save(); }
    else { Z.bad++; if (err) Z.err = err; }
    if (stop && Z.run) { Z.run = false; Z.err = err; replan(); touch(); toast(err); }
    redraw(); zNext();
  });
}
let raw = N.load(); D = W.normalise(raw ? JSON.parse(raw) : {});
loadG(); loadAi(); if (location.hash) location.replace('#/today'); render(); setTimeout(checkIn, 3000);
// Every half minute: start a new day after midnight, and retry a sync that failed. Nothing goes online unless a change is waiting.
let day0 = today(); const newDay = () => { if (day0 !== today()) { day0 = today(); redraw(); } };
setInterval(() => { if (document.hidden) return; newDay(); if (unsent() && !G.stale && Date.now() - Math.max(D.changedAt, lastTry) > 18e4) sync(); }, 3e4);
// Pull down from the top of a screen to refresh.
let pullY = null;
$('#main').addEventListener('touchstart', e => { pullY = $('#main').scrollTop <= 0 && e.touches.length === 1 ? e.touches[0].clientY : null; }, { passive: true });
$('#main').addEventListener('touchend', e => { const far = pullY !== null && $('#main').scrollTop <= 0 && e.changedTouches[0].clientY - pullY > 110; pullY = null; if (far && G.email && !['edit', 'compose', 'profile', 'import', 'quick'].includes(route()[0])) A.sync(); }, { passive: true });
const daily = () => { if (!N.web && D.settings.autoUpdate && Date.now() - (D.upAt || 0) > 864e5) upCheck(); };
setTimeout(daily, 5000);
/* Web app: coming back from Google's sign-in page */
if (N.web && N.back) { const b = N.back; N.back = null; if (b.error) { sy.err = b.error; toast(b.error); } else if (b.again) N.googleSignIn('', false); else { if (!D.profile.name && b.name) D.profile.name = b.name; if (!D.profile.email) D.profile.email = b.email; save(); toast((b.first ? 'Signed in as ' : 'Reconnected as ') + b.email); if (b.first) { nav('account', true); if (N.install && N.install.need()) setTimeout(() => { if (!$('#sheet').innerHTML) installSheet(); }, 1200); } setTimeout(() => sync(true), 300); } }
window.AppResume = () => { loadG(); newDay(); daily(); if (U.busy === 'get') setTimeout(() => { if (U.busy === 'get') { U.busy = ''; redraw(); } }, 6000); if (U.wait && U.v) { U.wait = false; U.err = ''; A.upget(); } checkIn(); };
 if (N.ready) N.ready(); setTimeout(() => { if (!D.draft) tidy(); }, 4000);
