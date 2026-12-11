import { authService } from "./useGoogleAuth";
import { PROGRESS_KINDS } from "./progressStore";
import { validateProgress } from "./validation";
import { mergeProgress } from "./mergeProgress";

let service;
export function cloudProgressService() {
  if (!service) service = Promise.all([authService(), import("firebase/firestore/lite")]).then(([auth, db]) => {
    const instance = db.getFirestore(auth.instance.app);
    if (process.env.REACT_APP_FIREBASE_EMULATORS === "true") db.connectFirestoreEmulator(instance, "127.0.0.1", 9188);
    const reference = (uid, kind) => db.doc(instance, "users", uid, "learning", kind);
    return {
      async load(uid) {
        const records = await db.getDocs(db.collection(instance, "users", uid, "learning"));
        const out = Object.fromEntries(PROGRESS_KINDS.map(kind => [kind, null]));
        records.forEach(snapshot => {
          if (PROGRESS_KINDS.includes(snapshot.id)) {
            if (snapshot.data().version !== 1) throw new Error("Unsupported progress version");
            out[snapshot.id] = validateProgress(snapshot.id, snapshot.data().value);
          }
        });
        return out;
      },
      async save(uid, kind, base, local) {
        return db.runTransaction(instance, async transaction => {
          const ref = reference(uid, kind);
          const snapshot = await transaction.get(ref);
          const remote = snapshot.exists() ? validateProgress(kind, snapshot.data().value) : null;
          const value = validateProgress(kind, mergeProgress(kind, remote, base, local));
          transaction.set(ref, { version: 1, value, updatedAt: db.serverTimestamp() });
          return value;
        });
      },
      async remove(uid) {
        const batch = db.writeBatch(instance);
        PROGRESS_KINDS.forEach(kind => batch.delete(reference(uid, kind)));
        await batch.commit();
      },
    };
  }).catch(error => { service = null; throw error; });
  return service;
}
