import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import type { Request, Response } from 'express';
import { TypeOrmModule } from '@nestjs/typeorm';
import { GraphQLModule } from '@nestjs/graphql';
import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';
import { makeExecutableSchema } from '@graphql-tools/schema';

import { DatabaseModule } from './config/database.module';
import { DatabaseConfigService } from './config/database.config';
import { LibraryModule } from './modules/library/library.module';
import { AuthModule } from './modules/auth/auth.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule, DatabaseModule],
      inject: [DatabaseConfigService],
      useFactory: (dbConfigService: DatabaseConfigService) => dbConfigService.getTypeOrmConfig(),
    }),
    GraphQLModule.forRootAsync<ApolloDriverConfig>({
      driver: ApolloDriver,
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: async (configService: ConfigService) => {
        const schema = makeExecutableSchema({
          typeDefs: [],
          resolvers: {},
        });

        return {
          autoSchemaFile: true,
          sortSchema: true,
          playground: true,
          introspection: true,
          cors: {
            origin: '*',
            credentials: true,
          },
          subscriptions: {
            'graphql-ws': {
              onConnect: (context: any) => {
                console.log('Client connected to subscriptions');
              },
              onDisconnect: (context: any) => {
                console.log('Client disconnected from subscriptions');
              },
            },
          },
          context: ({ req, res, connectionParams }: { req: Request; res: Response; connectionParams?: Record<string, string> }) => {
            if (connectionParams) {
              const authorization =
                connectionParams.Authorization ??
                connectionParams.authorization ??
                (connectionParams.accessToken ? `Bearer ${connectionParams.accessToken}` : undefined);
              return {
                req: req ?? ({ headers: authorization ? { authorization } : {} } as Request),
                res,
                connectionParams,
              };
            }
            return { req, res, connectionParams };
          },
        };
      },
    }),
    AuthModule,
    LibraryModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
