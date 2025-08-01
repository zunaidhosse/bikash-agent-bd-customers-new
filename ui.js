import { state, getRecipientMetadata } from './state.js';
import { formatCurrency } from './utils.js';

// --- DOM Element Selection ---
export const ui = {
    // Forms
    paymentForm: document.getElementById('payment-form'),
    addRecipientForm: document.getElementById('add-recipient-form'),
    setDateForm: document.getElementById('set-date-form'),

    // Inputs
    recipientNameInput: document.getElementById('recipient-name'),
    amountInput: document.getElementById('amount'),
    newRecipientNameInput: document.getElementById('new-recipient-name'),
    customDateInput: document.getElementById('custom-date-input'),

    // Lists & Containers
    transactionsList: document.getElementById('transactions-list'),
    historyList: document.getElementById('history-list'),
    historyListContainer: document.getElementById('history-list-container'),

    // Headings & Totals
    transactionsHeading: document.getElementById('transactions-heading'),
    totalAmountSpan: document.getElementById('total-amount'),

    // Summary Card
    summaryToday: document.getElementById('summary-today'),
    summaryMonth: document.getElementById('summary-month'),
    summaryRecipients: document.getElementById('summary-recipients'),

    // Buttons
    installButton: document.getElementById('install-button'),
    saveButton: document.getElementById('save-button'),
    menuButton: document.getElementById('menu-button'),
    addRecipientBtn: document.getElementById('add-recipient-btn'),
    manageRecipientsBtn: document.getElementById('manage-recipients-btn'),
    summaryReportBtn: document.getElementById('summary-report-btn'),
    setDateBtn: document.getElementById('set-date-btn'),
    historyBtn: document.getElementById('history-btn'),
    clearAllBtn: document.getElementById('clear-all-btn'),
    clearListBtn: document.getElementById('clear-list-btn'),
    closeRecipientModalBtn: document.querySelector('#add-recipient-modal .close-button'),
    closeManageRecipientsModalBtn: document.querySelector('#manage-recipients-modal .close-button'),
    closeDateModalBtn: document.querySelector('#set-date-modal .close-button'),
    closeHistoryModalBtn: document.querySelector('#history-modal .close-button'),
    closeSummaryReportModalBtn: document.querySelector('#summary-report-modal .close-button'),
    closeClearAllModalBtn: document.querySelector('#clear-all-modal .close-button'),
    clearAmountBtn: document.getElementById('clear-amount-btn'),
    clearCustomDateBtn: document.getElementById('clear-custom-date-btn'),
    themeToggle: document.getElementById('theme-toggle'),

    // Search inputs
    historySearchInput: document.getElementById('history-search-input'),
    recipientSearchInput: document.getElementById('recipient-search-input'),

    // Clear All Modal elements
    clearAllCodeSpan: document.getElementById('clear-all-code'),
    clearAllInput: document.getElementById('clear-all-input'),
    confirmClearAllBtn: document.getElementById('confirm-clear-all-btn'),
    cancelClearAllBtn: document.getElementById('cancel-clear-all-btn'),

    // Modals & Menus
    menuDropdown: document.getElementById('menu-dropdown'),
    addRecipientModal: document.getElementById('add-recipient-modal'),
    manageRecipientsModal: document.getElementById('manage-recipients-modal'),
    setDateModal: document.getElementById('set-date-modal'),
    historyModal: document.getElementById('history-modal'),
    clearAllModal: document.getElementById('clear-all-modal'),
    recipientManagementList: document.getElementById('recipient-management-list'),
    summaryReportModal: document.getElementById('summary-report-modal'),
    summaryReportList: document.getElementById('summary-report-list'),
};

// --- Rendering Functions ---

export function renderRecipients() {
    ui.recipientNameInput.innerHTML = '<option value="" disabled selected>Select a name</option>';
    state.recipients.forEach(name => {
        const option = document.createElement('option');
        option.value = name;
        option.textContent = name;
        ui.recipientNameInput.appendChild(option);
    });
}

