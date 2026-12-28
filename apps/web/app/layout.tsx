import type { Metadata } from 'next';
import './styles.css';
import './motion.css';

export const metadata: Metadata = {
  title: 'LeadWap — Meta leads & ad reports on WhatsApp',
  description: 'Send Meta Ads leads and clear daily ad reports to your sales team on WhatsApp. Built for teams in India.',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en-IN"><body>{children}</body></html>;
}
