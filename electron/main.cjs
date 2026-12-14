const { app, BrowserWindow, ipcMain, dialog } = require('electron');
const path = require('node:path');
const fs = require('node:fs/promises');

const LEDGER_FILENAME = 'ledger.json';

function getLedgerPath() {
  return path.join(app.getPath('userData'), LEDGER_FILENAME);
}

function createWindow() {
  const mainWindow = new BrowserWindow({
    width: 1320,
    height: 860,
    minWidth: 360,
    minHeight: 560,
    title: 'Housewarming & Wedding Gift Ledger',
    backgroundColor: '#f8fafc',
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
    },
  });

  if (process.env.ELECTRON_DEV === '1') {
    mainWindow.loadURL('http://localhost:5173');
  } else {
    mainWindow.loadFile(path.join(__dirname, '..', 'dist', 'index.html'));
  }
}

ipcMain.handle('ledger:load', async () => {
  const filePath = getLedgerPath();
  try {
    const raw = await fs.readFile(filePath, 'utf-8');
    return { ok: true, data: JSON.parse(raw), path: filePath };
  } catch (err) {
    if (err && err.code === 'ENOENT') {
      return { ok: true, data: null, path: filePath };
    }
    return { ok: false, error: err instanceof Error ? err.message : String(err) };
  }
});

ipcMain.handle('ledger:save', async (_event, payload) => {
  const filePath = getLedgerPath();
  const tempPath = `${filePath}.tmp`;
  try {
    await fs.mkdir(path.dirname(filePath), { recursive: true });
    await fs.writeFile(tempPath, JSON.stringify(payload, null, 2), 'utf-8');
    await fs.rename(tempPath, filePath);
    return { ok: true, path: filePath };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : String(err) };
  }
});

ipcMain.handle('ledger:export-xlsx', async (event, { buffer, defaultFileName }) => {
  const win = BrowserWindow.fromWebContents(event.sender);
  const { canceled, filePath } = await dialog.showSaveDialog(win || undefined, {
    title: 'Export Gift Ledger to Excel',
    defaultPath: defaultFileName || 'housewarming-gift-ledger.xlsx',
    filters: [{ name: 'Excel Workbook', extensions: ['xlsx'] }],
  });

  if (canceled || !filePath) {
    return { ok: false, canceled: true };
  }

  try {
    await fs.writeFile(filePath, Buffer.from(buffer));
    return { ok: true, filePath };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : String(err) };
  }
});

app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
