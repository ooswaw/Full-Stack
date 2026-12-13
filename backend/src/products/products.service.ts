import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like } from 'typeorm';
import { Product } from './product.entity';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';

@Injectable()
export class ProductsService {
  constructor(@InjectRepository(Product) private readonly productsRepository: Repository<Product>) {}

  findAll(filters: { search?: string; tag?: string } = {}) {
    const where: any = {};
    if (filters.search) where.name = Like(`%${filters.search}%`);
    if (filters.tag) where.tag = filters.tag;
    return this.productsRepository.find({ where, order: { id: 'ASC' } });
  }

  async findOne(id: number) {
    const product = await this.productsRepository.findOneBy({ id });
    if (!product) throw new NotFoundException(`Product with ID ${id} was not found`);
    return product;
  }

  async create(dto: CreateProductDto) {
    const product = this.productsRepository.create({ ...dto, tag: dto.tag ?? null, img: dto.img ?? null });
    return this.productsRepository.save(product);
  }

  async update(id: number, dto: UpdateProductDto) {
    const product = await this.findOne(id);
    Object.assign(product, dto);
    return this.productsRepository.save(product);
  }

  async remove(id: number) {
    const product = await this.findOne(id);
    await this.productsRepository.remove(product);
    return { message: 'Product deleted successfully', id };
  }
}
