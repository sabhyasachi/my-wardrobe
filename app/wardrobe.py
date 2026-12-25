#!/usr/bin/env python3
"""Organises a wardrobe from the My Wardrobe app. Needs only Python 3.

With Google Drive:
  wardrobe.py login               sign in with the Google account used in the app
  wardrobe.py status              what is waiting to be organised
  wardrobe.py pull FOLDER [--all] download unorganised items (or everything) into a new folder
With an export file instead:
  wardrobe.py open EXPORT.zip FOLDER

Then, for both: look at FOLDER/photos, write CHANGES.json, and
  wardrobe.py pack FOLDER CHANGES.json OUT.zip     checks every value, then packs
  wardrobe.py push OUT.zip                         sends it to Drive (or import OUT.zip in the app)
  wardrobe.py advise RECOMMENDATIONS.json          updates the advice the app shows (Drive only)
  wardrobe.py answer REQUEST_ID doing|done|no ["reply"]   updates a request typed in the app (Drive only)
  wardrobe.py logout                               unlinks this computer

CHANGES.json: {"items": {"<id>": {"cat": "Polo", "color": "Navy", ...}}, "outfits": [...], "shop": [...],
               "suggestions": [...], "plan": {...}, "sizes": {...}, "prefs": {...}}. Only the keys given are changed.
Nothing here edits the wardrobe directly. The app applies the changes, keeps the owner's own edits, and offers undo.
"""
import base64, hashlib, http.server, json, os, re, secrets, subprocess, sys, time, urllib.error, urllib.parse, urllib.request, webbrowser, zipfile
from pathlib import Path

HERE = Path(__file__).resolve().parent
HOME = Path(os.environ.get("WARDROBE_CONFIG", Path.home() / ".config/wardrobe"))
CLIENT = HERE / "google_client.json" if (HERE / "google_client.json").is_file() else HOME / "google_client.json"
SAVED = HOME / "google_login.json"
TEST = os.environ.get("WARDROBE_TEST_HOST", "")   # for tests only
AUTH = TEST + "/google/auth" if TEST else "https://accounts.google.com/o/oauth2/v2/auth"
TOKEN = TEST + "/google/token" if TEST else "https://oauth2.googleapis.com/token"
REVOKE = TEST + "/google/revoke" if TEST else "https://oauth2.googleapis.com/revoke"
API = TEST + "/google" if TEST else "https://www.googleapis.com"
SCOPE = "https://www.googleapis.com/auth/drive.file"
PHOTO = re.compile(r"[A-Za-z0-9_-]{1,60}\.jpg")

def send(method, url, data=None, headers=None):
    try:
        with urllib.request.urlopen(urllib.request.Request(url, data=data, headers=headers or {}, method=method), timeout=60) as r: return r.read()
    except urllib.error.HTTPError as e:
        raise SystemExit(f"Google answered {e.code}: {e.read().decode(errors='replace')[:300]}")
    except urllib.error.URLError as e:
        raise SystemExit(f"Couldn't reach Google: {e.reason}")

def form(url, **kw): return json.loads(send("POST", url, urllib.parse.urlencode(kw).encode()) or b"{}")

def client():
    if not CLIENT.is_file(): sys.exit(f"No Google setup file. Expected {CLIENT}")
    c = json.loads(CLIENT.read_text()); return c.get("installed") or c   # {"web_link": address} comes from the iPhone web app

