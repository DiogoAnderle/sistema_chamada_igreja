const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  abrirTela: () => ipcRenderer.invoke('abrir-tela'),
  fecharTela: () => ipcRenderer.invoke('fechar-tela')
});
