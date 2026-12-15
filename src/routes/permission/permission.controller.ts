import { Body, Controller, Delete, Get, Param, Post, Put, Query } from '@nestjs/common';
import { ZodResponse } from 'nestjs-zod';
import {
  CreatePermissionBodyDTO,
  GetPermissionDetailResDTO,
  GetPermissionParamsDTO,
  GetPermissionsQueryDTO,
  GetPermissionsResDTO,
  UpdatePermissionBodyDTO,
} from 'src/routes/permission/permission.dto';
import { PermissionService } from 'src/routes/permission/permission.service';
import { User } from 'src/shared/decorators/user.decorator';
import { MessageResDTO } from 'src/shared/dtos/response.dto';

@Controller('permissions')
export class PermissionController {
  constructor(private readonly permissionService: PermissionService) {}

  @Get()
  @ZodResponse({ type: GetPermissionsResDTO })
  list(@Query() query: GetPermissionsQueryDTO) {
    return this.permissionService.list({
      page: query.page,
      limit: query.limit,
    });
  }

  @Get(':permissionId')
  @ZodResponse({ type: GetPermissionDetailResDTO })
  findById(@Param() params: GetPermissionParamsDTO) {
    return this.permissionService.findById(params.permissionId);
  }

  @Post()
  @ZodResponse({ type: GetPermissionDetailResDTO, status: 201 })
  create(@Body() body: CreatePermissionBodyDTO, @User('userId') userId: number) {
    return this.permissionService.create({
      data: body,
      createdById: userId,
    });
  }

  @Put(':permissionId')
  @ZodResponse({ type: GetPermissionDetailResDTO })
  update(
    @Body() body: UpdatePermissionBodyDTO,
    @Param() params: GetPermissionParamsDTO,
    @User('userId') userId: number,
  ) {
    return this.permissionService.update({
      data: body,
      id: params.permissionId,
      updatedById: userId,
    });
  }

  @Delete(':permissionId')
  @ZodResponse({ type: MessageResDTO })
  delete(@Param() params: GetPermissionParamsDTO, @User('userId') userId: number) {
    return this.permissionService.delete({
      id: params.permissionId,
      deletedById: userId,
    });
  }
}