def login():
    c, verifier, state = client(), secrets.token_urlsafe(48), secrets.token_urlsafe(24)
    got = {}
    class H(http.server.BaseHTTPRequestHandler):
        def do_GET(self):
            q = dict(urllib.parse.parse_qsl(urllib.parse.urlsplit(self.path).query))
            ok = q.get("state") == state
            if ok: got.update(q)
            if "web_link" in c and ok and "access_token" not in q: ok = False
            self.send_response(200 if ok else 404); self.send_header("Content-Type", "text/html; charset=utf-8"); self.end_headers()
            if ok: self.wfile.write("<h2 style='font-family:system-ui;text-align:center;margin-top:90px'>Done. You can close this tab.</h2>".encode())
        def log_message(self, *a): pass
    srv = http.server.HTTPServer(("127.0.0.1", 0), H); srv.timeout = 5
    back = f"http://127.0.0.1:{srv.server_port}"
    url = AUTH + "?" + urllib.parse.urlencode(dict(client_id=c.get("client_id", ""), redirect_uri=back, response_type="code", scope="openid email " + SCOPE, state=state, access_type="offline", prompt="consent select_account",
        code_challenge=base64.urlsafe_b64encode(hashlib.sha256(verifier.encode()).digest()).rstrip(b"=").decode(), code_challenge_method="S256"))
    if "web_link" in c: url = c["web_link"] + "?" + urllib.parse.urlencode({"port": srv.server_port, "state": state})   # that page signs in, then hands an hour's access to this computer
    print("Sign in with the same Google account as the app. If no browser opens, use:\n" + url, flush=True)
    if not os.environ.get("WARDROBE_NO_BROWSER"): webbrowser.open(url)
    end = time.time() + 300
    while not got and time.time() < end: srv.handle_request()
    srv.server_close()
    if "web_link" in c:
        if "access_token" not in got: sys.exit("Sign-in wasn't finished.")
        who = json.loads(send("GET", API + "/oauth2/v3/userinfo", headers={"Authorization": "Bearer " + got["access_token"]}))["email"]
        return keep({"email": who, "access_token": got["access_token"], "until": time.time() + 3300})
    if "code" not in got: sys.exit("Sign-in wasn't finished.")
    t = form(TOKEN, client_id=c["client_id"], client_secret=c["client_secret"], code=got["code"], code_verifier=verifier, grant_type="authorization_code", redirect_uri=back)
    if SCOPE not in t.get("scope", "").split(): sys.exit("Drive access wasn't allowed. Sign in again and tick it.")
    p = t["id_token"].split(".")[1]; email = json.loads(base64.urlsafe_b64decode(p + "=" * (-len(p) % 4))).get("email", "")
    keep({"email": email, "refresh_token": t["refresh_token"]})

def keep(login):
    HOME.mkdir(parents=True, exist_ok=True)
    with os.fdopen(os.open(SAVED, os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600), "w") as f: json.dump(login, f)
    print("Linked to", login["email"])

class Drive:
    def __init__(self):
        if not SAVED.is_file(): sys.exit("Not linked yet. Run: wardrobe.py login")
        c, s = client(), json.loads(SAVED.read_text())
        self.email = s["email"]
        if "refresh_token" not in s:
            if time.time() > s["until"]: sys.exit("The link to Google Drive has ended. Run: wardrobe.py login")
            self.h = {"Authorization": "Bearer " + s["access_token"]}; return
        self.h = {"Authorization": "Bearer " + form(TOKEN, client_id=c["client_id"], client_secret=c["client_secret"], refresh_token=s["refresh_token"], grant_type="refresh_token")["access_token"]}
    def list(self, q, fields="id,name"):
        out, page = [], ""
        while True:
            r = json.loads(send("GET", API + "/drive/v3/files?" + urllib.parse.urlencode({"q": q, "fields": f"files({fields}),nextPageToken", "pageSize": 1000, "spaces": "drive", **({"pageToken": page} if page else {})}), headers=self.h))
            out += r["files"]; page = r.get("nextPageToken", "")
            if not page: return out
    def tag(self, t, parent=None):
        names = {"root": "My Wardrobe", "photos": "photos", "inbox": "from-claude", "state": "wardrobe.json", "about": "about-me.txt", "advice": "recommendations.json"}
        r = self.list(f"trashed=false and appProperties has {{ key='wardrobe' and value='{t}' }}" + (f" and '{parent}' in parents" if parent else ""), "id,createdTime")
        if not r: r = self.list(f"trashed=false and name='{names[t]}'" + (f" and '{parent}' in parents" if parent else ""), "id,createdTime")   # made by another version of the app
        if not r: sys.exit("No wardrobe in this Google Drive yet. Sign in and sync in the app first, with the same account.")
        return min(r, key=lambda f: f["createdTime"])["id"]
    def get(self, i): return send("GET", f"{API}/drive/v3/files/{i}?alt=media", headers=self.h)
    def upload(self, i, meta, body, kind="application/json"):
        m = "w" + secrets.token_hex(12)
        data = f"--{m}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n{json.dumps(meta)}\r\n--{m}\r\nContent-Type: {kind}\r\n\r\n".encode() + body + f"\r\n--{m}--".encode()
        send("PATCH" if i else "POST", API + "/upload/drive/v3/files" + (f"/{i}" if i else "") + "?uploadType=multipart&fields=id", data, {**self.h, "Content-Type": "multipart/related; boundary=" + m})
    def state(self):
        root = self.tag("root"); return root, json.loads(self.get(self.tag("state", root)))

def rules():
    """Allowed values. The app writes rules.json next to this script; in the project they come from web/logic.js."""
    if (HERE / "rules.json").is_file(): return json.loads((HERE / "rules.json").read_text(encoding="utf-8"))
    return json.loads(subprocess.run(["node", "-e", "console.log(JSON.stringify(require(process.argv[1]).rules()))", str(HERE.parent / "web/logic.js")], capture_output=True, text=True, check=True).stdout)

