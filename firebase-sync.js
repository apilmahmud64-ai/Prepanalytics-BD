import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getFirestore, collection, getDocs, doc, setDoc, addDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

// =========================================================================
// ধাপ ২: আপনার Firebase Project Settings থেকে প্রাপ্ত কনফিগ এখানে বসান
// =========================================================================
export const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT.appspot.com",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID"
};

export const isFirebaseConfigured = () =>
  firebaseConfig.apiKey && !firebaseConfig.apiKey.includes("YOUR_API_KEY");

let db = null;
if (isFirebaseConfigured()) {
  const app = initializeApp(firebaseConfig);
  db = getFirestore(app);
}
export { db };

// --- IndexedDB সেটআপ (অফলাইনে ২০,০০০+ প্রশ্ন সংরক্ষণের জন্য) ---
const DB_NAME = "PrepAnalyticsOfflineDB";
const STORE_NAME = "question_packs";

function openIDB() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = (e) => {
      const idb = e.target.result;
      if (!idb.objectStoreNames.contains(STORE_NAME)) {
        idb.createObjectStore(STORE_NAME, { keyPath: "packId" });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function getCachedPacks() {
  try {
    const idb = await openIDB();
    return await new Promise((resolve, reject) => {
      const tx = idb.transaction(STORE_NAME, "readonly");
      const req = tx.objectStore(STORE_NAME).getAll();
      req.onsuccess = () => resolve(req.result || []);
      req.onerror = () => reject(req.error);
    });
  } catch {
    return [];
  }
}

async function savePackToCache(pack) {
  try {
    const idb = await openIDB();
    return await new Promise((resolve, reject) => {
      const tx = idb.transaction(STORE_NAME, "readwrite");
      tx.objectStore(STORE_NAME).put(pack);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {}
}

export async function syncQuestionsFromCloud(forceRefresh = false) {
  const cachedPacks = await getCachedPacks();
  const cachedMap = new Map(cachedPacks.map(p => [p.packId, p]));

  if (db && navigator.onLine && (forceRefresh || cachedPacks.length === 0)) {
    try {
      const snap = await getDocs(collection(db, "question_packs"));
      for (const d of snap.docs) {
        const data = d.data();
        const packObj = {
          packId: d.id,
          category: data.category || "BCS",
          updatedAt: data.updatedAt || Date.now(),
          questions: data.questions || []
        };
        await savePackToCache(packObj);
        cachedMap.set(d.id, packObj);
      }
    } catch (err) {
      console.warn("অফলাইন/ক্যাশ মোডে প্রশ্ন লোড হচ্ছে:", err);
    }
  }

  const allQuestions = [];
  const seenIds = new Set();
  for (const pack of cachedMap.values()) {
    for (const q of (pack.questions || [])) {
      if (q.id && !seenIds.has(q.id)) {
        seenIds.add(q.id);
        allQuestions.push(q);
      }
    }
  }
  return allQuestions;
}

export async function updateLeaderboardScore(uid, profile) {
  if (!db || !navigator.onLine || !uid) return;
  try {
    await setDoc(doc(db, "leaderboard", uid), {
      name: profile.name,
      district: profile.district,
      xp: profile.xp,
      accuracy: profile.accuracy,
      updatedAt: serverTimestamp()
    }, { merge: true });
  } catch {}
}

export async function reportQuestionError(questionId, note) {
  if (!db || !navigator.onLine) return false;
  try {
    await addDoc(collection(db, "error_reports"), {
      questionId,
      note,
      status: "pending",
      createdAt: serverTimestamp()
    });
    return true;
  } catch {
    return false;
  }
}
