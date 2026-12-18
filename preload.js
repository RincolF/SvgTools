const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  getDefaultPath: () => ipcRenderer.invoke('get-default-path'),
  selectPath: () => ipcRenderer.invoke('select-path'),
  readFile: (filePath) => ipcRenderer.invoke('read-file', filePath),
  saveFiles: (data) => ipcRenderer.invoke('save-files', data),
  deleteFile: (filePath) => ipcRenderer.invoke('delete-file', filePath),
  openEditor: () => ipcRenderer.invoke('open-editor'),
  toggleAlwaysOnTop: () => ipcRenderer.invoke('toggle-always-on-top'),
  openUrl: (url, forceChrome) => ipcRenderer.invoke('open-url', url, forceChrome),
  openFolder: (folderPath, subFolder) => ipcRenderer.invoke('open-folder', folderPath, subFolder)
});
