// Saving and sync. Data is a list of events; new ones wait in an outbox until the server has them.
import {supabaseConfig} from "./config.js";
import {build, migrate, parts} from "./logic.js";

export const cloud = !!supabaseConfig;
const get = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } };
const put = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } };
const del = k => { try { localStorage.removeItem(k); } catch (e) {} };
export const newId = () => crypto.randomUUID ? crypto.randomUUID()
  : "10000000-1000-4000-8000-100000000000".replace(/[018]/g, c => (c ^ crypto.getRandomValues(new Uint8Array(1))[0] & 15 >> c / 4).toString(16));

let sb, on, role = "local", children = [], childId = null, email = "", me = "", channel, sending = null, pairing = false;

function localEvents() {
  let ev = get("gq-events", null);
  if (ev) return ev;
  const old = get("gq-state", null);   // progress saved by the earlier version
  ev = old && Array.isArray(old.tasks) ? [{id: newId(), role: "parent", type: "import", payload: {state: migrate(old)}, ts: 1}] : [];
  put("gq-events", ev);
  return ev;
}
// Safari gives an app about 5 MB of simple storage. After many months the copy of the entries gets too big for it,
// so it moves to the bigger storage (IndexedDB). Entries waiting to be sent come first: they exist nowhere else.
const LIMIT = 1.2e6, roomy = {};
let waiting = null, later = {};                              // waiting: only when even a small list cannot be saved
const idb = (mode, fn) => new Promise(done => {
  const t = setTimeout(done, 3000), end = v => { clearTimeout(t); done(v); };
  try {
    const o = indexedDB.open("growth-quest", 1);
    o.onupgradeneeded = () => o.result.createObjectStore("copy");
    o.onerror = () => end();
    o.onsuccess = () => { try { const db = o.result, tx = db.transaction("copy", mode), q = fn(tx.objectStore("copy")); tx.oncomplete = () => { db.close(); end(q.result); }; tx.onerror = tx.onabort = () => { db.close(); end(); }; } catch (e) { end(); } };
  } catch (e) { end(); }
});
function moveOut(id, list) {
  del("gq-cache-" + id); roomy[id] = list;
  if (!get("gq-big", []).includes(id)) put("gq-big", [...get("gq-big", []), id]);
  clearTimeout(later[id]); later[id] = setTimeout(() => roomy[id] && idb("readwrite", s => s.put(roomy[id], id)), 300);
}
function dropCopy(id) { del("gq-cache-" + id); clearTimeout(later[id]); if (roomy[id]) { delete roomy[id]; put("gq-big", get("gq-big", []).filter(x => x !== id)); idb("readwrite", s => s.delete(id)); } }
const outbox = () => waiting || get("gq-outbox", []);
function setOutbox(list) {
  if (!put("gq-outbox", list)) {
    for (const k of Object.keys(localStorage)) if (k.startsWith("gq-cache-")) moveOut(k.slice(9), get(k, []));
    if (!put("gq-outbox", list)) { waiting = list; return; }
  }
  waiting = null;
}
const mine = () => outbox().filter(e => e.child_id === childId);
// what the server has, kept in memory and copied to the device for offline use
let rows = [], rowsFor = null;
function cached() { if (rowsFor !== childId) { rowsFor = childId; rows = childId ? roomy[childId] || get("gq-cache-" + childId, []) : []; } return rows; }
function keep(list) { rows = list; rowsFor = childId;
  if (roomy[childId]) return moveOut(childId, rows);
  const s = JSON.stringify(rows);
  try { if (s.length > LIMIT) throw 0; localStorage.setItem("gq-cache-" + childId, s); } catch (e) { moveOut(childId, rows); } }
function emit() {
  const seen = new Map();
  if (childId) for (const e of [...cached(), ...mine()]) if (!seen.has(e.id)) seen.set(e.id, e);
  on.onEvents([...seen.values()].map(e => ({id: e.id, role: e.role, type: e.type, payload: e.payload, ts: Date.parse(e.ts), at: Date.parse(e.created_at || e.ts),
    seq: e.created_at ? Date.parse(e.created_at) : 1e15 + Date.parse(e.ts)})));
}
const session = why => on.onSession({role, children, childId, email, me, why});

