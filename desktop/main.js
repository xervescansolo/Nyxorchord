const { app, BrowserWindow, Menu, shell, globalShortcut } = require('electron');

const WEBSITE = 'https://nyxora-xd.vercel.app';
const DISCORD = 'https://discord.gg/5YJxTM6reH';
let win = null;

const CRIMSON_CSS = `
  :root { --ytmusic-setting-item-toggle-active: #DC143C !important; }
  ytmusic-nav-bar { background: linear-gradient(90deg, #2b0006, #4d0010) !important; }
  tp-yt-paper-slider { --paper-slider-active-color: #DC143C !important; }
  .ytmusic-player-bar .title { color: #FFD700 !important; }
`;

function createWindow() {
  win = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 900,
    minHeight: 600,
    backgroundColor: '#160005',
    title: 'Nyxorchord',
    autoHideMenuBar: false,
    webPreferences: { nodeIntegration: false, contextIsolation: true }
  });

  win.webContents.setUserAgent(
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36'
  );
  win.loadURL('https://music.youtube.com');

  win.webContents.on('dom-ready', () => {
    win.webContents.insertCSS(CRIMSON_CSS).catch(() => {});
    win.setTitle('Nyxorchord');
  });
  win.webContents.on('page-title-updated', (e) => {
    e.preventDefault();
    win.setTitle('Nyxorchord');
  });
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (!url.startsWith('https://music.youtube.com') && !url.startsWith('https://accounts.google.com')) {
      shell.openExternal(url);
      return { action: 'deny' };
    }
    return { action: 'allow' };
  });

  const menu = Menu.buildFromTemplate([
    {
      label: 'Nyxorchord',
      submenu: [
        { label: 'Home', click: () => win.loadURL('https://music.youtube.com') },
        { type: 'separator' },
        { label: 'Website — nyxora-xd.vercel.app', click: () => shell.openExternal(WEBSITE) },
        { label: 'Discord Server', click: () => shell.openExternal(DISCORD) },
        { type: 'separator' },
        { role: 'quit' }
      ]
    },
    { label: 'View', submenu: [{ role: 'reload' }, { role: 'togglefullscreen' }, { role: 'toggleDevTools' }] }
  ]);
  Menu.setApplicationMenu(menu);
}

function mediaKey(action) {
  if (!win) return;
  const js = {
    playpause: `document.querySelector('#play-pause-button')?.click()`,
    next: `document.querySelector('.next-button')?.click()`,
    prev: `document.querySelector('.previous-button')?.click()`
  }[action];
  if (js) win.webContents.executeJavaScript(js).catch(() => {});
}

if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on('second-instance', () => { if (win) { win.restore(); win.focus(); } });
  app.whenReady().then(() => {
    createWindow();
    globalShortcut.register('MediaPlayPause', () => mediaKey('playpause'));
    globalShortcut.register('MediaNextTrack', () => mediaKey('next'));
    globalShortcut.register('MediaPreviousTrack', () => mediaKey('prev'));
  });
  app.on('will-quit', () => globalShortcut.unregisterAll());
  app.on('window-all-closed', () => app.quit());
}
