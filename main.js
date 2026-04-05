const { app, BrowserWindow, ipcMain, dialog, shell } = require('electron');
const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');

let mainWindow;
let isAlwaysOnTop = false;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 960,
    height: 720,
    title: 'SVG 图片保存工具',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      webSecurity: false
    },
    backgroundColor: '#1E1E1E'
  });

  mainWindow.loadFile('renderer.html');
  mainWindow.setMenuBarVisibility(false);

  mainWindow.webContents.on('will-navigate', (event, url) => {
    event.preventDefault();
  });

  mainWindow.webContents.on('will-trigger-drag-event', (event) => {
    event.preventDefault();
  });

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (url.includes('editor.html')) {
      createEditorWindow();
      return { action: 'deny' };
    }
    return { action: 'deny' };
  });
}

function createEditorWindow() {
  const editorWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    title: 'SVG 代码编辑器',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      webSecurity: false
    },
    backgroundColor: '#1E1E1E'
  });
  editorWindow.loadFile('editor.html');
  editorWindow.setMenuBarVisibility(false);
  editorWindow.webContents.on('will-navigate', (event, url) => {
    if (!url.includes('editor.html')) event.preventDefault();
  });
  editorWindow.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
}

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});

ipcMain.handle('open-editor', () => {
  createEditorWindow();
});

ipcMain.handle('toggle-always-on-top', () => {
  isAlwaysOnTop = !isAlwaysOnTop;
  mainWindow.setAlwaysOnTop(isAlwaysOnTop);
  return isAlwaysOnTop;
});

ipcMain.handle('open-url', (event, url, forceChrome) => {
  if (forceChrome) {
    const chromePaths = [
      'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
      'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe'
    ];
    let chromeExe = null;
    for (const p of chromePaths) {
      if (fs.existsSync(p)) { chromeExe = p; break; }
    }
    if (chromeExe) {
      spawn(chromeExe, [url], { detached: true, stdio: 'ignore' }).unref();
    } else {
      shell.openExternal(url);
    }
  } else {
    shell.openExternal(url);
  }
});

ipcMain.handle('open-folder', async (event, folderPath) => {
  if (!fs.existsSync(folderPath)) return;
  shell.openPath(folderPath);
});

ipcMain.handle('select-path', async () => {
  const result = await dialog.showOpenDialog(mainWindow, {
    properties: ['openDirectory']
  });
  if (result.canceled) return null;
  return result.filePaths[0];
});

ipcMain.handle('read-file', async (event, filePath) => {
  try {
    const stats = fs.statSync(filePath);
    if (stats.isDirectory()) {
      return { success: true, isDirectory: true, filePath };
    }
    const data = fs.readFileSync(filePath);
    const ext = path.extname(filePath).slice(1).toLowerCase();
    const mimeMap = {
      'jpg': 'image/jpeg', 'jpeg': 'image/jpeg',
      'png': 'image/png', 'gif': 'image/gif',
      'webp': 'image/webp', 'bmp': 'image/bmp'
    };
    const mime = mimeMap[ext] || 'application/octet-stream';
    const fileName = path.basename(filePath);
    return {
      success: true,
      isDirectory: false,
      base64: data.toString('base64'),
      mime,
      filePath,
      fileName
    };
  } catch (err) {
    return { success: false, error: err.message };
  }
});

ipcMain.handle('save-files', async (event, { basePath, folderName, leftImage, rightImage, svgText, leftOriginalPath, rightOriginalPath }) => {
  try {
    const folderPath = path.join(basePath, folderName);
    if (!fs.existsSync(folderPath)) {
      fs.mkdirSync(folderPath, { recursive: true });
    }
    if (leftImage) {
      const leftExt = path.extname(leftImage.name);
      const leftData = Buffer.from(leftImage.data.replace(/^data:image\/\w+;base64,/, ''), 'base64');
      fs.writeFileSync(path.join(folderPath, `原图${leftExt}`), leftData);
    }
    if (rightImage) {
      const rightExt = path.extname(rightImage.name);
      const rightData = Buffer.from(rightImage.data.replace(/^data:image\/\w+;base64,/, ''), 'base64');
      fs.writeFileSync(path.join(folderPath, `svg渲染图${rightExt}`), rightData);
    }
        if (svgText && svgText.trim()) {
      fs.writeFileSync(path.join(folderPath, 'svg.txt'), svgText, 'utf8');
    }
    return { success: true, folderPath };
  } catch (err) {
    return { success: false, error: err.message };
  }
});

ipcMain.handle('delete-file', async (event, filePath) => {
  try {
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
      return { success: true };
    }
    return { success: false, error: '文件不存在' };
  } catch (err) {
    return { success: false, error: err.message };
  }
});
