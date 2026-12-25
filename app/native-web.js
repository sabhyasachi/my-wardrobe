'use strict';
/* Browser version of what android/ does: storage, photos, ZIP files, Google Drive and AI.
   Same functions as Bridge.java, so web/app.js runs unchanged. Everything stays in this browser's own storage. */
(() => {
const CFG = window.WARDROBE, enc = new TextEncoder(), dec = new TextDecoder();
const PHOTO = /^[\w-]{1,60}\.jpg$/, FULL = 1400, THUMB = 720;
const answer = (id, r) => { const go = () => window.AppEvent ? window.AppEvent(id, r) : setTimeout(go, 100); go(); };
class Told extends Error { constructor(m, stop) { super(m); this.told = true; this.stop = !!stop; } }
const said = (e, other) => e && e.told ? e.message : e instanceof TypeError ? 'No connection. Check your internet and try again.' : other;

/* ---------- storage ---------- */
let db;
const open = () => new Promise((ok, no) => { const r = indexedDB.open('wardrobe', 1); r.onupgradeneeded = () => { r.result.createObjectStore('kv'); r.result.createObjectStore('files'); }; r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
const tx = (store, mode, fn) => new Promise((ok, no) => { const t = db.transaction(store, mode), q = fn(t.objectStore(store)); t.oncomplete = () => ok(q && q.result); t.onerror = t.onabort = () => no(t.error); });
const get = k => tx('kv', 'readonly', s => s.get(k)), put = (k, v) => tx('kv', 'readwrite', s => s.put(v, k)), del = k => tx('kv', 'readwrite', s => s.delete(k));
const file = k => tx('files', 'readonly', s => s.get(k)), putFile = (k, blob) => tx('files', 'readwrite', s => s.put({ blob, at: Date.now() }, k));
let state = '', rev = 0, chain = Promise.resolve(), G = {}, AI = {}, kit = '', held = new Map();
const cfg = async (k, o) => { await put(k, o); return o; };

/* ---------- photos ---------- */
async function decode(blob) {
  try { return await createImageBitmap(blob); } catch (e) { const u = URL.createObjectURL(blob); try { const i = new Image(); i.src = u; await i.decode(); return i; } finally { setTimeout(() => URL.revokeObjectURL(u), 5000); } }
}
async function shrink(src, max, q) {
  const w = src.naturalWidth || src.width, h = src.naturalHeight || src.height, k = Math.min(1, max / Math.max(w, h)), c = document.createElement('canvas');
  c.width = Math.round(w * k); c.height = Math.round(h * k); const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(src, 0, 0, c.width, c.height);
  const b = await new Promise(r => c.toBlob(r, 'image/jpeg', q)); c.width = c.height = 0; if (!b) throw new Error('picture'); return b;
}
async function addPhoto(f) { const i = await decode(f), n = crypto.randomUUID() + '.jpg'; await putFile('photos/' + n, await shrink(i, FULL, .86)); await putFile('thumbs/' + n, await shrink(i, THUMB, .84)); return n; }
function choose(accept, o, done) {
  const el = document.createElement('input'); el.type = 'file'; el.accept = accept; if (o.many) el.multiple = true; if (o.camera) el.capture = 'environment'; el.style.display = 'none'; document.body.append(el);
  let over = false; const end = l => { if (over) return; over = true; el.remove(); done(l); };
  el.onchange = () => end([...el.files]); el.oncancel = () => end([]); el.click();
}
const pick = (id, o) => choose('image/*', o, async l => { const out = []; let bad = 0; if (l.length > 3) note('Adding ' + l.length + ' photos…'); for (const f of l) try { out.push(await addPhoto(f)); } catch (e) { bad++; } if (bad) note(bad + ' could not be read'); answer(id, out); });
const note = t => { const e = document.getElementById('toast'); if (e) { e.textContent = t; e.style.display = 'flex'; setTimeout(() => { if (e.textContent === t) e.style.display = 'none'; }, 4000); } };

/* ---------- ZIP ---------- */
const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ c >>> 1 : c >>> 1; t[n] = c >>> 0; } return t; })();
const crc = b => { let c = ~0; for (let i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 255] ^ c >>> 8; return ~c >>> 0; };
function zip(files) {   // photos are already compressed, so everything is stored as it is
  const parts = [], dir = []; let at = 0;
  for (const [name, data] of files) {
    const n = enc.encode(name), h = new DataView(new ArrayBuffer(30)), c = crc(data);
    h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x800, true); h.setUint16(12, 0x21, true); h.setUint32(14, c, true); h.setUint32(18, data.length, true); h.setUint32(22, data.length, true); h.setUint16(26, n.length, true);
    parts.push(h.buffer, n, data);
    const d = new DataView(new ArrayBuffer(46)); d.setUint32(0, 0x02014b50, true); d.setUint16(4, 20, true); d.setUint16(6, 20, true); d.setUint16(8, 0x800, true); d.setUint16(14, 0x21, true); d.setUint32(16, c, true); d.setUint32(20, data.length, true); d.setUint32(24, data.length, true); d.setUint16(28, n.length, true); d.setUint32(42, at, true);
    dir.push(d.buffer, n); at += 30 + n.length + data.length;
  }
  const size = dir.reduce((s, x) => s + x.byteLength, 0), e = new DataView(new ArrayBuffer(22)); e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, size, true); e.setUint32(16, at, true);
  return new Blob([...parts, ...dir, e.buffer], { type: 'application/zip' });
}
async function unzip(blob, want) {
  if (blob.size > 1 << 30) throw new Told('This file is too large.');
  const b = new Uint8Array(await blob.arrayBuffer()), v = new DataView(b.buffer), out = new Map(); let e = b.length - 22;
  while (e >= 0 && v.getUint32(e, true) !== 0x06054b50) e--; if (e < 0) throw new Told('This file could not be opened as a wardrobe file.');
  let p = v.getUint32(e + 16, true), total = 0;
  for (let i = v.getUint16(e + 10, true); i > 0; i--) {
    if (v.getUint32(p, true) !== 0x02014b50) throw new Told('This file is damaged.');
    const how = v.getUint16(p + 10, true), size = v.getUint32(p + 20, true), full = v.getUint32(p + 24, true), n = v.getUint16(p + 28, true), name = dec.decode(b.subarray(p + 46, p + 46 + n)), at = v.getUint32(p + 42, true);
    if (want(name) && full < 25 << 20 && (total += full) < 1 << 30) {
      const s = at + 30 + v.getUint16(at + 26, true) + v.getUint16(at + 28, true), raw = b.subarray(s, s + size);
      out.set(name, how === 0 ? raw : new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer()));
    }
    p += 46 + n + v.getUint16(p + 30, true) + v.getUint16(p + 32, true);
  }
  return out;
}
async function deliver(id, name, blob) {
  const f = new File([blob], name, { type: blob.type });
  if (navigator.canShare && navigator.canShare({ files: [f] }) && /iP(hone|ad|od)|Android/.test(navigator.userAgent) | navigator.maxTouchPoints > 1) {
    try { await navigator.share({ files: [f] }); return answer(id, { ok: true }); } catch (e) { if (e.name === 'AbortError') return answer(id, {}); }
  }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); answer(id, { ok: true });
}

