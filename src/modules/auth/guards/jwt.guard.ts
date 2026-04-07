import { ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { AuthGuard } from '@nestjs/passport';
import { GqlExecutionContext } from '@nestjs/graphql';
import type { Request } from 'express';
import { IS_PUBLIC_KEY } from '../decorators/public.decorator';

@Injectable()
export class JwtGuard extends AuthGuard('jwt') {
  constructor(private reflector: Reflector) {
    super();
  }

  canActivate(context: ExecutionContext) {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) {
      return true;
    }
    return super.canActivate(context);
  }

  getRequest(context: ExecutionContext): Request {
    const type = context.getType<string>();
    if (type === 'http') {
      return context.switchToHttp().getRequest();
    }

    const gqlContext = GqlExecutionContext.create(context);
    const ctx = gqlContext.getContext<{
      req?: Request;
      connectionParams?: Record<string, string | undefined>;
    }>();

    if (ctx.req?.headers?.authorization) {
      return ctx.req;
    }

    const params = ctx.connectionParams;
    if (params) {
      const authorization =
        params.Authorization ??
        params.authorization ??
        (params.accessToken ? `Bearer ${params.accessToken}` : undefined);
      if (authorization) {
        return { headers: { authorization } } as Request;
      }
    }

    return ctx.req ?? ({ headers: {} } as Request);
  }
}
