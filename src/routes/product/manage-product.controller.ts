import { Body, Controller, Delete, Get, Param, Post, Put, Query } from '@nestjs/common';
import { ZodResponse } from 'nestjs-zod';
import { ManageProductService } from 'src/routes/product/manage-product.service';
import {
  CreateProductBodyDTO,
  GetManageProductsQueryDTO,
  GetProductDetailResDTO,
  GetProductParamsDTO,
  GetProductsResDTO,
  ProductDTO,
  UpdateProductBodyDTO,
} from 'src/routes/product/product.dto';
import { User } from 'src/shared/decorators/user.decorator';
import { MessageResDTO } from 'src/shared/dtos/response.dto';
import type { IAccessTokenPayload } from 'src/shared/types/jwt.type';

@Controller('manage-product/products')
export class ManageProductController {
  constructor(private readonly manageProductService: ManageProductService) {}

  @Get()
  @ZodResponse({ type: GetProductsResDTO })
  list(@Query() query: GetManageProductsQueryDTO, @User() user: IAccessTokenPayload) {
    return this.manageProductService.list({
      query,
      roleNameRequest: user.roleName,
      userIdRequest: user.userId,
    });
  }

  @Get(':productId')
  @ZodResponse({ type: GetProductDetailResDTO })
  findById(@Param() params: GetProductParamsDTO, @User() user: IAccessTokenPayload) {
    return this.manageProductService.getDetail({
      productId: params.productId,
      roleNameRequest: user.roleName,
      userIdRequest: user.userId,
    });
  }

  @Post()
  @ZodResponse({ type: GetProductDetailResDTO, status: 201 })
  create(@Body() body: CreateProductBodyDTO, @User('userId') userId: number) {
    return this.manageProductService.create({
      data: body,
      createdById: userId,
    });
  }

  @Put(':productId')
  @ZodResponse({ type: ProductDTO })
  update(@Body() body: UpdateProductBodyDTO, @Param() params: GetProductParamsDTO, @User() user: IAccessTokenPayload) {
    return this.manageProductService.update({
      data: body,
      productId: params.productId,
      updatedById: user.userId,
      roleNameRequest: user.roleName,
    });
  }

  @Delete(':productId')
  @ZodResponse({ type: MessageResDTO })
  delete(@Param() params: GetProductParamsDTO, @User() user: IAccessTokenPayload) {
    return this.manageProductService.delete({
      productId: params.productId,
      deletedById: user.userId,
      roleNameRequest: user.roleName,
    });
  }
}
