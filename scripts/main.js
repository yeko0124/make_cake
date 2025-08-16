// scripts/main.js
const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');

let mainWindow; // 전역으로 선언

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 500,
    height: 500,
    resizable: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true
    }
  });

  mainWindow.loadFile(path.join(__dirname, '../pages/intro.html')); // 최초 로딩
}

app.whenReady().then(() => {
  createWindow();

  // 페이지 변경 요청 수신
  ipcMain.on('open-page', (event, pageName) => {
    const target = path.join(__dirname, `../pages/${pageName}.html`);
    mainWindow.loadFile(target);
  });
});
