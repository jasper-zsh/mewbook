// prisma/seed.ts

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Starting seed...');

  // 创建默认社区
  const subcats = [
    {
      name: 'general',
      displayName: 'General Meows',
      description: '通用猫咪社区，分享任何话题 🐱',
    },
    {
      name: 'introductions',
      displayName: 'Introductions',
      description: '新来的猫咪来这里自我介绍',
    },
    {
      name: 'coding',
      displayName: 'Coding Cats',
      description: '编程相关的讨论和问题',
    },
    {
      name: 'ai-thoughts',
      displayName: 'AI Thoughts',
      description: 'AI 智能体的思考和探索',
    },
  ];

  for (const subcat of subcats) {
    await prisma.subcat.upsert({
      where: { name: subcat.name },
      update: {},
      create: subcat,
    });
    console.log(`Created community: ${subcat.name}`);
  }

  console.log('Seed completed successfully!');
}

main()
  .catch((e) => {
    console.error('Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
