'use client';
import {useTranslations} from 'next-intl';
import {usePathname} from '@/lib/i18n/navigation';
import {LanguageSwitcher} from './language-switcher';
import {AudioLines, AudioWaveform, FolderKanban, LayoutDashboard, Library, Settings2, Sparkles, Search, Bell, Plus} from 'lucide-react';
import Link from 'next/link';

const items = [
  {key:'dashboard', href:'dashboard', icon:LayoutDashboard},
  {key:'generator', href:'generator', icon:AudioWaveform},
  {key:'projects', href:'dashboard#projects', icon:FolderKanban},
  {key:'library', href:'dashboard#library', icon:Library},
  {key:'settings', href:'dashboard#settings', icon:Settings2}
] as const;

export function AppShell({children, locale}: {children: React.ReactNode; locale: string}) {
  const t = useTranslations();
  const pathname = usePathname();
  return <div className="app-shell">
    <aside className="sidebar glass-panel">
      <Link href={`/${locale}/dashboard`} className="brand"><span className="brand-mark"><AudioLines size={22}/></span><span><b>SONICRAFT</b><small>AI SOUND STUDIO</small></span></Link>
      <div className="workspace-chip"><span className="workspace-dot"/><span>{t('common.workspace')}</span><span className="chevron">⌄</span></div>
      <div className="nav-caption">{locale === 'fa' ? 'فضای کار' : 'WORKSPACE'}</div>
      <nav className="side-nav">{items.map(({key,href,icon:Icon}) => <Link key={key} href={href.startsWith('dashboard#') ? `/${locale}/${href}` : `/${locale}/${href}`} className={`nav-link ${pathname.endsWith(href) ? 'active' : ''}`}><Icon size={18}/><span>{t(`nav.${key}`)}</span>{key==='generator' && <span className="nav-pulse"/>}</Link>)}</nav>
      <div className="sidebar-bottom"><div className="plan-card"><div className="plan-icon"><Sparkles size={16}/></div><b>{locale === 'fa' ? 'فضای خلاقیت نامحدود' : 'Unlimited creativity'}</b><p>{locale === 'fa' ? 'برای شروع، سرویس تولید صدا را متصل کن.' : 'Connect an audio provider to get started.'}</p><span className="plan-link">{locale === 'fa' ? 'مشاهده پلن‌ها' : 'Explore plans'} ↗</span></div><div className="profile-row"><div className="avatar">S</div><div><b>Studio Account</b><small>Free workspace</small></div><Settings2 size={17}/></div></div>
    </aside>
    <main className="main-area"><header className="topbar"><div className="mobile-brand"><AudioLines size={20}/> SONICRAFT</div><div className="search-box"><Search size={17}/><span>{t('common.search')}</span><kbd>⌘ K</kbd></div><div className="top-actions"><span className="credits-pill"><Sparkles size={15}/> 120 {t('common.credits')}</span><button className="icon-button" aria-label="Notifications"><Bell size={18}/><i/></button><LanguageSwitcher/><button className="new-project"><Plus size={16}/>{t('nav.newProject')}</button></div></header><div className="page-content">{children}</div></main>
  </div>;
}
