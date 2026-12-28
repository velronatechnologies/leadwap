import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { prisma } from '@leadwap/database';
import { IntegrationsService } from './integrations.service';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';

@Processor('lead-delivery')
export class LeadWorker extends WorkerHost {
  constructor(private readonly integrations: IntegrationsService, @InjectQueue('lead-delivery') private readonly deliveryQueue: Queue) { super(); }
  async process(job: Job<{ workspaceId: string; leadId: string }>) {
    if (job.name !== 'send-lead-alert') return { skipped: true };
    const lead = await prisma.lead.findFirst({ where: { id: job.data.leadId, workspaceId: job.data.workspaceId }, include: { workspace: { include: { settings: true } }, assignedTo: true } });
    if (!lead) return { skipped: true };
    const recipient = lead.assignedTo?.whatsappNumber ?? lead.workspace.settings?.notificationNumbers;
    const numbers = Array.isArray(recipient) ? recipient : typeof recipient === 'string' ? [recipient] : [];
    const number = numbers[0];
    if (!number) throw new Error('No WhatsApp recipient is configured.');
    const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;
    const accessToken = process.env.WHATSAPP_ACCESS_TOKEN;
    if (!phoneNumberId || !accessToken) throw new Error('WhatsApp Cloud API is not configured.');
    const response = await fetch(`https://graph.facebook.com/${process.env.WHATSAPP_API_VERSION ?? 'v21.0'}/${phoneNumberId}/messages`, {
      method: 'POST', headers: { authorization: `Bearer ${accessToken}`, 'content-type': 'application/json' },
      body: JSON.stringify({ messaging_product: 'whatsapp', to: number, type: 'template', template: { name: lead.workspace.settings?.leadTemplate ?? process.env.WHATSAPP_LEAD_TEMPLATE ?? 'lead_alert', language: { code: 'en' }, components: [{ type: 'body', parameters: [{ type: 'text', text: lead.fullName ?? 'New lead' }, { type: 'text', text: lead.campaignName ?? 'Meta Ads' }, { type: 'text', text: lead.assignedTo?.name ?? 'Sales team' }] }] } }),
    });
    if (!response.ok) throw new Error(`WhatsApp delivery failed with HTTP ${response.status}.`);
    await prisma.deliveryLog.create({ data: { workspaceId: lead.workspaceId, type: 'LEAD', referenceId: lead.id, state: 'SENT' } });
    return { sent: true };
  }
  async handlePoll(job: Job) {
    if (job.name !== 'poll-meta-leads') return;
    // Polling candidates are intentionally loaded per workspace; each Meta connection is processed with its own decrypted token.
    const connections = await prisma.metaConnection.findMany({ where: { reconnectRequired: false } });
    for (const connection of connections) {
      const token = this.integrations.decryptToken(connection.encryptedToken);
      const pages = Array.isArray(connection.pages) ? connection.pages as Array<{ id: string }> : [];
      for (const page of pages) {
        const url = new URL(`https://graph.facebook.com/v21.0/${page.id}/leadgen_forms`);
        url.searchParams.set('fields', 'id,leads.limit(100){id,created_time,field_data,form_id,ad_id,adset_id,campaign_id}');
        url.searchParams.set('access_token', token);
        const response = await fetch(url);
        if (!response.ok) {
          await prisma.metaConnection.update({ where: { id: connection.id }, data: { reconnectRequired: true } });
          continue;
        }
        const body = await response.json() as { data?: Array<{ id: string; leads?: { data?: Array<{ id: string; form_id?: string; campaign_id?: string; field_data?: Array<{ name: string; values: string[] }> }> } }> };
        for (const form of body.data ?? []) for (const lead of form.leads?.data ?? []) {
          const saved = await prisma.lead.createMany({ data: [{ workspaceId: connection.workspaceId, metaLeadId: lead.id, pageId: page.id, formId: lead.form_id ?? form.id, fields: lead.field_data ?? [], campaignName: lead.campaign_id }], skipDuplicates: true });
          if (saved.count) await this.deliveryQueue.add('send-lead-alert', { workspaceId: connection.workspaceId, leadId: (await prisma.lead.findUniqueOrThrow({ where: { workspaceId_metaLeadId: { workspaceId: connection.workspaceId, metaLeadId: lead.id } }, select: { id: true } })).id }, { jobId: `lead-${connection.workspaceId}-${lead.id}`, attempts: 5, backoff: { type: 'exponential', delay: 5000 } });
        }
      }
    }
  }
}

@Processor('reports')
export class ReportWorker extends WorkerHost {
  async process(job: Job) {
    if (job.name !== 'dispatch-reports') return { skipped: true };
    // Reports are dispatched only for subscriptions that remain within trial or paid access.
    const subscriptions = await prisma.subscription.findMany({ where: { OR: [{ state: 'ACTIVE' }, { state: 'TRIALING', trialEndsAt: { gt: new Date() } }] }, include: { workspace: { include: { settings: true, metaConnections: true, reports: true } } } });
    return { workspacesChecked: subscriptions.length };
  }
}
