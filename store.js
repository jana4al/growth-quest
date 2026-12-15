import {firebaseConfig} from "./config.js";
export const cloud = !!firebaseConfig;
const LS = "gq-state";
let fb, auth, db, ref, unsub;

export async function start({onUser, onState, onError}) {
  if (!cloud) {
    onUser({local: true});
    let data = null;
    try { data = JSON.parse(localStorage.getItem(LS) || "null"); } catch (e) {}
    onState(data, {fromCache: false});
    return;
  }
  try {
    fb = await import("./vendor/firebase.js");
    const app = fb.initializeApp(firebaseConfig);
    auth = fb.getAuth(app);
    await fb.setPersistence(auth, fb.indexedDBLocalPersistence).catch(() => fb.setPersistence(auth, fb.browserLocalPersistence));
    try {
      db = fb.initializeFirestore(app, {localCache: fb.persistentLocalCache({tabManager: fb.persistentSingleTabManager()})});
    } catch (e) {
      db = fb.initializeFirestore(app, {});
    }
  } catch (e) { onError(e.message); return; }
  fb.onAuthStateChanged(auth, user => {
    if (unsub) { unsub(); unsub = null; }
    if (!user) { ref = null; onUser(null); return; }
    onUser({email: user.email, uid: user.uid});
    ref = fb.doc(db, "users", user.uid, "state", "main");
    unsub = fb.onSnapshot(ref, {includeMetadataChanges: true},
      snap => onState(snap.exists() ? snap.data() : null, snap.metadata),
      err => onError(err.message));
  });
}

// Progress saved on this device before sync was set up (used once, to start the family account).
export function localData() {
  try { return JSON.parse(localStorage.getItem(LS) || "null"); } catch (e) { return null; }
}

export function save(state) {
  if (!cloud) { localStorage.setItem(LS, JSON.stringify(state)); return Promise.resolve(); }
  if (!ref) return Promise.reject(new Error("Not signed in"));
  return fb.setDoc(ref, state);
}
export const signIn = (e, p) => fb.signInWithEmailAndPassword(auth, e, p);
export const signUp = (e, p) => fb.createUserWithEmailAndPassword(auth, e, p);
export const reset = e => fb.sendPasswordResetEmail(auth, e);
export const signOut = () => cloud ? fb.signOut(auth) : Promise.resolve();
