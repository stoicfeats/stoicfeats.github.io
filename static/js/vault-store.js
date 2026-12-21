// Keeps the vault's private key on this device as a non-extractable CryptoKey in IndexedDB.
// Scripts can use it to decrypt, but cannot read the key itself out.
const DB = "stoicfeats-vault", STORE = "keys", ID = "private";

function db() {
  return new Promise((res, rej) => {
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(STORE);
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
}

function tx(mode, fn) {
  return db().then((d) => new Promise((res, rej) => {
    const t = d.transaction(STORE, mode);
    const req = fn(t.objectStore(STORE));
    t.oncomplete = () => res(req && req.result);
    t.onerror = () => rej(t.error);
  }));
}

export const getKey = () => tx("readonly", (s) => s.get(ID)).catch(() => null);
export const saveKey = (key) => tx("readwrite", (s) => s.put(key, ID));
export const clearKey = () => tx("readwrite", (s) => s.delete(ID));
export const b64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
