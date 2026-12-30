// =====================================================================
// Local IndexedDB persistence for Cyber Security Workshop registration
// Ensures unsubmitted entries survive page reloads and payment redirects.
// Falls back gracefully to localStorage if IndexedDB is unavailable.
// =====================================================================

const DB_NAME = 'csi_cyber_portal_db';
const DB_VERSION = 1;
const STORE_NAME = 'registration_draft';
const DRAFT_KEY = 'active_cyber_draft_v1';
const FALLBACK_KEY = 'csi_cyber_active_draft_v1';

function openDatabase() {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !('indexedDB' in window)) {
      reject(new Error('INDEXEDDB_UNAVAILABLE'));
      return;
    }
    const request = window.indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error('INDEXEDDB_OPEN_FAILED'));
  });
}

export async function loadRegistrationDraft() {
  try {
    const db = await openDatabase();
    return await new Promise((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(DRAFT_KEY);
      req.onsuccess = () => {
        db.close();
        resolve(req.result || null);
      };
      req.onerror = () => {
        db.close();
        resolve(null);
      };
    });
  } catch {
    try {
      const raw = window.localStorage.getItem(FALLBACK_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }
}

export async function saveRegistrationDraft(draft) {
  const payload = { ...draft, updatedAt: Date.now() };
  try {
    const db = await openDatabase();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const req = store.put(payload, DRAFT_KEY);
      req.onsuccess = () => {
        db.close();
        resolve();
      };
      req.onerror = () => {
        db.close();
        reject(req.error);
      };
    });
  } catch {
    try {
      window.localStorage.setItem(FALLBACK_KEY, JSON.stringify(payload));
    } catch {
      /* ignore quota / privacy errors */
    }
  }
}

export async function clearRegistrationDraft() {
  try {
    const db = await openDatabase();
    await new Promise((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const req = store.delete(DRAFT_KEY);
      req.onsuccess = () => {
        db.close();
        resolve();
      };
      req.onerror = () => {
        db.close();
        resolve();
      };
    });
  } catch {
    /* ignore */
  }
  try {
    window.localStorage.removeItem(FALLBACK_KEY);
  } catch {
    /* ignore */
  }
}
