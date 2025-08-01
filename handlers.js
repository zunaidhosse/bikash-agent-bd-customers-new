import {
    state,
    addTransaction,
    deleteTransaction,
    addRecipient,
    saveCurrentTransactions,
    loadTransactionsFromHistory,
    deleteHistoryEntry,
    clearAllData,
    clearCurrentTransactions,
    setCustomSaveDate,
    clearCustomSaveDate,
    deleteRecipient,
    editRecipient,
    updateRecipientMetadata,
    initializeState
} from './state.js';

import {
    ui,
    renderAll,
    renderRecipients,
    renderTransactions,
    renderHistory,
    renderDashboard,
    renderRecipientManagementList,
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
    showClearAllModal,
    hideClearAllModal
} from './ui.js';

import { generateInvoice } from './invoice.js';
import { showToast } from './toast.js';
import { playSound } from './utils.js';

// This file contains all the event handler functions for the application.

let verificationCode = ''; // To store the generated code for clearing data

export function handleAddTransaction(e) {
    e.preventDefault();
    const name = ui.recipientNameInput.value;
    const amount = ui.amountInput.value;

    if (name && amount) {
        addTransaction(name, amount);
        renderTransactions();
        playSound('add_payment.mp3');

        // Animate the added/updated item
        const groupItem = ui.transactionsList.querySelector(`.grouped-item[data-name="${name}"]`);
        if (groupItem) {
            groupItem.classList.add('item-added');
            groupItem.addEventListener('animationend', () => {
                groupItem.classList.remove('item-added');
            }, { once: true });
        }

        ui.amountInput.value = ''; // Clear only amount input
        ui.recipientNameInput.focus();
        showToast('Payment added successfully.', 'success');
    } else {
        showToast('Please select a name and enter an amount.', 'error');
    }
}

export function handleTransactionListClick(e) {
    // Handle transaction deletion
    const deleteBtn = e.target.closest('.delete-tx-btn');
    if (deleteBtn) {
        const timestamp = deleteBtn.dataset.timestamp;
        const listItem = deleteBtn.closest('li');

        if (confirm('Are you sure you want to delete this transaction?')) {
            playSound('delete_item.mp3');
            
            // If the transaction is the last one for that recipient, animate the whole group out
            const groupItem = listItem.closest('.grouped-item');
            const listItemsInGroup = groupItem.querySelectorAll('li');
            
            const animateOutAndRemove = (element) => {
                 element.style.animation = 'item-fade-out 0.4s forwards ease-out';
                 element.addEventListener('animationend', () => {
                    deleteTransaction(timestamp);
                    renderTransactions();
                 }, { once: true });
            };

            if (listItemsInGroup.length === 1) {
                animateOutAndRemove(groupItem);
            } else {
                 animateOutAndRemove(listItem);
            }

            showToast('Transaction deleted.', 'info');
        }
        return;
    }

    // Handle invoice download
    const downloadBtn = e.target.closest('.download-invoice-btn');
    if (downloadBtn) {
        const groupDiv = downloadBtn.closest('.grouped-item');
        const name = groupDiv.dataset.name;
        
        const rateInput = groupDiv.querySelector('.sar-rate-input:not(.old-balance-input):not(.sar-joma-input)');
        const oldBalanceInput = groupDiv.querySelector('.old-balance-input');
        const sarJomaInput = groupDiv.querySelector('.sar-joma-input');
        
        const rate = rateInput.value ? parseFloat(rateInput.value) : null;
        const oldBalance = oldBalanceInput.value ? parseFloat(oldBalanceInput.value) : 0;
        const sarJoma = sarJomaInput.value ? parseFloat(sarJomaInput.value) : 0;
        
        // Persist these values for next time
        if (rate || oldBalance || sarJoma) {
            updateRecipientMetadata(name, { sarRate: rate, oldBalance, sarJoma });
        }

        const transactionsForRecipient = state.transactions.filter(tx => tx.name === name);
        const total = transactionsForRecipient.reduce((sum, tx) => sum + tx.amount, 0);
        const data = {
            entries: transactionsForRecipient,
            total
        };
        
        generateInvoice(name, data, rate, sarJoma, oldBalance);
    }
}

export function handleSarRateInput(e) {
    const input = e.target.closest('.sar-rate-input');
    const groupItem = e.target.closest('.grouped-item');
    if (!input || !groupItem) return;

    const name = groupItem.dataset.name;
    const rateInput = groupItem.querySelector('.sar-rate-input:not(.old-balance-input):not(.sar-joma-input)');
    const oldBalanceInput = groupItem.querySelector('.old-balance-input');
    const sarJomaInput = groupItem.querySelector('.sar-joma-input');
    
    // Persist changes on input
    updateRecipientMetadata(name, {
        sarRate: rateInput.value ? parseFloat(rateInput.value) : null,
        oldBalance: oldBalanceInput.value ? parseFloat(oldBalanceInput.value) : null,
        sarJoma: sarJomaInput.value ? parseFloat(sarJomaInput.value) : null
    });

    const downloadBtn = groupItem.querySelector('.download-invoice-btn');
    if (downloadBtn) {
        // Enable download button only if the main SAR Rate input has a value
        downloadBtn.disabled = !rateInput.value;
    }
    
    // Only apply special formatting to the SAR Rate input itself
    if (input.classList.contains('old-balance-input') || input.classList.contains('sar-joma-input')) {
        return;
    }

    let value = input.value;

    // Remove all non-digit characters
    const digits = value.replace(/\D/g, '');

    if (digits === '') {
        input.value = '';
        return;
    }
    
    let formattedValue;
    if (digits.length > 2) {
        formattedValue = digits.slice(0, 2) + '.' + digits.slice(2);
    } else {
        formattedValue = digits;
    }
    
    if (input.value !== formattedValue) {
        input.value = formattedValue;
    }
}

