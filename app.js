// Transaction storage
let transactions = [
  {date: 'Mar 31', description: 'Payroll deposit', category: 'Income', amount: 4650000, type: 'Income'},
  {date: 'Mar 30', description: 'Office rent', category: 'Rent', amount: 1910000, type: 'Expense'},
  {date: 'Mar 28', description: 'Amazon purchase', category: 'Shopping', amount: 14330, type: 'Expense'},
  {date: 'Mar 25', description: 'Utilities', category: 'Utilities', amount: 22270, type: 'Expense'},
  {date: 'Mar 22', description: 'Freelance payout', category: 'Income', amount: 149400, type: 'Income'},
];

// Application state
let currentRole = 'admin'; // 'admin' or 'viewer'
let currentFilters = {
  search: '',
  category: '',
  type: '',
  sortBy: 'date-desc'
};

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
  // Set initial role
  document.getElementById('roleSelect').value = currentRole;
  updateRoleUI();
  
  // Initialize tables and insights
  renderOverviewTable();
  renderTransactionTable();
  calculateInsights();
  
  // Initialize charts
  initializeCharts();
});

function initializeCharts() {
  if (typeof Chart === 'undefined') {
    document.body.innerHTML = '<div style="padding:50px; color:#fff; background:#0f172a; font-family:Inter, sans-serif; text-align:center;">Error: Chart.js is not loaded.<br/>Use a local server (e.g., python -m http.server) or allow network access.</div>';
    console.error('Chart.js not loaded');
    return;
  }

  const revenueCanvas = document.getElementById('revenueChart');
  const categoryCanvas = document.getElementById('categoryChart');
  if (!revenueCanvas || !categoryCanvas) {
    console.error('Canvas elements not found');
    return;
  }

  try {
    const revenueCtx = revenueCanvas.getContext('2d');
    const categoryCtx = categoryCanvas.getContext('2d');

    new Chart(revenueCtx, {
      type: 'line',
      data: {
        labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul'],
        datasets: [
          {
            label: 'Revenue',
            data: [900000, 1060000, 1120000, 1200000, 1340000, 1290000, 1425000],
            borderColor: '#34d399',
            backgroundColor: 'rgba(52,211,153,0.2)',
            tension: 0.35,
            fill: true,
            pointRadius: 3,
          },
          {
            label: 'Expenses',
            data: [647000, 689000, 656000, 672000, 813000, 714000, 780000],
            borderColor: '#f97316',
            backgroundColor: 'rgba(249,115,22,0.2)',
            tension: 0.35,
            fill: true,
            pointRadius: 3,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            labels: {color: '#cbd5e1'},
          },
        },
        scales: {
          x: {ticks: {color: '#cbd5e1'}, grid: {color: 'rgba(203,213,225,0.16)'}},
          y: {ticks: {color: '#cbd5e1'}, grid: {color: 'rgba(203,213,225,0.16)'}},
        },
      },
    });

    new Chart(categoryCtx, {
      type: 'doughnut',
      data: {
        labels: ['Rent', 'Food', 'Utilities', 'Transport', 'Others'],
        datasets: [
          {
            data: [28, 20, 15, 12, 25],
            backgroundColor: ['#6366f1', '#22d3ee', '#fbbf24', '#fb7185', '#a855f7'],
            borderWidth: 0,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'bottom',
            labels: {color: '#cbd5e1'},
          },
        },
      },
    });

  } catch (error) {
    console.error('Finance dashboard app init failed', error);
  }
}

// Role management
function changeRole(role) {
  currentRole = role;
  updateRoleUI();
}

function updateRoleUI() {
  const addBtn = document.getElementById('addTxnBtn');
  const actionBtns = document.querySelectorAll('.action-btn');
  
  if (currentRole === 'viewer') {
    // Hide admin features
    addBtn.style.display = 'none';
    actionBtns.forEach(btn => btn.style.display = 'none');
  } else {
    // Show admin features
    addBtn.style.display = 'inline-block';
    actionBtns.forEach(btn => btn.style.display = 'inline-block');
  }
}

// Tab switching functionality
function switchTab(event, tabName) {
  event.preventDefault();
  
  // Hide all tab contents
  const tabContents = document.querySelectorAll('.tab-content');
  tabContents.forEach(tab => tab.classList.remove('active'));
  
  // Remove active class from all nav links
  const navLinks = document.querySelectorAll('.nav-link');
  navLinks.forEach(link => link.classList.remove('active'));
  
  // Show selected tab
  const selectedTab = document.getElementById(tabName);
  if (selectedTab) {
    selectedTab.classList.add('active');
    if (tabName === 'transactions') {
      renderTransactionTable();
    }
  }
  
  // Add active class to clicked nav link
  event.target.classList.add('active');
}

// Filtering and sorting
function filterTransactions() {
  currentFilters.search = document.getElementById('searchInput').value.toLowerCase();
  currentFilters.category = document.getElementById('categoryFilter').value;
  currentFilters.type = document.getElementById('typeFilter').value;
  currentFilters.sortBy = document.getElementById('sortFilter').value;
  
  renderTransactionTable();
}