// Every sign-in must be renewed about once an hour. When that fails for a moment (Wi-Fi not ready yet), the library asks the
// server without the sign-in, and the server answers "nothing here", not "error". That must never look like "disconnected".
// So: no sign-in, no question. And a request that hangs ends after 15 seconds, so nothing waits forever.
async function safeFetch(input, init = {}) {
  if (String(input.url || input).includes("/rest/v1/")) {
    const auth = new Headers(init.headers || input.headers).get("authorization") || "";
    if (!auth.startsWith("Bearer eyJ") || auth === "Bearer " + supabaseConfig.key)
      return new Response(JSON.stringify({code: "NO_LOGIN", message: "No internet connection. Try again."}), {status: 401, headers: {"content-type": "application/json"}});
  }
  const c = new AbortController(), t = setTimeout(() => c.abort(), 15000);
  init.signal?.addEventListener("abort", () => c.abort());
  try { return await fetch(input, {...init, signal: c.signal}); } finally { clearTimeout(t); }
}
// who is signed in on this device, read from the device itself, so it also works with no internet
const loginKey = () => sb?.auth.storageKey || "sb-" + new URL(supabaseConfig.url).hostname.split(".")[0] + "-auth-token";
const savedUser = () => { const u = get(loginKey(), null)?.user; return u?.id ? u : null; };
let half = false;   // true when we are showing the saved copy because the server could not be asked

export async function add(e) {
  if (!cloud) { const ev = localEvents(); ev.push(e); put("gq-events", ev); on.onStatus("Saved on this device."); return; }
  if (!childId) { on.onStatus("Add your child first."); return; }
  setOutbox([...outbox(), {id: e.id, child_id: childId, role: e.role, type: e.type, payload: e.payload, ts: new Date(e.ts).toISOString()}]);
  await flush();
}
function flush() {
  if (!sb) return Promise.resolve();
  if (sending) return sending.then(() => outbox().length && navigator.onLine ? flush() : null);
  sending = (async () => {
    for (const row of outbox()) {
      const {error} = await sb.from("events").insert(row);
      if (error && error.code !== "23505") {          // 23505: the server already has it
        // 22, 23, 42: the server looked at it and said no. Trying again cannot help, and it must not hold up the rest
        if (!/^(22|23|42)/.test(error.code)) { on.onStatus("Saved on this device. Will sync when online."); return; }
        on.onStatus("The server did not allow that change.");
      } else {
        // "mine" = this device's clock; the next pull replaces it with the server's time
        const copy = {...row, created_at: new Date().toISOString(), mine: 1};
        if (row.child_id === childId) keep([...cached(), copy]);
        on.onStatus("Saved and synced.");
      }
      setOutbox(outbox().filter(x => x.id !== row.id));
    }
  })().finally(() => { sending = null; });
  return sending;
}
const WEEK = 7 * 864e5;
async function pull() {
  if (!childId) return emit();
  const id = childId, have = cached(), fresh = [];
  // from the last entry the server gave us, with 2 minutes of overlap; everything once a week, to be safe
  const last = have.reduce((m, e) => e.mine ? m : Math.max(m, Date.parse(e.created_at)), 0);
  const all = !last || Date.now() - get("gq-full-" + id, 0) > WEEK;
  for (let from = 0; ; from += 1000) {
    let q = sb.from("events").select("id,role,type,payload,ts,created_at").eq("child_id", id);
    if (!all) q = q.gte("created_at", new Date(last - 120000).toISOString());
    const {data, error} = await q.order("created_at").order("id").range(from, from + 999);
    if (error) { on.onStatus("Offline. Showing the last saved copy."); return; }
    fresh.push(...data);
    if (data.length < 1000) break;
  }
  if (id !== childId) return;
  // a full check trusts the server's list; otherwise add to what we have
  const had = new Map(cached().map(e => [e.id, e])), known = new Map([...had].filter(([, e]) => !all || e.mine));
  const changed = fresh.some(e => had.get(e.id)?.created_at !== e.created_at) || (all && had.size !== new Set([...known.keys(), ...fresh.map(e => e.id)]).size);
  if (all) put("gq-full-" + id, Date.now());
  if (!changed) return;                                  // nothing new: leave the screen alone
  for (const e of fresh) known.set(e.id, e);
  keep([...known.values()]);
  emit();
}
async function watch() {
  if (channel) { sb.removeChannel(channel); channel = null; }
  emit();
  if (!childId) return;
  channel = sb.channel("events-" + childId)
    .on("postgres_changes", {event: "INSERT", schema: "public", table: "events", filter: "child_id=eq." + childId}, () => pull())
    .subscribe();
  await flush();
  await pull();
}
// show what this device already knows, at once
function fromDevice(u) {
  me = u.id;
  if (u.is_anonymous) { childId = get("gq-device-child", null); role = childId ? "child" : "none"; children = []; }
  else { role = "parent"; email = u.email; children = get("gq-children", []); pickChild(); }
}
const pickChild = () => { const want = get("gq-child", null); childId = (children.find(c => c.id === want) || children[0])?.id || null; };
function out(why) { role = "none"; childId = null; children = []; session(why); return watch(); }
const myDevice = u => sb.from("devices").select("child_id").eq("user_id", u.id);
function forget() {                                            // the parent disconnected this device
  dropCopy(childId); waiting = null;
  for (const k of ["gq-device-child", "gq-full-" + childId, "gq-outbox"]) del(k);
  rowsFor = null;
  return out("removed");
}
async function route(u) {
  if (pairing) return;
  if (!u) { const had = get("gq-device-child", null); del("gq-device-child"); return out(had ? "lost" : ""); }
  half = false; me = u.id;
  if (u.is_anonymous) {                                        // a child's device
    const {data, error} = await myDevice(u);
    if (pairing) return;
    if (error) { half = true; fromDevice(u); }
    else if (data.length) { childId = data[0].child_id; role = "child"; children = []; put("gq-device-child", childId); }
    else if (get("gq-device-child", null)) { childId = get("gq-device-child", null); return forget(); }
    else return out("");
  } else {
    const {data, error} = await sb.from("children").select("id,name,avatar").order("created_at");
    if (pairing) return;
    if (error) half = true; else put("gq-children", data);
    fromDevice(u);
  }
  session();
  await watch();
}

