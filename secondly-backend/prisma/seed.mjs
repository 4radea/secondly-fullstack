/**
 * Seed data awal katalog Secondly (3 produk contoh, sama seperti data array
 * pada Pekan 9). Aman dijalankan berulang kali (upsert berdasarkan nama).
 *
 * Jalankan: npm run db:seed
 */
import pkg from '@prisma/client';

const { PrismaClient } = pkg;
const prisma = new PrismaClient();

const dataAwal = [
  {
    nama: 'Laptop Bekas',
    kategori: 'Elektronik',
    harga: 3500000,
    kondisi: 'Bekas - Sangat Baik',
    status: 'Tersedia',
  },
  {
    nama: 'Sepatu Sneakers',
    kategori: 'Sepatu',
    harga: 250000,
    kondisi: 'Bekas - Baik',
    status: 'Tersedia',
  },
  {
    nama: 'Buku Pemrograman',
    kategori: 'Buku',
    harga: 75000,
    kondisi: 'Bekas - Baik',
    status: 'Tersedia',
  },
];

try {
  for (const item of dataAwal) {
    await prisma.produk.upsert({
      where: { nama: item.nama },
      update: {},
      create: item,
    });
  }
  const total = await prisma.produk.count();
  console.log(`[seed] Selesai. Total produk di database: ${total}`);
} catch (error) {
  console.error('[seed] Gagal mengisi data:', error);
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}
