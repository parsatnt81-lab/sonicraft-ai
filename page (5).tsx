import {getTranslations} from 'next-intl/server';
import {AppShell} from '@/components/app-shell';
import {GeneratorForm} from '@/components/generator-form';
export default async function GeneratorPage({params}: {params: Promise<{locale: string}>}) {
  const {locale} = await params;
  const t = await getTranslations('generator');
  return <AppShell locale={locale}><div className="generator-page"><div className="eyebrow"><span className="eyebrow-line"/> SOUND CREATION LAB</div><h1>{t('title')}</h1><p className="page-lead">{t('subtitle')}</p><GeneratorForm locale={locale}/></div></AppShell>;
}
