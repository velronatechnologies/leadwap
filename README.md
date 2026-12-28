# LeadWap

LeadWap by Velrona sends Meta lead alerts and ad reports to WhatsApp for Indian businesses. This repository is a standalone product workspace.

## Workspace

- `apps/web`: Next.js landing page and product UI
- `apps/api`: NestJS API and BullMQ worker
- `packages/database`: Prisma schema and migrations
- `packages/shared`: shared plans and types

Use Node.js 20+ and Docker Compose. Copy `.env.example` to `.env` and fill credentials before enabling external integrations.

```sh
npm install
npm run db:up
npm run db:migrate
npm run dev
```

The web app runs on port 3000 and API on 4000. External Meta, WhatsApp, Razorpay, and email operations require your own credentials and provider configuration. Never put secrets in source control or logs.

See `docs/SETUP.md` for development notes, required environment variables, Meta review permissions, and WhatsApp templates.
