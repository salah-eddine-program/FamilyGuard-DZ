import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
const state = vi.hoisted(() => ({ directory: '' }));
vi.mock('electron', () => ({ app: { getPath: () => state.directory } }));
import { closeDatabase } from '../src/main/services/database';
import { currentUser, hasAccount, login, logout, register } from '../src/main/services/auth';

beforeAll(() => { state.directory = fs.mkdtempSync(path.join(os.tmpdir(), 'familyguard-auth-')); });
beforeEach(() => {
  closeDatabase();
  for (const file of ['familyguard.sqlite','familyguard.sqlite-wal','familyguard.sqlite-shm']) {
    try { fs.unlinkSync(path.join(state.directory,file)); } catch { /* absent */ }
  }
});
describe('local authentication', () => {
  it('registers the first administrator and persists only the password-derived verifier', async () => {
    const user = await register({email:'Parent@Example.com',displayName:'Parent',password:'long-passphrase-123'});
    expect(user.email).toBe('parent@example.com');
    expect(hasAccount()).toBe(true);
    expect(currentUser()?.id).toBe(user.id);
    const row = (await import('../src/main/services/database')).getDatabase().prepare('SELECT password_hash FROM users WHERE id=?').get(user.id) as {password_hash:Buffer};
    expect(row.password_hash.toString()).not.toBe('long-passphrase-123');
  });
  it('supports login/logout and rejects a wrong password', async () => {
    await register({email:'parent@example.com',displayName:'Parent',password:'long-passphrase-123'});
    logout();
    await expect(login({email:'parent@example.com',password:'incorrect-password'})).rejects.toThrow('البريد أو كلمة المرور غير صحيحة');
    const user = await login({email:'PARENT@example.com',password:'long-passphrase-123'});
    expect(currentUser()?.id).toBe(user.id);
    logout();
    expect(currentUser()).toBeNull();
  });
  it('enforces one local administrator account and rejects weak credentials', async () => {
    await expect(register({email:'bad',displayName:'Parent',password:'short'})).rejects.toThrow();
    await register({email:'parent@example.com',displayName:'Parent',password:'long-passphrase-123'});
    await expect(register({email:'second@example.com',displayName:'Second',password:'long-passphrase-456'})).rejects.toThrow('يوجد حساب مسؤول بالفعل');
  });
  it('does not allow concurrent first-run registrations to create multiple administrators', async () => {
    const outcomes = await Promise.allSettled([
      register({email:'one@example.com',displayName:'One',password:'long-passphrase-111'}),
      register({email:'two@example.com',displayName:'Two',password:'long-passphrase-222'})
    ]);
    expect(outcomes.filter(x => x.status === 'fulfilled')).toHaveLength(1);
    expect(outcomes.filter(x => x.status === 'rejected')).toHaveLength(1);
    expect((await import('../src/main/services/database')).getDatabase().prepare('SELECT count(*) AS n FROM users').get()).toMatchObject({n:1});
  });
});
