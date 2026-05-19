const { app, BrowserWindow, ipcMain, screen } = require("electron");
const path = require("path");

let win;

function getBannerBounds() {
  const { workArea } = screen.getPrimaryDisplay();
  const width = workArea.width;
  const height = 100;
  const x = workArea.x;
  const y = workArea.y;

  return { x, y, width, height };
}

function posicionarBanner() {
  if (!win) return;

  win.setBounds(getBannerBounds());
}

function createWindow() {
  const bounds = getBannerBounds();

  win = new BrowserWindow({
    ...bounds,
    show: false,
    frame: false,
    resizable: false,
    movable: false,
    skipTaskbar: true,
    alwaysOnTop: true,
    focusable: true,
    fullscreen: false,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
    },
  });

  posicionarBanner();
  win.loadURL("http://192.168.0.124:5174");
}

app.whenReady().then(createWindow);

ipcMain.handle("abrir-tela", () => {
  if (!win) return;

  if (win.isMinimized()) {
    win.restore();
  }

  win.setFullScreen(false);
  posicionarBanner();
  win.show();
  win.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true });
  win.setAlwaysOnTop(true, "floating");
  win.focus();
});

ipcMain.handle("fechar-tela", () => {
  if (!win) return;

  win.setFullScreen(false);
  win.hide();
});
