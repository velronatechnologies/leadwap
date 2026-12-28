# LeadWap development and provider setup

## Local development

Requirements: Node 20+, npm 10+, Docker with Compose. Copy `.env.example` to `.env`, set a random `SESSION_SECRET` and a 32-byte hex `TOKEN_ENCRYPTION_KEY`, then:

```sh
npm install
npm run db:up
npm run db:migrate
npm run dev
```

Web is at `http://localhost:3000`; API at `http://localhost:4000/v1`. The current signup/login endpoints are an early API foundation. Production auth must add signed secure sessions, email verification, password reset tokens, CSRF protections, rate limits, and abuse controls before customer use. Workspace API routes require a verified server session; the current `x-dev-user-id` header is a development scaffold only and must be replaced before deployment.

## Architecture and deployment

`apps/web` is the Next.js landing page/UI, intended for Vercel. `apps/api` is NestJS with BullMQ workers and is intended for Render alongside managed Redis. PostgreSQL is the source of truth. The Prisma schema provides workspace-scoped records and unique `(workspaceId, metaLeadId)` idempotency. Every API query must retain the authenticated workspace predicate.

Run `npm run build` and `npm run typecheck`. Apply Prisma migrations with `npm run db:migrate` in a configured development database. Render should run the API with `npm run start --workspace=@leadwap/api`; provision a separate worker process running the worker bootstrap after the queue module is split into the worker app. Set non-secret deployment URLs as environment variables, never put provider secrets in build output, browser code, source, log messages or exported setup scripts.

## Environment values to provide

Required to boot the app: `DATABASE_URL`, `REDIS_URL`, `SESSION_SECRET`, `TOKEN_ENCRYPTION_KEY`, `WEB_URL`. Email flow: `SMTP_URL`, `EMAIL_FROM`. Meta OAuth/webhooks: `META_APP_ID`, `META_APP_SECRET`, `META_REDIRECT_URI`, `META_WEBHOOK_VERIFY_TOKEN`. WhatsApp sender: `WHATSAPP_PHONE_NUMBER_ID`, `WHATSAPP_ACCESS_TOKEN`, `WHATSAPP_API_VERSION`. Razorpay: `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`, `RAZORPAY_STARTER_PLAN_ID`, `RAZORPAY_GROWTH_PLAN_ID`. Optional prices: `STARTER_PRICE_INR` (defaults 999), `GROWTH_PRICE_INR` (defaults 1999). Set secure, random values for both encryption and session keys in each environment.

## Meta App Review and WhatsApp setup

Request these Meta permissions for the described user-authorized product workflow: `leads_retrieval`, `ads_read`, `pages_show_list`, and `business_management`. Configure Facebook Login OAuth redirect URI, leadgen webhook subscription for each connected Page, and the Meta webhook callback/verify token. App Review may require a screencast, reviewer test account, privacy policy, data deletion instructions, and proof the permissions are used for the core service. Confirm current Meta review requirements in the developer dashboard before submitting.

Create and get approval for these WhatsApp message templates in WhatsApp Manager (template category and exact placeholder rules are set by Meta):

- `lead_alert` (utility): new lead name, campaign/form context, assigned team member.
- `daily_ad_report` (utility): reporting date, spend, impressions, clicks, CTR, leads, CPL.
- `weekly_ad_report` (utility): report period, spend, impressions, clicks, CTR, leads, CPL.

Use an approved business sender, opt-in compliant recipients, and the official WhatsApp Cloud API only. Store the WhatsApp API access token as a Render secret and rotate it using provider-supported controls.

## Current limitations

Provider credentials are not configured here. Meta OAuth start/callback and asset selection UI, verification/reset mail flows, persistent auth/session guard, report metric fetching and timezone scheduling, Razorpay checkout/subscription creation, enforced usage limits, invitations, encrypted phone storage, and complete worker deployment separation remain to be implemented and tested before production. Never deploy or enable live billing until those items and security review are complete.
