import { ConflictException, Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { hash, compare } from 'bcryptjs';
import { Customer } from './customer.entity';
import { CreateCustomerDto } from './dto/create-customer.dto';
import { UpdateCustomerDto } from './dto/update-customer.dto';
import { LoginCustomerDto } from './dto/login-customer';
import { issueToken } from '../auth/auth';

@Injectable()
export class CustomersService {
  constructor(@InjectRepository(Customer) private readonly customersRepository: Repository<Customer>) {}
  private safeCustomer(customer: Customer) { const { password, ...safe } = customer; return safe; }

  async create(dto: CreateCustomerDto) {
    if ( await this.customersRepository.findOneBy({ email: dto.email })) throw new ConflictException('An account with this email already exists');
    const customer = this.customersRepository.create({ ...dto, role: 'customer', password: await hash(dto.password, 10), phone: dto.phone ?? null, address: dto.address ?? null });
    const saved = await this.customersRepository.save(customer);
    return { ...this.safeCustomer(saved), token: issueToken({ id: saved.id, role: saved.role, email: saved.email }) };
  }
  async findAll() { return (await this.customersRepository.find({ order: { id: 'ASC' } })).map(c => this.safeCustomer(c)); }
  async findOne(id: number) {
    const customer = await this.customersRepository.findOneBy({ id });
    if (!customer) throw new NotFoundException(`Customer with ID ${id} was not found`);
    return this.safeCustomer(customer);
  }
  async update(id: number, dto: UpdateCustomerDto) {
    const customer = await this.customersRepository.findOneBy({ id });
    if (!customer) throw new NotFoundException(`Customer with ID ${id} was not found`);
    if (dto.email && dto.email !== customer.email && await this.customersRepository.findOneBy({ email: dto.email })) throw new ConflictException('Email is already in use');
    Object.assign(customer, dto);
    return this.safeCustomer(await this.customersRepository.save(customer));
  }
  async remove(id: number) {
    const customer = await this.customersRepository.findOneBy({ id });
    if (!customer) throw new NotFoundException(`Customer with ID ${id} was not found`);
    await this.customersRepository.remove(customer);
    return { message: 'Customer deleted successfully', id };
  }
  async login(dto: LoginCustomerDto) {
    const customer = await this.customersRepository.findOneBy({ email: dto.email });
    if (!customer || !(await compare(dto.password, customer.password))) throw new UnauthorizedException('Invalid email or password');
    const safe = this.safeCustomer(customer);
    return { message: 'Login successful', customer: safe, token: issueToken({ id: customer.id, role: customer.role, email: customer.email }) };
  }
}
