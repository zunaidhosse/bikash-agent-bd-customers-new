import { getLocalDateKey } from './utils.js';
import {
    saveHistoryEntryToFirebase,
    loadHistoryFromFirebase,
    deleteHistoryEntryFromFirebase
} from './firebase.js';
import { showToast } from './toast.js';

// --- State Definition ---
const defaultRecipients = ["Jolpai Ali", "Mahamod", "Hotel", "Tamim", "Mamon", "Ismail", "Aziz"];

let transactions, recipients, history, currentLoadedDate, customSaveDate, recipientMetadata;

async function loadStateFromStorage(isRefresh = false) {
    // Transactions and recipients are kept local to the device
    if (!isRefresh) {
        transactions = JSON.parse(localStorage.getItem('tk_payments')) || [];
        recipients = JSON.parse(localStorage.getItem('tk_recipients')) || [...defaultRecipients];
        customSaveDate = localStorage.getItem('tk_custom_save_date') || null;
        recipientMetadata = JSON.parse(localStorage.getItem('tk_recipient_metadata')) || {};
        currentLoadedDate = null; // Reset on load
    }

    // History is loaded from Firebase, with a local backup
    // On first load, always try to get the freshest data from Firebase if online.
    const isOnline = navigator.onLine;

    try {
        if (isOnline) {
             console.log("Online. Fetching latest history from Firebase.");
             history = await loadHistoryFromFirebase();
             // Save a local backup in case Firebase is down next time
             localStorage.setItem('tk_history_backup', JSON.stringify(history));
        } else {
             // If offline, load from backup immediately.
             console.log("Offline. Loading history from local backup.");
             history = JSON.parse(localStorage.getItem('tk_history_backup')) || [];
        }
    } catch (error) {
        console.error("Could not load history from Firebase, trying local backup.", error);
        history = JSON.parse(localStorage.getItem('tk_history_backup')) || [];
        // Only show toast on initial load failure, not on every refresh failure
        if (!isRefresh && !isOnline) {
             showToast("Offline: Could not load history from server.", 'error');
        }
    }
}

// --- State Persistence ---
const saveTransactionsToStorage = () => localStorage.setItem('tk_payments', JSON.stringify(transactions));
const saveRecipientsToStorage = () => localStorage.setItem('tk_recipients', JSON.stringify(recipients));
const saveRecipientMetadataToStorage = () => localStorage.setItem('tk_recipient_metadata', JSON.stringify(recipientMetadata));
const saveCustomDateToStorage = () => {
    if (customSaveDate) {
        localStorage.setItem('tk_custom_save_date', customSaveDate);
    } else {
        localStorage.removeItem('tk_custom_save_date');
    }
};

// --- State Export ---
// We export a 'state' object to provide read-only access to the state variables.
// This prevents modules from accidentally modifying state directly.
export const state = {
    get transactions() { return transactions },
    get recipients() { return recipients },
    get history() { return history },
    get currentLoadedDate() { return currentLoadedDate },
    get customSaveDate() { return customSaveDate },
    get recipientMetadata() { return recipientMetadata }
};

/**
 * Initializes the application state by loading data from storage.
 * This is now an async function to handle loading from Firebase.
 */
export async function initializeState(isRefresh = false) {
    await loadStateFromStorage(isRefresh);
}

// --- State Modification Functions ---

export function getRecipientMetadata(name) {
    return recipientMetadata[name] || {};
}

export function updateRecipientMetadata(name, data) {
    if (!recipientMetadata[name]) {
        recipientMetadata[name] = {};
    }
    Object.assign(recipientMetadata[name], data);
    saveRecipientMetadataToStorage();
}

export function setCustomSaveDate(dateString) {
    if (dateString) {
        customSaveDate = dateString;
    } else {
        customSaveDate = null;
    }
    saveCustomDateToStorage();
}

export function clearCustomSaveDate() {
    customSaveDate = null;
    saveCustomDateToStorage();
}

export function addTransaction(name, amount) {
    transactions.push({
        name,
        amount: parseFloat(amount),
        timestamp: new Date().toISOString()
    });
    saveTransactionsToStorage();
}

export function deleteTransaction(timestamp) {
    transactions = transactions.filter(tx => tx.timestamp !== timestamp);
    saveTransactionsToStorage();
}

export function clearCurrentTransactions() {
    transactions = [];
    currentLoadedDate = null;
    saveTransactionsToStorage();
}

