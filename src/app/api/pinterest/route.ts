import { NextRequest, NextResponse } from 'next/server';
import { fetchPinterestReferences } from '@/lib/pinterest';

interface PinterestRequestBody {
  query?: string;
  uiStyle?: string;
  pinterestUrl?: string;
}

export async function POST(req: NextRequest) {
  let body: PinterestRequestBody;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: 'Body JSON tidak valid.' }, { status: 400 });
  }

  const query = body.query?.trim() || '';
  const pinterestUrl = body.pinterestUrl?.trim() || '';
  if (!query && !pinterestUrl) {
    return NextResponse.json(
      { ok: false, error: 'Isi kata kunci proyek atau URL Pinterest terlebih dahulu.' },
      { status: 400 }
    );
  }

  const references = await fetchPinterestReferences({
    query: query || 'web app ui ux',
    uiStyle: body.uiStyle,
    pinterestUrl,
  });

  return NextResponse.json({
    ok: true,
    count: references.length,
    references,
  });
}