function sortTransactions(field) {
  const sortOptions = {
    'date': 'date-desc',
    'description': 'description-asc',
    'category': 'category-asc',
    'amount': 'amount-desc'
  };
  
  currentFilters.sortBy = sortOptions[field];
  document.getElementById('sortFilter').value = currentFilters.sortBy;
  renderTransactionTable();
}

// Render transaction table with filters
function renderTransactionTable() {
  const tableBody = document.getElementById('transactionsTableBody');
  if (!tableBody) return;
  
  // Apply filters
  let filteredTransactions = transactions.filter(txn => {
    const matchesSearch = !currentFilters.search || 
      txn.description.toLowerCase().includes(currentFilters.search) ||
      txn.category.toLowerCase().includes(currentFilters.search);
    
    const matchesCategory = !currentFilters.category || txn.category === currentFilters.category;
    const matchesType = !currentFilters.type || txn.type === currentFilters.type;
    
    return matchesSearch && matchesCategory && matchesType;
  });
  
  // Apply sorting
  filteredTransactions.sort((a, b) => {
    switch (currentFilters.sortBy) {
      case 'date-asc':
        return new Date(a.date) - new Date(b.date);
      case 'date-desc':
        return new Date(b.date) - new Date(a.date);
      case 'amount-asc':
        return a.amount - b.amount;
      case 'amount-desc':
        return b.amount - a.amount;
      case 'description-asc':
        return a.description.localeCompare(b.description);
      case 'category-asc':
        return a.category.localeCompare(b.category);
      default:
        return 0;
    }
  });
  
  tableBody.innerHTML = '';
  
  if (filteredTransactions.length === 0) {
    tableBody.innerHTML = '<tr><td colspan="5" style="text-align:center; padding:40px; color:var(--text-2);">No transactions found matching your filters.</td></tr>';
    return;
  }
  
  filteredTransactions.forEach((txn, index) => {
    const isIncome = txn.type === 'Income';
    const amountClass = isIncome ? 'positive' : 'negative';
    const amountSign = isIncome ? '+' : '-';
    const amountDisplay = amountSign + '₹' + txn.amount.toLocaleString('en-IN');
    
    const row = document.createElement('tr');
    row.style.cssText = 'border-bottom:1px solid rgba(148,163,184,.15);';
    row.innerHTML = `
      <td style="padding:12px;">${txn.date}</td>
      <td style="padding:12px;">${txn.description}</td>
      <td style="padding:12px;">${txn.category}</td>
      <td style="padding:12px; color:${isIncome ? '#22c55e' : '#ef4444'}; font-weight:600;">${amountDisplay}</td>
      <td style="padding:12px;">
        ${currentRole === 'admin' ? `<button class="action-btn" onclick="editTransaction(${transactions.indexOf(txn)})">Edit</button>` : ''}
      </td>
    `;
    tableBody.appendChild(row);
  });
}

// Update overview table
function renderOverviewTable() {
  const overviewBody = document.querySelector('#overview .table-card tbody');
  if (!overviewBody) return;
  
  overviewBody.innerHTML = '';
  
  const recentTxns = transactions.slice(0, 5);
  recentTxns.forEach((txn, index) => {
    const isIncome = txn.type === 'Income';
    const amountClass = isIncome ? 'positive' : 'negative';
    const amountSign = isIncome ? '+' : '-';
    const amountDisplay = amountSign + '₹' + txn.amount.toLocaleString('en-IN');
    
    const row = document.createElement('tr');
    row.innerHTML = `
      <td style="padding:10px 8px;">${txn.date}</td>
      <td style="padding:10px 8px;">${txn.description}</td>
      <td style="padding:10px 8px;">${txn.category}</td>
      <td style="padding:10px 8px; color:${isIncome ? '#22c55e' : '#ef4444'}; font-weight:600;">${amountDisplay}</td>
      <td style="padding:10px 8px;">
        ${currentRole === 'admin' ? `<button class="action-btn" onclick="deleteTransaction(${transactions.indexOf(txn)})">Delete</button>` : ''}
      </td>
    `;
    overviewBody.appendChild(row);
  });
}

