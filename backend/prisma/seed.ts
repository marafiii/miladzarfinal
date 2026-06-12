import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error('DATABASE_URL is required');
}

const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

function slug(name: string): string {
  return name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
}

const ROOT_CATEGORIES = [
  { name: 'Necklace',      sortOrder: 1 },
  { name: 'Bracelet',      sortOrder: 2 },
  { name: 'Ring',          sortOrder: 3 },
  { name: 'Earrings',      sortOrder: 4 },
  { name: 'Anklet',        sortOrder: 5 },
  { name: 'Men',           sortOrder: 6 },
  { name: 'Collections',   sortOrder: 7 },
  { name: 'Sale',          sortOrder: 8 },
  { name: 'New Arrivals',  sortOrder: 9 },
];

const SUB_CATEGORIES: Record<string, { name: string; sortOrder: number }[]> = {
  Necklace: [
    { name: 'Gold Necklace',    sortOrder: 1 },
    { name: 'Silver Necklace',  sortOrder: 2 },
    { name: 'Pendant Necklace', sortOrder: 3 },
    { name: 'Chain Necklace',   sortOrder: 4 },
  ],
  Bracelet: [
    { name: 'Gold Bracelet',   sortOrder: 1 },
    { name: 'Silver Bracelet', sortOrder: 2 },
    { name: 'Tennis Bracelet', sortOrder: 3 },
    { name: 'Bangle',          sortOrder: 4 },
  ],
  Ring: [
    { name: 'Engagement Ring', sortOrder: 1 },
    { name: 'Wedding Ring',    sortOrder: 2 },
    { name: 'Cocktail Ring',   sortOrder: 3 },
    { name: 'Signet Ring',     sortOrder: 4 },
  ],
  Earrings: [
    { name: 'Stud Earrings', sortOrder: 1 },
    { name: 'Hoop Earrings', sortOrder: 2 },
    { name: 'Drop Earrings', sortOrder: 3 },
    { name: 'Huggie Earrings', sortOrder: 4 },
  ],
  Anklet: [
    { name: 'Gold Anklet',   sortOrder: 1 },
    { name: 'Silver Anklet', sortOrder: 2 },
  ],
  Men: [
    { name: "Men's Ring",     sortOrder: 1 },
    { name: "Men's Bracelet", sortOrder: 2 },
    { name: "Men's Chain",    sortOrder: 3 },
    { name: "Men's Pendant",  sortOrder: 4 },
  ],
  Collections: [
    { name: 'Bridal Collection',  sortOrder: 1 },
    { name: 'Classic Collection', sortOrder: 2 },
    { name: 'Modern Collection',  sortOrder: 3 },
  ],
};

async function main() {
  console.log('🌱 Seeding categories...');

  for (const root of ROOT_CATEGORIES) {
    const rootSlug = slug(root.name);
    const parent = await prisma.category.upsert({
      where: { slug: rootSlug },
      update: {},
      create: {
        name: root.name,
        slug: rootSlug,
        sortOrder: root.sortOrder,
        isActive: true,
      },
    });

    const children = SUB_CATEGORIES[root.name] ?? [];
    for (const child of children) {
      const childSlug = slug(child.name);
      await prisma.category.upsert({
        where: { slug: childSlug },
        update: {},
        create: {
          name: child.name,
          slug: childSlug,
          parentId: parent.id,
          sortOrder: child.sortOrder,
          isActive: true,
        },
      });
    }
    console.log(`  ✓ ${root.name} (${children.length} subcategories)`);
  }

  console.log('✅ Seeding complete.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
