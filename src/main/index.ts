import { app, BrowserWindow, ipcMain } from 'electron';
import path from 'node:path';
import { currentUser, hasAccount, login, logout, register } from './services/auth';
import { closeDatabase } from './services/database';

function createWindow(): void {
  const window = new BrowserWindow({
    width: 1440, height: 920, minWidth: 1060, minHeight: 700,
    backgroundColor: '#0b1220',
    webPreferences: {
      preload: path.join(__dirname, '../preload/index.js'),
      contextIsolation: true, nodeIntegration: false, sandbox: true
    }
  });
  if (process.env.VITE_DEV_SERVER_URL) void window.loadURL(process.env.VITE_DEV_SERVER_URL);
  else void window.loadFile(path.join(__dirname, '../renderer/index.html'));
}
ipcMain.handle('auth:status', () => ({ hasAccount: hasAccount(), user: currentUser() }));
ipcMain.handle('auth:register', async (_event, payload: unknown) => {
  if (!payload || typeof payload !== 'object') throw new Error('بيانات الحساب غير صالحة.');
  const { email, displayName, password } = payload as Record<string, unknown>;
  return register({ email, displayName, password });
});
ipcMain.handle('auth:login', async (_event, payload: unknown) => {
  if (!payload || typeof payload !== 'object') throw new Error('بيانات الدخول غير صالحة.');
  const { email, password } = payload as Record<string, unknown>;
  return login({ email, password });
});
ipcMain.handle('auth:logout', () => { logout(); return true; });
app.whenReady().then(() => { createWindow(); app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); }); });
app.on('before-quit', closeDatabase);
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
