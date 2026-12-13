import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, UseGuards, ForbiddenException } from '@nestjs/common';
import { CustomersService } from './customers.service';
import { CreateCustomerDto } from './dto/create-customer.dto';
import { UpdateCustomerDto } from './dto/update-customer.dto';
import { LoginCustomerDto } from './dto/login-customer';
import { AuthGuard, CurrentUser, Roles, RolesGuard } from '../auth/auth';
import type { AuthUser } from '../auth/auth';

@Controller('customers')
export class CustomersController {
  constructor(private readonly customersService: CustomersService) {}
  @Post('register') register(@Body() dto: CreateCustomerDto) { return this.customersService.create(dto); }
  @Post('login') login(@Body() dto: LoginCustomerDto) { return this.customersService.login(dto); }
  @UseGuards(AuthGuard, RolesGuard) @Roles('admin')
  @Get() findAll() { return this.customersService.findAll(); }
  @UseGuards(AuthGuard)
  @Get(':id') findOne(@Param('id', ParseIntPipe) id: number, @CurrentUser() user: AuthUser) {
    if (user.role !== 'admin' && user.id !== id) throw new ForbiddenException('You can only view your own account');
    return this.customersService.findOne(id);
  }
  @UseGuards(AuthGuard)
  @Patch(':id') update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateCustomerDto, @CurrentUser() user: AuthUser) {
    if (user.role !== 'admin' && user.id !== id) throw new ForbiddenException('You can only update your own account');
    return this.customersService.update(id, dto);
  }
  @UseGuards(AuthGuard, RolesGuard) @Roles('admin')
  @Delete(':id') remove(@Param('id', ParseIntPipe) id: number) { return this.customersService.remove(id); }
}
