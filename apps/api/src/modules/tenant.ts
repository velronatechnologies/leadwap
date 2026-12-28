import { CanActivate, createParamDecorator, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { prisma } from '@leadwap/database';

export type TenantRequest = Omit<Request, 'headers'> & {
  headers: Record<string, string | string[] | undefined>;
  user?: { id: string };
  membership?: { workspaceId: string; role: 'OWNER' | 'ADMIN' | 'MEMBER' };
}

@Injectable()
export class TenantGuard implements CanActivate {
  async canActivate(context: ExecutionContext) {
    const request = context.switchToHttp().getRequest<TenantRequest>();
    const userId = request.headers['x-dev-user-id'];
    const workspaceId = request.headers['x-workspace-id'];
    if (typeof userId !== 'string' || typeof workspaceId !== 'string') throw new UnauthorizedException('Sign in and select a workspace.');
    const membership = await prisma.membership.findUnique({ where: { workspaceId_userId: { workspaceId, userId } }, select: { workspaceId: true, role: true } });
    if (!membership) throw new UnauthorizedException('You do not have access to this workspace.');
    request.user = { id: userId };
    request.membership = membership;
    return true;
  }
}

export const CurrentTenant = createParamDecorator((_data: unknown, context: ExecutionContext) => {
  const request = context.switchToHttp().getRequest<TenantRequest>();
  if (!request.membership || !request.user) throw new UnauthorizedException();
  return { ...request.membership, userId: request.user.id };
});
