import { initializeApp } from "firebase/app";
import { getDatabase, ref, set, get, remove } from "firebase/database";

// --- Firebase Configuration ---
// IMPORTANT: Replace the placeholder values below with your own Firebase project's configuration.
// You can find this in your Firebase project settings.
// This configuration is NOT a secret and is safe to be in client-side code.
const firebaseConfig = {
  apiKey: "AIzaSyDCJTKykcKqtXl_oQTVmkNTfBWOxjUZxqI",
  authDomain: "tk-sar.firebaseapp.com",
  databaseURL: "https://tk-sar-default-rtdb.firebaseio.com",
  projectId: "tk-sar",
  storageBucket: "tk-sar.appspot.com",
  messagingSenderId: "701730678393",
  appId: "1:701730678393:web:8b477569606f12f2fb16a8",
  measurementId: "G-DBYK646VL3"
};

let db;
let isFirebaseInitialized = false;

/**
 * Initializes the Firebase application and database connection.
 * @returns {boolean} - True if initialization is successful, false otherwise.
 */
export function initializeFirebase() {
    try {
        const app = initializeApp(firebaseConfig);
        db = getDatabase(app);
        isFirebaseInitialized = true;
        console.log("Firebase initialized successfully");
        return true;
    } catch (error) {
        console.error("Firebase initialization failed:", error);
        alert("Could not connect to the online database. History will be loaded from local backup if available, but changes won't be saved online.");
        isFirebaseInitialized = false;
        return false;
    }
}

/**
 * Saves a single history entry to Firebase Realtime Database.
 * @param {object} entry - The history entry to save.
 */
export async function saveHistoryEntryToFirebase(entry) {
    if (!isFirebaseInitialized) return;
    const historyRef = ref(db, 'history/' + entry.date);
    await set(historyRef, entry);
}

/**
 * Loads the entire history from Firebase Realtime Database.
 * @returns {Promise<Array>} - A promise that resolves to an array of history items.
 */
export async function loadHistoryFromFirebase() {
    if (!isFirebaseInitialized) return [];
    const historyRef = ref(db, 'history');
    const snapshot = await get(historyRef);
    if (snapshot.exists()) {
        const data = snapshot.val();
        return Object.values(data);
    } else {
        return [];
    }
}

/**
 * Deletes a specific history entry from Firebase Realtime Database.
 * @param {string} dateKey - The date key of the entry to delete.
 */
export async function deleteHistoryEntryFromFirebase(dateKey) {
    if (!isFirebaseInitialized) return;
    const historyRef = ref(db, 'history/' + dateKey);
    await remove(historyRef);
}