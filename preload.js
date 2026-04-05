const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  selectPath: () => ipcRenderer.invoke('select-path'),
  readFile: (filePath) => ipcRenderer.invoke('read-file', filePath),
  saveFiles: (data) => ipcRenderer.invoke('save-files', data),
  deleteFile: (filePath) => ipcRenderer.invoke('delete-file', filePath),
  openEditor: () => ipcRenderer.invoke('open-editor'),
  toggleAlwaysOnTop: () => ipcRenderer.invoke('toggle-always-on-top'),
  openUrl: (url, forceChrome) => ipcRenderer.invoke('open-url', url, forceChrome),
  openFolder: (folderPath) => ipcRenderer.invoke('open-folder', folderPath)
});
