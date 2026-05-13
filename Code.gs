const APP_USERNAME = "admin";
const APP_PASSWORD = "12345";
const FINNHUB_API_KEY = "d821jfhr01qrojfdl720d821jfhr01qrojfdl72g";

function doGet(e) {
  return HtmlService.createTemplateFromFile('index')
    .evaluate()
    .setTitle('Tabler Fin - Personal Finance')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

function include(filename) {
  return HtmlService.createHtmlOutputFromFile(filename).getContent();
}

function setupDatabase() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  
  const sheetsDef = {
    "Categories": ["id", "name", "type"],
    "Transactions": ["id", "date", "category_id", "type", "amount", "description", "account_id"],
    "BankAccounts": ["id", "bank_name", "account_name", "account_number", "balance", "currency"],
    "Budgets": ["id", "category_id", "month", "limit_amount"],
    "Investments": ["id", "type", "symbol", "asset_name", "quantity", "buy_price", "current_price", "total_value"],
    "Settings": ["currency", "theme"]
  };

  let created = false;
  for (const [sheetName, headers] of Object.entries(sheetsDef)) {
    let sheet = ss.getSheetByName(sheetName);
    if (!sheet) {
      sheet = ss.insertSheet(sheetName);
      sheet.appendRow(headers);
      sheet.getRange(1, 1, 1, headers.length).setFontWeight("bold").setBackground("#f8f9fa");
      created = true;
    }
  }

  // Seed default data
  const catSheet = ss.getSheetByName("Categories");
  if (catSheet.getLastRow() <= 1) {
    const defaultCats = [
      [generateId(), "Gaji", "income"],
      [generateId(), "Makanan", "expense"],
      [generateId(), "Transportasi", "expense"],
      [generateId(), "Tagihan", "expense"],
      [generateId(), "Saham", "investment"]
    ];
    defaultCats.forEach(c => catSheet.appendRow(c));
  }

  return jsonResponse(true, "Database Setup Berhasil! Mode Personal (Single User).");
}

// ================= AUTH =================
function login(username, password) {
  if (username === APP_USERNAME && password === APP_PASSWORD) {
    return jsonResponse(true, "Login Berhasil");
  }
  return jsonResponse(false, "Username atau password salah!");
}

// ================= UTILITIES =================
function generateId() {
  return Utilities.getUuid();
}

function jsonResponse(success, message, data = null) {
  return { success, message, data };
}

function getSheetAsObjects(sheetName) {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(sheetName);
  if (!sheet || sheet.getLastRow() <= 1) return [];
  const data = sheet.getDataRange().getValues();
  const headers = data.shift();
  return data.map(row => {
    let obj = {};
    headers.forEach((header, index) => { obj[header] = row[index]; });
    return obj;
  });
}

function appendToSheet(sheetName, dataObj) {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(sheetName);
  const headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
  const row = headers.map(header => dataObj[header] !== undefined ? dataObj[header] : "");
  sheet.appendRow(row);
  return dataObj;
}

function updateSheetRow(sheetName, id, dataObj) {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(sheetName);
  const data = sheet.getDataRange().getValues();
  const headers = data[0];
  for (let i = 1; i < data.length; i++) {
    if (data[i][0] === id) {
      headers.forEach((header, colIndex) => {
        if (dataObj[header] !== undefined) {
          sheet.getRange(i + 1, colIndex + 1).setValue(dataObj[header]);
        }
      });
      return true;
    }
  }
  return false;
}

function deleteSheetRow(sheetName, id) {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(sheetName);
  const data = sheet.getDataRange().getValues();
  for (let i = 1; i < data.length; i++) {
    if (data[i][0] === id) {
      sheet.deleteRow(i + 1);
      return true;
    }
  }
  return false;
}

// ================= DASHBOARD =================
function getDashboardData() {
  try {
    const transactions = getSheetAsObjects("Transactions");
    const accounts = getSheetAsObjects("BankAccounts");
    const categories = getSheetAsObjects("Categories");
    const investments = getSheetAsObjects("Investments");
    
    let totalBalance = accounts.reduce((sum, acc) => sum + Number(acc.balance), 0);
    let totalInvestments = investments.reduce((sum, inv) => sum + Number(inv.total_value), 0);
    let totalIncome = 0;
    let totalExpense = 0;
    
    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();
    let categoryExpenses = {};

    transactions.forEach(t => {
      let tDate = new Date(t.date);
      if (tDate.getMonth() === currentMonth && tDate.getFullYear() === currentYear) {
        let amount = Number(t.amount);
        if (t.type === 'income') totalIncome += amount;
        if (t.type === 'expense') {
          totalExpense += amount;
          let cat = categories.find(c => c.id === t.category_id);
          let catName = cat ? cat.name : 'Lainnya';
          categoryExpenses[catName] = (categoryExpenses[catName] || 0) + amount;
        }
      }
    });

    return jsonResponse(true, "Data loaded", {
      totalBalance, totalIncome, totalExpense, totalInvestments,
      net: totalIncome - totalExpense,
      chartData: {
        labels: Object.keys(categoryExpenses),
        values: Object.values(categoryExpenses)
      }
    });
  } catch(e) { return jsonResponse(false, e.message); }
}

// ================= CATEGORIES =================
function getCategories() { return getSheetAsObjects("Categories"); }
function addCategory(name, type) {
  appendToSheet("Categories", { id: generateId(), name, type });
  return jsonResponse(true, "Kategori ditambahkan");
}
function deleteCategory(id) {
  deleteSheetRow("Categories", id);
  return jsonResponse(true, "Kategori dihapus");
}

