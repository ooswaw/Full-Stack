import { CanActivate, createParamDecorator, ExecutionContext, Injectable, SetMetadata, UnauthorizedException, ForbiddenException } from '@nestjs/common';
import { createHmac, timingSafeEqual } from 'crypto';
import type { Request } from 'express';

export type AuthUser = { id: number; role: string; email: string };
const ROLE_KEY = 'required_roles';
export const Roles = (...roles: string[]) => SetMetadata(ROLE_KEY, roles);
export const CurrentUser = createParamDecorator((_data: unknown, ctx: ExecutionContext): AuthUser =>
  ctx.switchToHttp().getRequest<Request & { user: AuthUser }>().user,
);

export function issueToken(user: AuthUser): string {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 32) throw new Error('JWT_SECRET must be set to a random value of at least 32 characters');
  const payload = Buffer.from(JSON.stringify({ ...user, exp: Math.floor(Date.now() / 1000) + 60 * 60 * 24 })).toString('base64url');
  const signature = createHmac('sha256', secret).update(payload).digest('base64url');
  return `${payload}.${signature}`;
}

@Injectable()
export class AuthGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const req = context.switchToHttp().getRequest<Request & { user?: AuthUser }>();
    const token = req.headers.authorization?.replace(/^Bearer\s+/i, '');
    const secret = process.env.JWT_SECRET;
    if (!token || !secret) throw new UnauthorizedException('Please log in');
    const [payload, signature] = token.split('.');
    if (!payload || !signature) throw new UnauthorizedException('Invalid session');
    const expected = createHmac('sha256', secret).update(payload).digest();
    let supplied: Buffer;
    try { supplied = Buffer.from(signature, 'base64url'); } catch { throw new UnauthorizedException('Invalid session'); }
    if (expected.length !== supplied.length || !timingSafeEqual(expected, supplied)) throw new UnauthorizedException('Invalid session');
    try {
      const user = JSON.parse(Buffer.from(payload, 'base64url').toString()) as AuthUser & { exp: number };
      if (!user.id || !user.role || user.exp < Math.floor(Date.now() / 1000)) throw new Error();
      req.user = { id: user.id, role: user.role, email: user.email };
      return true;
    } catch { throw new UnauthorizedException('Session expired or invalid'); }
  }
}

@Injectable()
export class RolesGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const roles = Reflect.getMetadata(ROLE_KEY, context.getHandler()) as string[] | undefined;
    if (!roles?.length) return true;
    const req = context.switchToHttp().getRequest<Request & { user?: AuthUser }>();
    if (!req.user || !roles.includes(req.user.role)) throw new ForbiddenException('Admin access is required');
    return true;
  }
}
