import { BadRequestException, Injectable } from '@nestjs/common';
import { createCipheriv, createDecipheriv, createHash, randomBytes } from 'node:crypto';

function encryptionKey() {
  const value = process.env.TOKEN_ENCRYPTION_KEY;
  if (!value || !/^[a-fA-F0-9]{64}$/.test(value)) throw new Error('TOKEN_ENCRYPTION_KEY must be a 32-byte hex key.');
  return Buffer.from(value, 'hex');
}

@Injectable()
export class IntegrationsService {
  encryptToken(token: string) {
    const iv = randomBytes(12);
    const cipher = createCipheriv('aes-256-gcm', encryptionKey(), iv);
    const encrypted = Buffer.concat([cipher.update(token, 'utf8'), cipher.final()]);
    return `${iv.toString('hex')}.${cipher.getAuthTag().toString('hex')}.${encrypted.toString('hex')}`;
  }
  decryptToken(value: string) {
    const [ivHex, tagHex, encryptedHex] = value.split('.');
    const decipher = createDecipheriv('aes-256-gcm', encryptionKey(), Buffer.from(ivHex, 'hex'));
    decipher.setAuthTag(Buffer.from(tagHex, 'hex'));
    return Buffer.concat([decipher.update(Buffer.from(encryptedHex, 'hex')), decipher.final()]).toString('utf8');
  }
  verifyMetaSignature(rawBody: Buffer, signature: string | undefined) {
    const secret = process.env.META_APP_SECRET;
    if (!secret || !signature?.startsWith('sha256=')) return false;
    const expected = createHash('sha256').update(rawBody).digest();
    const actualHex = signature.slice(7);
    if (!/^[a-f0-9]{64}$/i.test(actualHex)) return false;
    const actual = Buffer.from(actualHex, 'hex');
    const { createHmac, timingSafeEqual } = require('node:crypto') as typeof import('node:crypto');
    const digest = createHmac('sha256', secret).update(rawBody).digest();
    return actual.length === digest.length && timingSafeEqual(actual, digest) && expected.length > 0;
  }
  async exchangeMetaToken(shortToken: string) {
    const appId = process.env.META_APP_ID;
    const appSecret = process.env.META_APP_SECRET;
    if (!appId || !appSecret) throw new BadRequestException('Meta connection is not configured.');
    const url = new URL('https://graph.facebook.com/v21.0/oauth/access_token');
    url.searchParams.set('grant_type', 'fb_exchange_token');
    url.searchParams.set('client_id', appId);
    url.searchParams.set('client_secret', appSecret);
    url.searchParams.set('fb_exchange_token', shortToken);
    const response = await fetch(url);
    if (!response.ok) throw new BadRequestException('Meta connection failed. Please reconnect your Meta account.');
    return await response.json() as { access_token: string; expires_in: number };
  }
  async fetchLead(leadId: string, token: string) {
    const url = new URL(`https://graph.facebook.com/v21.0/${encodeURIComponent(leadId)}`);
    url.searchParams.set('fields', 'id,created_time,field_data,form_id,ad_id,adset_id,campaign_id');
    url.searchParams.set('access_token', token);
    const response = await fetch(url);
    if (!response.ok) throw new BadRequestException('Meta could not return this lead. Check connection permissions and reconnect if needed.');
    return await response.json() as Record<string, unknown>;
  }
}
