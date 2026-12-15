import { Controller, Get, Post, Body, Param, Put, Query } from '@nestjs/common';
import { CartService } from './cart.service';
import { User } from 'src/shared/decorators/user.decorator';
import { MessageResDTO } from 'src/shared/dtos/response.dto';
import {
  AddToCartBodyDTO,
  CartItemDTO,
  DeleteCartBodyDTO,
  GetCartItemParamsDTO,
  GetCartResDTO,
  UpdateCartItemBodyDTO,
} from 'src/routes/cart/cart.dto';
import { ZodResponse } from 'nestjs-zod';
import { PaginationQueryDTO } from 'src/shared/dtos/request.dto';

@Controller('cart')
export class CartController {
  constructor(private readonly cartService: CartService) {}

  @Get()
  @ZodResponse({ type: GetCartResDTO })
  getCart(@User('userId') userId: number, @Query() query: PaginationQueryDTO) {
    return this.cartService.getCart(userId, query);
  }

  @Post()
  @ZodResponse({ type: CartItemDTO, status: 201 })
  addToCart(@Body() body: AddToCartBodyDTO, @User('userId') userId: number) {
    return this.cartService.addToCart(userId, body);
  }

  @Put(':cartItemId')
  @ZodResponse({ type: CartItemDTO })
  updateCartItem(
    @User('userId') userId: number,
    @Param() param: GetCartItemParamsDTO,
    @Body() body: UpdateCartItemBodyDTO,
  ) {
    return this.cartService.updateCartItem({
      userId,
      cartItemId: param.cartItemId,
      body,
    });
  }

  @Post('delete')
  @ZodResponse({ type: MessageResDTO, status: 201 })
  deleteCart(@Body() body: DeleteCartBodyDTO, @User('userId') userId: number) {
    return this.cartService.deleteCart(userId, body);
  }
}
