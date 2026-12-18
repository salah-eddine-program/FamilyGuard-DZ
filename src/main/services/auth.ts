import { randomBytes, randomUUID } from 'node:crypto';
import argon2 from 'argon2';
import { getDatabase } from './database';
export type PublicUser = { id: string; email: string; displayName: string };
type StoredUser = PublicUser & { password_salt: Buffer; password_hash: Buffer };
let activeUser: PublicUser | null = null;
function normalizeEmail(input: unknown): string {
  if (typeof input !== 'string') throw new Error('أدخل بريداً إلكترونياً صالحاً.');
  const email = input.trim().toLowerCase();
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error('أدخل بريداً إلكترونياً صالحاً.');
  return email;
}
function validatePassword(input: unknown): string {
  if (typeof input !== 'string' || input.length < 12 || input.length > 128) throw new Error('يجب أن تتكون كلمة المرور من 12 إلى 128 محرفاً.');
  return input;
}
export async function register(input: { email: unknown; displayName: unknown; password: unknown }): Promise<PublicUser> {
  const email = normalizeEmail(input.email);
  const displayName = typeof input.displayName === 'string' ? input.displayName.trim().slice(0, 80) : '';
  if (!displayName) throw new Error('أدخل اسم المسؤول.');
  const password = validatePassword(input.password);
  const db = getDatabase();
  if (db.prepare('SELECT 1 FROM users LIMIT 1').get()) throw new Error('يوجد حساب مسؤول بالفعل على هذا الجهاز.');
  const salt = randomBytes(16);
  const hash = Buffer.from(await argon2.hash(password, { type: argon2.argon2id, salt, memoryCost: 19456, timeCost: 2, parallelism: 1 }));
  const user: PublicUser = { id: randomUUID(), email, displayName };
  const insert = db.prepare('INSERT INTO users (id,email,display_name,password_salt,password_hash) VALUES (?,?,?,?,?)');
  const log = db.prepare('INSERT INTO audit_logs (id,actor_user_id,action) VALUES (?,?,?)');
  const transaction = db.transaction(() => { insert.run(user.id, email, displayName, salt, hash); log.run(randomUUID(), user.id, 'account.register'); });
  try { transaction(); } catch { throw new Error('تعذر إنشاء الحساب؛ تحقق من صحة البيانات.'); }
  activeUser = user;
  return user;
}
export async function login(input: { email: unknown; password: unknown }): Promise<PublicUser> {
  const email = normalizeEmail(input.email);
  if (typeof input.password !== 'string' || input.password.length > 128) throw new Error('البريد أو كلمة المرور غير صحيحة.');
  const row = getDatabase().prepare('SELECT id,email,display_name AS displayName,password_salt,password_hash FROM users WHERE email=?').get(email) as StoredUser | undefined;
  if (!row) throw new Error('البريد أو كلمة المرور غير صحيحة.');
  const matches = await argon2.verify(row.password_hash.toString(), input.password);
  if (!matches) throw new Error('البريد أو كلمة المرور غير صحيحة.');
  activeUser = { id: row.id, email: row.email, displayName: row.displayName };
  getDatabase().prepare('INSERT INTO audit_logs (id,actor_user_id,action) VALUES (?,?,?)').run(randomUUID(), row.id, 'account.login');
  return activeUser;
}
export function logout(): void {
  if (activeUser) getDatabase().prepare('INSERT INTO audit_logs (id,actor_user_id,action) VALUES (?,?,?)').run(randomUUID(), activeUser.id, 'account.logout');
  activeUser = null;
}
export function currentUser(): PublicUser | null { return activeUser; }
export function hasAccount(): boolean { return Boolean(getDatabase().prepare('SELECT 1 FROM users LIMIT 1').get()); }
