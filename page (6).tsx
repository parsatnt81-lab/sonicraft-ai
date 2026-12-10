import {getTranslations} from 'next-intl/server';
import {AppShell} from '@/components/app-shell';
import {AudioWaveform, Clapperboard, Layers3, WandSparkles, ArrowUpRight, Clock3, Sparkles} from 'lucide-react';
import Link from 'next/link';
import {redirect} from 'next/navigation';
import {createClient} from '@/lib/supabase/server';
import {ProjectManager} from '@/components/projects/project-manager';

export default async function DashboardPage({params}: {params: Promise<{locale: string}>}) {
  const {locale} = await params;
  const t = await getTranslations();
  let projects: Array<{id:string;name:string;description:string|null;status:string;updated_at:string}> = [];
  if (process.env.NEXT_PUBLIC_SUPABASE_URL && (process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)) {
    const supabase = await createClient();
    const {data: {user}} = await supabase.auth.getUser();
    if (!user) redirect(`/${locale}/login`);
    const {data} = await supabase.from('projects').select('id,name,description,status,updated_at').eq('user_id', user.id).eq('status','active').order('updated_at',{ascending:false}).limit(8);
    projects = data ?? [];
  }
  const actions = [
    {title:t('dashboard.scene'), desc:locale==='fa'?'یک صحنه را به لایه‌های صوتی تبدیل کن':'Turn a scene into layered sound', icon:Layers3, href:`/${locale}/generator`, tone:'caramel'},
    {title:t('dashboard.video'), desc:locale==='fa'?'برای ویدئو طراحی صدای هوشمند بساز':'Build sound design for video', icon:Clapperboard, href:'#', tone:'cream'},
    {title:t('dashboard.foley'), desc:locale==='fa'?'صداهای واقعی اشیا و حرکت':'Create realistic object and movement sounds', icon:WandSparkles, href:`/${locale}/generator`, tone:'bronze'},
    {title:t('dashboard.editor'), desc:locale==='fa'?'فایل‌ها را ویرایش و میکس کن':'Edit and mix your audio files', icon:AudioWaveform, href:'#', tone:'dark'}
  ];
  return <AppShell locale={locale}><section className="welcome-row"><div><div className="eyebrow"><span className="eyebrow-line"/> CREATIVE AUDIO WORKSPACE</div><h1>{t('dashboard.greeting')}</h1><p>{t('dashboard.subtitle')}</p></div><div className="date-chip"><Clock3 size={15}/>{new Intl.DateTimeFormat(locale==='fa'?'fa-IR':'en-US',{dateStyle:'long'}).format(new Date())}</div></section>
    <section className="hero-workspace"><div className="hero-copy"><span className="mini-label"><Sparkles size={14}/> AI SOUND DESIGN</span><h2>{locale==='fa'?'صدای تصویر بعدی‌ات را':'Give your next scene'}<br/><em>{locale==='fa'?'را همین‌جا خلق کن':'its own signature sound.'}</em></h2><p>{locale==='fa'?'از یک توصیف ساده شروع کن؛ استودیوی هوشمندت بقیه مسیر را همراهت می‌آید.':'Start with a description. Your intelligent sound studio helps shape the rest.'}</p><Link className="hero-cta" href={`/${locale}/generator`}>{t('dashboard.generate')} <ArrowUpRight size={17}/></Link></div><div className="hero-art" aria-label="Abstract sound wave artwork"><div className="orb orb-one"/><div className="orb orb-two"/><div className="sound-rings"><span/><span/><span/><span/><span/><span/><span/><span/><span/></div><div className="art-caption"><span>SONIC / 001</span><b>SHAPE THE SILENCE</b></div></div></section>
    <section className="section-block"><div className="section-heading"><div><span className="eyebrow">YOUR CREATIVE TOOLS</span><h3>{t('dashboard.quickCreate')}</h3></div><span className="section-count">04 MODULES</span></div><div className="action-grid">{actions.map(({title,desc,icon:Icon,href,tone})=><Link href={href} key={title} className={`action-card ${tone}`}><div className="action-icon"><Icon size={21}/></div><div><h4>{title}</h4><p>{desc}</p></div><ArrowUpRight className="action-arrow" size={18}/></Link>)}</div></section>
    <section className="section-block bottom-grid"><div className="recent-panel glass-panel" id="projects"><ProjectManager initialProjects={projects} locale={locale}/></div><div className="usage-panel glass-panel"><span className="eyebrow">WORKSPACE STATUS</span><h3>{locale==='fa'?'آماده خلق':'Ready to create'}</h3><div className="usage-meter"><span/></div><div className="usage-meta"><span>{locale==='fa'?'فضای پروژه':'Project storage'}</span><b>0 / 5 GB</b></div><div className="provider-status"><i/><span>{locale==='fa'?'موتور تولید صدا متصل نیست':'Audio provider not connected'}</span></div><p>{locale==='fa'?'برای فعال‌سازی تولید واقعی، کلید سرویس صوتی را در تنظیمات سرور اضافه کن.':'Add your audio provider credentials to enable real generation.'}</p></div></section>
  </AppShell>;
}