let makeClient, drop, last;
// one connection to the server; making a new one leaves a stuck one behind
function connect() {
  drop?.();
  let dead = false;
  const mine = sb = makeClient(supabaseConfig.url, supabaseConfig.key, {global: {fetch: async (a, b) => {
    const r = dead ? null : await safeFetch(a, b);
    if (dead) throw new TypeError("network: old connection");
    return r;
  }}});
  drop = () => { dead = true; mine.auth.stopAutoRefresh?.(); };
  mine.auth.onAuthStateChange((what, s) => setTimeout(() => {   // no Supabase calls inside the callback itself
    if (dead) return;
    if (what === "PASSWORD_RECOVERY") on.onRecovery();     // came from the "forgot password" email
    const u = s?.user || savedUser(), who = u?.id || "";   // no answer yet is not the same as signed out
    if (who === last && !(half && s)) return;
    last = who; route(u);
  }, 0));
}
export async function start(callbacks) {
  on = callbacks;
  if (!cloud) { session(); on.onEvents(localEvents()); return; }
  // his own page first, without waiting for the internet; or, on a new device, the question who it is
  for (const id of get("gq-big", [])) roomy[id] = await idb("readonly", s => s.get(id)) || [];   // empty: it is fetched again
  const u = savedUser();
  if (u) { fromDevice(u); session(); emit(); }
  if (!u || role === "none") { role = "none"; session(); }
  try {
    makeClient = (await import("./vendor/supabase.js")).createClient;
    connect();
  } catch (e) { on.onStatus("Sync problem: " + e.message); return; }
  const refresh = async () => {
    if (document.hidden || pairing) return;
    if (half) return route(savedUser());
    if (!childId) return;
    if (role === "child") {                                   // has the parent disconnected this device? Ask twice to be sure
      const u = savedUser(), gone = async () => { const {data, error} = await myDevice(u); return !error && !data.length; };
      if (u && await gone() && await gone() && !pairing && role === "child" && savedUser()?.id === u.id) return forget();
    }
    await flush(); await pull();
  };
  addEventListener("online", refresh);
  document.addEventListener("visibilitychange", refresh);
  setInterval(refresh, 15000);
}

