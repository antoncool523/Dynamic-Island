const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('api', {
  hover: over => ipcRenderer.send('hover', over),
  media: key => ipcRenderer.send('media', key)
});