/* ---------- Google: redirect sign-in, and Drive with the drive.file permission only ---------- */
const HOME = location.origin + location.pathname.replace(/index\.html$/, ''), SCOPE = 'https://www.googleapis.com/auth/drive.file', FOLDER = 'application/vnd.google-apps.folder';
const fresh = () => G.token && Date.now() < G.until;
function goGoogle(quiet) {
  const s = crypto.randomUUID(); localStorage.setItem('g_state', s);
  location.assign(CFG.auth + '?' + new URLSearchParams({ client_id: CFG.client, redirect_uri: HOME, response_type: 'token', scope: 'openid email profile ' + SCOPE, state: s, include_granted_scopes: 'false', ...(G.email ? { login_hint: G.email } : {}), prompt: quiet ? 'none' : G.email ? '' : 'select_account' }));
}
async function comeBack() {
  if (!/(^#|&)(access_token|error)=/.test(location.hash)) return;
  const q = new URLSearchParams(location.hash.slice(1)), s = localStorage.getItem('g_state'); localStorage.removeItem('g_state'); history.replaceState(null, '', HOME);
  if (!s || q.get('state') !== s) return;
  if (q.get('error')) { if (/interaction|login|consent|account_selection/.test(q.get('error'))) { N.back = { again: true }; } else N.back = { error: 'Google sign-in was cancelled.' }; return; }
  if (!(q.get('scope') || '').split(' ').includes(SCOPE)) { N.back = { error: 'Google Drive access wasn’t ticked. Sign in again and allow it.' }; return; }
  const token = q.get('access_token'), until = Date.now() + (+q.get('expires_in') - 120) * 1000;
  try {
    const r = await fetch(CFG.api + '/oauth2/v3/userinfo', { headers: { Authorization: 'Bearer ' + token } }); if (!r.ok) throw new Error(); const who = await r.json(), other = G.last && G.last !== who.email;
    const first = !G.email; G = await cfg('google', Object.assign({}, G, { token, until, email: who.email, last: who.email }, other ? { seen: '', sent: {} } : {})); N.back = { email: who.email, name: who.name || '', first };
  } catch (e) { N.back = { error: 'Google didn’t finish the sign-in. Try again.' }; }
}
async function call(method, path, type, body) {
  for (let n = 0; ; n++) {
    if (!fresh()) throw new Told('Tap Sync now to reconnect to Google.');
    const r = await fetch(CFG.api + path, { method, body, headers: { Authorization: 'Bearer ' + G.token, ...(type ? { 'Content-Type': type } : {}) } });
    if (r.ok) return r; const t = await r.text();
    if (r.status === 401) { G.until = 0; await put('google', G); throw new Told('Tap Sync now to reconnect to Google.'); }
    if ((r.status === 429 || r.status >= 500 || /ateLimitExceeded/.test(t)) && n < 3) { await new Promise(z => setTimeout(z, 1000 << n)); continue; }
    if (/storageQuotaExceeded/.test(t)) throw new Told('Your Google Drive is full.');
    throw new Told('Google Drive answered with error ' + r.status + '. Try again later.');
  }
}
async function list(q, fields) { const out = []; let page = ''; do { const r = await (await call('GET', '/drive/v3/files?' + new URLSearchParams({ q, fields: `files(${fields}),nextPageToken`, pageSize: 1000, spaces: 'drive', ...(page ? { pageToken: page } : {}) }))).json(); out.push(...r.files); page = r.nextPageToken || ''; } while (page); return out; }
async function upload(id, meta, type, data) {
  const m = 'w' + crypto.randomUUID().replace(/-/g, ''), body = new Blob([`--${m}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(meta)}\r\n--${m}\r\nContent-Type: ${type}\r\n\r\n`, data, `\r\n--${m}--`]);
  return (await call(id ? 'PATCH' : 'POST', '/upload/drive/v3/files' + (id ? '/' + id : '') + '?uploadType=multipart&fields=id,md5Checksum', 'multipart/related; boundary=' + m, body)).json();
}
const mark = t => `appProperties has { key='wardrobe' and value='${t}' }`;
/* Found by our private mark, or by name if another version of the app made it */
async function find(tag, name, parent, folder) {
  const inside = parent ? ` and '${parent}' in parents` : '', kind = folder ? ` and mimeType='${FOLDER}'` : '', f = 'id,name,md5Checksum,appProperties,createdTime';
  let l = await list(`trashed=false${kind}${inside} and ${mark(tag)}`, f); if (!l.length) { l = await list(`trashed=false${kind}${inside} and name='${name}'`, f); if (l.length) await call('PATCH', '/drive/v3/files/' + l[0].id, 'application/json', JSON.stringify({ appProperties: { wardrobe: tag } })).catch(() => {}); }
  return l.sort((a, b) => a.createdTime < b.createdTime ? -1 : 1)[0];
}
async function folder(tag, name, parent) { const f = await find(tag, name, parent, true); if (f) return f.id; return (await (await call('POST', '/drive/v3/files?fields=id', 'application/json', JSON.stringify({ name, mimeType: FOLDER, appProperties: { wardrobe: tag }, ...(parent ? { parents: [parent] } : {}) }))).json()).id; }
const media = async id => (await call('GET', `/drive/v3/files/${id}?alt=media`)).blob();
async function drive(json, texts, photos, applied, adviceMd5, force) {
  const root = await folder('root', 'My Wardrobe'), pics = await folder('photos', 'photos', root), inbox = await folder('inbox', 'from-claude', root); if (!G.device) G = await cfg('google', { ...G, device: crypto.randomUUID() });
  const st = await find('state', 'wardrobe.json', root);
  if (st && !force && (st.appProperties || {}).device !== G.device && st.md5Checksum !== G.seen) return { remote: JSON.parse(await (await media(st.id)).text()) };
  const there = new Set((await list(`'${pics}' in parents and trashed=false`, 'id,name')).map(f => f.name)); let sent = 0;
  for (const n of photos) { if (there.has(n)) continue; const f = await file('photos/' + n); if (!f) continue; await upload(null, { name: n, parents: [pics] }, 'image/jpeg', f.blob); sent++; }
  const up = await upload(st && st.id, { appProperties: { wardrobe: 'state', device: G.device }, ...(st ? {} : { name: 'wardrobe.json', parents: [root] }) }, 'application/json', json), sentText = { ...(G.sent || {}) };
  for (const [tag, [name, t]] of Object.entries(texts)) { if (sentText[tag] === t) continue; const f = await find(tag, name, root); await upload(f && f.id, f ? {} : { name, parents: [root], appProperties: { wardrobe: tag } }, 'text/plain; charset=UTF-8', t); sentText[tag] = t; }
  G = await cfg('google', { ...G, seen: up.md5Checksum, sent: sentText }); const out = { ok: true, photos: sent }, ad = await find('advice', 'recommendations.json', root);
  if (ad && ad.md5Checksum !== adviceMd5) try { out.advice = JSON.parse(await (await media(ad.id)).text()); out.adviceMd5 = ad.md5Checksum; } catch (e) { if (e.told) throw e; delete out.advice; }
  const next = (await list(`'${inbox}' in parents and trashed=false`, 'id,createdTime,size')).filter(f => !applied.includes(f.id) && +f.size < 20 << 20).sort((a, b) => a.createdTime < b.createdTime ? -1 : 1)[0];
  if (next) { out.updateId = next.id; try { out.update = JSON.parse(await (await media(next.id)).text()); } catch (e) { if (e.told) throw e; out.update = {}; } }
  return out;
}
async function pull(want) {
  held = new Map(); const missing = []; let there;
  for (const n of want) { if (!PHOTO.test(n) || await file('photos/' + n)) continue; if (!there) there = new Map((await list(`'${await folder('photos', 'photos', await folder('root', 'My Wardrobe'))}' in parents and trashed=false`, 'id,name')).map(f => [f.name, f.id])); if (!there.has(n)) missing.push(n); else held.set(n, await media(there.get(n))); }
  return missing;
}

/* ---------- AI with the user's own key ---------- */
const PROVIDERS = ['anthropic', 'openai', 'gemini', 'custom'];
const base = (p, c) => CFG.test && p !== 'custom' ? CFG.test + '/' + p : { anthropic: 'https://api.anthropic.com/v1', openai: 'https://api.openai.com/v1', gemini: 'https://generativelanguage.googleapis.com/v1beta/openai' }[p] || c.trim().replace(/\/+$/, '');
const badAddress = c => { try { const u = new URL(c.trim()); if ((u.protocol === 'https:' || CFG.test) && u.hostname && !u.username && !u.search) return ''; } catch (e) { } return 'Enter an address that starts with https://'; };
// The key is encrypted with a key this browser will use but never hand out
async function lock() { let k = await get('lock'); if (!k) { k = await crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']); await put('lock', k); } return k; }
const seal = async t => { const iv = crypto.getRandomValues(new Uint8Array(12)); return { iv, data: await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await lock(), enc.encode(t)) }; };
const unseal = async s => { try { return s ? dec.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: s.iv }, await lock(), s.data)) : ''; } catch (e) { return ''; } };
async function keyFor(p, typed, b) { if (typed.trim()) return typed.trim(); const x = AI[p] || {}; if (p === 'custom' && b.trim() !== x.base) throw new Told('Enter the API key for this address.', true); const k = await unseal(x.key); if (!k) throw new Told('Enter your API key.', true); return k; }
async function web(method, url, key, claude, extra, body) {
  const c = new AbortController(), t = setTimeout(() => c.abort(), 180000);
  try { const r = await fetch(url, { method, signal: c.signal, redirect: 'error', referrerPolicy: 'no-referrer', body: body && JSON.stringify(body), headers: { ...(body ? { 'Content-Type': 'application/json' } : {}), ...(claude ? { 'x-api-key': key, 'anthropic-version': '2026-10-21', 'anthropic-dangerous-direct-browser-access': 'true', ...extra } : extra && extra.google ? { 'x-goog-api-key': key, 'Api-Revision': '2026-05-20' } : { Authorization: 'Bearer ' + key }) } }); return { code: r.status, body: await r.text() }; }
  catch (e) { throw e.name === 'AbortError' ? new Told('The AI took too long to answer. Try again.') : new Told('Couldn’t reach the AI service. Check your connection. Some services don’t allow use from a web app.', true); } finally { clearTimeout(t); }
}
function aiError(r, model) {
  let d = ''; try { let j = JSON.parse(r.body); if (Array.isArray(j)) j = j[0]; d = typeof j.error === 'object' ? j.error.message || '' : String(j.error || ''); } catch (e) { } const l = d.toLowerCase(); d = d.slice(0, 180);
  if (r.code === 401 || r.code === 400 && l.includes('api key')) return new Told('The API key was rejected. Check it and try again.', true);
  if (r.code === 402 || /credit balance|insufficient_quota|exceeded your current quota/.test(l)) return new Told('Your AI account is out of credit or over its limit.', true);
  if (r.code === 403) return new Told('This key isn’t allowed to use ' + (model || 'this service') + '.', true); if (r.code === 404) return new Told(model ? 'The model ' + model + ' wasn’t found. Choose another one.' : 'Nothing was found at that address.', true);
  if (r.code === 429) return new Told('Too many requests right now. Wait a minute and try again.', true); if (r.code >= 500) return new Told('The AI service is busy. Try again shortly.', true); return new Told('AI error ' + r.code + (d ? ': ' + d : '.'), true);
}
const outer = t => { const a = t.indexOf('{'), b = t.lastIndexOf('}'); try { if (a >= 0 && b > a) return JSON.parse(t.slice(a, b + 1)); } catch (e) { } throw new Told('The AI’s answer couldn’t be read.'); };
async function models(p, b, key) {
  const claude = p === 'anthropic', r = await web('GET', b + '/models' + (claude ? '?limit=100' : ''), key, claude, {}); if (r.code !== 200) throw aiError(r, '');
  const ids = (JSON.parse(r.body).data || []).map(x => String(x.id).replace(/^models\//, '')).filter(x => { const l = x.toLowerCase(); return l && !/embed|whisper|tts|dall-e|image|audio|realtime|transcri|moderation|davinci|babbage|search|aqa|imagen|veo|live|banana|speech|codex/.test(l) && (p !== 'gemini' || l.includes('gemini')) && (p !== 'openai' || /^(gpt|o\d|chatgpt)/.test(l)); });
  return [...new Set(ids)].sort().reverse();
}
async function ask(p, b, key, model, system, text, schema, jpeg) {
  if (p === 'anthropic') {
    const out = { format: { type: 'json_schema', schema } }; if (/^claude-(fable-5|mythos-5|opus-5|opus-4-[678]|sonnet-5|sonnet-4-6|haiku-5)/.test(model)) out.effort = 'low'; const back = /^claude-(fable-5-[12]|opus-5|opus-5-[56]|sonnet-5-[56])$/.test(model);
    const body = { model, max_tokens: 8000, system, output_config: out, messages: [{ role: 'user', content: [{ type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data: jpeg } }, { type: 'text', text }] }], ...(back ? { fallbacks: 'default' } : {}) };
    for (let n = 0; ; n++) { const r = await web('POST', b + '/messages', key, true, back ? { 'anthropic-beta': 'server-side-fallback-2026-07-01' } : {}, body); if (r.code !== 200) throw aiError(r, model); const m = JSON.parse(r.body); if (m.stop_reason === 'schema_enforcement_failed' && !n) continue; if (m.stop_reason === 'refusal') throw new Told('The AI declined this photo.'); if (m.stop_reason !== 'end_turn') throw new Told('The AI didn’t finish its answer.'); return outer((m.content.filter(c => c.type === 'text').pop() || {}).text || ''); }
  }
  const body = { model, messages: [{ role: 'system', content: system }, { role: 'user', content: [{ type: 'text', text }, { type: 'image_url', image_url: { url: 'data:image/jpeg;base64,' + jpeg } }] }] }; let r;
  for (const f of [{ type: 'json_schema', json_schema: { name: 'item', strict: true, schema } }, { type: 'json_object' }, null]) { delete body.response_format; if (f) body.response_format = f; r = await web('POST', b + '/chat/completions', key, false, {}, body); if (r.code !== 400 || !/response_format|schema|json/i.test(r.body)) break; }
  if (r.code !== 200) throw aiError(r, model); const c = (JSON.parse(r.body).choices || [])[0]; if (!c) throw new Told('The AI sent an empty answer.'); if (c.finish_reason === 'content_filter' || c.message.refusal) throw new Told('The AI declined this photo.'); return outer(c.message.content || '');
}
/* Redraws a photo as a clean picture. OpenAI and Gemini only. */
async function picture(p, key, prompt, jpeg) {
  const g = p === 'gemini', model = g ? 'gemini-nano-banana-3' : 'gpt-image-2.5-sunburst', at = CFG.test ? CFG.test + '/' + p : g ? 'https://generativelanguage.googleapis.com/v1beta' : 'https://api.openai.com/v1';
  const body = g ? { model, input: [{ type: 'text', text: prompt }, { type: 'image', mime_type: 'image/jpeg', data: jpeg }], response_format: { type: 'image', aspect_ratio: '1:1', mime_type: 'image/jpeg' } } : { model, prompt, images: [{ image_url: 'data:image/jpeg;base64,' + jpeg }], size: '1024x1024', quality: 'medium', output_format: 'jpeg', n: 1 };
  const r = await web('POST', at + (g ? '/interactions' : '/images/edits'), key, false, g ? { google: true } : {}, body); if (r.code !== 200) throw aiError(r, model);
  const j = JSON.parse(r.body), d = g ? ((j.steps || []).filter(s => s.type === 'model_output').flatMap(s => s.content || []).filter(c => c.type === 'image').pop() || {}).data : ((j.data || [])[0] || {}).b64_json;
  if (!d) throw new Told('The AI didn’t return a picture for this photo.'); return new Blob([Uint8Array.from(atob(d), c => c.charCodeAt(0))]);
}
const b64 = blob => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result.split(',')[1]); r.onerror = no; r.readAsDataURL(blob); });
const job = (id, fn, other) => fn().then(r => answer(id, r), e => { if (!e.told) console.error(e.name); answer(id, { error: said(e, other), stop: !!e.stop }); });

