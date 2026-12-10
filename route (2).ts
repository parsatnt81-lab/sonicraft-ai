import {NextResponse} from 'next/server';
import {createClient} from '@/lib/supabase/server';
import {projectPatch} from '@/lib/validation/project';

type Context = {params: Promise<{id: string}>};

export async function PATCH(request: Request, {params}: Context) {
  const {id} = await params;
  const supabase = await createClient();
  const {data: {user}} = await supabase.auth.getUser();
  if (!user) return NextResponse.json({error: 'UNAUTHENTICATED'}, {status: 401});
  const parsed = projectPatch.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({error: 'INVALID_INPUT'}, {status: 400});
  const {data, error} = await supabase.from('projects').update({...parsed.data, updated_at: new Date().toISOString()}).eq('id', id).eq('user_id', user.id).select('id,name,description,status,updated_at').maybeSingle();
  if (error) return NextResponse.json({error: 'PROJECT_UPDATE_FAILED'}, {status: 500});
  if (!data) return NextResponse.json({error: 'NOT_FOUND'}, {status: 404});
  return NextResponse.json({project: data});
}

export async function DELETE(_request: Request, {params}: Context) {
  const {id} = await params;
  const supabase = await createClient();
  const {data: {user}} = await supabase.auth.getUser();
  if (!user) return NextResponse.json({error: 'UNAUTHENTICATED'}, {status: 401});
  const {data, error} = await supabase.from('projects').update({status: 'deleted', updated_at: new Date().toISOString()}).eq('id', id).eq('user_id', user.id).select('id').maybeSingle();
  if (error) return NextResponse.json({error: 'PROJECT_DELETE_FAILED'}, {status: 500});
  if (!data) return NextResponse.json({error: 'NOT_FOUND'}, {status: 404});
  return NextResponse.json({ok: true});
}
