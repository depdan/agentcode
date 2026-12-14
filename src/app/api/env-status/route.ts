import { NextResponse } from 'next/server';

export async function GET() {
  return NextResponse.json({
    github: Boolean(process.env.GITHUB_TOKEN?.trim()),
    gemini: Boolean(process.env.GEMINI_API_KEY?.trim()),
    groq: Boolean(process.env.GROQ_API_KEY?.trim()),
  });
}