/* ---------- what the screens call ---------- */
const N = window.Native = {
  web: true, back: null, load: () => state, version: () => CFG.version, log: m => console.error(m), kit: () => kit, ready: () => {},
  save: s => { state = s; const r = ++rev; chain = chain.then(async () => { if (r !== rev) return; await put('state', s); await put('rev', rev); }).catch(e => note(e && e.name === 'QuotaExceededError' ? 'This phone is out of space. Your last change wasn’t saved.' : 'Your last change couldn’t be saved.')); },
  takePhoto: id => pick(id, { camera: true }), pickPhotos: (id, many) => pick(id, { many }),
  tidy: async keep => { const k = new Set(JSON.parse(keep)), old = Date.now() - 864e5; const all = await tx('files', 'readonly', s => s.getAllKeys()); for (const f of all) if (!k.has(f.slice(7))) { const x = await file(f); if (x && x.at < old) await tx('files', 'readwrite', s => s.delete(f)); } },
  exportZip: async (id, name, json, photos, extras) => { try { const l = [['wardrobe.json', enc.encode(json)], ...Object.entries(JSON.parse(extras)).map(([n, t]) => [n, enc.encode(t)])]; for (const n of new Set(JSON.parse(photos))) { const f = await file('photos/' + n); if (f) l.push(['photos/' + n, new Uint8Array(await f.blob.arrayBuffer())]); } await deliver(id, name, zip(l)); } catch (e) { answer(id, { error: said(e, 'The export failed.') }); } },
  exportText: (id, name, text) => deliver(id, name, new Blob([text], { type: 'text/markdown' })),
  importZip: id => choose('.zip,application/zip', {}, l => l.length ? job(id, async () => { const z = await unzip(l[0], n => n === 'wardrobe.json' || n.startsWith('photos/') && PHOTO.test(n.slice(7))); if (!z.has('wardrobe.json')) throw new Told('This file could not be opened as a wardrobe file.'); held = new Map(); for (const [n, b] of z) if (n.startsWith('photos/') && b[0] === 0xff && b[1] === 0xd8) held.set(n.slice(7), new Blob([b], { type: 'image/jpeg' })); return { json: dec.decode(z.get('wardrobe.json')), photos: [...held.keys()] }; }, 'This file could not be opened as a wardrobe file.') : answer(id, {})),
  commitImport: id => job(id, async () => { for (const [n, b] of held) { if (await file('photos/' + n)) continue; await putFile('photos/' + n, b); await putFile('thumbs/' + n, await shrink(await decode(b), THUMB, .84)); } held = new Map(); return { ok: true }; }, 'The photos could not be saved. Nothing was changed.'),
  aiStatus: () => JSON.stringify(Object.assign({ active: AI.active || '' }, Object.fromEntries(PROVIDERS.map(p => [p, { hint: (AI[p] || {}).hint || '', model: (AI[p] || {}).model || '', base: (AI[p] || {}).base || '' }])))),
  aiModels: (id, p, key, b) => job(id, async () => { if (p === 'custom' && badAddress(b)) throw new Told(badAddress(b), true); return { models: await models(p, base(p, b), await keyFor(p, key, b)) }; }, 'Something went wrong with the AI request.'),
  aiSave: (id, p, key, model, b) => job(id, async () => {
    if (p === 'custom' && badAddress(b)) throw new Told(badAddress(b), true); if (!model.trim()) throw new Told('Choose a model.', true); const k = await keyFor(p, key, b); let checked = true;
    try { const m = await models(p, base(p, b), k); if (p !== 'custom' && m.length && !m.includes(model.trim())) return { error: 'This key can’t use ' + model.trim() + '. Choose another model.', models: m }; } catch (e) { if (p !== 'custom' || /rejected|reach/.test(e.message)) throw e; checked = false; }
    AI = await cfg('ai', { ...AI, active: p, [p]: { key: await seal(k), hint: k.length > 12 ? 'ends in ' + k.slice(-4) : 'saved', model: model.trim(), base: p === 'custom' ? b.trim() : '' } }); return { ok: true, checked };
  }, 'Something went wrong with the AI request.'),
  aiUse: p => { if (AI[p]) { AI = { ...AI, active: p }; put('ai', AI); } }, aiForget: p => { AI = { ...AI, active: AI.active === p ? '' : AI.active }; delete AI[p]; put('ai', AI); },
  aiAsk: (id, system, text, schema, photo) => job(id, async () => { const p = AI.active; if (!p) throw new Told('Add an API key first.', true); const k = await unseal(AI[p].key); if (!k) throw new Told('Your saved key can’t be read. Add it again.', true); const f = PHOTO.test(photo) && await file('photos/' + photo); if (!f) throw new Told('This photo is missing.'); return { answer: await ask(p, base(p, AI[p].base), k, AI[p].model, system, text, JSON.parse(schema), await b64(f.blob)) }; }, 'Something went wrong with the AI request.'),
  aiPicture: (id, p, prompt, photo) => job(id, async () => { if (!['openai', 'gemini'].includes(p)) throw new Told('Add an OpenAI or Gemini API key first.', true); const k = await unseal((AI[p] || {}).key); if (!k) throw new Told('Your saved key can’t be read. Add it again.', true); const f = PHOTO.test(photo) && await file('photos/' + photo); if (!f) throw new Told('This photo is missing.'); return { photo: await addPhoto(await picture(p, k, prompt, await b64(f.blob))) }; }, 'Something went wrong with the AI picture.'),
  googleStatus: () => JSON.stringify({ ready: !!CFG.client, email: G.email || '', stale: !!G.email && !fresh() }), googleSetup: () => CFG.client ? JSON.stringify({ web_link: HOME + 'connect.html' }) : '', googleClient: id => answer(id, {}),
  googleSignIn: (id, quiet) => { chain.then(() => goGoogle(quiet)); },
  googleSignOut: id => job(id, async () => { const t = G.token; G = await cfg('google', { last: G.last, device: G.device, seen: G.seen }); if (t) fetch(CFG.revoke, { method: 'POST', body: new URLSearchParams({ token: t }) }).catch(() => {}); return { ok: true }; }, 'Signed out.'),
  driveSync: (id, json, texts, photos, applied, md5, force) => job(id, () => drive(json, JSON.parse(texts), JSON.parse(photos), JSON.parse(applied), md5, force), 'Something went wrong while syncing.'),
  drivePull: (id, photos) => job(id, async () => ({ missing: await pull(JSON.parse(photos)) }), 'Something went wrong while syncing.'),
  updateCheck: id => answer(id, { newer: false }), updateInstall: id => answer(id, { current: true })
};
/* If the offline worker isn't running, pictures are loaded straight from storage instead */
const blobs = new Map();
document.addEventListener('error', async e => {
  const i = e.target; if (!i || i.tagName !== 'IMG') return; const p = i.getAttribute('src') || ''; if (!/^(photos|thumbs)\/[\w-]+\.jpg$/.test(p)) return;
  if (!blobs.has(p)) { const f = await file(p) || await file('photos/' + p.slice(7)); if (!f) return; blobs.set(p, URL.createObjectURL(f.blob)); } i.src = blobs.get(p);
}, true);

