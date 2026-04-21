const { app, BrowserWindow, ipcMain, clipboard, globalShortcut } = require('electron');
const path = require('path');
const Crypto = require('./crypto');
const Storage = require('./storage');

let mainWindow;
let storage;
let crypto;
let isUnlocked = false;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 900,
    height: 650,
    minWidth: 700,
    minHeight: 500,
    titleBarStyle: 'hidden',
    frame: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  if (process.env.NODE_ENV === 'development') {
    mainWindow.loadURL('http://localhost:5173');
    mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(path.join(__dirname, '../../dist/index.html'));
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

app.whenReady().then(() => {
  const dataPath = path.join(app.getPath('userData'), 'data.json');
  crypto = new Crypto();
  storage = new Storage(dataPath, crypto);

  createWindow();

  globalShortcut.register('Alt+Shift+P', () => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.focus();
    }
  });

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  globalShortcut.unregisterAll();
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

ipcMain.handle('window-minimize', () => {
  mainWindow.minimize();
});

ipcMain.handle('window-maximize', () => {
  if (mainWindow.isMaximized()) {
    mainWindow.unmaximize();
  } else {
    mainWindow.maximize();
  }
});

ipcMain.handle('window-close', () => {
  mainWindow.close();
});

ipcMain.handle('check-first-run', () => {
  return !storage.exists();
});

ipcMain.handle('set-master-password', async (event, password) => {
  const result = await crypto.initFromNewPassword(password);
  storage.saveMasterKey(result.salt, result.masterKeyHash);
  isUnlocked = true;
  return true;
});

ipcMain.handle('unlock', async (event, password) => {
  const { salt, masterKeyHash } = storage.loadMasterKey();
  const isValid = await crypto.initFromExistingPassword(password, salt, masterKeyHash);
  if (isValid) {
    isUnlocked = true;
    return true;
  }
  return false;
});

ipcMain.handle('get-entries', () => {
  if (!isUnlocked) return [];
  return storage.loadEntries();
});

ipcMain.handle('save-entries', (event, entries) => {
  if (!isUnlocked) return false;
  storage.saveEntries(entries);
  return true;
});

ipcMain.handle('copy-to-clipboard', (event, text) => {
  clipboard.writeText(text);
  setTimeout(() => {
    if (clipboard.readText() === text) {
      clipboard.clear();
    }
  }, 12000);
  return true;
});

ipcMain.handle('export-data', async (event, format) => {
  if (!isUnlocked) return null;
  const entries = storage.loadEntries();
  
  if (format === 'json') {
    return JSON.stringify(entries, null, 2);
  } else if (format === 'csv') {
    const header = 'website,username,password,tags,notes\n';
    const rows = entries.map(e => {
      return `"${e.website}","${e.username}","${e.password}","${(e.tags || []).join(';')}","${e.notes || ''}"`;
    }).join('\n');
    return header + rows;
  }
  return null;
});

ipcMain.handle('import-data', async (event, data, format) => {
  if (!isUnlocked) return false;
  
  let entries;
  if (format === 'json') {
    entries = JSON.parse(data);
  } else if (format === 'csv') {
    const lines = data.split('\n').filter(l => l.trim());
    lines.shift();
    entries = lines.map(line => {
      const matches = line.match(/"([^"]*)"/g);
      if (!matches || matches.length < 5) return null;
      return {
        id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
        website: matches[0].replace(/"/g, ''),
        username: matches[1].replace(/"/g, ''),
        password: matches[2].replace(/"/g, ''),
        tags: matches[3].replace(/"/g, '').split(';').filter(t => t),
        notes: matches[4].replace(/"/g, ''),
        createdAt: Date.now(),
        updatedAt: Date.now()
      };
    }).filter(Boolean);
  }
  
  const existing = storage.loadEntries();
  storage.saveEntries([...existing, ...entries]);
  return true;
});
