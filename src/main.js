'use strict';

const { app, BrowserWindow, Menu, Notification, session, shell } = require('electron');
const path = require('node:path');
const fs = require('node:fs');

const SITE_URL = 'https://ptstudyzone.alwaysdata.net/';
const SITE_HOST = 'ptstudyzone.alwaysdata.net';
const APP_TITLE = 'PT Study Zone';
const PARTITION = 'persist:ptsz';
const EMBED_HOSTS = ['drive.google.com', 'docs.google.com', 'drive.usercontent.google.com'];
const ICON = path.join(__dirname, '..', 'build', 'icon.ico');

let mainWindow = null;

function hostOf(url) {
  try { return new URL(url).hostname; } catch (e) { return ''; }
}
function isSite(url) { return hostOf(url) === SITE_HOST; }
function isEmbed(url) {
  const h = hostOf(url);
  return EMBED_HOSTS.some((x) => h === x || h.endsWith('.' + x));
}

const statePath = () => path.join(app.getPath('userData'), 'window-state.json');
function readState() {
  try { return JSON.parse(fs.readFileSync(statePath(), 'utf8')); } catch (e) { return {}; }
}
function writeState(win) {
  if (!win || win.isDestroyed()) return;
  const b = win.getNormalBounds();
  const data = { x: b.x, y: b.y, width: b.width, height: b.height, maximized: win.isMaximized() };
  try { fs.mkdirSync(path.dirname(statePath()), { recursive: true }); fs.writeFileSync(statePath(), JSON.stringify(data)); } catch (e) {}
}

function webPrefs() {
  return {
    partition: PARTITION,
    contextIsolation: true,
    nodeIntegration: false,
    sandbox: true,
    spellcheck: false,
    devTools: false,
  };
}

function openChild(url) {
  const child = new BrowserWindow({
    width: 1200,
    height: 840,
    title: APP_TITLE,
    backgroundColor: '#0b1220',
    autoHideMenuBar: true,
    icon: ICON,
    webPreferences: webPrefs(),
  });
  child.setMenu(null);
  child.on('page-title-updated', (e) => e.preventDefault());
  child.webContents.setWindowOpenHandler(({ url: u }) => {
    if (isSite(u) || isEmbed(u)) { openChild(u); return { action: 'deny' }; }
    shell.openExternal(u);
    return { action: 'deny' };
  });
  child.webContents.on('will-navigate', (event, u) => {
    if (isSite(u) || isEmbed(u) || u.startsWith('file://')) return;
    event.preventDefault();
    shell.openExternal(u);
  });
  child.loadURL(url);
  return child;
}

function createWindow() {
  const st = readState();
  const win = new BrowserWindow({
    width: st.width || 1280,
    height: st.height || 860,
    x: Number.isInteger(st.x) ? st.x : undefined,
    y: Number.isInteger(st.y) ? st.y : undefined,
    minWidth: 960,
    minHeight: 620,
    title: APP_TITLE,
    backgroundColor: '#0b1220',
    show: false,
    autoHideMenuBar: true,
    icon: ICON,
    webPreferences: webPrefs(),
  });

  win.setMenu(null);
  win.once('ready-to-show', () => {
    if (st.maximized) win.maximize();
    win.show();
  });
  win.on('page-title-updated', (e) => { e.preventDefault(); win.setTitle(APP_TITLE); });
  win.on('close', () => writeState(win));

  win.webContents.setWindowOpenHandler(({ url }) => {
    if (isSite(url) || isEmbed(url)) { openChild(url); return { action: 'deny' }; }
    shell.openExternal(url);
    return { action: 'deny' };
  });

  win.webContents.on('will-navigate', (event, url) => {
    if (isSite(url) || url.startsWith('file://')) return;
    event.preventDefault();
    if (isEmbed(url)) openChild(url); else shell.openExternal(url);
  });

  win.webContents.on('did-fail-load', (event, code, desc, url, isMainFrame) => {
    if (!isMainFrame || code === -3) return;
    win.loadFile(path.join(__dirname, 'offline.html'));
  });

  win.webContents.on('before-input-event', (event, input) => {
    if (input.type !== 'keyDown') return;
    const ctrl = input.control || input.meta;
    const key = (input.key || '').toLowerCase();
    const nav = win.webContents.navigationHistory;
    if (key === 'f5' || (ctrl && key === 'r')) { win.webContents.reload(); event.preventDefault(); }
    else if (key === 'f11') { win.setFullScreen(!win.isFullScreen()); event.preventDefault(); }
    else if (key === 'f12' || (ctrl && input.shift && key === 'i')) { event.preventDefault(); }
    else if (ctrl && (key === '+' || key === '=')) { win.webContents.setZoomLevel(Math.min(3, win.webContents.getZoomLevel() + 0.5)); event.preventDefault(); }
    else if (ctrl && key === '-') { win.webContents.setZoomLevel(Math.max(-3, win.webContents.getZoomLevel() - 0.5)); event.preventDefault(); }
    else if (ctrl && key === '0') { win.webContents.setZoomLevel(0); event.preventDefault(); }
    else if (input.alt && key === 'arrowleft' && nav.canGoBack()) { nav.goBack(); event.preventDefault(); }
    else if (input.alt && key === 'arrowright' && nav.canGoForward()) { nav.goForward(); event.preventDefault(); }
  });

  win.loadURL(SITE_URL);
  return win;
}

function uniquePath(dir, name) {
  const ext = path.extname(name);
  const base = path.basename(name, ext);
  let candidate = path.join(dir, name);
  let i = 1;
  while (fs.existsSync(candidate)) {
    candidate = path.join(dir, base + ' (' + i + ')' + ext);
    i += 1;
  }
  return candidate;
}

function setupSession() {
  const ses = session.fromPartition(PARTITION);
  ses.setPermissionRequestHandler((wc, permission, cb) => {
    cb(['fullscreen', 'clipboard-sanitized-write', 'media', 'notifications'].includes(permission));
  });
  ses.on('will-download', (event, item) => {
    const dir = app.getPath('downloads');
    try { fs.mkdirSync(dir, { recursive: true }); } catch (e) {}
    const target = uniquePath(dir, item.getFilename() || 'file.pdf');
    item.setSavePath(target);
    item.once('done', (e, state) => {
      if (state === 'completed' && Notification.isSupported()) {
        const n = new Notification({ title: 'تم تنزيل الملف', body: path.basename(target), silent: true });
        n.on('click', () => shell.showItemInFolder(target));
        n.show();
      }
    });
  });
}

app.setAppUserModelId('com.ptstudyzone.desktop');

if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (!mainWindow) return;
    if (mainWindow.isMinimized()) mainWindow.restore();
    mainWindow.focus();
  });

  app.whenReady().then(() => {
    Menu.setApplicationMenu(null);
    setupSession();
    mainWindow = createWindow();
  });

  app.on('window-all-closed', () => app.quit());
}
