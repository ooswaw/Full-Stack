import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import { randomBytes } from 'crypto';
import { Order } from './order.entity';
import { Product } from '../products/product.entity';
import { AuthUser } from '../auth/auth';

@Injectable()
export class OrdersService {
  constructor(
    @InjectRepository(Order) private readonly orders: Repository<Order>,
    @InjectRepository(Product) private readonly products: Repository<Product>,
  ) {}
  async create(user: AuthUser, dto: { name: string; phone: string; address: string; items: { productId: number; quantity: number }[]; giftWrap?: boolean; giftNote?: string }) {
    if (!Array.isArray(dto.items) || dto.items.length === 0) throw new BadRequestException('Your cart is empty');
    if (!dto.name?.trim() || !dto.phone?.trim() || !dto.address?.trim()) throw new BadRequestException('Name, phone and delivery address are required');
    if (dto.items.some(i => !Number.isInteger(Number(i.productId)) || Number(i.productId) < 1)) throw new BadRequestException('Each product ID must be a positive integer');
    const ids = [...new Set(dto.items.map(i => Number(i.productId)))];
    if (dto.items.some(i => !Number.isInteger(Number(i.quantity)) || Number(i.quantity) < 1 || Number(i.quantity) > 99)) throw new BadRequestException('Each item quantity must be between 1 and 99');
    const products = await this.products.findBy({ id: In(ids) });
    if (products.length !== ids.length) throw new BadRequestException('One or more products are no longer available');
    const byId = new Map(products.map(p => [p.id, p]));
    const items = dto.items.map(i => {
      const p = byId.get(Number(i.productId))!;
      return { productId: p.id, name: p.name, price: Number(p.price), quantity: Number(i.quantity) };
    });
    const total = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
    const order = this.orders.create({
      reference: `MW-${randomBytes(4).toString('hex').toUpperCase()}`,
      customerId: user.id, customerName: dto.name.trim(), phone: dto.phone.trim(), address: dto.address.trim(),
      items, total, giftWrap: Boolean(dto.giftWrap), giftNote: dto.giftWrap ? (dto.giftNote?.trim() || null) : null,
    });
    return this.orders.save(order);
  }
  findMine(user: AuthUser) { return this.orders.find({ where: { customerId: user.id }, order: { createdAt: 'DESC' } }); }
  findAll() { return this.orders.find({ order: { createdAt: 'DESC' } }); }
}
