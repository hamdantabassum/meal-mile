import { initializeApp } from 'firebase/app';
import { initializeAppCheck, ReCaptchaEnterpriseProvider } from 'firebase/app-check';
import { getAuth, GoogleAuthProvider, onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth';
import {
  getFirestore, collection, doc, getDoc, onSnapshot, query, where, writeBatch, runTransaction, setDoc, updateDoc,
} from 'firebase/firestore';

export default function createFirebase(env) {
  const app = initializeApp({
    apiKey: env.VITE_FIREBASE_API_KEY,
    authDomain: env.VITE_FIREBASE_AUTH_DOMAIN,
    projectId: env.VITE_FIREBASE_PROJECT_ID,
    appId: env.VITE_FIREBASE_APP_ID,
  });
  if (env.VITE_RECAPTCHA_SITE_KEY) {
    // Prints a debug token in the console during local development; register it in Firebase.
    if (env.DEV) self.FIREBASE_APPCHECK_DEBUG_TOKEN = true;
    initializeAppCheck(app, { provider: new ReCaptchaEnterpriseProvider(env.VITE_RECAPTCHA_SITE_KEY) });
  }
  const auth = getAuth(app);
  const db = getFirestore(app);

  return {
    mode: 'firebase',
    app,
    onUser(cb) {
      let stopProfile = () => {};
      const stopAuth = onAuthStateChanged(auth, (u) => {
        stopProfile();
        if (!u) return cb(null);
        stopProfile = onSnapshot(doc(db, 'users', u.uid), (snap) =>
          cb(snap.exists() ? { uid: u.uid, ...snap.data() } : { uid: u.uid, name: u.displayName || 'User', role: null }),
        );
      });
      return () => {
        stopProfile();
        stopAuth();
      };
    },
    signIn: () => {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: 'select_account' });
      return signInWithPopup(auth, provider);
    },
    setRole: (user, role) =>
      user.role
        ? updateDoc(doc(db, 'users', user.uid), { role })
        : setDoc(doc(db, 'users', user.uid), { name: user.name, role, verified: false }),
    signOut: () => signOut(auth),
    newId: (col) => doc(collection(db, col)).id,
    watch(col, filter, cb, onError) {
      const ref = collection(db, col);
      return onSnapshot(
        filter ? query(ref, where(filter[0], '==', filter[1])) : ref,
        (snap) => cb(snap.docs.map((d) => ({ id: d.id, ...d.data() })).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0))),
        onError,
      );
    },
    get: async (path) => (await getDoc(doc(db, path))).data() ?? null,
    async write(ops) {
      const batch = writeBatch(db);
      for (const { path, data, merge, remove } of ops) {
        if (remove) batch.delete(doc(db, path));
        else batch.set(doc(db, path), data, { merge: !!merge });
      }
      await batch.commit();
    },
    async claim(id, uid) {
      await runTransaction(db, async (tx) => {
        const ref = doc(db, 'donations', id);
        const snap = await tx.get(ref);
        if (snap.data()?.status !== 'posted') throw new Error('Someone else has already claimed this pickup.');
        tx.update(ref, { status: 'claimed', volunteerId: uid });
      });
    },
  };
}
