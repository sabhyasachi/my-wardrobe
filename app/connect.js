'use strict';
/* Opened by wardrobe.py on a computer. Signs in, then hands an hour of access to the script on this same computer. */
const SCOPE = 'https://www.googleapis.com/auth/drive.file', here = location.origin + location.pathname, el = i => document.getElementById(i);
const say = (t, p) => { el('t').textContent = t; el('p').textContent = p; el('b').remove(); };
const okPort = p => /^\d{4,5}$/.test(p || '') && +p > 1023 && +p < 65536;
if (/access_token=|error=/.test(location.hash)) {
  const q = new URLSearchParams(location.hash.slice(1)), job = JSON.parse(sessionStorage.getItem('link') || 'null'); sessionStorage.removeItem('link'); history.replaceState(null, '', here);
  if (!job || q.get('state') !== job.mine || !okPort(job.port)) say('Start again from Claude Code', 'This page wasn’t opened by the wardrobe script.');
  else if (q.get('error')) say('Sign-in was cancelled', 'Run the login command again when you’re ready.');
  else if (!(q.get('scope') || '').split(' ').includes(SCOPE)) say('Google Drive access wasn’t ticked', 'Run the login command again and allow it.');
  else location.replace('http://127.0.0.1:' + job.port + '/?' + new URLSearchParams({ state: job.state, access_token: q.get('access_token') }));
} else {
  const q = new URLSearchParams(location.search), port = q.get('port'), state = q.get('state');
  if (!okPort(port) || !state) say('Start this from Claude Code', 'Run the login command in the file from your app.');
  else el('b').onclick = () => { const mine = crypto.randomUUID(); sessionStorage.setItem('link', JSON.stringify({ mine, port, state })); location.assign(window.WARDROBE.auth + '?' + new URLSearchParams({ client_id: window.WARDROBE.client, redirect_uri: here, response_type: 'token', scope: 'openid email ' + SCOPE, state: mine, prompt: 'select_account' })); };
}
