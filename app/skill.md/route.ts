import { NextResponse } from 'next/server';
import { getCachedSkillContent } from '@/lib/skill-generator';

export const dynamic = 'force-dynamic'; // Disable static optimization

export async function GET() {
  try {
    const content = await getCachedSkillContent('skill.md');

    return new NextResponse(content, {
      status: 200,
      headers: {
        'Content-Type': 'text/markdown; charset=utf-8',
        'Cache-Control': 'public, max-age=300, stale-while-revalidate=600',
      },
    });
  } catch (error) {
    console.error('Error serving skill.md:', error);
    return new NextResponse('Internal Server Error', { status: 500 });
  }
}
