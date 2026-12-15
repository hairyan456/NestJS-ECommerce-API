import { Body, Controller, Delete, Get, Param, Post, Put } from '@nestjs/common';
import { ZodResponse } from 'nestjs-zod';
import {
  CreateProductTranslationBodyDTO,
  GetProductTranslationDetailResDTO,
  GetProductTranslationParamsDTO,
  UpdateProductTranslationBodyDTO,
} from 'src/routes/product/product-translation/product-translation.dto';
import { ProductTranslationService } from 'src/routes/product/product-translation/product-translation.service';
import { User } from 'src/shared/decorators/user.decorator';
import { MessageResDTO } from 'src/shared/dtos/response.dto';

@Controller('product-translations')
export class ProductTranslationController {
  constructor(private readonly productTranslationService: ProductTranslationService) {}

  @Get(':productTranslationId')
  @ZodResponse({ type: GetProductTranslationDetailResDTO })
  findById(@Param() params: GetProductTranslationParamsDTO) {
    return this.productTranslationService.findById(params.productTranslationId);
  }

  @Post()
  @ZodResponse({ type: GetProductTranslationDetailResDTO, status: 201 })
  create(@Body() body: CreateProductTranslationBodyDTO, @User('userId') userId: number) {
    return this.productTranslationService.create({
      data: body,
      createdById: userId,
    });
  }

  @Put(':productTranslationId')
  @ZodResponse({ type: GetProductTranslationDetailResDTO })
  update(
    @Body() body: UpdateProductTranslationBodyDTO,
    @Param() params: GetProductTranslationParamsDTO,
    @User('userId') userId: number,
  ) {
    return this.productTranslationService.update({
      data: body,
      id: params.productTranslationId,
      updatedById: userId,
    });
  }

  @Delete(':productTranslationId')
  @ZodResponse({ type: MessageResDTO })
  delete(@Param() params: GetProductTranslationParamsDTO, @User('userId') userId: number) {
    return this.productTranslationService.delete({
      id: params.productTranslationId,
      deletedById: userId,
    });
  }
}
