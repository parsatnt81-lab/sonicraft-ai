'use client';
import {useLocale} from 'next-intl';
import {usePathname, useRouter} from '@/lib/i18n/navigation';

export function LanguageSwitcher() {
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();
  const next = locale === 'fa' ? 'en' : 'fa';
  return <button className="language-switch" onClick={() => router.replace(pathname, {locale: next})} aria-label="Switch language">{next === 'fa' ? 'فارسی' : 'English'} <span>↗</span></button>;
}
