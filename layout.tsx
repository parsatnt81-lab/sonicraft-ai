import type {Metadata} from 'next';
import {NextIntlClientProvider} from 'next-intl';
import {getMessages, setRequestLocale} from 'next-intl/server';
import {notFound} from 'next/navigation';
import {routing} from '@/lib/i18n/routing';
import '../globals.css';

export const metadata: Metadata = {
  title: 'SONICRAFT AI — Sound Design Studio',
  description: 'A professional AI-powered sound design studio.'
};

export function generateStaticParams() { return routing.locales.map((locale) => ({locale})); }

export default async function LocaleLayout({children, params}: Readonly<{children: React.ReactNode; params: Promise<{locale: string}>}>) {
  const {locale} = await params;
  if (!routing.locales.includes(locale as 'fa' | 'en')) notFound();
  setRequestLocale(locale);
  const messages = await getMessages();
  return <html lang={locale} dir={locale === 'fa' ? 'rtl' : 'ltr'}><body><NextIntlClientProvider messages={messages}>{children}</NextIntlClientProvider></body></html>;
}
