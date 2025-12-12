import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  UseGuards,
  Request,
} from '@nestjs/common';
import { OrdersService } from './orders.service';
import { UpdateOrderStatusDto } from './dto/update-order-status.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@Controller('orders')
@UseGuards(JwtAuthGuard)
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Post()
  create(@Request() req: { user: { id: string } }) {
    return this.ordersService.create(req.user.id);
  }

  @Get()
  findAll(@Request() req: { user: { id: string; role: string } }) {
    const isAdmin = req.user.role === 'ADMIN';
    return this.ordersService.findAll(req.user.id, isAdmin);
  }

  @Get(':id')
  findOne(@Request() req: { user: { id: string; role: string } }, @Param('id') id: string) {
    const isAdmin = req.user.role === 'ADMIN';
    return this.ordersService.findOne(id, req.user.id, isAdmin);
  }

  @Patch(':id/status')
  @UseGuards(RolesGuard)
  @Roles('ADMIN')
  updateStatus(@Param('id') id: string, @Body() updateOrderStatusDto: UpdateOrderStatusDto) {
    return this.ordersService.updateStatus(id, updateOrderStatusDto.status);
  }
}

