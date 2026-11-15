
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Product } from './product.entity';

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(Product)
    private productsRepository: Repository<Product>,
  ) {}

  // Get all products
  findAll() {
    return this.productsRepository.find();
  }

  // Get one product by ID
  async findOne(id: number) {
    const product = await this.productsRepository.findOneBy({ id });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    return product;
  }

  // Create a product
  create(data: Partial<Product>) {
    const product = this.productsRepository.create(data);
    return this.productsRepository.save(product);
  }

  // Update a product
  async update(id: number, data: Partial<Product>) {
    const product = await this.findOne(id);

    Object.assign(product, data);

    return this.productsRepository.save(product);
  }

  // Delete a product
  async remove(id: number) {
    const product = await this.findOne(id);

    await this.productsRepository.remove(product);

    return { message: 'Product deleted successfully' };
  }
}
