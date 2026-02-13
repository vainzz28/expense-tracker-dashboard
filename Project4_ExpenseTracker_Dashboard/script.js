let transactions = JSON.parse(localStorage.getItem("transactions")) || [];

let categoryChart;
let incomeExpenseChart;

function saveData() {
  localStorage.setItem("transactions", JSON.stringify(transactions));
}

function addTransaction() {
  const title = document.getElementById("title").value.trim();
  const amount = parseFloat(document.getElementById("amount").value);
  const type = document.getElementById("type").value;
  const category = document.getElementById("category").value;

  if (!title || isNaN(amount) || amount <= 0) {
    alert("Please enter valid title and amount");
    return;
  }

  const transaction = {
    id: Date.now(),
    title,
    amount,
    type,
    category,
    date: new Date().toLocaleString()
  };

  transactions.push(transaction);
  saveData();

  document.getElementById("title").value = "";
  document.getElementById("amount").value = "";

  renderDashboard();
}

function deleteTransaction(id) {
  transactions = transactions.filter(t => t.id !== id);
  saveData();
  renderDashboard();
}

function calculateTotals() {
  let income = 0;
  let expense = 0;

  transactions.forEach(t => {
    if (t.type === "income") income += t.amount;
    else expense += t.amount;
  });

  return { income, expense, balance: income - expense };
}

function renderTable() {
  const table = document.getElementById("transactionTable");
  table.innerHTML = "";

  transactions.slice().reverse().forEach(t => {
    const row = document.createElement("tr");

    row.innerHTML = `
      <td>${t.title}</td>
      <td>${t.type}</td>
      <td>${t.category}</td>
      <td>₹${t.amount}</td>
      <td>${t.date}</td>
      <td><button class="danger" onclick="deleteTransaction(${t.id})">Delete</button></td>
    `;

    table.appendChild(row);
  });
}

function renderSummary() {
  const totals = calculateTotals();
  document.getElementById("incomeTotal").innerText = "₹" + totals.income.toFixed(2);
  document.getElementById("expenseTotal").innerText = "₹" + totals.expense.toFixed(2);
  document.getElementById("balanceTotal").innerText = "₹" + totals.balance.toFixed(2);

  if (totals.balance < 0) {
    document.getElementById("balanceTotal").style.color = "#ef4444";
  } else {
    document.getElementById("balanceTotal").style.color = "#22c55e";
  }
}

function renderCharts() {
  const expenseByCategory = {};

  transactions.forEach(t => {
    if (t.type === "expense") {
      expenseByCategory[t.category] = (expenseByCategory[t.category] || 0) + t.amount;
    }
  });

  const totals = calculateTotals();

  const categoryLabels = Object.keys(expenseByCategory);
  const categoryData = Object.values(expenseByCategory);

  if (categoryChart) categoryChart.destroy();
  if (incomeExpenseChart) incomeExpenseChart.destroy();

  const ctx1 = document.getElementById("categoryChart");
  categoryChart = new Chart(ctx1, {
    type: "pie",
    data: {
      labels: categoryLabels,
      datasets: [{
        data: categoryData
      }]
    }
  });

  const ctx2 = document.getElementById("incomeExpenseChart");
  incomeExpenseChart = new Chart(ctx2, {
    type: "bar",
    data: {
      labels: ["Income", "Expense"],
      datasets: [{
        data: [totals.income, totals.expense]
      }]
    }
  });
}

function exportCSV() {
  if (transactions.length === 0) {
    alert("No data to export!");
    return;
  }

  let csv = "Title,Type,Category,Amount,Date\n";

  transactions.forEach(t => {
    csv += `${t.title},${t.type},${t.category},${t.amount},${t.date}\n`;
  });

  const blob = new Blob([csv], { type: "text/csv" });
  const url = window.URL.createObjectURL(blob);

  const a = document.createElement("a");
  a.href = url;
  a.download = "transactions.csv";
  a.click();
}

function clearAll() {
  if (confirm("Are you sure you want to delete all transactions?")) {
    transactions = [];
    saveData();
    renderDashboard();
  }
}

function renderDashboard() {
  renderSummary();
  renderTable();
  renderCharts();
}

renderDashboard();