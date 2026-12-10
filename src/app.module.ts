import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { SharedModule } from './shared/shared.module';
import { AuthModule } from './routes/auth/auth.module';
import { APP_FILTER, APP_GUARD, APP_INTERCEPTOR, APP_PIPE } from '@nestjs/core';
import CustomZodValidationPipe from './shared/pipes/custom-zod-validation.pipe';
import { ZodSerializerInterceptor } from 'nestjs-zod';
import { HttpExceptionFilter } from './shared/filters/http-exception-filter';
import { LanguageModule } from './routes/language/language.module';
import { PermissionModule } from './routes/permission/permission.module';
import { RoleModule } from './routes/role/role.module';
import { ProfileModule } from 'src/routes/profile/profile.module';
import { UserModule } from 'src/routes/user/user.module';
import { MediaModule } from 'src/routes/media/media.module';
import { BrandModule } from 'src/routes/brand/brand.module';
import { BrandTranslationModule } from 'src/routes/brand/brand-translation/brand-translation.module';
import { AcceptLanguageResolver, I18nModule, QueryResolver } from 'nestjs-i18n';
import path from 'path';
import { CategoryModule } from 'src/routes/category/category.module';
import { CategoryTranslationModule } from 'src/routes/category/category-translation/category-translation.module';
import { ProductModule } from 'src/routes/product/product.module';
import { ProductTranslationModule } from 'src/routes/product/product-translation/product-translation.module';
import { CartModule } from 'src/routes/cart/cart.module';
import { OrderModule } from 'src/routes/order/order.module';
import { PaymentModule } from 'src/routes/payment/payment.module';
import { BullModule } from '@nestjs/bullmq';
import { PaymentConsumer } from 'src/queues/payment.consumer';
import envConfig from 'src/shared/config';
import { WebsocketModule } from 'src/websockets/websocket.module';
import { ThrottlerModule } from '@nestjs/throttler';
import { ThrottlerBehindProxyGuard } from 'src/shared/guards/throttler-behind-proxy.guard';
import { ReviewModule } from 'src/routes/review/review.module';
import { ScheduleModule } from '@nestjs/schedule';
import { RemoveRefreshTokenCronjob } from 'src/cronjobs/remove-refresh-token.cronjob';
import { CacheModule } from '@nestjs/cache-manager';
import { createKeyv } from '@keyv/redis';
import { LoggerModule } from 'nestjs-pino';
import pino from 'pino';

@Module({
  imports: [
    BullModule.forRoot({
      connection: {
        // host: 'localhost',
        // port: 6379,

        // redis_cli
        url: envConfig.REDIS_URL,
      },
    }),
    I18nModule.forRoot({
      fallbackLanguage: 'en',
      loaderOptions: {
        path: path.resolve('src/i18n/'),
        watch: true,
      },
      // Resolvers for i18n
      resolvers: [{ use: QueryResolver, options: ['lang'] }, AcceptLanguageResolver],
      // Output path for generated types (tạo gợi ý)
      typesOutputPath: path.resolve('src/generated/i18n.generated.ts'),
    }),
    ThrottlerModule.forRoot({
      throttlers: [
        {
          name: 'short',
          ttl: 60000, // 1 minute
          limit: 5,
        },
        {
          name: 'long',
          ttl: 120000, // 2 minutes
          limit: 7,
        },
      ],
    }),
    ScheduleModule.forRoot(),
    // Redis Caching thay vì In-Memory cache
    CacheModule.registerAsync({
      isGlobal: true,
      useFactory: () => {
        return {
          stores: [createKeyv(envConfig.REDIS_URL)],
        };
      },
    }),
    LoggerModule.forRoot({
      pinoHttp: {
        serializers: {
          req(req: any) {
            return {
              method: req.method,
              url: req.url,
              query: req.query,
              params: req.params,
            };
          },
          res(res: any) {
            return {
              statusCode: res.statusCode,
            };
          },
        },
        stream: pino.destination({
          dest: path.resolve('logs/app.log'),
          sync: false, // Asynchronous logging
          mkdir: true, // Create the directory if it doesn't exist
        }),
      },
    }),

    SharedModule,
    AuthModule,
    LanguageModule,
    PermissionModule,
    RoleModule,
    ProfileModule,
    UserModule,
    MediaModule,
    BrandModule,
    BrandTranslationModule,
    CategoryModule,
    CategoryTranslationModule,
    ProductModule,
    ProductTranslationModule,
    CartModule,
    OrderModule,
    PaymentModule,
    WebsocketModule,
    ReviewModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    // Global Zod validation pipe
    {
      provide: APP_PIPE,
      useClass: CustomZodValidationPipe,
    },
    // Global Zod serialization interceptor
    {
      provide: APP_INTERCEPTOR,
      useClass: ZodSerializerInterceptor,
    },
    // Global HTTP exception filter (khi có exception throw ra thì sẽ được bắt bởi filter này)
    {
      provide: APP_FILTER,
      useClass: HttpExceptionFilter,
    },
    // Global rate limiting guard
    {
      provide: APP_GUARD,
      useClass: ThrottlerBehindProxyGuard,
    },
    PaymentConsumer,
    RemoveRefreshTokenCronjob,
  ],
})
export class AppModule {}
