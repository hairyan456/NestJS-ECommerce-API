import {
  Injectable,
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
  ForbiddenException,
  Inject,
} from '@nestjs/common';
import { TokenService } from '../services/token.service';
import { REQUEST_ROLE_PERMISSIONS_KEY, REQUEST_USER_KEY } from '../constants/auth.constant';
import { IAccessTokenPayload } from '../types/jwt.type';
import { PrismaService } from '../services/prisma.service';
import { HTTPMethod } from '../constants/role.constant';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { type Cache } from 'cache-manager';
import { RolePermissionsType } from 'src/shared/models/shared-role.model';
import { keyBy } from 'lodash';

type Permission = RolePermissionsType['permissions'][number];
type CachedRole = RolePermissionsType & {
  permissions: {
    [key: string]: Permission;
  };
};

// Guard with access token validation
@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private readonly tokenService: TokenService,
    private readonly prismaService: PrismaService,
    @Inject(CACHE_MANAGER) private cacheManager: Cache,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    // Extract & validate access token
    const decodedAccessToken = await this.extractAndValidateToken(request);
    // Check user's permissions
    await this.validateUserPermissions(decodedAccessToken, request);

    return true;
  }

  private extractAccessTokenFromHeader(request: any): string {
    const accessToken = request.headers['authorization']?.split(' ')[1];

    if (!accessToken) {
      throw new UnauthorizedException('Access token is invalid or expired');
    }
    return accessToken;
  }

  private async extractAndValidateToken(request: any): Promise<IAccessTokenPayload> {
    const accessToken = this.extractAccessTokenFromHeader(request);
    try {
      const decodedAccessToken = await this.tokenService.verifyAccessToken(accessToken);
      request[REQUEST_USER_KEY] = decodedAccessToken;
      return decodedAccessToken;
    } catch {
      throw new UnauthorizedException('Access token is invalid or expired');
    }
  }

  private async validateUserPermissions(decodedAccessToken: IAccessTokenPayload, request: any): Promise<void> {
    const roleId: number = decodedAccessToken.roleId;
    const path: string = request?.route?.path; // lấy trong request
    const method = request?.method as keyof typeof HTTPMethod; // lấy trong request
    const cacheKey = `role:${roleId}`;

    // 1. Thử lấy từ cache
    let cachedRole = await this.cacheManager.get<CachedRole>(cacheKey);

    // 2. Nếu không có trong cache => truy vấn từ database
    if (!cachedRole) {
      const role = (await this.prismaService.role
        .findUniqueOrThrow({
          where: {
            id: roleId,
            deletedAt: null,
            isActive: true,
          },
          include: {
            permissions: {
              where: {
                deletedAt: null,
              },
            },
          },
        })
        .catch(() => {
          throw new ForbiddenException();
        })) as unknown as RolePermissionsType;

      const permissionObject = keyBy(
        role.permissions,
        (permission) => `${permission.path}:${permission.method}`,
      ) as CachedRole['permissions'];

      cachedRole = { ...role, permissions: permissionObject };
      await this.cacheManager.set(cacheKey, cachedRole, 1000 * 60 * 60); // Cache for 1 hour

      request[REQUEST_ROLE_PERMISSIONS_KEY] = role;
    }

    // 3. Kiểm tra quyền truy cập
    const canAccess: Permission | undefined = cachedRole.permissions[`${path}:${method}`];
    if (!canAccess) {
      throw new ForbiddenException();
    }
  }
}
