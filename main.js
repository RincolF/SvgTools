const { app, BrowserWindow, ipcMain, dialog, shell } = require('electron');
const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');
const {
  isAllowedExternalUrl,
  resolveSafeFolderPath,
  getMimeType,
  decodeDataUrlBase64,
  sanitizeExtension,
  getChromeCandidates
} = require('./src/core');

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

ipcMain.handle('get-default-path', () => {
  return app.getPath('desktop');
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
  if (!isAllowedExternalUrl(url)) {
    return { success: false, error: 'Unsupported URL protocol' };
  }
  const safeUrl = url.trim();
  if (forceChrome) {
    const chromeExe = getChromeCandidates(process.platform).find((p) => fs.existsSync(p));
    if (chromeExe) {
      spawn(chromeExe, [safeUrl], { detached: true, stdio: 'ignore' }).unref();
    } else {
      shell.openExternal(safeUrl);
    }
  } else {
    shell.openExternal(safeUrl);
  }
  return { success: true };
});

ipcMain.handle('open-folder', async (event, folderPath, subFolder) => {
  try {
    const targetPath = subFolder != null && String(subFolder).trim() !== ''
      ? resolveSafeFolderPath(folderPath, subFolder)
      : folderPath;
    if (!targetPath || !fs.existsSync(targetPath)) return;
    await shell.openPath(targetPath);
  } catch (_) {
    // Ignore invalid folder paths safely
  }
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
    const mime = getMimeType(filePath);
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

ipcMain.handle('save-files', async (event, { basePath, folderName, leftImage, rightImage, svgText }) => {
  try {
    const folderPath = resolveSafeFolderPath(basePath, folderName);
    if (!fs.existsSync(folderPath)) {
      fs.mkdirSync(folderPath, { recursive: true });
    }
    if (leftImage) {
      const leftExt = sanitizeExtension(leftImage.name, '.png');
      const leftData = decodeDataUrlBase64(leftImage.data);
      fs.writeFileSync(path.join(folderPath, `原图${leftExt}`), leftData);
    }
    if (rightImage) {
      const rightExt = sanitizeExtension(rightImage.name, '.png');
      const rightData = decodeDataUrlBase64(rightImage.data);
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
    if (typeof filePath !== 'string' || !filePath.trim()) {
      return { success: false, error: '无效的文件路径' };
    }
    if (fs.existsSync(filePath) && fs.lstatSync(filePath).isFile()) {
      fs.unlinkSync(filePath);
      return { success: true };
    }
    return { success: false, error: '文件不存在' };
  } catch (err) {
    return { success: false, error: err.message };
  }
});
