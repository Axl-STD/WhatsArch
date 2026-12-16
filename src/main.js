'use strict';

const { app, BrowserWindow, Menu, Tray, desktopCapturer, nativeTheme, session, shell } = require('electron');
const fs = require('node:fs');
const path = require('node:path');
const { APP_URL, isWhatsApp, isExternalSafe } = require('./urls');

const ASSETS = path.join(__dirname, '..', 'assets');
const OFFLINE_PAGE = path.join(__dirname, 'offline.html');
const INJECT_CSS = fs.readFileSync(path.join(__dirname, 'inject.css'), 'utf8');
const ALLOWED_PERMISSIONS = new Set([
  'media', // micrófono y cámara para llamadas
  'display-capture', // compartir pantalla (portal de Hyprland)
  'notifications',
  'clipboard-sanitized-write',
  'fullscreen',
]);
const ERR_ABORTED = -3; // navegación cancelada por otra: no es un fallo de red

let win;
let tray;
let quitting = false;

// WhatsApp Web solo admite navegadores conocidos: dejamos el UA del Chromium real sin los tokens de Electron y de la app.
app.userAgentFallback = app.userAgentFallback.replace(/\s(?:Electron|WhatsArch)\/\S+/gi, '');

function showWindow() {
  win.show();
  win.focus();
}

function openExternal(url) {
  if (isExternalSafe(url)) shell.openExternal(url);
}

function configureSession(ses) {
  // Las comprobaciones (Notification.permission, permissions.query) solo responden sí a WhatsApp.
  ses.setPermissionCheckHandler((_wc, _permission, requestingOrigin) => isWhatsApp(requestingOrigin));
  ses.setPermissionRequestHandler((_wc, permission, callback, details) => {
    callback(isWhatsApp(details.requestingUrl) && ALLOWED_PERMISSIONS.has(permission));
  });

  // En Wayland getSources abre el selector del portal y devuelve solo la fuente elegida.
  ses.setDisplayMediaRequestHandler((request, callback) => {
    if (!isWhatsApp(request.securityOrigin)) return callback(null);
    desktopCapturer
      .getSources({ types: ['screen', 'window'], thumbnailSize: { width: 0, height: 0 } })
      .then((sources) => callback(sources[0] ? { video: sources[0] } : null), () => callback(null));
  });
}

// Se registra por webContents: así cubre la ventana principal y los popups que abra WhatsApp.
function lockNavigation(wc) {
  wc.setWindowOpenHandler(({ url }) => {
    // Ventanas propias de WhatsApp (p. ej. llamadas) se abren dentro; el resto va al navegador.
    if (isWhatsApp(url)) return { action: 'allow', overrideBrowserWindowOptions: { backgroundColor: '#000000' } };
    openExternal(url);
    return { action: 'deny' };
  });

  wc.on('will-navigate', (event, url) => {
    if (isWhatsApp(url)) return;
    event.preventDefault();
    openExternal(url);
  });
}

function createWindow() {
  // Sin minWidth/minHeight: Hyprland decide el tamaño en los splits.
  win = new BrowserWindow({
    width: 1100,
    height: 760,
    show: false,
    backgroundColor: '#000000',
    icon: path.join(ASSETS, 'icon.png'),
    webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true },
  });

  const wc = win.webContents;

  wc.on('did-fail-load', (_e, code, _desc, _url, isMainFrame) => {
    if (isMainFrame && code !== ERR_ABORTED) win.loadFile(OFFLINE_PAGE);
  });

  wc.on('dom-ready', () => {
    if (isWhatsApp(wc.getURL())) wc.insertCSS(INJECT_CSS);
  });

  // WhatsApp pone "(n) WhatsApp" en el título al haber no leídos.
  wc.on('page-title-updated', (_e, title) => tray?.setToolTip(title));

  // --hidden (autostart): arranca solo en la bandeja.
  if (!app.commandLine.hasSwitch('hidden')) win.once('ready-to-show', showWindow);
  win.on('close', (event) => {
    if (quitting) return;
    event.preventDefault();
    win.hide();
  });

  win.loadURL(APP_URL);
}

function createTray() {
  tray = new Tray(path.join(ASSETS, 'tray.png'));
  tray.setToolTip('WhatsArch');
  tray.setContextMenu(
    Menu.buildFromTemplate([
      { label: 'Mostrar WhatsArch', click: showWindow },
      { type: 'separator' },
      { label: 'Salir', click: () => app.quit() },
    ]),
  );
  tray.on('click', showWindow);
}

if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on('web-contents-created', (_e, wc) => lockNavigation(wc));
  app.on('second-instance', showWindow); // volver a lanzarla trae la ventana aunque no haya bandeja
  app.on('before-quit', () => {
    quitting = true;
  });
  app.whenReady().then(() => {
    Menu.setApplicationMenu(null);
    nativeTheme.themeSource = 'dark';
    configureSession(session.defaultSession);
    createWindow();
    createTray();
  });
}
