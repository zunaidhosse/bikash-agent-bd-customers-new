import { state, initializeState } from './state.js';

import {
    ui,
    renderAll,
    renderHistory,
    renderDashboard,
    renderRecipientManagementList,
    renderSummaryReport,
    toggleMenu,
    hideMenu,
    showRecipientModal,
    hideRecipientModal,
    showManageRecipientsModal,
    hideManageRecipientsModal,
    showHistoryModal,
    hideHistoryModal,
    showHistoryLoading,
    showDateModal,
    hideDateModal,
    showSummaryReportModal,
    hideSummaryReportModal,
    hideClearAllModal,
    renderTransactions
} from './ui.js';

import { initializeFirebase } from './firebase.js';
import { showToast } from './toast.js';
import { playSound, initAudioContext } from './utils.js';
import { initPwa, handleInstallClick, registerServiceWorker } from './pwa.js';
import { handleThemeToggle, initTheme } from './theme.js';
import {
    handleAddTransaction,
    handleTransactionListClick,
    handleSarRateInput,
    handleAddRecipient,
    handleSave,
    handleClearAll,
    handleConfirmClearAll,
    handleClearAllInput,
    handleHistoryListClick,
    handleSetCustomDate,
    handleClearCustomDate,
    handleDeleteRecipient,
    handleEditRecipient
} from './handlers.js';
import { clearCurrentTransactions } from './state.js';


// --- Event Listeners Setup ---
async function initialize() {
    // Set up a global click listener to initialize the audio context on first interaction
    document.body.addEventListener('click', initAudioContext, { once: true });
    document.body.addEventListener('touchstart', initAudioContext, { once: true });

    // Initialize PWA features (like install prompt)
    initPwa();

    // Initialize Firebase first
    initializeFirebase();

    // Load state from storage (now includes async Firebase fetch)
    await initializeState();

    // Initial render
    renderAll();
    
    // Theme setup
    initTheme();
    
    // Form submissions
    ui.paymentForm.addEventListener('submit', handleAddTransaction);
    ui.addRecipientForm.addEventListener('submit', handleAddRecipient);
    ui.setDateForm.addEventListener('submit', handleSetCustomDate);

    // Main UI clicks
    ui.transactionsList.addEventListener('click', handleTransactionListClick);
    ui.transactionsList.addEventListener('input', handleSarRateInput);
    ui.saveButton.addEventListener('click', handleSave);
    ui.installButton.addEventListener('click', handleInstallClick);
    ui.clearAmountBtn.addEventListener('click', () => {
        ui.amountInput.value = '';
        ui.amountInput.focus();
    });
    ui.clearListBtn.addEventListener('click', () => {
        if (confirm('Are you sure you want to clear the current transaction list? This cannot be undone.')) {
            playSound('delete_item.mp3');
            clearCurrentTransactions();
            renderTransactions();
            showToast('Current list cleared.', 'info');
        }
    });
    ui.menuButton.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleMenu();
    });
    document.addEventListener('click', (e) => {
        // Hide menu if clicking outside of it
        if (!ui.menuDropdown.classList.contains('hidden') && !e.target.closest('.menu-container')) {
             hideMenu();
        }
    });

    // Clear All Modal form submission
    document.getElementById('clear-all-form').addEventListener('submit', handleConfirmClearAll);
    ui.clearAllInput.addEventListener('input', handleClearAllInput);


    // Menu dropdown actions
    ui.themeToggle.addEventListener('change', handleThemeToggle);
    ui.addRecipientBtn.addEventListener('click', () => {
        hideMenu();
        showRecipientModal();
        ui.newRecipientNameInput.focus();
    });
    ui.manageRecipientsBtn.addEventListener('click', () => {
        hideMenu();
        renderRecipientManagementList();
        showManageRecipientsModal();
    });
    ui.setDateBtn.addEventListener('click', () => {
        hideMenu();
        ui.customDateInput.value = state.customSaveDate || '';
        showDateModal();
        ui.customDateInput.focus();
    });
    ui.summaryReportBtn.addEventListener('click', async () => {
        hideMenu();
        showSummaryReportModal();
        showHistoryLoading(true); // Reuse history loading spinner logic
        try {
            await initializeState(true); // Refresh data from server
            renderSummaryReport();
            renderDashboard();
        } catch (error) {
            showToast('Could not refresh data for the report.', 'error');
        } finally {
            showHistoryLoading(false);
        }
    });
    ui.historyBtn.addEventListener('click', async () => {
        hideMenu();
        showHistoryModal();
        showHistoryLoading(true);
        // We call initializeState again to refetch from firebase
        // This ensures the history is up-to-date
        try {
            await initializeState(true); // pass true to indicate a refresh
            renderHistory();
            renderDashboard();
        } catch (error) {
            showToast('Could not refresh history from server.', 'error');
        } finally {
            showHistoryLoading(false);
        }
    });
    ui.clearAllBtn.addEventListener('click', handleClearAll);

    // Modal close actions
    ui.closeRecipientModalBtn.addEventListener('click', hideRecipientModal);
    ui.addRecipientModal.addEventListener('click', (e) => {
        if (e.target === ui.addRecipientModal) hideRecipientModal();
    });
    ui.closeManageRecipientsModalBtn.addEventListener('click', hideManageRecipientsModal);
    ui.manageRecipientsModal.addEventListener('click', (e) => {
        if (e.target === ui.manageRecipientsModal) hideManageRecipientsModal();
    });
    ui.closeDateModalBtn.addEventListener('click', hideDateModal);
    ui.setDateModal.addEventListener('click', (e) => {
        if (e.target === ui.setDateModal) hideDateModal();
    });
    ui.closeHistoryModalBtn.addEventListener('click', hideHistoryModal);
    ui.historyModal.addEventListener('click', (e) => {
        if (e.target === ui.historyModal) hideHistoryModal();
    });
    ui.closeSummaryReportModalBtn.addEventListener('click', hideSummaryReportModal);
    ui.summaryReportModal.addEventListener('click', (e) => {
        if (e.target === ui.summaryReportModal) hideSummaryReportModal();
    });
    ui.closeClearAllModalBtn.addEventListener('click', hideClearAllModal);
    ui.cancelClearAllBtn.addEventListener('click', hideClearAllModal);
    ui.clearAllModal.addEventListener('click', (e) => {
        if (e.target === ui.clearAllModal) hideClearAllModal();
    });
    
    // Search and filter listeners
    ui.historySearchInput.addEventListener('input', (e) => renderHistory(e.target.value));
    ui.recipientSearchInput.addEventListener('input', (e) => renderRecipientManagementList(e.target.value));

    // Other button clicks
    ui.clearCustomDateBtn.addEventListener('click', handleClearCustomDate);
    
    // History list actions
    ui.historyList.addEventListener('click', handleHistoryListClick);
    
    // Recipient management list actions
    ui.recipientManagementList.addEventListener('click', (e) => {
        handleDeleteRecipient(e);
        handleEditRecipient(e);
    });
}

// --- App Initialization ---
document.addEventListener('DOMContentLoaded', () => {
    registerServiceWorker();
    initialize();
});