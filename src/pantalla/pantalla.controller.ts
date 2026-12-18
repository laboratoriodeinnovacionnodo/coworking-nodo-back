import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { Ala } from '@prisma/client';
import { PantallaService } from './pantalla.service';
import {
  CreateItemDto,
  CreatePantallaDto,
  UpdateItemDto,
  UpdatePantallaDto,
} from './dto/pantalla.dto';

@ApiTags('pantallas')
@Controller('pantallas')
export class PantallaController {
  constructor(private readonly service: PantallaService) {}

  @Post()
  create(@Body() dto: CreatePantallaDto) {
    return this.service.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Lista pantallas, opcionalmente filtradas por ala (ALA1 | ALA2)' })
  findAll(@Query('ala') ala?: Ala) {
    return this.service.findAll(ala);
  }

  /** Endpoint que consume la TV: GET /pantallas/publica/:slug */
  @Get('publica/:slug')
  @ApiOperation({ summary: 'Contenido activo de una pantalla (público, por slug)' })
  getPublica(@Param('slug') slug: string) {
    return this.service.getPublica(slug);
  }

  // Contenido (declarado antes de ':id' no es necesario, rutas distintas)
  @Patch('items/:itemId')
  updateItem(@Param('itemId', ParseIntPipe) itemId: number, @Body() dto: UpdateItemDto) {
    return this.service.updateItem(itemId, dto);
  }

  @Delete('items/:itemId')
  removeItem(@Param('itemId', ParseIntPipe) itemId: number) {
    return this.service.removeItem(itemId);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.service.findOne(id);
  }

  @Patch(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdatePantallaDto) {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.service.remove(id);
  }

  @Post(':id/regenerar-link')
  regenerar(@Param('id', ParseIntPipe) id: number) {
    return this.service.regenerarSlug(id);
  }

  @Post(':id/items')
  addItem(@Param('id', ParseIntPipe) id: number, @Body() dto: CreateItemDto) {
    return this.service.addItem(id, dto);
  }
}
