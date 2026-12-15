import { Body, Controller, Delete, Get, Param, Post, Put, Query } from '@nestjs/common';
import { ZodResponse } from 'nestjs-zod';
import {
  CreateRoleBodyDTO,
  CreateRoleResDTO,
  GetRoleDetailResDTO,
  GetRoleParamsDTO,
  GetRolesQueryDTO,
  GetRolesResDTO,
  UpdateRoleBodyDTO,
} from 'src/routes/role/role.dto';
import { RoleService } from 'src/routes/role/role.service';
import { User } from 'src/shared/decorators/user.decorator';
import { MessageResDTO } from 'src/shared/dtos/response.dto';

@Controller('roles')
export class RoleController {
  constructor(private readonly roleService: RoleService) {}

  @Get()
  @ZodResponse({ type: GetRolesResDTO })
  list(@Query() query: GetRolesQueryDTO) {
    return this.roleService.list({
      page: query.page,
      limit: query.limit,
    });
  }

  @Get(':roleId')
  @ZodResponse({ type: GetRoleDetailResDTO })
  findById(@Param() params: GetRoleParamsDTO) {
    return this.roleService.findById(params.roleId);
  }

  @Post()
  @ZodResponse({ type: CreateRoleResDTO, status: 201 })
  create(@Body() body: CreateRoleBodyDTO, @User('userId') userId: number) {
    return this.roleService.create({
      data: body,
      createdById: userId,
    });
  }

  @Put(':roleId')
  @ZodResponse({ type: GetRoleDetailResDTO })
  update(@Body() body: UpdateRoleBodyDTO, @Param() params: GetRoleParamsDTO, @User('userId') userId: number) {
    return this.roleService.update({
      data: body,
      id: params.roleId,
      updatedById: userId,
    });
  }

  @Delete(':roleId')
  @ZodResponse({ type: MessageResDTO })
  delete(@Param() params: GetRoleParamsDTO, @User('userId') userId: number) {
    return this.roleService.delete({
      id: params.roleId,
      deletedById: userId,
    });
  }
}
