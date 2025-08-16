// scripts/preload.js
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  openPage: (pageName) => ipcRenderer.send('open-page', pageName)
});
