import {NextResponse} from 'next/server';
import {createClient} from '@/lib/supabase/server';
import {projectInput} from '@/lib/validation/project';

export const dynamic = 'force-dynamic';

export async function GET() {
  const supabase = await createClient();
  const {data: {user}, error: authError} = await supabase.auth.getUser();
  if (authError || !user) return NextResponse.json({error: 'UNAUTHENTICATED'}, {status: 401});
  const {data, error} = await supabase.from('projects').select('id,name,description,status,created_at,updated_at').eq('user_id', user.id).neq('status', 'deleted').order('updated_at', {ascending: false});
  if (error) return NextResponse.json({error: 'PROJECTS_FETCH_FAILED'}, {status: 500});
  return NextResponse.json({projects: data});
}

export async function POST(request: Request) {
  const supabase = await createClient();
  const {data: {user}, error: authError} = await supabase.auth.getUser();
  if (authError || !user) return NextResponse.json({error: 'UNAUTHENTICATED'}, {status: 401});
  const parsed = projectInput.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({error: 'INVALID_INPUT', details: parsed.error.flatten()}, {status: 400});
  const {data, error} = await supabase.from('projects').insert({user_id: user.id, ...parsed.data}).select('id,name,description,status,created_at,updated_at').single();
  if (error) return NextResponse.json({error: 'PROJECT_CREATE_FAILED'}, {status: 500});
  return NextResponse.json({project: data}, {status: 201});
}