def only_new(f):
    """Same shape as the app's "new items" export: unorganised items, and a text list of the rest."""
    d, keep = f["data"], [k for k in rules()["fields"] if k not in ("photo", "thumb", "notes")]
    new = [i for i in d["items"] if not i.get("organised") and i.get("status") != "gone"]; ids = {i["id"] for i in new}
    old = [{"id": i["id"], "wears": sum(i["id"] in w["items"] for w in d.get("wears", [])), **{k: i[k] for k in keep if i.get(k) not in (None, "")}} for i in d["items"] if i["id"] not in ids and i.get("status") != "gone"]
    return {"app": "wardrobe", "format": 1, "kind": "new", "exportedAt": f["exportedAt"], "data": {"v": 1, "items": new, **{k: d[k] for k in ("outfits", "shop", "plan", "settings", "customCats") if k in d}}, "existing": old}

def show(f):
    for i in f["data"]["items"]: print(i["id"], i.get("photo", "-"), i.get("cat", "?"), i.get("color", "?"), i.get("name", ""))

def status():
    d = Drive(); _, f = d.state(); new = [i for i in f["data"]["items"] if not i.get("organised") and i.get("status") != "gone"]
    print(f"{d.email}: {len(f['data']['items'])} items, {len(new)} to organise, synced {time.strftime('%d %b %H:%M', time.localtime(f['exportedAt'] / 1000))}, app {f.get('appVersion', '1.5.0 or older')}")
    look = [i for i in f["data"]["items"] if i.get("shade") and i.get("shadeOk") != i["shade"] and i.get("status") != "gone"]
    if look: print(f"{len(look)} picked colour{'' if len(look) == 1 else 's'} to check (pull with --all, then send the right color)")
    for i in look: print(f"  {i['id']} {i.get('name') or i.get('cat', 'item')}: the app says {i.get('color', 'nothing')}, picked {i['shade']}")
    todo = [r for r in f["data"].get("requests", []) if r.get("status") in ("new", "doing")]
    print(f"{len(todo)} open request{'' if len(todo) == 1 else 's'}")
    for r in sorted(todo, key=lambda r: r["at"]): print(f"  {r['id']} [{r['status']}] {time.strftime('%d %b', time.localtime(r['at'] / 1000))}: {r['text']}")

def answer(i, state, reply=""):
    if state not in ("doing", "done", "no"): sys.exit("The status must be doing, done or no")
    if state != "doing" and not reply.strip(): sys.exit("Add a short reply, so the owner knows what happened")
    if len(reply) > 800: sys.exit("Keep the reply under 800 characters")
    d = Drive(); root, f = d.state()
    if i not in {r["id"] for r in f["data"].get("requests", [])}: sys.exit(f"No request {i}. Run: wardrobe.py status")
    out = {"app": "wardrobe", "format": 1, "kind": "organised", "basedOn": f["exportedAt"], "exportedAt": f["exportedAt"], "data": {"v": 1, "items": [], "requests": [{"id": i, "status": state, "reply": reply.strip(), "updated": int(time.time() * 1000)}]}}
    d.upload(None, {"name": time.strftime("answer-%Y-%m-%d-%H%M%S.json"), "parents": [d.tag("inbox", root)]}, json.dumps(out, ensure_ascii=False).encode())
    print("Sent. The app shows it the next time it syncs.")

def pull(folder, everything=False):
    out = Path(folder)
    if out.exists() and any(out.iterdir()): sys.exit(f"{out} is not empty")
    d = Drive(); root, f = d.state()
    if not everything: f = only_new(f)
    (out / "photos").mkdir(parents=True, exist_ok=True)
    about = d.list(f"'{root}' in parents and trashed=false and appProperties has {{ key='wardrobe' and value='about' }}")
    if about: (out / "about-me.txt").write_bytes(d.get(about[0]["id"]))
    now = d.list(f"'{root}' in parents and trashed=false and appProperties has {{ key='wardrobe' and value='advice' }}")
    if now: (out / "recommendations.json").write_bytes(d.get(now[0]["id"]))
    (out / "wardrobe.json").write_text(json.dumps(f, ensure_ascii=False, indent=1), encoding="utf-8")
    there, missing = {p["name"]: p["id"] for p in d.list(f"'{d.tag('photos', root)}' in parents and trashed=false")}, 0
    for i in f["data"]["items"]:
        n = i.get("photo") or ""
        if not n: continue
        if PHOTO.fullmatch(n) and n in there: (out / "photos" / n).write_bytes(d.get(there[n]))
        else: missing += 1
    print(f"{len(f['data']['items'])} items in {out}" + (f", {missing} photos not in Drive yet" if missing else ""))
    show(f)

