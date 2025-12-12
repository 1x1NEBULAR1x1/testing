import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  // Clear existing data
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.cartItem.deleteMany();
  await prisma.cart.deleteMany();
  await prisma.product.deleteMany();
  await prisma.user.deleteMany();

  // Create admin user
  const adminPassword = await bcrypt.hash('admin123', 10);
  const admin = await prisma.user.create({
    data: {
      email: 'admin@shop.com',
      password: adminPassword,
      name: 'Admin User',
      role: 'ADMIN',
    },
  });

  // Create regular user
  const userPassword = await bcrypt.hash('user123', 10);
  const user = await prisma.user.create({
    data: {
      email: 'user@shop.com',
      password: userPassword,
      name: 'Test User',
      role: 'USER',
    },
  });

  // Create products
  const products = await Promise.all([
    prisma.product.create({
      data: {
        name: 'Laptop Dell XPS 15',
        description: 'Powerful laptop with 16GB RAM, Intel i7, 512GB SSD',
        price: 1499.99,
        stock: 10,
        imageUrl: 'https://m.media-amazon.com/images/I/81yFhIRb8bL._AC_SX466_.jpg',
      },
    }),
    prisma.product.create({
      data: {
        name: 'iPhone 15 Pro',
        description: 'Latest iPhone with A17 chip, 256GB storage',
        price: 999.99,
        stock: 15,
        imageUrl: 'https://cdsassets.apple.com/live/7WUAS350/images/tech-specs/iphone_15_pro.png',
      },
    }),
    prisma.product.create({
      data: {
        name: 'Sony WH-1000XM5',
        description: 'Premium noise-cancelling wireless headphones',
        price: 349.99,
        stock: 20,
        imageUrl: 'https://cdn.x-kom.pl/i/setup/images/prod/big/product-new-big,,2022/5/pr_2022_5_12_19_16_9_708_02.jpg',
      },
    }),
    prisma.product.create({
      data: {
        name: 'Samsung 4K Monitor',
        description: '32-inch 4K UHD monitor with HDR support',
        price: 599.99,
        stock: 8,
        imageUrl: 'https://f00.esfr.pl/foto/3/81012135857/18cebddfbf04238fd39549a19fa3e6b4/samsung-monitor-samsung-28-lu28r550u-4k,81012135857_5.webp',
      },
    }),
    prisma.product.create({
      data: {
        name: 'Logitech MX Master 3S',
        description: 'Wireless mouse with ergonomic design',
        price: 99.99,
        stock: 30,
        imageUrl: 'https://f00.esfr.pl/foto/4/144352928721/1088f5d30ce72ed55e4c6f160692d8e1/logitech-mysz-bezp-anywhere-3s-do-mac-space-gray,144352928721_5.webp',
      },
    }),
    prisma.product.create({
      data: {
        name: 'Mechanical Keyboard RGB',
        description: 'Gaming keyboard with Cherry MX switches',
        price: 149.99,
        stock: 12,
        imageUrl: 'https://prod-api.mediaexpert.pl/api/images/gallery_500_500/thumbnails/images/74/7459490/Klawiatura-MAD-DOG-GK510K-1.jpg',
      },
    }),
  ]);

  console.log('Database seeded successfully!');
  console.log('Admin:', { email: 'admin@shop.com', password: 'admin123' });
  console.log('User:', { email: 'user@shop.com', password: 'user123' });
  console.log('Products created:', products.length);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

