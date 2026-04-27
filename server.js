const express = require('express');
const { google } = require('googleapis');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Авторизация через сервисный аккаунт
const auth = new google.auth.GoogleAuth({
  keyFile: 'credentials.json',
  scopes: ['https://www.googleapis.com/auth/spreadsheets']
});
const sheets = google.sheets({ version: 'v4', auth });

// ЗАМЕНИТЕ на ID вашей Google Таблицы (где листы Склад, Паллеты, Архив, Users)
const SPREADSHEET_ID = '1aX-DDruaWtxI5M0dZ5NGY1lOMrl-oyeQj-e4M4k7Drg'; // <-- ваш ID

// Раздача статических файлов (интерфейс)
app.use(express.static(path.join(__dirname, 'public')));

// API для получения данных
app.get('/api/stock', async (req, res) => {
  try {
    const response = await sheets.spreadsheets.values.get({
      spreadsheetId: SPREADSHEET_ID,
      range: 'Склад!A2:M'
    });
    const rows = response.data.values || [];
    const data = rows.map(row => ({
      короб: row[1] || '',
      sscc: row[2] || '',
      wb: row[3] || '',
      город: row[4] || '',
      артикул: row[5] || '',
      цвет: row[6] || '',
      размер: row[7] || '',
      количество: row[8] || '',
      ужеСканировано: row[9] === 'YES',
      сотрудник: row[10] || '',
      паллет: row[12] || ''
    }));
    res.json(data);
  } catch (err) {
    res.status(500).send(err.message);
  }
});

app.get('/api/pallets', async (req, res) => {
  try {
    const response = await sheets.spreadsheets.values.get({
      spreadsheetId: SPREADSHEET_ID,
      range: 'Паллеты!A2:F'
    });
    const rows = response.data.values || [];
    const data = rows.map(row => ({
      code: row[0] || '',
      city: row[1] || '',
      maxBoxes: Number(row[2]) || 0,
      scanned: Number(row[3]) || 0,
      status: row[4] || 'Активна'
    }));
    res.json(data);
  } catch (err) {
    res.status(500).send(err.message);
  }
});

app.get('/api/archive', async (req, res) => {
  try {
    const response = await sheets.spreadsheets.values.get({
      spreadsheetId: SPREADSHEET_ID,
      range: 'Архив!A2:L'
    });
    res.json(response.data.values || []);
  } catch (err) {
    res.status(500).send(err.message);
  }
});

app.get('/api/users', async (req, res) => {
  try {
    const response = await sheets.spreadsheets.values.get({
      spreadsheetId: SPREADSHEET_ID,
      range: 'Users!A2:D'
    });
    const rows = response.data.values || [];
    const data = rows.map(row => ({
      login: row[0] || '',
      password: '••••••',
      name: row[2] || '',
      role: row[3] || 'user'
    }));
    res.json(data);
  } catch (err) {
    res.status(500).send(err.message);
  }
});

// Все остальные запросы – отдаём интерфейс
// Отдаём index.html для всех не-API запросов
app.use((req, res, next) => {
  if (req.path.startsWith('/api')) {
    next(); // пропускаем API
  } else {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
  }
});

app.listen(PORT, () => console.log(`Сервер запущен на порту ${PORT}`));