export function addRecipient(name) {
    if (name && !recipients.includes(name)) {
        recipients.push(name);
        recipients.sort(); // Keep the list sorted
        saveRecipientsToStorage();
        return true;
    }
    return false;
}

export function editRecipient(oldName, newName) {
    if (!newName || newName === oldName) return false;
    if (recipients.includes(newName)) {
        showToast(`The name "${newName}" already exists.`, 'error');
        return false;
    }

    // Update in recipients array
    const index = recipients.indexOf(oldName);
    if (index > -1) {
        recipients[index] = newName;
        recipients.sort();
        saveRecipientsToStorage();
    }

    // Update in current transactions
    transactions.forEach(tx => {
        if (tx.name === oldName) {
            tx.name = newName;
        }
    });
    saveTransactionsToStorage();

    // Update metadata key
    if (recipientMetadata[oldName]) {
        recipientMetadata[newName] = recipientMetadata[oldName];
        delete recipientMetadata[oldName];
        saveRecipientMetadataToStorage();
    }
    
    return true;
}

export function deleteRecipient(name) {
    // Prevent deletion if recipient is in the current transaction list
    const isRecipientInUse = transactions.some(tx => tx.name === name);
    if (isRecipientInUse) {
        return false;
    }

    const index = recipients.indexOf(name);
    if (index > -1) {
        recipients.splice(index, 1);
        saveRecipientsToStorage();
        // Also clean up metadata
        if (recipientMetadata[name]) {
            delete recipientMetadata[name];
            saveRecipientMetadataToStorage();
        }
        return true;
    }
    return false;
}

export async function saveCurrentTransactions() {
     if (transactions.length === 0) {
        return null;
    }

    const dateKey = customSaveDate || currentLoadedDate || getLocalDateKey();
    const total = transactions.reduce((sum, tx) => sum + tx.amount, 0);

    const newEntry = {
        date: dateKey,
        transactions: [...transactions],
        total: total,
        savedAt: new Date().toISOString()
    };

    const existingIndex = history.findIndex(item => item.date === dateKey);

    if (existingIndex > -1) {
        history[existingIndex] = newEntry;
    } else {
        history.push(newEntry);
    }
    
    try {
        // Save the new/updated entry to Firebase
        await saveHistoryEntryToFirebase(newEntry);
    } catch (error) {
        console.error("Firebase save failed:", error);
        showToast("Couldn't save to online database. Saved locally.", 'error');
    }
    
    // Also update the local backup
    localStorage.setItem('tk_history_backup', JSON.stringify(history));

    currentLoadedDate = dateKey;
    clearCustomSaveDate(); // Reset custom date after using it for a save.
    return dateKey;
}

export function loadTransactionsFromHistory(dateKey) {
    const historyEntry = history.find(item => item.date === dateKey);
    if (historyEntry) {
        transactions = [...historyEntry.transactions];
        currentLoadedDate = dateKey;
        saveTransactionsToStorage();
        return true;
    }
    return false;
}

export async function deleteHistoryEntry(dateKey) {
    try {
        // Remove from Firebase
        await deleteHistoryEntryFromFirebase(dateKey);
    } catch (error) {
        console.error("Firebase delete failed:", error);
        showToast("Couldn't delete from online database. Deleting locally.", 'error');
    }

    // Remove from local state
    history = history.filter(item => item.date !== dateKey);
    
    // Update local backup
    localStorage.setItem('tk_history_backup', JSON.stringify(history));
}

export function clearAllData() {
    localStorage.removeItem('tk_payments');
    localStorage.removeItem('tk_recipients');
    localStorage.removeItem('tk_history_backup'); // Clear backup as well
    localStorage.removeItem('tk_custom_save_date');
    localStorage.removeItem('tk_recipient_metadata');

    // This is a destructive local action. We might not want to clear Firebase here
    // as it could affect other users/devices. Let's keep remote data.
    // The user can delete history entries one by one if they want to clear remote.
    
    // Reset state variables to their initial empty/default state
    transactions = [];
    recipients = [...defaultRecipients];
    history = []; // History will be refetched on next load
    currentLoadedDate = null;
    customSaveDate = null;
    recipientMetadata = {};
    saveTransactionsToStorage();
    saveRecipientsToStorage();
}

// --- Initial Load ---
// The initial load is now handled by initializeState and called from script.js