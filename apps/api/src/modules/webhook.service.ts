import { Injectable } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import { prisma } from '@leadwap/database';
import { nextRoundRobin } from '@leadwap/shared';

@Injectable()
export class WebhookService {
  constructor(@InjectQueue('lead-delivery') private readonly queue: Queue) {}
  async acceptLead(workspaceId: string, pageId: string, lead: { id: string; form_id?: string; campaign_id?: string; field_data?: Array<{ name: string; values: string[] }> }) {
    const fields = lead.field_data ?? [];
    const value = (key: string) => fields.find((field) => field.name.toLowerCase() === key)?.values?.[0];
    const members: Array<{ userId: string; user: { id: string; name: string } }> = await prisma.membership.findMany({ where: { workspaceId, active: true, whatsappNumber: { not: null } }, select: { userId: true, user: { select: { id: true, name: true } } }, orderBy: { joinedAt: 'asc' } });
    const mostRecent = await prisma.lead.findFirst({ where: { workspaceId, assignedToId: { in: members.map((m) => m.userId) } }, orderBy: { createdAt: 'desc' }, select: { assignedToId: true } });
    const assignee = nextRoundRobin(members.map((m) => m.user), mostRecent?.assignedToId);
    const saved = await prisma.lead.createMany({ data: [{ workspaceId, metaLeadId: lead.id, pageId, formId: lead.form_id ?? '', campaignName: lead.campaign_id, fullName: value('full_name') ?? [value('first_name'), value('last_name')].filter(Boolean).join(' '), email: value('email'), phoneEncrypted: value('phone_number'), fields: lead.field_data ?? [], assignedToId: assignee?.id }], skipDuplicates: true });
    if (!saved.count) return { duplicate: true };
    const record = await prisma.lead.findUniqueOrThrow({ where: { workspaceId_metaLeadId: { workspaceId, metaLeadId: lead.id } }, select: { id: true } });
    await this.queue.add('send-lead-alert', { workspaceId, leadId: record.id }, { jobId: `lead-${workspaceId}-${lead.id}`, attempts: 5, backoff: { type: 'exponential', delay: 5000 }, removeOnComplete: 1000, removeOnFail: 5000 });
    return { duplicate: false, leadId: record.id, assignedToId: assignee?.id };
  }
}
