const { app, BrowserWindow, ipcMain } = require("electron");
const path = require("path");

let win;
console.log("🔥 Electron iniciando...");
function createWindow() {
  console.log("🔥 Criando janela...");
  win = new BrowserWindow({
    show: true,
    alwaysOnTop: false,
    focusable: true,
    fullscreen: false,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
    },
  });

  win.loadURL("http://192.168.0.124:5174");
}

app.whenReady().then(createWindow);

ipcMain.handle("abrir-tela", () => {
  if (!win) return;

  // 🔥 Se minimizado → restaura
  if (win.isMinimized()) {
    win.restore();
  }

  // 🔥 Mostra janela
  win.show();

  // 🔥 FORÇA VISIBILIDADE (chave!)
  win.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true });

  // 🔥 Fica sempre no topo (modo forte)
  win.setAlwaysOnTop(true, "screen-saver");

  // 🔥 Tela cheia
  win.setFullScreen(true);

  // 🔥 HACK CRÍTICO (faz o Windows respeitar)
  win.blur();
  win.focus();

  // 🔥 OUTRO HACK (força prioridade)
  setTimeout(() => {
    win.setAlwaysOnTop(false);
    win.setAlwaysOnTop(true, "screen-saver");
    win.focus();
  }, 200);
});

ipcMain.handle("fechar-tela", () => {
  if (!win) return;

  win.setFullScreen(false);
  win.hide(); // 🔥 melhor que minimizar
});
