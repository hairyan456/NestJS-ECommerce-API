import { Body, Controller, Delete, Get, Param, Post, Put, Query } from '@nestjs/common';
import { ZodResponse } from 'nestjs-zod';
import {
  CreateBrandBodyDTO,
  GetBrandDetailResDTO,
  GetBrandParamsDTO,
  GetBrandsResDTO,
  UpdateBrandBodyDTO,
} from 'src/routes/brand/brand.dto';
import { BrandService } from 'src/routes/brand/brand.service';
import { User } from 'src/shared/decorators/user.decorator';
import { Public } from 'src/shared/decorators/auth.decorator';
import { PaginationQueryDTO } from 'src/shared/dtos/request.dto';
import { MessageResDTO } from 'src/shared/dtos/response.dto';

@Controller('brands')
export class BrandController {
  constructor(private readonly brandService: BrandService) {}

  @Get()
  @Public()
  @ZodResponse({ type: GetBrandsResDTO })
  list(@Query() query: PaginationQueryDTO) {
    return this.brandService.list(query);
  }

  @Get(':brandId')
  @Public()
  @ZodResponse({ type: GetBrandDetailResDTO })
  findById(@Param() params: GetBrandParamsDTO) {
    return this.brandService.findById(params.brandId);
  }

  @Post()
  @ZodResponse({ type: GetBrandDetailResDTO, status: 201 })
  create(@Body() body: CreateBrandBodyDTO, @User('userId') userId: number) {
    return this.brandService.create({
      data: body,
      createdById: userId,
    });
  }

  @Put(':brandId')
  @ZodResponse({ type: GetBrandDetailResDTO })
  update(@Body() body: UpdateBrandBodyDTO, @Param() params: GetBrandParamsDTO, @User('userId') userId: number) {
    return this.brandService.update({
      data: body,
      id: params.brandId,
      updatedById: userId,
    });
  }

  @Delete(':brandId')
  @ZodResponse({ type: MessageResDTO })
  delete(@Param() params: GetBrandParamsDTO, @User('userId') userId: number) {
    return this.brandService.delete({
      id: params.brandId,
      deletedById: userId,
    });
  }
}
