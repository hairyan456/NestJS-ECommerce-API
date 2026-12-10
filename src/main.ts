import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import envConfig from './shared/config';
import { WebsocketAdapter } from 'src/websockets/websocket.adapter';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { patchNestJsSwagger } from 'nestjs-zod';
import { NestExpressApplication } from '@nestjs/platform-express';
import helmet from 'helmet';

async function bootstrap() {
  // const app = await NestFactory.create<NestExpressApplication>(AppModule, {
  //   bufferLogs: true,
  // });
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  // Logger with Pino (muốn ghi log vào file thì ON lại code)
  // app.useLogger(app.get(Logger));

  // Trust proxy
  app.set('trust proxy', 'loopback'); // cần thiết khi deploy

  // CORS
  app.enableCors({
    origin: true,
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
    preflightContinue: false,
    credentials: true, // cho phép Client - Server trao đổi qua cookies
  });

  // Helmet
  app.use(helmet());

  // Global Logging  (nếu cần log body mỗi khi gọi API thì ON lại)
  // app.useGlobalInterceptors(new LoggingInterceptor());

  // Swagger
  patchNestJsSwagger(); // cho nestjs-zod

  const config = new DocumentBuilder()
    .setTitle('Ecommerce API')
    .setDescription('The API for the ecommerce application')
    .setVersion('1.0')
    .addBearerAuth()
    .addApiKey(
      {
        name: 'authorization',
        type: 'apiKey',
      },
      'payment-api-key',
    )
    .build();
  const documentFactory = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, documentFactory, {
    swaggerOptions: {
      persistAuthorization: true,
    },
  });

  const websocketAdapter = new WebsocketAdapter(app);
  await websocketAdapter.connectToRedis();

  app.useWebSocketAdapter(websocketAdapter);

  await app.listen(envConfig.PORT);
}
bootstrap();
