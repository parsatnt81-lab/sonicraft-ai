import {NextResponse} from 'next/server';
import {z} from 'zod';
import {getAudioProvider} from '@/lib/ai/provider';

const schema = z.object({
  prompt: z.string().trim().min(5).max(1200),
  durationSeconds: z.number().int().min(1).max(60),
  variations: z.number().int().min(1).max(4),
  category: z.enum(['cinematic','foley','nature','scifi','ambience','ui']),
  locale: z.enum(['fa','en'])
});

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({error:'Invalid generation request', details:parsed.error.flatten()}, {status:400});
  try {
    const result = await getAudioProvider().generate(parsed.data, request.signal);
    return NextResponse.json({items:result});
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Generation provider unavailable';
    return NextResponse.json({error:message, code:'PROVIDER_NOT_CONFIGURED'}, {status:503});
  }
}
