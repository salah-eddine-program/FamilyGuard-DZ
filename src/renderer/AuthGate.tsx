import { FormEvent, useEffect, useState } from 'react';
import { ShieldCheck } from 'lucide-react';

type User = { id: string; email: string; displayName: string };
export default function AuthGate({children}:{children:(user:User,onLogout:()=>void)=>React.ReactNode}) {
  const [user,setUser] = useState<User|null>(null);
  const [hasAccount,setHasAccount] = useState(false);
  const [loading,setLoading] = useState(true);
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState('');
  useEffect(()=>{ void window.familyGuard.auth.status().then(s=>{setHasAccount(s.hasAccount);setUser(s.user);}).catch(()=>setError('تعذر التحقق من الحساب المحلي.')).finally(()=>setLoading(false)); },[]);
  async function submit(event:FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(''); setBusy(true);
    const data = new FormData(event.currentTarget);
    try {
      const result = hasAccount
        ? await window.familyGuard.auth.login({email:String(data.get('email')),password:String(data.get('password'))})
        : await window.familyGuard.auth.register({email:String(data.get('email')),displayName:String(data.get('displayName')),password:String(data.get('password'))});
      setUser(result); setHasAccount(true);
    } catch (e) { setError(e instanceof Error ? e.message : 'تعذر تنفيذ العملية.'); }
    finally { setBusy(false); }
  }
  async function onLogout(){await window.familyGuard.auth.logout();setUser(null);}
  if (loading) return <div className="auth-loading">جارٍ التحقق من الحساب المحلي…</div>;
  if (user) return <>{children(user,onLogout)}</>;
  return <main className="auth-shell"><section className="auth-card"><div className="auth-logo"><ShieldCheck size={30}/></div><h1>FamilyGuard DZ</h1><p className="auth-tag">Smart Family. Safe Internet.</p><h2>{hasAccount?'تسجيل الدخول':'إنشاء حساب المسؤول'}</h2><p className="auth-explain">{hasAccount?'سجّل الدخول إلى ملفك المحلي على هذا الجهاز.':'أنشئ حساب المسؤول الأول. تُحفظ بيانات الحساب محلياً على هذا الجهاز.'}</p><form onSubmit={submit}>
    {!hasAccount&&<label>اسم المسؤول<input name="displayName" autoComplete="name" required maxLength={80}/></label>}
    <label>البريد الإلكتروني<input name="email" type="email" autoComplete="email" required maxLength={254}/></label>
    <label>كلمة المرور<input name="password" type="password" autoComplete={hasAccount?'current-password':'new-password'} required minLength={hasAccount?1:12} maxLength={128}/></label>
    {!hasAccount&&<small className="password-note">استخدم 12 محرفاً على الأقل. لا يمكن استعادة كلمة المرور المنسية حالياً.</small>}
    {error&&<div className="auth-error" role="alert">{error}</div>}<button className="primary auth-submit" disabled={busy}>{busy?'جارٍ التنفيذ…':hasAccount?'دخول آمن':'إنشاء الحساب المحلي'}</button>
  </form><div className="local-note">قاعدة البيانات وكلمة المرور محفوظتان محلياً؛ لا يوجد حساب سحابي.</div></section></main>;
}