// ================= BANK ACCOUNTS =================
function getBankAccounts() { return getSheetAsObjects("BankAccounts"); }
function addBankAccount(bank_name, account_name, account_number, balance, currency) {
  appendToSheet("BankAccounts", {
    id: generateId(), bank_name, account_name, account_number, balance: Number(balance), currency: currency || "IDR"
  });
  return jsonResponse(true, "Rekening ditambahkan");
}
function deleteBankAccount(id) {
  deleteSheetRow("BankAccounts", id);
  return jsonResponse(true, "Rekening dihapus");
}
function updateBalance(accountId, amount, isIncome) {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName("BankAccounts");
  const data = sheet.getDataRange().getValues();
  for(let i=1; i < data.length; i++){
    if(data[i][0] === accountId){
      let currentBalance = Number(data[i][4]);
      let newBalance = isIncome ? currentBalance + Number(amount) : currentBalance - Number(amount);
      sheet.getRange(i+1, 5).setValue(newBalance);
      return true;
    }
  }
  return false;
}

// ================= TRANSACTIONS =================
function getTransactions() {
  let trans = getSheetAsObjects("Transactions");
  let cats = getCategories();
  let accs = getBankAccounts();
  
  return trans.map(t => {
    let cat = cats.find(c => c.id === t.category_id);
    let acc = accs.find(a => a.id === t.account_id);
    t.category_name = cat ? cat.name : 'Terhapus';
    t.account_name = acc ? `${acc.bank_name} (${acc.account_name})` : 'Terhapus';
    return t;
  }).reverse(); 
}
function addTransaction(date, category_id, type, amount, description, account_id) {
  if(!updateBalance(account_id, amount, type === 'income')) {
    throw new Error("Rekening tidak ditemukan.");
  }
  appendToSheet("Transactions", {
    id: generateId(), date, category_id, type, amount: Number(amount), description, account_id
  });
  return jsonResponse(true, "Transaksi berhasil dicatat");
}
function deleteTransaction(id) {
  // Catatan: Hapus transaksi ini tidak otomatis mengembalikan saldo (bisa dikembangkan lebih lanjut)
  deleteSheetRow("Transactions", id);
  return jsonResponse(true, "Transaksi dihapus");
}

// ================= BUDGETS =================
function getBudgets() {
  const budgets = getSheetAsObjects("Budgets");
  const categories = getCategories();
  const transactions = getSheetAsObjects("Transactions").filter(t => t.type === 'expense');
  
  return budgets.map(b => {
    let cat = categories.find(c => c.id === b.category_id);
    b.category_name = cat ? cat.name : 'Unknown';
    let spent = 0;
    transactions.forEach(t => {
      if(t.category_id === b.category_id && t.date.startsWith(b.month)) spent += Number(t.amount);
    });
    b.spent = spent;
    b.remaining = Number(b.limit_amount) - spent;
    b.percentage = Math.min(Math.round((spent / Number(b.limit_amount)) * 100), 100);
    return b;
  });
}
function setBudget(category_id, month, limit_amount) {
  const budgets = getSheetAsObjects("Budgets");
  let existing = budgets.find(b => b.category_id === category_id && b.month === month);
  if (existing) updateSheetRow("Budgets", existing.id, { limit_amount: limit_amount });
  else appendToSheet("Budgets", { id: generateId(), category_id, month, limit_amount });
  return jsonResponse(true, "Budget berhasil diset");
}
function deleteBudget(id) {
  deleteSheetRow("Budgets", id);
  return jsonResponse(true, "Budget dihapus");
}

// ================= INVESTMENTS & FINNHUB API =================
function getInvestments() { return getSheetAsObjects("Investments"); }

function addInvestment(type, symbol, asset_name, quantity, buy_price) {
  let q = Number(quantity);
  let p = Number(buy_price);
  appendToSheet("Investments", {
    id: generateId(), type, symbol: symbol.toUpperCase(), asset_name, quantity: q, buy_price: p, current_price: p, total_value: q * p
  });
  return jsonResponse(true, "Aset ditambahkan");
}

function getFinnhubPrice(symbol) {
  try {
    const url = `https://finnhub.io/api/v1/quote?symbol=${symbol.toUpperCase()}&token=${FINNHUB_API_KEY}`;
    const response = UrlFetchApp.fetch(url);
    const data = JSON.parse(response.getContentText());
    if (data && data.c && data.c > 0) return data.c;
    return null;
  } catch(e) { return null; }
}

function updateAllInvestmentPrices() {
  const invSheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName("Investments");
  if (!invSheet || invSheet.getLastRow() <= 1) return jsonResponse(false, "Tidak ada investasi");
  
  const data = invSheet.getDataRange().getValues();
  let updatedCount = 0;
  
  for(let i = 1; i < data.length; i++) {
    let symbol = data[i][2];
    let qty = Number(data[i][4]);
    let type = data[i][1];
    
    // Hanya cek saham & crypto dengan Finnhub (jika simbol valid)
    if(type !== 'reksadana') {
      let currentPrice = getFinnhubPrice(symbol);
      if(currentPrice) {
        invSheet.getRange(i+1, 7).setValue(currentPrice); // set current_price
        invSheet.getRange(i+1, 8).setValue(currentPrice * qty); // set total_value
        updatedCount++;
        Utilities.sleep(200); // Mencegah hit limit API Finnhub
      }
    }
  }
  return jsonResponse(true, `${updatedCount} aset berhasil diperbarui harganya.`);
}