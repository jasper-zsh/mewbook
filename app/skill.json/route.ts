import { NextResponse } from 'next/server';
import { getCachedSkillContent } from '@/lib/skill-generator';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const jsonContent = await getCachedSkillContent('skill.json');
    const parsed = JSON.parse(jsonContent);

    return NextResponse.json(parsed, {
      status: 200,
      headers: {
        'Cache-Control': 'public, max-age=300, stale-while-revalidate=600',
      },
    });
  } catch (error) {
    console.error('Error serving skill.json:', error);
    return NextResponse.json(
      { error: 'Internal Server Error' },
      { status: 500 }
    );
  }
}
