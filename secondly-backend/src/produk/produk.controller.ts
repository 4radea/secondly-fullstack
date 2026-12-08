import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  ParseIntPipe,
} from '@nestjs/common';
import { ProdukService } from './produk.service.js';
import { CreateProdukDto } from './dto/create-produk.dto.js';
import { UpdateProdukDto } from './dto/update-produk.dto.js';

@Controller('produk')
export class ProdukController {
  constructor(private readonly produkService: ProdukService) {}

  @Post()
  create(@Body() createProdukDto: CreateProdukDto) {
    return this.produkService.create(createProdukDto);
  }

  @Get()
  findAll() {
    return this.produkService.findAll();
  }

  // Nilai tambah: statistik katalog (query lanjutan: count + aggregate).
  // Dideklarasikan sebelum ':id' agar tidak tertangkap ParseIntPipe.
  @Get('statistik')
  statistik() {
    return this.produkService.statistik();
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.produkService.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateProdukDto: UpdateProdukDto,
  ) {
    return this.produkService.update(id, updateProdukDto);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.produkService.remove(id);
  }
}