/* ---------- start ---------- */
const add = src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.body.append(s); });
(async () => {
  if ('serviceWorker' in navigator) {
    const had = !!navigator.serviceWorker.controller; let stale = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => { if (had) stale = true; });
    const reg = await navigator.serviceWorker.register('sw.js').catch(() => null); if (reg && !navigator.serviceWorker.controller) await Promise.race([new Promise(r => navigator.serviceWorker.addEventListener('controllerchange', r, { once: true })), new Promise(r => setTimeout(r, 6000))]);
    document.addEventListener('visibilitychange', async () => {
      if (document.hidden) return; if (stale) return location.reload();   // a new version came in while the app was away
      if (reg) reg.update().catch(() => {}); if ((await get('rev')) > rev) return location.reload(); if (window.AppResume) AppResume();   // changed in another tab
    });
  }
  db = await open(); if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
  state = await get('state') || ''; rev = await get('rev') || 0; G = await get('google') || {}; AI = await get('ai') || {}; kit = await fetch('wardrobe.py').then(r => r.text()).catch(() => '');
  await comeBack();
  const sv = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
  const steps = `<div class="steps"><div>${sv('<path d="M12 15V3M8 7l4-4 4 4M7 11H5v10h14V11h-2"/>')}<p><b>1. Tap Share</b><small>In Safari’s toolbar. It may be behind the ••• button.</small></p></div><div>${sv('<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8v8M8 12h8"/>')}<p><b>2. Choose Add to Home Screen</b><small>Scroll down if you don’t see it.</small></p></div><div>${sv('<path d="M12 8c0-1.500 2-1.500 2-3.200a2 2 0 10-4 0M12 8l9 7.500c1 .9.500 2.500-1 2.500H4c-1.500 0-2-1.600-1-2.500z"/>')}<p><b>3. Open My Wardrobe</b><small>From the new icon on your Home Screen.</small></p></div></div>`;
  // On iPhone the home screen app has its own storage, so ask people to install it before they add anything
  const ios = /iP(hone|ad|od)/.test(navigator.userAgent) || /Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1, installed = navigator.standalone || matchMedia('(display-mode: standalone)').matches;
  if (ios && !installed && !state && !N.back && !localStorage.getItem('inBrowser')) await new Promise(go => {
    document.getElementById('main').innerHTML = `<div style="max-width:440px;margin:4vh auto 0"><img src="icon-180.png" alt="" style="width:76px;border-radius:18px"><h1 style="margin-top:18px">Add My Wardrobe to your Home Screen</h1><p class="m" style="font-size:16px;margin-top:8px">It then opens like an app and works offline. Do this before adding clothes, because the Home Screen app keeps its own separate copy.</p>
      ${steps}<button class="btn o" id="stay">Use it in the browser instead</button></div>`;
    document.getElementById('stay').onclick = () => { localStorage.setItem('inBrowser', '1'); document.getElementById('main').innerHTML = ''; go(); };
  });
  // Installing: Chrome offers a real install button. iPhone doesn't allow one, so there the button shows the steps.
  let offer = null; const added = () => localStorage.setItem('added', '1');
  N.install = { need: () => !installed && !localStorage.getItem('added') && (ios || !!offer), steps, added, ask: async () => { if (!offer) return false; const o = offer; o.prompt(); if ((await o.userChoice).outcome === 'accepted') { added(); offer = null; } return true; } };
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); if (ios) return; offer = e; localStorage.removeItem('added'); if (window.AppRedraw) AppRedraw(); });
  window.addEventListener('appinstalled', () => { added(); offer = null; if (window.AppRedraw) AppRedraw(); });
  await add('app.js');
})().catch(e => { document.getElementById('main').innerHTML = '<h1>This browser can’t run the app</h1><p style="margin-top:10px">Private browsing can cause this. Open the page in a normal Safari tab, on iOS 16.4 or later.</p>'; console.error(e); });
})();
