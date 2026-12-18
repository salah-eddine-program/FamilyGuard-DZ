import { contextBridge, ipcRenderer } from 'electron';

type User = { id: string; email: string; displayName: string };
const api = Object.freeze({
  appName: 'FamilyGuard DZ',
  integrationStatus: 'not-configured' as const,
  auth: Object.freeze({
    status: () => ipcRenderer.invoke('auth:status') as Promise<{hasAccount: boolean; user: User | null}>,
    register: (input: {email: string; displayName: string; password: string}) => ipcRenderer.invoke('auth:register', input) as Promise<User>,
    login: (input: {email: string; password: string}) => ipcRenderer.invoke('auth:login', input) as Promise<User>,
    logout: () => ipcRenderer.invoke('auth:logout') as Promise<boolean>
  })
});
contextBridge.exposeInMainWorld('familyGuard', api);
