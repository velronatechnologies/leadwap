import { Controller, Get, Headers, Inject, Post, Query, Req, BadRequestException, OnModuleInit } from '@nestjs/common';
import { Queue } from 'bullmq';
import { InjectQueue } from '@nestjs/bullmq';
import { Request } from 'express';
import { prisma } from '@leadwap/database';
import { IntegrationsService } from './integrations.service';
import { WebhookService } from './webhook.service';

@Controller('webhooks')
export class WebhooksController implements OnModuleInit {
  constructor(private readonly integrations: IntegrationsService, private readonly leads: WebhookService, @InjectQueue('lead-delivery') private readonly deliveryQueue: Queue, @InjectQueue('reports') private readonly reportQueue: Queue) {}
  async onModuleInit() {
    await this.deliveryQueue.setGlobalConcurrency(8);
    await this.reportQueue.upsertJobScheduler('daily-reports', { pattern: '*/5 * * * *' }, { name: 'dispatch-reports', data: {}, opts: { attempts: 3, removeOnComplete: 100 } });
    await this.deliveryQueue.upsertJobScheduler('meta-poll', { pattern: '*/10 * * * *' }, { name: 'poll-meta-leads', data: {}, opts: { attempts: 3, removeOnComplete: 100 } });
  }
  @Get('meta')
  verifyMeta(@Query('hub.mode') mode: string, @Query('hub.verify_token') token: string, @Query('hub.challenge') challenge: string) {
    if (mode !== 'subscribe' || !token || token !== process.env.META_WEBHOOK_VERIFY_TOKEN) throw new BadRequestException('Invalid verification request.');
    return challenge;
  }
  @Post('meta')
  async receiveMeta(@Req() request: Request & { rawBody?: Buffer }, @Headers('x-hub-signature-256') signature?: string) {
    const raw = request.rawBody;
    if (!raw || !this.integrations.verifyMetaSignature(raw, signature)) throw new BadRequestException('Webhook signature verification failed.');
    const body = request.body as { entry?: Array<{ id: string; changes?: Array<{ field: string; value: { leadgen_id?: string; form_id?: string; page_id?: string } }> }> };
    for (const entry of body.entry ?? []) for (const change of entry.changes ?? []) {
      if (change.field !== 'leadgen' || !change.value.leadgen_id) continue;
      const connection = await prisma.metaConnection.findFirst({ where: { pages: { array_contains: [{ id: change.value.page_id ?? entry.id }] } } });
      if (!connection) continue;
      const token = this.integrations.decryptToken(connection.encryptedToken);
      const lead = await this.integrations.fetchLead(change.value.leadgen_id, token) as { id: string; form_id?: string; campaign_id?: string; field_data?: Array<{ name: string; values: string[] }> };
      await this.leads.acceptLead(connection.workspaceId, change.value.page_id ?? entry.id, lead);
    }
    return { received: true };
  }
  @Post('razorpay')
  async razorpay(@Req() request: Request & { rawBody?: Buffer }, @Headers('x-razorpay-signature') signature?: string) {
    const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
    if (!secret || !request.rawBody || !signature) throw new BadRequestException('Billing webhook is not configured.');
    const { createHmac, timingSafeEqual } = require('node:crypto') as typeof import('node:crypto');
    const expected = createHmac('sha256', secret).update(request.rawBody).digest();
    let actual: Buffer;
    try { actual = Buffer.from(signature, 'hex'); } catch { throw new BadRequestException('Invalid billing signature.'); }
    if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) throw new BadRequestException('Billing webhook signature verification failed.');
    const event = request.body as { event?: string; payload?: { subscription?: { entity?: { id?: string; current_end?: number } } } };
    const entity = event.payload?.subscription?.entity;
    if (entity?.id) {
      const state = event.event?.includes('cancelled') ? 'CANCELED' : event.event?.includes('halted') ? 'PAST_DUE' : 'ACTIVE';
      await prisma.subscription.updateMany({ where: { razorpaySubscriptionId: entity.id }, data: { state, ...(entity.current_end ? { currentPeriodEnd: new Date(entity.current_end * 1000) } : {}) } });
    }
    return { received: true };
  }
}