def open_zip(src, folder):
    out = Path(folder)
    if out.exists() and any(out.iterdir()): sys.exit(f"{out} is not empty")
    (out / "photos").mkdir(parents=True, exist_ok=True)
    with zipfile.ZipFile(src) as z:
        if sum(i.file_size for i in z.infolist()) > 2 << 30: sys.exit("File is too large")
        for i in z.infolist():
            if i.filename in ("wardrobe.json", "about-me.txt") or (i.filename.startswith("photos/") and PHOTO.fullmatch(i.filename[7:])): (out / i.filename).write_bytes(z.read(i))
    f = json.loads((out / "wardrobe.json").read_text(encoding="utf-8"))
    print(f"{f['kind']} export: {len(f['data']['items'])} items, {len(f.get('existing', []))} already organised"); show(f)

def pack(folder, changes, dest):
    f, c, r = json.loads((Path(folder) / "wardrobe.json").read_text(encoding="utf-8")), json.loads(Path(changes).read_text(encoding="utf-8")), rules()
    d, bad, photos, new = f["data"], [], {}, {}
    ids = {i["id"]: i for i in d["items"]}
    known = set(ids) | {i["id"] for i in f.get("existing", [])}
    cats = r["cat"] + list(d.get("customCats", {}))
    for k, v in c.get("items", {}).items():
        if k not in ids: bad.append(f"unknown item {k}"); continue
        if "photo" in v or "thumb" in v: bad.append(f"{k}: use photo_file or thumb_file with a path")
        for want in ("photo", "thumb"):   # thumb_file = small clean picture for lists. photo_file = a better copy of the photo itself
            if want + "_file" not in v: continue
            p = Path(folder) / v.pop(want + "_file")
            if not p.is_file() or p.stat().st_size > 10 << 20 or p.read_bytes()[:2] != b"\xff\xd8": bad.append(f"{k}: {want}_file must be a JPEG under 10 MB"); continue
            name = secrets.token_hex(16) + ".jpg"; photos[name] = p; new.setdefault(k, {})[want] = name
        for a, b in v.items():
            ok = a in r["fields"] and (b in cats if a == "cat" else set(b) <= set(r[a]) if a in ("styles", "seasons") else b in r[a] if a in r else b in range(1, 6) if a == "quality" else b in ("Current", "Classic", "Dated") if a == "trend" else True)
            if not ok: bad.append(f"{k}: {a} = {b!r}")
        ids[k].update(v); ids[k]["organised"] = True
        if not ids[k].get("cat") or not ids[k].get("color"): bad.append(f"{k}: needs cat and color")
    for o in c.get("outfits", []): bad += [f"outfit {o.get('id')}: unknown item {i}" for i in o["items"] if i not in known]
    for s in c.get("shop", []):
        if s["cat"] not in cats or s["color"] not in r["color"]: bad.append(f"shop {s['id']}")
    for k, v in c.get("prefs", {}).items():
        a = r["prefs"].get(k, {})
        if not ("many" in a and isinstance(v, list) and set(v) <= set(a["many"]) or "one" in a and v in a["one"] or "text" in a and isinstance(v, str) and len(v) <= a["text"] or "number" in a and isinstance(v, (int, float)) and a["number"][0] <= v <= a["number"][1]): bad.append(f"prefs: {k} = {v!r}")
    if bad: sys.exit("Not packed:\n" + "\n".join(bad))
    left = [i for i in ids.values() if not i.get("organised")]
    # Only what was changed is sent, so this can never overwrite something newer on the phone.
    d["items"] = [{"id": k, **v, **new.get(k, {}), "organised": True, "partial": True} for k, v in c.get("items", {}).items()]
    for k in ("outfits", "shop", "suggestions", "plan"):
        if k in c: d[k] = c[k]
        elif k in ("outfits", "shop", "plan"): d.pop(k, None)   # untouched parts are left out, so the phone keeps its own
    for k in ("profile", "settings", "wears", "deleted", "rejected", "changedAt", "lastFull", "requests", "unworn", "applied", "synced", "upAt", "advice", "adviceMd5", "auto", "history", "prefs"): d.pop(k, None)   # the phone's own
    if c.get("sizes"): d["settings"] = {"sizes": c["sizes"]}   # fills blank sizes only
    for k in ("prefs", "me"):
        if c.get(k): d[k] = c[k]   # preferences, and {"city", "about"}: these fill blanks only
    out = {"app": "wardrobe", "format": 1, "kind": "organised", "basedOn": f["exportedAt"], "exportedAt": f["exportedAt"], "data": d}
    with zipfile.ZipFile(dest, "w", zipfile.ZIP_DEFLATED) as z:
        z.writestr("wardrobe.json", json.dumps(out, ensure_ascii=False, indent=1))
        for n, p in photos.items(): z.write(p, "photos/" + n, zipfile.ZIP_STORED)
    print(f"Packed {dest}: {len(c.get('items', {}))} organised, {len(left)} left")

