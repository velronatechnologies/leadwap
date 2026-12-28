import { Module } from '@nestjs/common';
import { AuthController } from './auth.controller';
import { LeadsController } from './leads.controller';
import { WebhooksController } from './webhooks.controller';
import { WorkspacesController } from './workspaces.controller';
import { IntegrationsService } from './integrations.service';
import { WebhookService } from './webhook.service';
import { BullModule } from '@nestjs/bullmq';
import { ConfigModule } from '@nestjs/config';
import { LeadWorker, ReportWorker } from './lead.worker';

@Module({ imports: [ConfigModule.forRoot({ isGlobal: true }), BullModule.forRoot({ connection: { url: process.env.REDIS_URL ?? 'redis://localhost:6379' } }), BullModule.registerQueue({ name: 'lead-delivery' }, { name: 'reports' })], controllers: [AuthController, LeadsController, WebhooksController, WorkspacesController], providers: [IntegrationsService, WebhookService, LeadWorker, ReportWorker] })
export class AppModule {}
