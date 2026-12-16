import { NextRequest, NextResponse } from 'next/server';
import { runMermaidValidator, runStaticCodeScan } from '@/lib/rustBridge';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const type = body?.type;
    const content = typeof body?.content === 'string' ? body.content : '';

    if (type === 'mermaid') {
      return NextResponse.json(runMermaidValidator(content));
    }
    if (type === 'code') {
      return NextResponse.json(runStaticCodeScan(content));
    }

    return NextResponse.json({ ok: false, error: 'Tipe harus "mermaid" atau "code".' }, { status: 400 });
  } catch {
    return NextResponse.json({ ok: false, error: 'Body JSON tidak valid.' }, { status: 400 });
  }
}
