import {
  Inject,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { desc, eq } from 'drizzle-orm';

import { DB } from '../database/database.provider';
import type { Database } from '../database/database.provider';
import { products } from '../db/schema';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';

@Injectable()
export class ProductsService {
  constructor(@Inject(DB) private readonly db: Database) {}

  async create(dto: CreateProductDto) {
    console.log('[PRODUCTS] Creando producto:', dto.nombre);

    const inserted = await this.db
      .insert(products)
      .values({
        nombre: dto.nombre,
        precio: dto.precio.toFixed(2),
        descripcion: dto.descripcion ?? null,
        cantidad: dto.cantidad,
      })
      .$returningId();

    const id = inserted[0]?.id;

    if (!id) {
      console.error('[PRODUCTS] Error al obtener ID del producto creado');
      throw new InternalServerErrorException('Error al crear producto');
    }

    console.log('[PRODUCTS] Producto creado con ID:', id);

    return this.findOne(id);
  }

  async findAll() {
    console.log('[PRODUCTS] Listando productos');

    return this.db.select().from(products).orderBy(desc(products.id));
  }

  async findOne(id: number) {
    console.log('[PRODUCTS] Buscando producto ID:', id);

    const [product] = await this.db
      .select()
      .from(products)
      .where(eq(products.id, id))
      .limit(1);

    if (!product) {
      console.warn('[PRODUCTS] Producto no encontrado ID:', id);
      throw new NotFoundException('Producto no encontrado');
    }

    return product;
  }

  async update(id: number, dto: UpdateProductDto) {
    await this.findOne(id);

    console.log('[PRODUCTS] Actualizando producto ID:', id);

    const data = {
      ...(dto.nombre !== undefined && { nombre: dto.nombre }),
      ...(dto.precio !== undefined && { precio: dto.precio.toFixed(2) }),
      ...(dto.descripcion !== undefined && { descripcion: dto.descripcion }),
      ...(dto.cantidad !== undefined && { cantidad: dto.cantidad }),
    };

    if (Object.keys(data).length === 0) {
      console.warn('[PRODUCTS] No se enviaron datos para actualizar ID:', id);
      return this.findOne(id);
    }

    await this.db.update(products).set(data).where(eq(products.id, id));

    return this.findOne(id);
  }

  async remove(id: number) {
    await this.findOne(id);

    console.log('[PRODUCTS] Eliminando producto ID:', id);

    await this.db.delete(products).where(eq(products.id, id));

    return {
      message: 'Producto eliminado correctamente',
      id,
    };
  }
}
