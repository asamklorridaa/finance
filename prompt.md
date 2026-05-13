ikuti contoh dua file itu, ikuti prompt ini
🚀 FINAL MASTER PROMPT — PERSONAL FINANCE & INVESTMENT DASHBOARD
(GOOGLE APPS SCRIPT + GOOGLE SHEETS + TABLER UI)

Buatkan aplikasi web Personal Finance & Budgeting Dashboard profesional berbasis:

- Google Apps Script (Backend)
- Google Spreadsheet sebagai database
- HTML + CSS + Vanilla JavaScript
- UI modern seperti SaaS dashboard
- Design style mirip:
  https://tabler.io/admin-template/preview

Aplikasi ini digunakan hanya untuk 1 pemilik/admin pribadi (single user personal finance app), bukan multi-user.

==================================================
🎯 TUJUAN APLIKASI
==================================================

Aplikasi digunakan untuk:

- mencatat pemasukan
- mencatat pengeluaran
- mengelola budgeting
- mengelola rekening bank/e-wallet
- mengelola investasi saham/crypto/reksadana
- melihat statistik finansial
- membuat laporan keuangan
- tracking profit/loss investasi

Semua data harus otomatis tersimpan di Google Spreadsheet.

==================================================
⚠️ PENTING — SINGLE USER ONLY
==================================================

Karena aplikasi hanya digunakan pribadi:

❌ JANGAN gunakan:
- user_id
- multi user
- register
- role
- tenant
- tabel users
- firebase auth
- database selain spreadsheet

Gunakan login sederhana hardcoded:

