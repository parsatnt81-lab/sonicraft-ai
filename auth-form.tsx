'use client';
import {useState} from 'react';
import {useRouter} from 'next/navigation';
import {createClient} from '@/lib/supabase/client';
import {AudioLines, LoaderCircle} from 'lucide-react';

export function AuthForm({locale}: {locale: string}) {
  const isFa = locale === 'fa';
  const router = useRouter();
  const [mode, setMode] = useState<'login'|'signup'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setMessage('');
    try {
      const supabase = createClient();
      if (mode === 'signup') {
        const {data, error} = await supabase.auth.signUp({email, password, options: {data: {name}, emailRedirectTo: `${window.location.origin}/auth/callback?locale=${locale}`}});
        if (error) throw error;
        if (data.session) router.push(`/${locale}/dashboard`);
        else setMessage(isFa ? 'حساب ساخته شد. ایمیل تأیید را بررسی کن.' : 'Account created. Check your email to confirm it.');
      } else {
        const {error} = await supabase.auth.signInWithPassword({email, password});
        if (error) throw error;
        router.push(`/${locale}/dashboard`); router.refresh();
      }
    } catch (error) { setMessage(error instanceof Error ? error.message : (isFa ? 'خطایی رخ داد.' : 'Something went wrong.')); }
    finally { setBusy(false); }
  }

  return <main className="auth-page"><section className="auth-card glass-panel"><a className="brand auth-brand" href={`/${locale}`}><span className="brand-mark"><AudioLines size={22}/></span><span><b>SONICRAFT</b><small>AI SOUND STUDIO</small></span></a><span className="eyebrow">YOUR PRIVATE SOUND SPACE</span><h1>{mode === 'login' ? (isFa ? 'به استودیوت برگرد' : 'Welcome back') : (isFa ? 'استودیوی خودت را بساز' : 'Create your studio')}</h1><p>{isFa ? 'پروژه‌ها و صداهای تو در یک فضای امن نگهداری می‌شوند.' : 'Your projects and audio assets, kept in your own secure workspace.'}</p>
    <div className="auth-tabs"><button type="button" className={mode==='login'?'selected':''} onClick={()=>setMode('login')}>{isFa?'ورود':'Sign in'}</button><button type="button" className={mode==='signup'?'selected':''} onClick={()=>setMode('signup')}>{isFa?'ثبت‌نام':'Create account'}</button></div>
    <form onSubmit={submit} className="auth-form">{mode==='signup' && <label>{isFa?'نام نمایشی':'Display name'}<input value={name} onChange={e=>setName(e.target.value)} maxLength={80} required/></label>}<label>{isFa?'ایمیل':'Email'}<input type="email" autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} required/></label><label>{isFa?'رمز عبور':'Password'}<input type="password" autoComplete={mode==='login'?'current-password':'new-password'} minLength={8} value={password} onChange={e=>setPassword(e.target.value)} required/></label><button className="hero-cta auth-submit" disabled={busy}>{busy && <LoaderCircle size={16} className="spin"/>}{mode==='login'?(isFa?'ورود به استودیو':'Enter studio'):(isFa?'ساخت حساب':'Create account')}</button></form>{message && <p className="auth-message" role="status">{message}</p>}<a className="auth-back" href={`/${locale}`}>{isFa?'بازگشت به صفحه اصلی':'Back to home'}</a></section></main>;
}