export function handleAddRecipient(e) {
    e.preventDefault();
    const newName = ui.newRecipientNameInput.value.trim();
    if (addRecipient(newName)) {
        renderRecipients();
        ui.addRecipientForm.reset();
        hideRecipientModal();
        playSound('success_chime.mp3');
        showToast('New recipient added.', 'success');
    } else {
        if (state.recipients.includes(newName)) {
            showToast('This name already exists.', 'error');
        } else {
            showToast('Please enter a valid name.', 'error');
        }
    }
}

export async function handleSave() {
    const savedDate = await saveCurrentTransactions();
    if (savedDate) {
        playSound('success_chime.mp3');
        showToast(`Transactions for ${savedDate} saved.`, 'success');
        clearCurrentTransactions();
        renderAll();
    } else {
        showToast('Cannot save an empty list.', 'error');
    }
}

export function handleClearAll() {
    hideMenu();
    verificationCode = Math.floor(1000 + Math.random() * 9000).toString();
    
    ui.clearAllCodeSpan.textContent = verificationCode;
    ui.clearAllInput.value = '';
    ui.confirmClearAllBtn.disabled = true;

    showClearAllModal();
    ui.clearAllInput.focus();
}

export function handleConfirmClearAll(e) {
    e.preventDefault();
    if (ui.clearAllInput.value === verificationCode) {
        clearAllData();
        renderAll();
        hideClearAllModal();
        playSound('delete_item.mp3');
        showToast('All local data has been cleared.', 'info');
    } else {
        showToast('Verification code is incorrect.', 'error');
        ui.clearAllInput.value = '';
        ui.confirmClearAllBtn.disabled = true;
    }
}

export function handleClearAllInput() {
    ui.confirmClearAllBtn.disabled = ui.clearAllInput.value !== verificationCode;
}

export async function handleHistoryListClick(e) {
    const target = e.target;
    const itemDiv = target.closest('.history-item');
    if (!itemDiv) return;

    const dateKey = itemDiv.dataset.date;

    if (target.classList.contains('load-history-btn')) {
        if (confirm(`This will replace your current unsaved transactions. Are you sure you want to load the data for ${dateKey}?`)) {
            if (loadTransactionsFromHistory(dateKey)) {
                renderTransactions();
                hideHistoryModal();
                playSound('success_chime.mp3');
                showToast(`Loaded transactions for ${dateKey}.`, 'info');
            }
        }
    }

    if (target.classList.contains('delete-history-btn')) {
        if (confirm(`Are you sure you want to permanently delete the history for ${dateKey}? This will remove it from all devices.`)) {
            showHistoryLoading(true);
            try {
                await deleteHistoryEntry(dateKey);
                await initializeState(true); // Refresh history state
                renderHistory(ui.historySearchInput.value); // Re-render the list in the modal, keeping search term
                renderDashboard(); // Update dashboard
                playSound('delete_item.mp3');
                showToast(`Deleted history for ${dateKey}.`, 'success');
            } catch (error) {
                showToast(`Failed to delete history.`, 'error');
                console.error("Deletion failed:", error);
            } finally {
                showHistoryLoading(false);
            }
        }
    }
}

export function handleSetCustomDate(e) {
    e.preventDefault();
    const customDate = ui.customDateInput.value;
    if (customDate) {
        setCustomSaveDate(customDate);
        hideDateModal();
        renderTransactions();
        showToast(`Save date set to: ${customDate}`, 'info');
    } else {
        showToast('Please select a valid date.', 'error');
    }
}

export function handleClearCustomDate() {
    clearCustomSaveDate();
    ui.customDateInput.value = '';
    hideDateModal();
    renderTransactions();
    showToast('Save date has been reset to today.', 'info');
}

export function handleDeleteRecipient(e) {
    const deleteBtn = e.target.closest('.delete-recipient-btn');
    if (!deleteBtn) return;
    
    const name = deleteBtn.dataset.name;
    if (confirm(`Are you sure you want to delete "${name}"? This action cannot be undone.`)) {
        if (deleteRecipient(name)) {
            playSound('delete_item.mp3');
            showToast(`Recipient "${name}" deleted.`, 'success');
            renderRecipientManagementList(ui.recipientSearchInput.value); // Re-render the management list respecting search
            renderRecipients(); // Re-render the dropdown in the main form
            renderDashboard(); // Update dashboard recipient count
        } else {
            showToast(`Could not delete "${name}". They might be in the current transaction list.`, 'error');
        }
    }
}

export function handleEditRecipient(e) {
    const editBtn = e.target.closest('.edit-recipient-btn');
    if (!editBtn) return;

    const oldName = editBtn.dataset.name;
    const newName = prompt(`Enter the new name for "${oldName}":`, oldName);

    if (newName && newName.trim() !== oldName) {
        if (editRecipient(oldName, newName.trim())) {
            playSound('success_chime.mp3');
            showToast(`Recipient "${oldName}" renamed to "${newName.trim()}".`, 'success');
            renderRecipientManagementList(ui.recipientSearchInput.value); // Re-render management list
            renderRecipients(); // Re-render dropdown
            renderTransactions(); // Re-render current transaction list in case the name was there
        }
        // If editRecipient returns false, it will have already shown a toast.
    }
}