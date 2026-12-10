import {NextResponse, type NextRequest} from 'next/server';
import {createClient} from '@/lib/supabase/server';

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get('code');
  const locale = request.nextUrl.searchParams.get('locale') === 'en' ? 'en' : 'fa';
  if (code) {
    const supabase = await createClient();
    const {error} = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(new URL(`/${locale}/dashboard`, request.url));
  }
  return NextResponse.redirect(new URL(`/${locale}/login?error=auth_callback`, request.url));
}
