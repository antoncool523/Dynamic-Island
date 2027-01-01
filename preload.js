const { contextBridge, ipcRenderer, webUtils } = require('electron');
const send = ch => v => ipcRenderer.send(ch, v);
const call = ch => v => ipcRenderer.invoke(ch, v);
contextBridge.exposeInMainWorld('api', {
  lang: ipcRenderer.sendSync('lang'),
  unlock: p => ipcRenderer.invoke('unlock', p),
  hover: send('hover'), typing: send('typing'), media: send('media'), volume: send('volume'),
  seek: send('seek'), action: send('action'), copy: send('copy'), clearClips: send('clearClips'),
  beep: send('beep'), openLog: send('openLog'), dragStart: send('dragStart'), dragMove: send('dragMove'), dragEnd: send('dragEnd'), openState: send('openState'), size: send('size'), openSettings: send('openSettings'), checkUpdate: send('checkUpdate'), installUpdate: send('installUpdate'), restart: send('restart'), openNotif: send('openNotif'), quit: send('quit'), hotkeyPause: send('hk:pause'),
  getCfg: call('cfg:get'), setCfg: call('cfg:set'), resetCfg: call('cfg:reset'), defaults: call('cfg:defaults'), exportCfg: call('cfg:export'), importCfg: call('cfg:import'), hotkeyStatus: call('hk:status'), micApps: call('mic:apps'), micApp: (name, add) => ipcRenderer.send('mic:app', name, add), displays: call('displays'), version: call('version'), stats: call('stats'),
  pickFiles: call('files:pick'), fileIcon: call('files:icon'), openFile: send('files:open'), revealFile: send('files:reveal'), dragFile: send('files:drag'), pathFor: f => webUtils.getPathForFile(f),
  mixer: send('mixer:on'), appVol: send('appVol'), appMute: send('appMute'), screentime: call('screentime'), lyrics: call('lyrics'), cover: call('cover'), shotSave: call('shot:save'), pick: call('pick'), openUrl: send('openUrl'),
  on: (ch, fn) => ['state', 'clips', 'update', 'cfg', 'toggle', 'hidden', 'sys', 'snap', 'mic', 'cam', 'loc', 'notif', 'icon', 'net', 'mixer', 'fx', 'find', 'shot', 'awake', 'micapps'].includes(ch) && ipcRenderer.on(ch, (_, d) => fn(d))
});