export function renderTransactions() {
    ui.transactionsList.innerHTML = '';
    
    const headingText = document.createElement('span');
    headingText.textContent = 'Current Transactions';
    ui.transactionsHeading.innerHTML = '';
    ui.transactionsHeading.appendChild(headingText);

    if (state.transactions.length > 0) {
        ui.clearListBtn.style.display = 'block';
    } else {
        ui.clearListBtn.style.display = 'none';
    }

    if (state.currentLoadedDate) {
        const newDateBadge = document.createElement('span');
        newDateBadge.id = 'transactions-section-date';
        newDateBadge.textContent = `Viewing: ${state.currentLoadedDate}`;
        ui.transactionsHeading.appendChild(newDateBadge);
    } else if (state.customSaveDate) {
        const customDateBadge = document.createElement('span');
        customDateBadge.id = 'transactions-section-date';
        customDateBadge.className = 'custom-date';
        customDateBadge.textContent = `Saving to: ${state.customSaveDate}`;
        ui.transactionsHeading.appendChild(customDateBadge);
    }

    if (state.transactions.length === 0) {
        ui.transactionsList.innerHTML = `
            <div class="empty-list-container">
                <img src="asset_name.png" alt="Empty list icon">
                <p>No transactions have been added yet.</p>
            </div>`;
    } else {
        const grouped = state.transactions.reduce((acc, tx) => {
            if (!acc[tx.name]) acc[tx.name] = { total: 0, entries: [] };
            acc[tx.name].total += tx.amount;
            acc[tx.name].entries.push(tx);
            return acc;
        }, {});

        // Sort groups by name for consistent order
        const sortedGroupNames = Object.keys(grouped).sort();

        let serial = 1;
        for (const name of sortedGroupNames) {
            const data = grouped[name];
            const groupDiv = document.createElement('div');
            groupDiv.className = 'grouped-item';
            groupDiv.dataset.name = name;

            const metadata = getRecipientMetadata(name);

            groupDiv.innerHTML = `
                <div class="grouped-summary">
                    <h3><span class="serial-number">${serial++}</span> ${name}</h3>
                    <span class="grouped-total">${formatCurrency(data.total)}</span>
                </div>
                <div class="grouped-details">
                    <ul>
                        ${data.entries.map(entry => `
                            <li>
                                <div>
                                    <span>${formatCurrency(entry.amount)}</span>
                                    <span class="timestamp"> @ ${new Date(entry.timestamp).toLocaleString()}</span>
                                </div>
                                <button class="delete-tx-btn" data-timestamp="${entry.timestamp}" title="Delete Transaction">&#10005;</button>
                            </li>
                        `).join('')}
                    </ul>
                    <div class="details-actions">
                        <input type="number" placeholder="SAR Rate" class="sar-rate-input" step="0.01" value="${metadata.sarRate || ''}">
                        <input type="number" placeholder="Old Balance" class="old-balance-input sar-rate-input" step="0.01" value="${metadata.oldBalance || ''}">
                        <input type="number" placeholder="Joma" class="sar-joma-input sar-rate-input" step="0.01" value="${metadata.sarJoma || ''}">
                        <button class="btn btn-success download-invoice-btn" ${metadata.sarRate ? '' : 'disabled'}>Download Invoice</button>
                    </div>
                </div>
            `;

            ui.transactionsList.appendChild(groupDiv);
            
            const summaryDiv = groupDiv.querySelector('.grouped-summary');
            const detailsDiv = groupDiv.querySelector('.grouped-details');
            summaryDiv.addEventListener('click', () => {
                summaryDiv.classList.toggle('expanded');
                detailsDiv.classList.toggle('expanded');
            });
        }
    }

    const total = state.transactions.reduce((sum, tx) => sum + tx.amount, 0);
    ui.totalAmountSpan.textContent = formatCurrency(total);
}

