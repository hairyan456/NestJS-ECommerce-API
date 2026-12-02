import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import { ZodSerializerDto } from 'nestjs-zod';
import {
  CreateOrderBodyDTO,
  CreateOrderResDTO,
  GetOrderListQueryDTO,
  GetOrderListResDTO,
} from 'src/routes/order/order.dto';
import { OrderService } from 'src/routes/order/order.service';
import { User } from 'src/shared/decorators/user.decorator';

@Controller('orders')
export class OrderController {
  constructor(private readonly orderService: OrderService) {}

  @Get()
  @ZodSerializerDto(GetOrderListResDTO)
  getCart(@User('userId') userId: number, @Query() query: GetOrderListQueryDTO) {
    return this.orderService.list(userId, query);
  }

  @Post()
  @ZodSerializerDto(CreateOrderResDTO)
  create(@User('userId') userId: number, @Body() body: CreateOrderBodyDTO) {
    return this.orderService.create(userId, body);
  }
}
