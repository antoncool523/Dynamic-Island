const { contextBridge, ipcRenderer } = require('electron');
const send = ch => v => ipcRenderer.send(ch, v);
contextBridge.exposeInMainWorld('api', {
  hover: send('hover'), typing: send('typing'), media: send('media'), volume: send('volume'),
  seek: send('seek'), autoinstall: send('autoinstall'), checkUpdate: send('checkUpdate'), installUpdate: send('installUpdate'), action: send('action'), copy: send('copy'), clearClips: send('clearClips'),
  autostart: on => ipcRenderer.invoke('autostart', on),
  version: () => ipcRenderer.invoke('version'),
  on: (ch, fn) => ['state', 'clips', 'update'].includes(ch) && ipcRenderer.on(ch, (_, d) => fn(d))
});
