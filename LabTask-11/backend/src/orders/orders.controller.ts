import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { AuthGuard, CurrentUser, Roles, RolesGuard } from '../auth/auth';
import type { AuthUser } from '../auth/auth';
import { OrdersService } from './orders.service';

@Controller('orders')
@UseGuards(AuthGuard)
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}
  @Post() create(@CurrentUser() user: AuthUser, @Body() dto: any) { return this.ordersService.create(user, dto); }
  @Get() findMine(@CurrentUser() user: AuthUser) { return this.ordersService.findMine(user); }
  @Get('admin/all') @UseGuards(AuthGuard, RolesGuard) @Roles('admin')
  findAll() { return this.ordersService.findAll(); }
}
