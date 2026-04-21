const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('api', {
  windowMinimize: () => ipcRenderer.invoke('window-minimize'),
  windowMaximize: () => ipcRenderer.invoke('window-maximize'),
  windowClose: () => ipcRenderer.invoke('window-close'),
  checkFirstRun: () => ipcRenderer.invoke('check-first-run'),
  setMasterPassword: (password) => ipcRenderer.invoke('set-master-password', password),
  unlock: (password) => ipcRenderer.invoke('unlock', password),
  getEntries: () => ipcRenderer.invoke('get-entries'),
  saveEntries: (entries) => ipcRenderer.invoke('save-entries', entries),
  copyToClipboard: (text) => ipcRenderer.invoke('copy-to-clipboard', text),
  exportData: (format) => ipcRenderer.invoke('export-data', format),
  importData: (data, format) => ipcRenderer.invoke('import-data', data, format)
});
