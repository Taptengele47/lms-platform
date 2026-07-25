// Run with: npm run prisma:seed
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

const categories = [
  'Programming', 'Data Science', 'Cybersecurity', 'AI', 'Cloud Computing',
  'Design', 'Marketing', 'Finance', 'Photography', 'Business', 'Languages', 'Music',
];

async function main() {
  for (const [i, name] of categories.entries()) {
    const slug = name.toLowerCase().replace(/\s+/g, '-');
    await prisma.category.upsert({
      where: { slug },
      update: {},
      create: { name, slug, sortOrder: i },
    });
  }

  const adminEmail = 'admin@learnhub.dev';
  const existingAdmin = await prisma.user.findUnique({ where: { email: adminEmail } });
  if (!existingAdmin) {
    await prisma.user.create({
      data: {
        firstName: 'Platform',
        lastName: 'Admin',
        email: adminEmail,
        password: await bcrypt.hash('ChangeMe123', 12),
        role: 'ADMIN',
        status: 'ACTIVE',
        isEmailVerified: true,
      },
    });
    console.log(`Seeded admin user: ${adminEmail} / ChangeMe123 (change this immediately)`);
  }

  console.log('Seed complete.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
