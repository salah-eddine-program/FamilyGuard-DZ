import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
const root = process.cwd();
describe('security foundation', () => {
  it('keeps Electron renderer isolation enabled and Node integration disabled', () => {
    const main = fs.readFileSync(path.join(root, 'src/main/index.ts'), 'utf8');
    expect(main).toContain('contextIsolation: true');
    expect(main).toContain('nodeIntegration: false');
    expect(main).toContain('sandbox: true');
  });
  it('exposes only the narrow account bridge and never exposes raw Electron IPC', () => {
    const preload = fs.readFileSync(path.join(root, 'src/preload/index.ts'), 'utf8');
    expect(preload).toContain('contextBridge');
    expect(preload).toContain("ipcRenderer.invoke('auth:status')");
    expect(preload).toContain("ipcRenderer.invoke('auth:register'");
    expect(preload).toContain("ipcRenderer.invoke('auth:login'");
    expect(preload).toContain("ipcRenderer.invoke('auth:logout')");
    expect(preload).not.toContain("exposeInMainWorld('ipcRenderer'");
    expect(preload).not.toContain('send:');
  });
  it('clearly warns that network enforcement is unavailable before configuration', () => {
    const ui = fs.readFileSync(path.join(root, 'src/renderer/App.tsx'), 'utf8');
    expect(ui).toContain('لا توجد حماية شبكية نشطة');
    expect(ui).toContain('لم يتم ربط راوتر أو بوابة مُدارة');
  });
});
