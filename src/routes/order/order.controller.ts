import { Body, Controller, Get, Param, Post, Put, Query } from '@nestjs/common';
import { ZodResponse } from 'nestjs-zod';
import {
  CancelOrderBodyDTO,
  CancelOrderResDTO,
  CreateOrderBodyDTO,
  CreateOrderResDTO,
  GetOrderDetailResDTO,
  GetOrderListQueryDTO,
  GetOrderListResDTO,
  GetOrderParamsDTO,
} from 'src/routes/order/order.dto';
import { OrderService } from 'src/routes/order/order.service';
import { User } from 'src/shared/decorators/user.decorator';

@Controller('orders')
export class OrderController {
  constructor(private readonly orderService: OrderService) {}

  @Get()
  @ZodResponse({ type: GetOrderListResDTO })
  getCart(@User('userId') userId: number, @Query() query: GetOrderListQueryDTO) {
    return this.orderService.list(userId, query);
  }

  @Post()
  @ZodResponse({ type: CreateOrderResDTO, status: 201 })
  create(@User('userId') userId: number, @Body() body: CreateOrderBodyDTO) {
    return this.orderService.create(userId, body);
  }

  @Get(':orderId')
  @ZodResponse({ type: GetOrderDetailResDTO })
  detail(@User('userId') userId: number, @Param() param: GetOrderParamsDTO) {
    return this.orderService.detail(userId, param.orderId);
  }

  @Put(':orderId')
  @ZodResponse({ type: CancelOrderResDTO })
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  cancel(@User('userId') userId: number, @Param() param: GetOrderParamsDTO, @Body() _: CancelOrderBodyDTO) {
    return this.orderService.cancel(userId, param.orderId);
  }
}
