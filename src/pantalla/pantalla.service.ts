import { Injectable, NotFoundException } from '@nestjs/common';
import { randomInt } from 'crypto';
import { Ala } from '@prisma/client';
import { PrismaService } from 'prisma/prisma.service';
import {
  CreateItemDto,
  CreatePantallaDto,
  UpdateItemDto,
  UpdatePantallaDto,
} from './dto/pantalla.dto';

// Sin caracteres ambiguos (0/o, 1/l/i) para tipearlo fácil en la TV.
const ALFABETO = 'abcdefghjkmnpqrstuvwxyz23456789';
const LARGO_SLUG = 4;

@Injectable()
export class PantallaService {
  constructor(private prisma: PrismaService) {}

  /** Slug corto y único (reintenta si ya existe). */
  private async generarSlug(): Promise<string> {
    for (let intento = 0; intento < 20; intento++) {
      let slug = '';
      for (let i = 0; i < LARGO_SLUG; i++) slug += ALFABETO[randomInt(ALFABETO.length)];
      const existe = await this.prisma.pantalla.findUnique({ where: { slug } });
      if (!existe) return slug;
    }
    throw new Error('No se pudo generar un link único');
  }

  // ── Pantallas (gestión desde recepción) ──────────────────────
  async create(dto: CreatePantallaDto) {
    return this.prisma.pantalla.create({
      data: { ...dto, slug: await this.generarSlug() },
    });
  }

  findAll(ala?: Ala) {
    return this.prisma.pantalla.findMany({
      where: ala ? { ala } : undefined,
      include: { items: { orderBy: [{ orden: 'asc' }, { id: 'asc' }] } },
      orderBy: [{ ala: 'asc' }, { nombre: 'asc' }],
    });
  }

  async findOne(id: number) {
    const p = await this.prisma.pantalla.findUnique({
      where: { id },
      include: { items: { orderBy: [{ orden: 'asc' }, { id: 'asc' }] } },
    });
    if (!p) throw new NotFoundException(`Pantalla ${id} no existe`);
    return p;
  }

  async update(id: number, dto: UpdatePantallaDto) {
    await this.findOne(id);
    return this.prisma.pantalla.update({ where: { id }, data: dto });
  }

  async remove(id: number) {
    await this.findOne(id);
    return this.prisma.pantalla.delete({ where: { id } });
  }

  /** Genera un nuevo slug (invalida el link anterior). */
  async regenerarSlug(id: number) {
    await this.findOne(id);
    return this.prisma.pantalla.update({
      where: { id },
      data: { slug: await this.generarSlug() },
    });
  }

  // ── Contenido ────────────────────────────────────────────────
  /**
   * Regla: una pantalla muestra UN solo contenido activo a la vez.
   * El nuevo contenido queda activo si se pide explícitamente o si la pantalla
   * todavía no tiene ninguno activo; en ese caso desactiva a los demás.
   */
  async addItem(pantallaId: number, dto: CreateItemDto) {
    await this.findOne(pantallaId);
    let orden = dto.orden;
    if (orden === undefined) {
      const max = await this.prisma.pantallaItem.aggregate({
        where: { pantallaId },
        _max: { orden: true },
      });
      orden = (max._max.orden ?? -1) + 1;
    }
    const hayActivo =
      (await this.prisma.pantallaItem.count({ where: { pantallaId, activo: true } })) > 0;
    const activo = dto.activo ?? !hayActivo;

    return this.prisma.$transaction(async (tx) => {
      if (activo) {
        await tx.pantallaItem.updateMany({
          where: { pantallaId, activo: true },
          data: { activo: false },
        });
      }
      return tx.pantallaItem.create({ data: { ...dto, orden, pantallaId, activo } });
    });
  }

  async updateItem(itemId: number, dto: UpdateItemDto) {
    const item = await this.getItem(itemId);
    return this.prisma.$transaction(async (tx) => {
      if (dto.activo === true) {
        await tx.pantallaItem.updateMany({
          where: { pantallaId: item.pantallaId, activo: true, id: { not: itemId } },
          data: { activo: false },
        });
      }
      return tx.pantallaItem.update({ where: { id: itemId }, data: dto });
    });
  }

  async removeItem(itemId: number) {
    await this.getItem(itemId);
    return this.prisma.pantallaItem.delete({ where: { id: itemId } });
  }

  private async getItem(id: number) {
    const i = await this.prisma.pantallaItem.findUnique({ where: { id } });
    if (!i) throw new NotFoundException(`Contenido ${id} no existe`);
    return i;
  }

  // ── Público (lo consume la TV / tótem) ───────────────────────
  async getPublica(slug: string) {
    const p = await this.prisma.pantalla.findUnique({
      where: { slug },
      include: {
        items: {
          where: { activo: true },
          orderBy: [{ orden: 'asc' }, { id: 'asc' }],
        },
      },
    });
    if (!p || !p.activa) throw new NotFoundException('Pantalla no disponible');
    return {
      nombre: p.nombre,
      ala: p.ala,
      updatedAt: p.updatedAt,
      items: p.items.map(({ id, tipo, url, titulo, duracionSeg }) => ({
        id,
        tipo,
        url,
        titulo,
        duracionSeg,
      })),
    };
  }
}