```javascript
const APP_USERNAME = "admin";
const APP_PASSWORD = "12345";
==================================================
📈 API INVESTASI REALTIME
Gunakan API Finnhub berikut untuk harga realtime saham/crypto:

const FINNHUB_API_KEY = "d820v61r01qrojfdivhgd820v61r01qrojfdivi0";
Gunakan endpoint:

https://finnhub.io/api/v1/quote?symbol=AAPL&token=API_KEY
Gunakan:

UrlFetchApp.fetch()
Field harga realtime:

data.c
Buat function:

getFinnhubPrice(symbol)
updateAllInvestmentPrices()
Saat refresh:

current_price otomatis update
total_value otomatis update
profit/loss otomatis dihitung
Tambahkan:

tombol refresh harga investasi
optional auto refresh via Apps Script Trigger
Tambahkan penjelasan:

API gratis memiliki limit request
Apps Script tidak cocok untuk realtime tick-by-tick
==================================================
📊 DATABASE (GOOGLE SHEETS)
Buat otomatis sheet berikut jika belum ada:

Categories
| id | name | type |
type:

income
expense
investment
Transactions
| id | date | category_id | type | amount | description | account_id |
BankAccounts
| id | bank_name | account_name | account_number | balance | currency |
Budgets
| id | category_id | month | limit_amount |
Investments
| id | type | symbol | asset_name | quantity | buy_price | current_price | total_value |
Settings
| currency | theme |

==================================================
🧭 FITUR APLIKASI
DASHBOARD
Gunakan desain modern seperti Tabler Admin.
Tampilkan:

total saldo seluruh rekening
total pemasukan
total pengeluaran
saldo akhir
total nilai investasi
profit/loss investasi
budget progress
kategori pengeluaran terbesar
grafik pemasukan vs pengeluaran
grafik pengeluaran kategori
Gunakan:

Chart.js
analytics cards modern
responsive layout
KATEGORI
CRUD kategori:

tambah
edit
hapus
Kategori:

income
expense
investment
REKENING BANK / E-WALLET
Fitur:

tambah rekening
edit rekening
hapus rekening
Field:

nama bank
nama akun
nomor rekening
saldo awal
mata uang
Saldo otomatis berubah berdasarkan transaksi.
TRANSAKSI PEMASUKAN
Form:

tanggal
kategori
rekening
nominal
deskripsi
TRANSAKSI PENGELUARAN
Form:

tanggal
kategori
rekening
nominal
deskripsi
BUDGETING
Fitur:

menentukan limit bulanan
progress penggunaan budget
sisa budget
warning jika >80%
alert jika over budget
INVESTMENT TRACKER
Support:

saham
crypto
reksadana
Field:

symbol
asset_name
quantity
buy_price
current_price
total_value
profit_loss
LAPORAN KEUANGAN
Filter:

tanggal
kategori
tipe transaksi
Tampilkan:

tabel transaksi
total income
total expense
saldo akhir
Optional:

export CSV
export PDF
STATISTIK & PERSENTASE
Tampilkan:

persentase pengeluaran per kategori
persentase income vs expense
komposisi investasi
penggunaan budget
Gunakan:

pie chart
donut chart
bar chart
==================================================
⚙️ BACKEND — Code.gs
Harus mencakup:
CORE

doGet()
include(filename)
setupDatabase()
AUTH

login()
TRANSACTIONS

addTransaction()
getTransactions()
deleteTransaction()
CATEGORIES

addCategory()
getCategories()
deleteCategory()
BANK ACCOUNTS

addBankAccount()
getBankAccounts()
deleteBankAccount()
updateBalance()
BUDGET

setBudget()
getBudgets()
deleteBudget()
INVESTMENTS

addInvestment()
getInvestments()
getFinnhubPrice()
updateAllInvestmentPrices()
UTILITIES

generateId()
jsonResponse()
getSheetAsObjects()
appendToSheet()
updateSheetRow()
deleteSheetRow()
==================================================
🌐 FRONTEND — HTML FILES
WAJIB buat file berikut:

Code.gs
index.html
style.html
script.html
⚠️ Semua file harus benar-benar dibuat lengkap.
⚠️ Jangan ada placeholder kosong.
==================================================
🔥 INDEX.HTML
Gunakan:

function doGet() {
  return HtmlService
    .createTemplateFromFile('index')
    .evaluate()
    .setTitle('Personal Finance Dashboard');
}
Dan helper:

function include(filename) {
  return HtmlService
    .createHtmlOutputFromFile(filename)
    .getContent();
}
index.html harus:

memanggil style.html
memanggil script.html
memanggil login.html
memanggil dashboard.html
==================================================
🎨 DESIGN UI
UI harus:

clean
modern
elegan
responsive
professional SaaS dashboard style
sidebar modern
analytics cards modern
dark/light mode optional
mobile friendly
Gunakan:

Tabler CSS
Bootstrap Icons optional
Chart.js
==================================================
📱 HALAMAN SPA
Gunakan konsep SPA sederhana.
Menu sidebar:

Dashboard
Transactions
Categories
Bank Accounts
Budgeting
Investments
Reports
Settings
Gunakan:

Vanilla JavaScript
google.script.run
==================================================
📦 OUTPUT YANG DIMINTA
Berikan FULL CODE:

Code.gs lengkap
index.html lengkap
style.html lengkap
script.html lengkap
Pastikan:

siap copy-paste ke Apps Script
langsung bisa deploy
tidak error
semua function terhubung
semua data sinkron ke spreadsheet
struktur modular dan rapi
==================================================
🚀 DEPLOYMENT
Tambahkan panduan:

cara membuat Spreadsheet
cara membuka Apps Script
cara membuat file HTML
cara deploy sebagai Web App
setting:
Execute as: Me
Who has access: Anyone
==================================================
⚠️ FINAL REQUIREMENTS
Jangan gunakan Firebase
Jangan gunakan database external
Jangan gunakan React/Vue
Jangan gunakan framework backend lain
Semua berjalan full di Google Apps Script
Fokus pada aplikasi finance pribadi profesional modern seperti SaaS fintech dashboard
Semua fitur harus benar-benar berfungsi
Jangan menghasilkan placeholder kosong
Kode harus modular, rapi, dan production-like