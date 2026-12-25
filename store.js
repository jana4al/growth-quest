// Saving and sync. Data is a list of events; new ones wait in an outbox until the server has them.
import {supabaseConfig} from "./config.js";
import {build, migrate} from "./logic.js";

export const cloud = !!supabaseConfig;
const get = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } };
const put = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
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
const mine = () => get("gq-outbox", []).filter(e => e.child_id === childId);
// what the server has, kept in memory and copied to the device for offline use
let rows = [], rowsFor = null;
function cached() { if (rowsFor !== childId) { rowsFor = childId; rows = childId ? get("gq-cache-" + childId, []) : []; } return rows; }
function keep(list) { rows = list; rowsFor = childId; put("gq-cache-" + childId, rows); }
function emit() {
  const seen = new Map();
  if (childId) for (const e of [...cached(), ...mine()]) if (!seen.has(e.id)) seen.set(e.id, e);
  on.onEvents([...seen.values()].map(e => ({id: e.id, role: e.role, type: e.type, payload: e.payload, ts: Date.parse(e.ts), at: Date.parse(e.created_at || e.ts),
    seq: e.created_at ? Date.parse(e.created_at) : 1e15 + Date.parse(e.ts)})));
}
const session = () => on.onSession({role, children, childId, email, me});

export async function add(e) {
  if (!cloud) { const ev = localEvents(); ev.push(e); put("gq-events", ev); on.onStatus("Saved on this device."); return; }
  if (!childId) { on.onStatus("Add your child first."); return; }
  put("gq-outbox", [...get("gq-outbox", []), {id: e.id, child_id: childId, role: e.role, type: e.type, payload: e.payload, ts: new Date(e.ts).toISOString()}]);
  await flush();
}
function flush() {
  if (sending) return sending.then(() => get("gq-outbox", []).length && navigator.onLine ? flush() : null);
  sending = (async () => {
    for (const row of get("gq-outbox", [])) {
      const {error} = await sb.from("events").insert(row);
      if (error && error.code !== "23505") {          // 23505: the server already has it
        if (error.code !== "42501") { on.onStatus("Saved on this device. Will sync when online."); return; }
        on.onStatus("The server did not allow that change.");
      } else {
        // "mine" = this device's clock; the next pull replaces it with the server's time
        const copy = {...row, created_at: new Date().toISOString(), mine: 1};
        if (row.child_id === childId) keep([...cached(), copy]);
        on.onStatus("Saved and synced.");
      }
      put("gq-outbox", get("gq-outbox", []).filter(x => x.id !== row.id));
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
async function route(s) {
  if (pairing) return;
  if (!s) { role = "none"; childId = null; children = []; session(); return watch(); }
  me = s.user.id;
  if (s.user.is_anonymous) {                                   // a child's device
    const {data, error} = await sb.from("devices").select("child_id").eq("user_id", s.user.id);
    childId = error ? get("gq-device-child", null) : data[0]?.child_id || null;
    if (childId) put("gq-device-child", childId); else del("gq-device-child");
    role = childId ? "child" : "none"; children = [];
  } else {
    role = "parent"; email = s.user.email;
    const {data, error} = await sb.from("children").select("id,name,avatar").order("created_at");
    children = error ? get("gq-children", []) : data;
    put("gq-children", children);
    const want = get("gq-child", null);
    childId = (children.find(c => c.id === want) || children[0])?.id || null;
  }
  session();
  await watch();
}

export async function start(callbacks) {
  on = callbacks;
  if (!cloud) { session(); on.onEvents(localEvents()); return; }
  try {
    const {createClient} = await import("./vendor/supabase.js");
    sb = createClient(supabaseConfig.url, supabaseConfig.key);
  } catch (e) { on.onStatus("Sync problem: " + e.message); return; }
  let last;
  sb.auth.onAuthStateChange((what, s) => setTimeout(() => {   // no Supabase calls inside the callback itself
    if (what === "PASSWORD_RECOVERY") on.onRecovery();     // came from the "forgot password" email
    const who = s?.user.id || "";
    if (who === last) return;
    last = who; route(s);
  }, 0));
  const refresh = async () => {
    if (!childId || document.hidden) return;
    if (role === "child") {                                   // has the parent disconnected this device?
      const {data, error} = await sb.from("devices").select("child_id");
      if (!error && !data.length) { del("gq-device-child"); del("gq-cache-" + childId); del("gq-full-" + childId); del("gq-outbox"); rowsFor = null; role = "none"; childId = null; session(); return watch(); }
    }
    await flush(); await pull();
  };
  addEventListener("online", refresh);
  document.addEventListener("visibilitychange", refresh);
  setInterval(refresh, 15000);
}

const ok = ({data, error}) => { if (error) throw error; return data; };
export const signIn = async (e, p) => ok(await sb.auth.signInWithPassword({email: e, password: p}));
export const signUp = async (e, p) => !!ok(await sb.auth.signUp({email: e, password: p, options: {emailRedirectTo: location.origin + location.pathname}})).session;
export const reset = async e => ok(await sb.auth.resetPasswordForEmail(e, {redirectTo: location.origin + location.pathname}));
export const newPassword = async p => ok(await sb.auth.updateUser({password: p}));
export async function signOut() {
  await sb.auth.signOut({scope: "local"});
  for (const k of Object.keys(localStorage)) if (/^gq-(cache-|full-|child|children|device-child|outbox)/.test(k)) del(k);
  rowsFor = null;
}
export async function pair(code) {
  pairing = true;
  try {
    let {data: {session: s}} = await sb.auth.getSession();
    if (!s || !s.user.is_anonymous) s = ok(await sb.auth.signInAnonymously()).session;
    if (!ok(await sb.rpc("redeem_code", {c: code}))) throw new Error("That code is wrong or too old. Ask for a new one.");
    pairing = false;
    await route(s);
  } finally { pairing = false; }
}
export async function selectChild(id) { childId = id; put("gq-child", id); session(); await watch(); }
export async function addChild(name, avatar, age) {
  const first = !children.length;
  const c = ok(await sb.from("children").insert({name, avatar}).select("id,name,avatar").single());
  children.push(c); put("gq-children", children);
  childId = c.id; put("gq-child", c.id);
  const before = first ? localEvents() : [];         // bring along what this device already had
  const now = Date.now(), ev = (type, payload, i) => ({id: newId(), role: "parent", type, payload, ts: now + i});
  if (before.length) await add(ev("import", {state: build(before)}, 0));
  await add(ev("config", {name, age}, 1));
  session(); await watch();
}
export const createCode = async id => ok(await sb.rpc("create_code", {cid: id}));
export const devices = async () => ok(await sb.from("devices").select("user_id,child_id,created_at").order("created_at"));
export const removeDevice = async uid => ok(await sb.from("devices").delete().eq("user_id", uid));
