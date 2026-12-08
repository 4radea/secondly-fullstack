import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { ProdukModule } from './produk/produk.module.js';
import { PrismaModule } from './prisma/prisma.module.js';

@Module({
  imports: [
    // Memuat variabel dari file .env (termasuk DATABASE_URL untuk Prisma)
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    ProdukModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
