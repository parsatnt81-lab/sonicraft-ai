import {notFound} from 'next/navigation';
import {AuthForm} from '@/components/auth/auth-form';

export default async function LoginPage({params}: {params: Promise<{locale: string}>}) {
  const {locale} = await params;
  if (locale !== 'fa' && locale !== 'en') notFound();
  return <AuthForm locale={locale}/>;
}
