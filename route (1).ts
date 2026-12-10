import {NextResponse} from 'next/server';
import {randomUUID} from 'node:crypto';
import {extname} from 'node:path';
import {createClient} from '@/lib/supabase/server';
import {z} from 'zod';

const inputSchema = z.object({
  filename: z.string().trim().min(1).max(180),
  mimeType: z.enum(['audio/mpeg','audio/wav','audio/x-wav','audio/mp4','audio/aac','audio/ogg','audio/flac','video/mp4','video/quicktime','video/webm']),
  sizeBytes: z.number().int().positive().max(250 * 1024 * 1024),
  projectId: z.string().uuid().optional()
});

const extensionByMime: Record<string, string> = {
  'audio/mpeg': '.mp3', 'audio/wav': '.wav', 'audio/x-wav': '.wav', 'audio/mp4': '.m4a',
  'audio/aac': '.aac', 'audio/ogg': '.ogg', 'audio/flac': '.flac', 'video/mp4': '.mp4',
  'video/quicktime': '.mov', 'video/webm': '.webm'
};

export async function POST(request: Request) {
  const supabase = await createClient();
  const {data: {user}} = await supabase.auth.getUser();
  if (!user) return NextResponse.json({error: 'UNAUTHENTICATED'}, {status: 401});
  const parsed = inputSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({error: 'INVALID_UPLOAD', details: parsed.error.flatten()}, {status: 400});
  const {filename, mimeType, sizeBytes, projectId} = parsed.data;
  if (projectId) {
    const {data: project} = await supabase.from('projects').select('id').eq('id', projectId).eq('user_id', user.id).maybeSingle();
    if (!project) return NextResponse.json({error: 'PROJECT_NOT_FOUND'}, {status: 404});
  }
  const extension = extensionByMime[mimeType] ?? extname(filename).slice(0, 10);
  const storageKey = `${user.id}/${randomUUID()}${extension}`;
  const {data, error} = await supabase.storage.from('user-media-private').createSignedUploadUrl(storageKey);
  if (error || !data) return NextResponse.json({error: 'UPLOAD_URL_FAILED'}, {status: 500});
  return NextResponse.json({bucket: 'user-media-private', path: data.path, token: data.token, signedUrl: data.signedUrl, originalFilename: filename, mimeType, sizeBytes, projectId: projectId ?? null}, {status: 201});
}