export function renderSummaryReport() {
    ui.summaryReportList.innerHTML = '';

    // 1. Pre-calculate total TK for each recipient from the entire history
    const recipientTkTotals = {};
    state.history.forEach(historyEntry => {
        historyEntry.transactions.forEach(tx => {
            if (!recipientTkTotals[tx.name]) {
                recipientTkTotals[tx.name] = 0;
            }
            recipientTkTotals[tx.name] += tx.amount;
        });
    });

    // 2. Iterate through all known recipients to build the report
    const sortedRecipients = [...state.recipients].sort();

    if (sortedRecipients.length === 0) {
        ui.summaryReportList.innerHTML = '<p class="empty-list-message">No recipients found. Add recipients and save some transactions to see a report.</p>';
        return;
    }

    sortedRecipients.forEach(name => {
        const totalTk = recipientTkTotals[name] || 0;
        const metadata = getRecipientMetadata(name);
        const sarRate = metadata.sarRate || 0;
        const sarJoma = metadata.sarJoma || 0;
        const oldBalance = metadata.oldBalance || 0;

        let subtotalSar = 0;
        let dueSar = 0;
        let finalDueLabel = 'Final Due SAR';

        if (sarRate > 0) {
            subtotalSar = totalTk / sarRate;
            dueSar = subtotalSar + oldBalance - sarJoma;
        }
        
        if (dueSar < 0) {
            finalDueLabel = 'Final Joma SAR';
        }

        const itemDiv = document.createElement('div');
        itemDiv.className = 'summary-report-item card';
        
        itemDiv.innerHTML = `
            <div class="summary-report-header">
                <h3>${name}</h3>
                <span class="summary-total-tk">${formatCurrency(totalTk)}</span>
            </div>
            <div class="summary-report-details">
                <div class="detail-row"><span>SAR Rate</span><span>${sarRate > 0 ? sarRate.toFixed(2) : 'N/A'}</span></div>
                <hr>
                <div class="detail-row"><span>Subtotal SAR</span><span>${subtotalSar.toFixed(2)}</span></div>
                <div class="detail-row">
                    <span>Old Balance</span>
                    <span class="${oldBalance >= 0 ? 'positive' : 'negative'}">${oldBalance > 0 ? '+' : ''}${oldBalance.toFixed(2)}</span>
                </div>
                <div class="detail-row">
                    <span>Joma</span>
                    <span class="negative">${sarJoma > 0 ? `-${sarJoma.toFixed(2)}` : '0.00'}</span>
                </div>
                <hr>
                <div class="detail-row final-due">
                    <strong>${finalDueLabel}</strong>
                    <strong>${Math.abs(dueSar).toFixed(2)}</strong>
                </div>
            </div>
        `;
        
        ui.summaryReportList.appendChild(itemDiv);
    });
}

export function renderRecipientManagementList(searchTerm = '') {
    ui.recipientManagementList.innerHTML = '';
    
    let filteredRecipients = state.recipients;
    if (searchTerm) {
        filteredRecipients = state.recipients.filter(name => name.toLowerCase().includes(searchTerm.toLowerCase()));
    }

    if (filteredRecipients.length === 0) {
        if (searchTerm) {
             ui.recipientManagementList.innerHTML = `<p class="empty-list-message">No recipients found for "${searchTerm}".</p>`;
        } else {
             ui.recipientManagementList.innerHTML = '<p class="empty-list-message">No recipients to manage.</p>';
        }
        return;
    }

    const currentTransactionRecipients = new Set(state.transactions.map(tx => tx.name));

    filteredRecipients.forEach(name => {
        const isInUse = currentTransactionRecipients.has(name);
        const itemDiv = document.createElement('div');
        itemDiv.className = 'management-item';
        itemDiv.innerHTML = `
            <span class="recipient-name-display">${name}</span>
            <div class="management-item-actions">
                <button class="edit-recipient-btn" data-name="${name}" title="Edit recipient">
                    &#9998; <!-- Pencil Icon -->
                </button>
                <button class="delete-recipient-btn" data-name="${name}" ${isInUse ? 'disabled title="Cannot delete recipient in use"' : 'title="Delete recipient"'}">
                    &#10005;
                </button>
            </div>
        `;
        ui.recipientManagementList.appendChild(itemDiv);
    });
}

