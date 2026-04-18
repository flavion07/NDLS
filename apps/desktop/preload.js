const { contextBridge } = require('electron');

contextBridge.exposeInMainWorld('ndlsDesktop', {
  appName: 'Nabha Digital Learning System',
  mode: 'offline',
});