// Calculate insights
function calculateInsights() {
  if (transactions.length === 0) return;
  
  // Highest spending category
  const expenseCategories = {};
  transactions.filter(t => t.type === 'Expense').forEach(t => {
    expenseCategories[t.category] = (expenseCategories[t.category] || 0) + t.amount;
  });
  
  const highestCategory = Object.keys(expenseCategories).reduce((a, b) => 
    expenseCategories[a] > expenseCategories[b] ? a : b, '');
  
  document.getElementById('highestCategory').textContent = highestCategory || 'None';
  
  // Monthly comparison (simulated)
  document.getElementById('monthlyComparison').textContent = '+8.1%';
  
  // Savings rate
  const totalIncome = transactions.filter(t => t.type === 'Income').reduce((sum, t) => sum + t.amount, 0);
  const totalExpenses = transactions.filter(t => t.type === 'Expense').reduce((sum, t) => sum + t.amount, 0);
  const savingsRate = totalIncome > 0 ? Math.round(((totalIncome - totalExpenses) / totalIncome) * 100) : 0;
  
  document.getElementById('savingsRate').textContent = savingsRate + '%';
  
  // Average transaction
  const avgAmount = Math.round(transactions.reduce((sum, t) => sum + t.amount, 0) / transactions.length);
  document.getElementById('avgTransaction').textContent = '₹' + avgAmount.toLocaleString('en-IN');
  
  // Update observations
  document.getElementById('observation1').textContent = `Your income has increased by 8.1% compared to last month`;
  document.getElementById('observation2').textContent = `${highestCategory} is your highest expense category at ₹${expenseCategories[highestCategory]?.toLocaleString('en-IN') || 0}`;
  document.getElementById('observation3').textContent = `You're saving ${savingsRate}% of your income`;
  document.getElementById('observation4').textContent = `Most transactions are in the ₹${Math.min(...transactions.map(t => t.amount)).toLocaleString('en-IN')}-₹${Math.max(...transactions.map(t => t.amount)).toLocaleString('en-IN')} range`;
}

// Modal functions
function openAddTransaction() {
  if (currentRole !== 'admin') {
    alert('You need admin privileges to add transactions.');
    return;
  }
  document.getElementById('transactionModal').classList.add('open');
  // Set default date to today
  const today = new Date().toISOString().split('T')[0];
  document.getElementById('txnDate').value = today;
}

function closeAddTransaction() {
  document.getElementById('transactionModal').classList.remove('open');
  document.querySelector('form').reset();
  // Set default date to today
  const today = new Date().toISOString().split('T')[0];
  document.getElementById('txnDate').value = today;
}

function saveTransaction(event) {
  event.preventDefault();
  
  const dateInput = document.getElementById('txnDate').value;
  const desc = document.getElementById('txnDesc').value;
  const category = document.getElementById('txnCategory').value;
  const amount = parseInt(document.getElementById('txnAmount').value);
  const type = document.getElementById('txnType').value;
  
  if (dateInput && desc && category !== 'Select Category' && amount && type) {
    // Format date to match existing format (Mon DD)
    const dateObj = new Date(dateInput);
    const formattedDate = dateObj.toLocaleDateString('en-US', {month: 'short', day: '2-digit'}).replace(' ', ' ');
    
    const newTransaction = {
      date: formattedDate,
      description: desc,
      category: category,
      amount: amount,
      type: type
    };
    
    transactions.unshift(newTransaction);
    alert('✅ Transaction Added Successfully!\n\nDate: ' + formattedDate + '\nDescription: ' + desc + '\nAmount: ₹' + amount.toLocaleString('en-IN'));
    closeAddTransaction();
    
    // Update UI
    renderOverviewTable();
    renderTransactionTable();
    calculateInsights();
  } else {
    alert('⚠️ Please fill all fields correctly');
  }
}

// Button handlers
function exportData() {
  const csvContent = 'Date,Description,Category,Amount,Type\n' + 
    transactions.map(t => `${t.date},"${t.description}",${t.category},₹${t.amount.toLocaleString('en-IN')},${t.type}`).join('\n');
  
  const blob = new Blob([csvContent], { type: 'text/csv' });
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'finance_dashboard_export.csv';
  a.click();
  window.URL.revokeObjectURL(url);
  
  alert('📥 Data exported to CSV successfully!');
}

function viewBalance() {
  alert('💰 Total Balance Details\n\nAccount 1: ₹26,91,000\nAccount 2: ₹20,75,000\nCash: ₹8,34,000\n\nTotal: ₹56,00,000');
}

function viewIncome() {
  alert('📈 Income Sources\n\n- Payroll: ₹8,30,000\n- Freelance: ₹2,07,500\n- Dividends: ₹1,46,000\n\nTotal: ₹11,85,000');
}

function viewExpenses() {
  alert('📊 Expense Analysis\n\n- Rent: 26%\n- Food: 18%\n- Utilities: 14%\n- Others: 42%');
}

function editGoal() {
  const newGoal = prompt('Enter new savings goal (%):', '40');
  if (newGoal) {
    alert('✅ Goal updated to ' + newGoal + '%');
  }
}

function editTransaction(index) {
  if (currentRole !== 'admin') {
    alert('You need admin privileges to edit transactions.');
    return;
  }
  
  const txn = transactions[index];
  alert('✏️ Edit Transaction\n\nDescription: ' + txn.description + '\nAmount: ₹' + txn.amount.toLocaleString('en-IN') + '\n\nEdit form would open here in a full app.');
}

function deleteTransaction(index) {
  if (currentRole !== 'admin') {
    alert('You need admin privileges to delete transactions.');
    return;
  }
  
  const txn = transactions[index];
  if (confirm('Delete transaction: ' + txn.description + '?')) {
    transactions.splice(index, 1);
    alert('✅ Transaction deleted');
    renderOverviewTable();
    renderTransactionTable();
    calculateInsights();
  }
}