export function renderHistory(searchTerm = '') {
    ui.historyList.innerHTML = '';
    if (state.history.length === 0) {
        ui.historyList.innerHTML = '<p class="empty-list-message">No saved history.</p>';
        return;
    }
    
    let filteredHistory = [...state.history];

    if (searchTerm) {
        filteredHistory = filteredHistory.filter(item => item.date.includes(searchTerm));
    }

    const sortedHistory = filteredHistory.sort((a, b) => new Date(b.date) - new Date(a.date));

    if (sortedHistory.length === 0) {
        ui.historyList.innerHTML = `<p class="empty-list-message">No history found for "${searchTerm}".</p>`;
        return;
    }

    sortedHistory.forEach(item => {
        const itemDiv = document.createElement('div');
        itemDiv.className = 'history-item';
        itemDiv.dataset.date = item.date;
        itemDiv.innerHTML = `
            <div class="history-info">
                ${item.date} - <strong>${formatCurrency(item.total)}</strong>
            </div>
            <div class="history-actions">
                <button class="btn btn-secondary load-history-btn">Load</button>
                <button class="btn btn-danger delete-history-btn">Delete</button>
            </div>
        `;
        ui.historyList.appendChild(itemDiv);
    });
}

export function renderDashboard() {
    const { todayTotal, monthTotal } = state.history.reduce((acc, item) => {
        const itemDate = new Date(item.date);
        const today = new Date();
        
        // Check for today
        if (itemDate.toDateString() === today.toDateString()) {
            acc.todayTotal += item.total;
        }

        // Check for this month
        if (itemDate.getFullYear() === today.getFullYear() && itemDate.getMonth() === today.getMonth()) {
            acc.monthTotal += item.total;
        }
        
        return acc;
    }, { todayTotal: 0, monthTotal: 0 });

    ui.summaryToday.textContent = formatCurrency(todayTotal);
    ui.summaryMonth.textContent = formatCurrency(monthTotal);
    ui.summaryRecipients.textContent = state.recipients.length;
}

export function renderAll() {
    renderRecipients();
    renderTransactions();
    renderDashboard();
}

// --- UI State Functions ---
export function showHistoryLoading(isLoading) {
    if (isLoading) {
        ui.historyListContainer.classList.add('loading');
    } else {
        ui.historyListContainer.classList.remove('loading');
    }
}

// --- UI Interaction Functions ---

export function toggleMenu() {
    ui.menuDropdown.classList.toggle('hidden');
}

export function hideMenu() {
    if (!ui.menuDropdown.classList.contains('hidden')) {
        ui.menuDropdown.classList.add('hidden');
    }
}

export function showRecipientModal() { ui.addRecipientModal.classList.remove('hidden'); }
export function hideRecipientModal() { ui.addRecipientModal.classList.add('hidden'); }

export function showManageRecipientsModal() { ui.manageRecipientsModal.classList.remove('hidden'); }
export function hideManageRecipientsModal() { ui.manageRecipientsModal.classList.add('hidden'); }

export function showHistoryModal() { ui.historyModal.classList.remove('hidden'); }
export function hideHistoryModal() { ui.historyModal.classList.add('hidden'); }

export function showSummaryReportModal() { ui.summaryReportModal.classList.remove('hidden'); }
export function hideSummaryReportModal() { ui.summaryReportModal.classList.add('hidden'); }

export function showDateModal() { ui.setDateModal.classList.remove('hidden'); }
export function hideDateModal() { ui.setDateModal.classList.add('hidden'); }

export function showClearAllModal() { ui.clearAllModal.classList.remove('hidden'); }
export function hideClearAllModal() { ui.clearAllModal.classList.add('hidden'); }