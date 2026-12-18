import { Activity, Bell, Globe2, LayoutDashboard, LockKeyhole, LogOut, Router, Settings, ShieldCheck, Users, Wifi, WifiOff } from 'lucide-react';

const nav = [
  [LayoutDashboard, 'لوحة التحكم'], [Users, 'العائلة والأجهزة'], [Globe2, 'حماية المواقع'],
  [Activity, 'الجداول والتقارير'], [Router, 'الشبكة والراوتر'], [Settings, 'الإعدادات']
] as const;

export default function App({user,onLogout}:{user:{id:string;email:string;displayName:string};onLogout:()=>void}) {
  return <main className="shell">
    <aside className="sidebar">
      <div className="brand"><div className="brand-mark"><ShieldCheck size={24}/></div><div><strong>FamilyGuard</strong><small>DZ · Smart Family. Safe Internet.</small></div></div>
      <div className="household"><span className="house-dot"/> منزل العائلة <span className="muted">⌄</span></div>
      <nav>{nav.map(([Icon, label], i) => <button disabled={i !== 0} title={i !== 0 ? 'هذه الشاشة لم تُنفّذ بعد' : undefined} className={`nav-item ${i === 0 ? 'active' : ''}`} key={label}><Icon size={18}/><span>{label}</span>{i === 1 && <b className="count">—</b>}</button>)}</nav>
      <div className="sidebar-bottom"><div className="connection"><WifiOff size={17}/><div><b>التكامل الشبكي غير مُهيأ</b><small>لم يتم الاتصال براوتر بعد</small></div></div><button disabled className="nav-item" title="هذه الشاشة لم تُنفّذ بعد"><Bell size={18}/><span>التنبيهات</span></button><div className="profile"><div className="avatar">{user.displayName.slice(0,1)}</div><div><b>{user.displayName}</b><small>{user.email}</small></div><button className="logout" title="تسجيل الخروج" onClick={onLogout}><LogOut size={16}/></button></div></div>
    </aside>
    <section className="content">
      <header><div><p className="eyebrow">الخميس، 18 ديسمبر 2026</p><h1>مرحباً بك في FamilyGuard DZ</h1><p className="subtitle">ابدأ بتهيئة الشبكة المنزلية لإدارة أجهزتك وحماية عائلتك.</p></div><button disabled title="معالج الشبكة قيد التطوير" className="primary"><LockKeyhole size={16}/> إعداد الشبكة بأمان</button></header>
      <section className="alert"><div className="alert-icon"><WifiOff size={20}/></div><div><b>لا توجد حماية شبكية نشطة</b><p>لم يتم ربط راوتر أو بوابة مُدارة. لن يتم حظر أي موقع أو فرض جدول استخدام حتى يتم إعداد تكامل مدعوم والتأكد من تطبيقه.</p></div><span className="badge">يتطلب إعداداً</span></section>
      <div className="metric-grid"><Metric title="الأجهزة المسجلة" value="—" foot="تظهر بعد اكتشاف الشبكة" icon={<Users/>}/><Metric title="متصل الآن" value="—" foot="البيانات الحقيقية غير متاحة" icon={<Wifi/>}/><Metric title="استخدام اليوم" value="—" foot="يتطلب مصدر بيانات مدعوماً" icon={<Activity/>}/><Metric title="حالة التصفية" value="غير مفعّلة" foot="لا يوجد DNS مُهيأ" icon={<ShieldCheck/>}/></div>
      <div className="columns"><section className="panel"><div className="panel-heading"><div><h2>حالة الشبكة</h2><p>الاتصال والتكاملات المكتشفة</p></div><span className="status-pill"><i/> غير متصل</span></div><div className="empty"><div className="empty-icon"><Router size={24}/></div><b>لم يتم إعداد راوتر بعد</b><p>ابدأ بفحص البوابة المحلية. توافق أجهزة ZTE يختلف حسب الطراز والبرنامج الثابت؛ لا توجد محاولات دخول أو تغييرات إعدادات تلقائية.</p><button disabled title="معالج الشبكة قيد التطوير" className="secondary">معالج إعداد الشبكة (قيد التطوير)</button></div></section><section className="panel"><div className="panel-heading"><div><h2>النشاط الأخير</h2><p>الأحداث المؤكدة فقط</p></div><span className="subtle">آخر 24 ساعة</span></div><div className="empty compact"><div className="empty-icon"><Activity size={23}/></div><b>لا توجد أحداث مسجلة</b><p>سيظهر النشاط بعد توفر مصدر بيانات حقيقي.</p></div></section></div>
      <footer><span><ShieldCheck size={14}/> خصوصيتك أولاً</span><span>تخزين محلي · لا يوجد اتصال عن بُعد مهيأ</span><span className="version">نسخة تأسيسية 0.1.0</span></footer>
    </section>
  </main>;
}
function Metric({title,value,foot,icon}:{title:string;value:string;foot:string;icon:React.ReactNode}) { return <article className="metric"><div className="metric-top"><span>{title}</span><span className="metric-icon">{icon}</span></div><strong>{value}</strong><small>{foot}</small></article>; }
