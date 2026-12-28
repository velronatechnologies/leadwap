import { Body, Controller, Get, Post, Query, UseGuards } from '@nestjs/common';
import { prisma } from '@leadwap/database';
import { CurrentTenant, TenantGuard } from './tenant';

@Controller('leads')
@UseGuards(TenantGuard)
export class LeadsController {
  @Get()
  async list(@CurrentTenant() tenant: { workspaceId: string }, @Query('q') q?: string, @Query('status') status?: 'NEW' | 'CONTACTED' | 'QUALIFIED' | 'CLOSED' | 'LOST') {
    const leads: Array<{ id: string; metaLeadId: string; pageId: string; formId: string; campaignName: string | null; fullName: string | null; email: string | null; fields: unknown; status: string; notes: string | null; assignedTo: { id: string; name: string } | null; createdAt: Date; updatedAt: Date }> = await prisma.lead.findMany({ where: { workspaceId: tenant.workspaceId, ...(status ? { status } : {}), ...(q ? { OR: [{ fullName: { contains: q, mode: 'insensitive' } }, { email: { contains: q, mode: 'insensitive' } }, { campaignName: { contains: q, mode: 'insensitive' } }] } : {}) }, include: { assignedTo: { select: { id: true, name: true } } }, orderBy: { createdAt: 'desc' }, take: 500 });
    return leads.map((lead) => ({ id: lead.id, metaLeadId: lead.metaLeadId, pageId: lead.pageId, formId: lead.formId, campaignName: lead.campaignName, fullName: lead.fullName, email: lead.email, fields: lead.fields, status: lead.status, notes: lead.notes, assignedTo: lead.assignedTo, createdAt: lead.createdAt, updatedAt: lead.updatedAt }));
  }
  @Get('export.csv')
  async export(@CurrentTenant() tenant: { workspaceId: string }) {
    const leads: Array<{ metaLeadId: string; fullName: string | null; email: string | null; campaignName: string | null; status: string; createdAt: Date }> = await prisma.lead.findMany({ where: { workspaceId: tenant.workspaceId }, select: { metaLeadId: true, fullName: true, email: true, campaignName: true, status: true, createdAt: true }, orderBy: { createdAt: 'desc' } });
    const escape = (value: unknown) => `"${String(value ?? '').replaceAll('"', '""')}"`;
    return { csv: ['Lead ID,Name,Email,Campaign,Status,Created', ...leads.map((lead) => [lead.metaLeadId, lead.fullName, lead.email, lead.campaignName, lead.status, lead.createdAt.toISOString()].map(escape).join(','))].join('\n') };
  }
  @Post(':id/status')
  async update(@CurrentTenant() tenant: { workspaceId: string }, @Body() body: { id: string; status: 'NEW' | 'CONTACTED' | 'QUALIFIED' | 'CLOSED' | 'LOST'; notes?: string }) {
    const result = await prisma.lead.updateMany({ where: { id: body.id, workspaceId: tenant.workspaceId }, data: { status: body.status, notes: body.notes } });
    return { updated: result.count === 1 };
  }
}