def push(path):
    with zipfile.ZipFile(path) as z:
        body = z.read("wardrobe.json"); photos = {n[7:]: z.read(n) for n in z.namelist() if n.startswith("photos/") and PHOTO.fullmatch(n[7:])}
    f = json.loads(body)
    if f.get("kind") != "organised": sys.exit("Push only files made by: wardrobe.py pack")
    d = Drive(); shelf = ""
    if photos:
        root, now = d.state(); shelf = d.tag("photos", root)
        need = (1, 8) if any("thumb" in i for i in f["data"]["items"]) else (1, 6)
        if tuple(int(x) for x in now.get("appVersion", "0").split(".")) < need: sys.exit("The phone has an older app that can't receive these pictures. Update the app and let it sync, then push again.")
    for n, b in photos.items(): d.upload(None, {"name": n, "parents": [shelf]}, b, "image/jpeg")   # photos first, so the app always finds them
    d.upload(None, {"name": time.strftime("organised-%Y-%m-%d-%H%M%S.json"), "parents": [d.tag("inbox", d.tag("root"))]}, body)
    print(f"Sent{f' with {len(photos)} photos' if photos else ''}. The app applies it the next time it syncs.")

def advise(path):
    new, r = json.loads(Path(path).read_text(encoding="utf-8")), rules()
    d = Drive(); root, f = d.state(); known = {i["id"] for i in f["data"]["items"]}
    bad = [f"unknown item {k}" for k in new.get("items", {}) if k not in known]
    for where, x in [*new.get("items", {}).items(), *((s.get("title", "?"), s) for s in new.get("sections", []))]:
        for w in x.get("wearWith", []) + x.get("wear", []):
            if not w.get("label") or w.get("cat") not in r["cat"] or w.get("color") not in r["color"]: bad.append(f"{where}: {w}")
        if any(not isinstance(y, list) or len(y) != 2 for y in x.get("details", [])): bad.append(f"{where}: details must be [name, value] pairs")
    if bad: sys.exit("Not sent:\n" + "\n".join(bad))
    have = d.list(f"'{root}' in parents and trashed=false and appProperties has {{ key='wardrobe' and value='advice' }}")
    old = json.loads(d.get(have[0]["id"])) if have else {}
    out = {"updated": int(time.time() * 1000), "sections": new.get("sections", old.get("sections", [])), "items": {**{k: v for k, v in old.get("items", {}).items() if k in known}, **new.get("items", {})}}
    meta = {} if have else {"name": "recommendations.json", "parents": [root], "appProperties": {"wardrobe": "advice"}}
    d.upload(have[0]["id"] if have else None, meta, json.dumps(out, ensure_ascii=False, indent=1).encode())
    print(f"Sent advice for {len(new.get('items', {}))} items and {len(out['sections'])} sections. The app shows it the next time it syncs.")

def logout():
    if SAVED.is_file():
        s = json.loads(SAVED.read_text()); t = s.get("refresh_token") or s["access_token"]; SAVED.unlink()
        try: form(REVOKE, token=t)
        except SystemExit: pass
    print("Unlinked")

if __name__ == "__main__":
    for x in (sys.stdout, sys.stderr): x.reconfigure(encoding="utf-8")
    a = sys.argv[1:]
    if a == ["login"]: login()
    elif a == ["status"]: status()
    elif a[:1] == ["pull"] and len(a) in (2, 3) and a[2:] in ([], ["--all"]): pull(a[1], bool(a[2:]))
    elif a[:1] == ["open"] and len(a) == 3: open_zip(a[1], a[2])
    elif a[:1] == ["pack"] and len(a) == 4: pack(*a[1:])
    elif a[:1] == ["push"] and len(a) == 2: push(a[1])
    elif a[:1] == ["advise"] and len(a) == 2: advise(a[1])
    elif a[:1] == ["answer"] and len(a) in (3, 4): answer(*a[1:])
    elif a == ["logout"]: logout()
    else: sys.exit(__doc__)
