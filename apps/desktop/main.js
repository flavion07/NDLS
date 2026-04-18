const { app, BrowserWindow } = require('electron');
const path = require('path');
const { spawn } = require('child_process');

let backendProcess;

function startBackend() {
  if (process.env.VITE_DEV_SERVER_URL) {
    return;
  }

  const backendDir = path.join(__dirname, '..', 'backend');
  const serverEntry = path.join(backendDir, 'src', 'server.js');

  backendProcess = spawn(process.execPath, [serverEntry], {
    cwd: backendDir,
    stdio: 'inherit',
    windowsHide: true,
  });

  backendProcess.on('error', (error) => {
    console.error('Failed to start backend process:', error.message);
  });
}

function createWindow() {
  const mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    webPreferences: {
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js'),
    },
    title: 'Nabha Digital Learning System',
  });

  const devServer = process.env.VITE_DEV_SERVER_URL;

  if (devServer) {
    mainWindow.loadURL(devServer);
  } else {
    const indexPath = path.join(__dirname, '..', 'frontend', 'dist', 'index.html');
    mainWindow.loadFile(indexPath);
  }
}

app.whenReady().then(() => {
  startBackend();
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (backendProcess && !backendProcess.killed) {
    backendProcess.kill();
  }

  if (process.platform !== 'darwin') {
    app.quit();
  }
});