const ok = ({data, error}) => { if (error) throw error; return data; };
export const signIn = async (e, p) => ok(await sb.auth.signInWithPassword({email: e, password: p}));
export const signUp = async (e, p) => !!ok(await sb.auth.signUp({email: e, password: p, options: {emailRedirectTo: location.origin + location.pathname, data: {agreed_to_privacy: new Date().toISOString()}}})).session;
export const reset = async e => ok(await sb.auth.resetPasswordForEmail(e, {redirectTo: location.origin + location.pathname}));
export const newPassword = async p => ok(await sb.auth.updateUser({password: p}));
// how many changes did not reach the server yet, after one more try
export async function unsent() { if (outbox().length) await Promise.race([flush(), new Promise(r => setTimeout(r, 5000))]); return outbox().length; }
export async function renameChild(id, name) { ok(await sb.from("children").update({name}).eq("id", id)); children = children.map(c => c.id === id ? {...c, name} : c); put("gq-children", children); }
export async function signOut() {
  await sb.auth.signOut({scope: "local"});
  del(loginKey());                                             // also when the server could not be told
  for (const id of Object.keys(roomy)) dropCopy(id);
  waiting = null;
  for (const k of Object.keys(localStorage)) if (/^gq-(big|cache-|full-|child|children|device-child|outbox|me$)/.test(k)) del(k);
  rowsFor = null;
}
export async function pair(code) {
  pairing = true;
  try {
    const fresh = async () => ok(await sb.auth.signInAnonymously()).session;
    // an old sign-in that cannot be renewed must not hold him up: take a new one
    const now = await Promise.race([sb.auth.getSession(), new Promise(r => setTimeout(r, 4000, null))]);
    let s = now?.data.session;
    if (!now) { del(loginKey()); connect(); }
    if (!s || !s.user.is_anonymous) s = await fresh();
    let r = await sb.rpc("redeem_code", {c: code});
    if (r.error && /23503|PGRST30/.test(r.error.code)) { s = await fresh(); r = await sb.rpc("redeem_code", {c: code}); }   // the server no longer knows this device
    let id = r.data;
    if (!id) {                                                 // perhaps it worked, and only the answer got lost
      const d = await myDevice(s.user);
      if (!d.error && d.data.length) id = d.data[0].child_id;
    }
    if (!id) { ok(r); throw new Error("That code is wrong or too old. Ask a parent for a new one."); }
    navigator.storage?.persist?.().catch(() => {});            // ask the device to keep his sign-in
    half = false; role = "child"; childId = id; me = s.user.id; children = []; put("gq-device-child", id);
    session();
  } finally { pairing = false; }
  watch();
}
export async function selectChild(id) { childId = id; put("gq-child", id); session(); await watch(); }
export async function addChild(name, avatar, age, plan) {   // plan: what a new child starts with
  const first = !children.length;
  const c = ok(await sb.from("children").insert({name, avatar}).select("id,name,avatar").single());
  children.push(c); put("gq-children", children);
  childId = c.id; put("gq-child", c.id);
  const before = first ? localEvents() : [];         // bring along what this device already had
  const now = Date.now(), ev = (type, payload, i) => ({id: newId(), role: "parent", type, payload, ts: now + i});
  let i = 0;
  if (before.length) for (const [type, p] of parts(build(before))) await add(ev(type, p, i++));
  await add(ev("config", before.length ? {name, age} : {...plan, name, age}, i));
  session(); await watch();
}
export const createCode = async id => ok(await sb.rpc("create_code", {cid: id}));
export const devices = async () => ok(await sb.from("devices").select("user_id,child_id,created_at").order("created_at"));
export const removeDevice = async uid => ok(await sb.from("devices").delete().eq("user_id", uid));

// the server deletes everything that belongs to a child together with the child: entries, codes and devices
function forgetChild(id) {
  dropCopy(id); del("gq-full-" + id);
  setOutbox(outbox().filter(x => x.child_id !== id));
  children = children.filter(c => c.id !== id); put("gq-children", children);
}
export async function deleteChild(id) {
  if (!ok(await sb.from("children").delete().eq("id", id).select("id"))?.length) throw new Error("Nothing was deleted. Try again.");
  forgetChild(id); rowsFor = null; pickChild();
  session(); await watch();
}
// true when the account itself is gone too; false when the server does not have delete_account yet (see supabase/setup.sql)
export async function deleteAccount() {
  const {error} = await sb.rpc("delete_account");
  if (error && error.code !== "PGRST202") throw error;
  if (error) for (const c of ok(await sb.from("children").delete().not("id", "is", null).select("id")) || []) forgetChild(c.id);
  if (error && ok(await sb.from("children").select("id")).length) throw new Error("Not everything was deleted. Try again.");
  await signOut(); last = ""; await route(null);
  return !error;
}
