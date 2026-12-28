export const plans = {
  starter: { name: 'Starter', priceInr: Number(process.env.STARTER_PRICE_INR ?? 999), deliveries: 1000, members: 3, adAccounts: 1 },
  growth: { name: 'Growth', priceInr: Number(process.env.GROWTH_PRICE_INR ?? 1999), deliveries: 10000, members: 10, adAccounts: 5 },
} as const;

export type WorkspaceRole = 'OWNER' | 'ADMIN' | 'MEMBER';
export type LeadStatus = 'NEW' | 'CONTACTED' | 'QUALIFIED' | 'CLOSED' | 'LOST';
export type ReportFrequency = 'DAILY' | 'WEEKLY';

export function nextRoundRobin<T extends { id: string }>(members: T[], lastAssignedId?: string): T | undefined {
  if (!members.length) return undefined;
  const current = members.findIndex((member) => member.id === lastAssignedId);
  return members[(current + 1) % members.length];
}

export function canManage(role: WorkspaceRole): boolean {
  return role === 'OWNER' || role === 'ADMIN';
}
