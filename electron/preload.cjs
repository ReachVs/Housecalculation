const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  isElectron: true,
  loadLedger: () => ipcRenderer.invoke('ledger:load'),
  saveLedger: (data) => ipcRenderer.invoke('ledger:save', data),
  exportXlsx: (buffer, defaultFileName) =>
    ipcRenderer.invoke('ledger:export-xlsx', { buffer, defaultFileName }),
});
