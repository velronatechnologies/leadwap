import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { prisma } from '@leadwap/database';
import { CurrentTenant, TenantGuard } from './tenant';

@Controller('workspace')
@UseGuards(TenantGuard)
export class WorkspacesController {
  @Get('me')
  async current(@CurrentTenant() tenant: { workspaceId: string }) {
    const [workspace, members, subscription, settings, deliveries] = await Promise.all([
      prisma.workspace.findUnique({ where: { id: tenant.workspaceId }, select: { id: true, name: true, createdAt: true } }),
      prisma.membership.findMany({ where: { workspaceId: tenant.workspaceId }, select: { id: true, role: true, active: true, whatsappNumber: true, user: { select: { id: true, name: true, email: true } } } }),
      prisma.subscription.findUnique({ where: { workspaceId: tenant.workspaceId } }),
      prisma.workspaceSettings.findUnique({ where: { workspaceId: tenant.workspaceId } }),
      prisma.deliveryLog.findMany({ where: { workspaceId: tenant.workspaceId }, orderBy: { createdAt: 'desc' }, take: 100 }),
    ]);
    return { workspace, members, subscription, settings, deliveries };
  }
  @Post('members/:id/active')
  async toggle(@CurrentTenant() tenant: { workspaceId: string; role: 'OWNER' | 'ADMIN' | 'MEMBER' }, @Body() body: { memberId: string; active: boolean }) {
    if (tenant.role === 'MEMBER') return { updated: false, message: 'Workspace admin access is required.' };
    const result = await prisma.membership.updateMany({ where: { id: body.memberId, workspaceId: tenant.workspaceId }, data: { active: body.active } });
    return { updated: result.count === 1 };
  }
}
