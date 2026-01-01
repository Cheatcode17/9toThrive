const { PrismaClient } = require('@prisma/client');
const fs = require('fs');
const path = require('path');

async function main() {
  const prisma = new PrismaClient();
  const productsPath = path.join(__dirname, '..', 'src', 'products.json');
  const raw = fs.readFileSync(productsPath, 'utf8');
  const data = JSON.parse(raw);

  for (const p of data) {
    // create product
    const created = await prisma.product.create({
      data: {
        externalId: p.id,
        name: p.name,
        description: p.description || null,
        price: p.price,
        originalPrice: p.originalPrice || null,
        image: p.image || null,
        category: p.category || null,
        badge: p.badge || null,
        badgeText: p.badgeText || null,
        stock: p.stock ?? null
      }
    });
    // create reviews
    if (Array.isArray(p.reviews)) {
      for (const r of p.reviews) {
        await prisma.review.create({
          data: {
            author: r.author || 'Anonymous',
            rating: r.rating || 0,
            text: r.text || null,
            productId: created.id
          }
        });
      }
    }
  }

  console.log('Seed complete');
  await prisma.$disconnect();
}

main().catch(e => { console.error(e); process.exit(1); });
