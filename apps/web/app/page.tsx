"use client";

import { useEffect, useState } from 'react';

const benefits = [
  { icon: '▥', title: 'Official Meta APIs', text: 'Meta Graph API in, WhatsApp Cloud API out.' },
  { icon: '↗', title: 'Leads in seconds', text: 'Route new enquiries to the right teammate.' },
  { icon: '◷', title: 'Reports on schedule', text: 'Daily and weekly summaries, when you need them.' },
];
const features = [
  { n: '01', icon: '▤', title: 'Report delivery', text: 'Campaign results, sent to WhatsApp on a schedule.', bullets: ['Spend, leads, cost per lead and CTR', 'Daily or weekly delivery', 'Easy-to-read message summaries'], link: 'See a sample report', href: '#reports' },
  { n: '02', icon: '↗', title: 'Lead delivery', text: 'New Meta lead form submissions reach the right person.', bullets: ['Choose Page, form and destination', 'Round-robin team assignment', 'A ten-minute recovery poll'], link: 'See how leads flow', href: '#how' },
  { n: '03', icon: '▣', title: 'Lead management', text: 'Track each conversation from first touch to close.', bullets: ['Shared pipeline and lead status', 'Notes and follow-up reminders', 'Search and CSV export'], link: 'Explore the workflow', href: '#board' },
];
const faqs = [
  ['Is LeadWap connected through official APIs?', 'LeadWap is designed for Meta Graph APIs and the official WhatsApp Cloud API. It does not use unofficial WhatsApp automation.'],
  ['Do I need a card to start?', 'No. The 7-day trial is intended to start without a card.'],
  ['Can my team share lead management?', 'Yes. LeadWap is designed for workspace-based teams, shared lead visibility and round-robin assignment.'],
  ['Can I schedule reports for India time?', 'Reports default to Asia/Kolkata, and the product is designed around a schedule your workspace chooses.'],
];

function Brand({ small = false }: { small?: boolean }) {
  return <span className={`brand ${small ? 'brand-small' : ''}`} aria-label="LeadWap"><span className="brand-icon">L<span>↗</span></span><span>Lead<b>Wap</b></span></span>;
}

function FlowVisual() {
  const [mode, setMode] = useState<'leads' | 'reports'>('leads');
  const [phase, setPhase] = useState(0);
  useEffect(() => { const timer = window.setInterval(() => setPhase((value) => (value + 1) % 3), 1800); return () => window.clearInterval(timer); }, []);
  const phases = mode === 'leads' ? ['Receive', 'Assign', 'Send'] : ['Fetch', 'Build', 'Send'];
  return <div className={`flow-visual flow-${mode}`} aria-label="Meta leads and reports flow through LeadWap to a WhatsApp team">
    <div className="flow-orbit orbit-one"/><div className="flow-orbit orbit-two"/><div className="flow-orbit orbit-three"/>
    <div className={`flow-line flow-line-a phase-${phase}`}/><div className={`flow-line flow-line-b phase-${phase}`}/><div className="flow-traveler">●</div>
    <div className="flow-node flow-meta"><span className="meta-glyph">∞</span><b>{mode === 'leads' ? 'Meta Lead Ad' : 'Meta Ads'}</b><small>{mode === 'leads' ? 'Villa campaign' : 'Campaign results'}</small></div>
    <div className="flow-center"><div className="brand-icon flow-logo">L<span>↗</span></div><b>LeadWap</b><small>{phases[phase]} · {mode === 'leads' ? 'Lead' : 'Report'}</small><span className="live-pill"><i/> LIVE DEMO</span></div>
    <div className="flow-node flow-whatsapp"><span className="wa-glyph">◉</span><b>{mode === 'leads' ? 'Sales teammate' : 'WhatsApp'}</b><small>{mode === 'leads' ? 'Divya · assigned' : 'Your report'}</small></div>
    <div className={`flow-float new-lead ${phase === 2 ? 'sent-pill' : ''}`}><span className="notification-icon">{phase === 2 ? '✓' : '↗'}</span><div><small>{phase === 2 ? 'DELIVERED' : mode === 'leads' ? 'NEW META LEAD' : 'REPORT READY'}</small><b>{phase === 2 ? 'Sent to WhatsApp' : mode === 'leads' ? 'Enquiry received' : 'Daily report built'}</b><span>Villa campaign · just now</span></div><em>✓✓</em></div>
    <div className="flow-float report-float"><div className="report-mini-head"><span>DAILY AD REPORT</span><b>↗ 12%</b></div><div className="mini-bars"><i/><i/><i/><i/><i/><i/><i/></div><div className="mini-metrics"><span>Spend <b>₹8,420</b></span><span>Leads <b>24</b></span><span>CPL <b>₹351</b></span></div></div>
    <div className="flow-chip scheduled">◷ &nbsp; Next report · 9:00 am</div><div className="flow-mode"><button className={mode === 'leads' ? 'active' : ''} onClick={() => { setMode('leads'); setPhase(0); }}>↗ &nbsp; Lead delivery</button><button className={mode === 'reports' ? 'active' : ''} onClick={() => { setMode('reports'); setPhase(0); }}>▥ &nbsp; Report delivery</button></div>
  </div>;
}

function ReportPreview() {
  const [schedule, setSchedule] = useState('Weekly');
  const [accounts, setAccounts] = useState([true, false]);
  const [metrics, setMetrics] = useState(['Spend', 'Leads', 'Cost per lead', 'CTR']);
  const [sent, setSent] = useState(false);
  const dates = schedule === 'Daily' ? 'Yesterday · India' : schedule === 'Monthly' ? '1–31 Aug · India' : '19–25 Aug · India';
  const toggleMetric = (metric: string) => setMetrics((current) => current.includes(metric) ? current.filter((item) => item !== metric) : [...current, metric]);
  return <div className="report-demo"><div className="report-settings"><div className="demo-title"><div><h3>Campaign report</h3><p>Choose what reaches your WhatsApp</p></div><span className="live-pill"><i/> PREVIEW</span></div><div className="demo-label">SCHEDULE</div><div className="schedule-choice">{['Daily','Weekly','Monthly'].map((item) => <button key={item} className={schedule === item ? 'selected' : ''} onClick={() => { setSchedule(item); setSent(false); }}>{item}</button>)}</div><div className="send-at"><span>◷ &nbsp; Send at</span><button className="time-select">9:00 am⌄</button></div><div className="demo-divider"/><div className="demo-label">AD ACCOUNTS</div>{['Velrona campaigns','LeadWap demo account'].map((name, index) => <button key={name} className={`account-row ${accounts[index] ? 'selected' : ''}`} onClick={() => setAccounts((current) => current.map((value, idx) => idx === index ? !value : value))}><i>{accounts[index] ? '✓' : ''}</i><span><b>{name}</b><small>{index === 0 ? '3' : '2'} active campaigns</small></span>{accounts[index] && <em>Connected</em>}</button>)}<div className="demo-divider"/><div className="demo-label">REPORT METRICS</div><div className="metric-chips">{['Spend','Leads','Cost per lead','CTR','Impressions','Clicks'].map((item) => <button key={item} className={metrics.includes(item) ? 'on' : ''} onClick={() => toggleMetric(item)}>{item}</button>)}</div><div className="character-count">{metrics.length * 61 + 8} / 1,024 WhatsApp characters</div><button className={`demo-send ${sent ? 'sent' : ''}`} onClick={() => { setSent(true); window.setTimeout(() => setSent(false), 2200); }}>{sent ? '✓ &nbsp; Preview sent to your phone' : '➤ &nbsp; Send test report'}</button></div>
    <div className="report-phone"><div className="phone-status"><span>9:00</span><span>••• ▰</span></div><div className="phone-chat-head"><span className="wa-glyph">◉</span><div><b>LeadWap reports</b><small>business account</small></div></div><div className="phone-date">{schedule === 'Daily' ? 'YESTERDAY' : schedule === 'Monthly' ? 'THIS MONTH' : 'THIS WEEK'}</div><div className="wa-report-message"><b>Your {schedule.toLowerCase()} Ads report is ready</b><p>Velrona campaigns<br/>{dates}</p><div className="wa-report-rule"/><div className="wa-report-grid">{metrics.slice(0,4).map((metric, index) => <span key={metric}>{metric}<b>{['₹34,220','287','₹119','2.36%'][index]}</b></span>)}</div><small>Scheduled report · 9:00 am</small></div><div className="phone-compose">Message <span>➤</span></div></div>
  </div>;
}

function PipelineDemo() {
  const [kind, setKind] = useState<'lead' | 'report'>('lead');
  const [activeSource, setActiveSource] = useState(1);
  const [activeRecipient, setActiveRecipient] = useState(1);
  const [pulse, setPulse] = useState(false);
  const [progress, setProgress] = useState(0);
  const sources = kind === 'lead'
    ? [['Facebook Lead Ad', 'Villa Project · OMR'], ['Instagram Lead Ad', 'Plot Sale · ECR'], ['Facebook Lead Ad', 'Site Visit Booking'], ['Instagram Lead Ad', 'Free Consultation'], ['Facebook Lead Ad', 'Home Loan Offer']]
    : [['Spend', '₹4,820.50'], ['Leads', '38'], ['Cost per Lead', '₹126.86'], ['CTR', '2.41%'], ['Impressions', '52,310']];
  const recipients = kind === 'lead'
    ? [['Divya', 'Sales'], ['Arun', 'Sales'], ['Karthik', 'Sales'], ['Priya', 'Team lead'], ['Meena', 'Sales']]
    : [['Owner', 'Daily · 9:00 am'], ['Marketing team', 'WhatsApp group'], ['Client', 'Arun Builders'], ['Agency manager', 'Weekly · Mon'], ['Sales head', 'Daily · 9:00 am']];
  const stages = kind === 'lead' ? ['Receive', 'Assign', 'Send'] : ['Fetch', 'Build', 'Send'];
  useEffect(() => {
    let recipientIndex = 0;
    let stageTimer = 0;
    let finishTimer = 0;
    const advanceFlow = () => {
      setActiveSource(recipientIndex);
      setActiveRecipient(kind === 'lead' ? (recipientIndex + 1) % 5 : recipientIndex);
      setProgress(0);
      setPulse(true);
      let stage = 0;
      window.clearInterval(stageTimer);
      window.clearTimeout(finishTimer);
      stageTimer = window.setInterval(() => {
        stage += 1;
        setProgress(Math.min(stage, 2));
        if (stage >= 2) window.clearInterval(stageTimer);
      }, 330);
      finishTimer = window.setTimeout(() => setPulse(false), 1250);
      recipientIndex = (recipientIndex + 1) % 5;
    };
    const startTimer = window.setTimeout(advanceFlow, 650);
    const loopTimer = window.setInterval(advanceFlow, 2600);
    return () => {
      window.clearTimeout(startTimer);
      window.clearInterval(loopTimer);
      window.clearInterval(stageTimer);
      window.clearTimeout(finishTimer);
    };
  }, [kind]);
  const inputPaths = ['M215 40 C330 40 330 220 430 220', 'M215 140 C330 140 330 235 430 235', 'M215 250 C330 250 330 250 430 250', 'M215 360 C330 360 330 265 430 265', 'M215 460 C330 460 330 280 430 280'];
  const outputPaths = ['M570 220 C670 220 670 40 785 40', 'M570 235 C670 235 670 140 785 140', 'M570 250 C670 250 670 250 785 250', 'M570 265 C670 265 670 360 785 360', 'M570 280 C670 280 670 460 785 460'];
  const runDemo = (side: 'source' | 'recipient', index: number) => {
    if (side === 'source') {
      setActiveSource(index);
      if (kind === 'lead') setActiveRecipient((current) => (current + 1) % recipients.length);
    } else {
      setActiveRecipient(index);
    }
    setProgress(0);
    setPulse(true);
    let stage = 0;
    const stageTimer = window.setInterval(() => {
      stage += 1;
      setProgress(Math.min(stage, 2));
      if (stage >= 2) window.clearInterval(stageTimer);
    }, 330);
    window.setTimeout(() => { window.clearInterval(stageTimer); setPulse(false); }, 1150);
  };
  const status = !pulse
    ? `Watching for new ${kind === 'lead' ? 'leads' : 'reports'}`
    : progress === 0
      ? kind === 'lead' ? 'New lead · Priya N.' : `9:00 am · Fetching ${sources[activeSource][0]}`
      : progress === 1
        ? kind === 'lead' ? 'Assigning · round robin' : 'Building campaign report'
        : kind === 'lead' ? 'Rahul K. → WhatsApp ✓✓' : 'Sending on WhatsApp';
  return <section className="pipeline-section" id="how" aria-label="Interactive delivery workflow"><div className="pipeline-wrap"><div className="pipeline-topline"><div className="pipeline-tabs"><button className={kind === 'lead' ? 'selected' : ''} onClick={() => { setKind('lead'); setActiveSource(0); setActiveRecipient(0); setProgress(0); setPulse(false); }}>♙ &nbsp; Lead delivery</button><button className={kind === 'report' ? 'selected' : ''} onClick={() => { setKind('report'); setActiveSource(0); setActiveRecipient(0); setProgress(0); setPulse(false); }}>▥ &nbsp; Report delivery</button></div><div className="api-route"><span>∞ &nbsp; Meta Graph API</span><i>→</i><span className="api-whatsapp">◉ &nbsp; WhatsApp Cloud API</span></div></div><div className="try-pill"><b>✣ TRY IT</b> Click “{kind === 'lead' ? 'Facebook Lead Ad' : 'Spend'}” below to send {kind === 'lead' ? 'a new lead' : 'the report'} to WhatsApp</div><div className={`pipeline-canvas ${pulse ? 'is-sending' : ''}`}><svg className="pipeline-connectors" viewBox="0 0 1000 500" preserveAspectRatio="none" aria-hidden="true">{inputPaths.map((path, index) => <path className={pulse && progress === 0 && activeSource === index ? 'active' : ''} d={path} pathLength={100} key={`in-${index}`}/>)}{outputPaths.map((path, index) => <path className={pulse && progress >= 1 && (kind === 'report' ? index < 4 : activeRecipient === index) ? 'active' : ''} d={path} pathLength={100} key={`out-${index}`}/>)}</svg><div className="pipeline-sources">{sources.map(([title, subtitle], index) => <button className={`source-card ${pulse && progress === 0 && activeSource === index ? 'active' : ''}`} key={`${title}-${subtitle}`} onClick={() => runDemo('source', index)}><span className="source-mark">∞</span><span><b>{title}</b><small>{subtitle}</small></span></button>)}</div><div className="pipeline-engine"><div className="engine-heading"><span className="brand-icon">L<span>↗</span></span><div><b>LeadWap</b><small>{kind === 'lead' ? 'Lead delivery' : 'Report scheduler'}</small></div><em><i/> Live</em></div><div className="engine-status">◉ &nbsp; {status}</div><div className="engine-steps">{stages.map((stage, index) => <span className={progress >= index ? 'lit' : ''} key={stage}>{stage}</span>)}</div><div className="engine-tags"><span>∞ &nbsp; Meta API</span><span>◉ &nbsp; WhatsApp API</span></div><div className="engine-count"><span>{kind === 'lead' ? 'Delivered today' : 'Report schedule'}</span><b>{kind === 'lead' ? 'Lead alert' : 'Daily · weekly'}</b></div></div><div className="pipeline-recipients">{recipients.map(([title, subtitle], index) => <button className={`recipient-card ${activeRecipient === index && (pulse || kind === 'lead') || pulse && kind === 'report' && index < 4 ? 'active' : ''}`} key={title} onClick={() => runDemo('recipient', index)}><span>◉</span><span className="recipient-copy"><b>{title}</b><small>{subtitle}</small></span></button>)}</div></div></div></section>;
}

function BoardPreview() {
  const [leadStage, setLeadStage] = useState('New');
  const [toast, setToast] = useState('');
  const [search, setSearch] = useState('');
  const moveLead = (stage: string) => { if (stage !== leadStage) { setLeadStage(stage); setToast(`Lead moved to ${stage}`); window.setTimeout(() => setToast(''), 1800); } };
  const columns = [
    { name: 'New', color: '#3188ef', count: 2, lead: ['Priya N.', 'Villa campaign', 'Divya'] },
    { name: 'Contacted', color: '#9b7af1', count: 3, lead: ['Arun K.', 'Plot sale · ECR', 'Karthik'] },
    { name: 'Follow-up', color: '#eea43e', count: 1, lead: ['Meena R.', 'Home loan offer', 'Rohan'] },
    { name: 'Qualified', color: '#17a89f', count: 4, lead: ['Aditi S.', 'Summer homes', 'Divya'] },
  ];
  return <div className="board-shell"><div className="board-window"><div className="window-top"><span/><span/><span/><div>app.leadwap.in / leads</div></div><div className="board-topbar"><div><Brand small/><span className="board-slash">/</span><b>Lead board</b></div><span className="workspace-pill"><i>V</i> Velrona Agency⌄</span></div><div className="board-content"><div className="board-heading"><div><h3>Lead management</h3><p>Drag a lead card between stages to update its progress.</p></div><span className="board-add">＋ Add lead</span><span className="board-filter">☷ Filter</span></div><div className="board-stats"><div><small>New leads</small><b>{leadStage === 'New' ? 12 : 11}</b><span>Needs a first touch</span></div><div><small>In progress</small><b>{leadStage === 'Contacted' || leadStage === 'Follow-up' ? 9 : 8}</b><span>Being followed up</span></div><div><small>Qualified</small><b>{leadStage === 'Qualified' ? 5 : 4}</b><span>Ready to convert</span></div><div><small>Closed this month</small><b>06</b><span>Great work, team</span></div></div><div className="board-search"><span>⌕</span><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search leads..."/><span className="board-filter">☷ Date</span></div><div className="board-columns">{columns.map((column) => <div className={`board-column ${leadStage === column.name ? 'active-column' : ''}`} key={column.name} onDragOver={(event) => event.preventDefault()} onDrop={() => moveLead(column.name)}><div className="column-title"><i style={{ background: column.color }}/><b>{column.name}</b><span>{column.count + (leadStage === column.name ? 1 : 0) - (leadStage === 'New' && column.name === 'New' ? 1 : 0)}</span><em>···</em></div>{leadStage === column.name && 'Priya N.'.toLowerCase().includes(search.toLowerCase()) && <div className="lead-card" draggable onDragStart={(event) => event.dataTransfer.setData('text/plain', 'priya')}><div className="lead-card-top"><b>Priya N.</b><span>•••</span></div><small>☎ &nbsp; +91 98••• ••210</small><label>Villa campaign</label><div className="lead-card-bottom"><span>Today · 9:41 am</span><b>D</b></div></div>}<div className="skeleton-card"><i/><i/><i/></div></div>)}</div>{toast && <div className="board-toast">✓ &nbsp; {toast}</div>}</div></div><div className="board-note"><span>✓</span> Workspace-scoped by design <b>Every view checks membership on the server.</b></div></div>;
}

export default function Home() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
    const items = document.querySelectorAll<HTMLElement>('.feature-card, .report-settings, .report-phone, .board-shell, .price-card, .faq-list details');
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -4% 0px' });
    items.forEach((item) => {
      item.classList.add('reveal-item');
      observer.observe(item);
    });
    return () => observer.disconnect();
  }, []);

  return <main id="top">
    <header className="header"><a href="#top" className="brand-link"><Brand/></a><nav><a href="#how">How it works</a><a href="#reports">Reports</a><a href="#board">Lead management</a><a href="#pricing">Pricing</a><a href="#faq">FAQ</a></nav><a className="button button-small" href="mailto:support@velrona.com?subject=LeadWap%20free%20trial">Get started <span>↗</span></a><a className="mobile-cta" href="mailto:support@velrona.com?subject=LeadWap%20free%20trial">Get started ↗</a></header>
    <section className="hero"><div className="hero-grid"><div className="hero-copy"><div className="eyebrow"><span className="provider-badge"><span className="meta-glyph">∞</span></span> BUILT AROUND OFFICIAL BUSINESS APIs <span className="verified-dot">✓</span></div><h1>Send Meta leads and ad reports to <em>WhatsApp,</em> automatically.</h1><p className="hero-sub">LeadWap brings new enquiries and campaign updates to the people who need to act on them—without the forwarding work.</p><div className="hero-actions"><a className="button" href="mailto:support@velrona.com?subject=LeadWap%20free%20trial">Start 7-day free trial <span>→</span></a><a className="button-outline" href="#how">See how it works</a></div><div className="hero-checks"><span><i>✓</i> Official Meta APIs</span><span><i>✓</i> Leads to your team</span><span><i>✓</i> Reports on schedule</span></div><div className="works-with"><small>WORKS WITH</small><span><b className="meta-glyph">∞</b> Meta</span><b className="works-sep"/><span><b className="wa-glyph">◉</b> WhatsApp</span></div></div><FlowVisual/></div></section>
    <section className="trust-strip"><div>{benefits.map((item) => <article key={item.title}><span className="trust-check">✓</span><div><b>{item.title}</b><p>{item.text}</p></div></article>)}</div></section>
    <PipelineDemo/>
    <section className="section features" id="features"><div className="section-heading"><div className="eyebrow">ONE WORKFLOW, LESS BUSYWORK</div><h2>From ad click to team action,<br/><em>all in one place.</em></h2><p>Connect the sources, choose your destinations and let your team focus on the conversation.</p></div><div className="feature-grid">{features.map((item) => <article className="feature-card" key={item.title}><div className="feature-top"><span className="feature-icon">{item.icon}</span><span className="feature-index">{item.n}</span></div><h3>{item.title}</h3><p>{item.text}</p><ul>{item.bullets.map((b) => <li key={b}><i>✓</i>{b}</li>)}</ul><a href={item.href}>{item.link} <span>→</span></a></article>)}</div></section>
    <section className="section report-section" id="reports"><div className="section-heading"><div className="eyebrow">REPORTS THAT ARRIVE READY TO READ</div><h2>Campaign clarity,<br/><em>right in the chat.</em></h2><p>Choose a schedule and the metrics you care about. Your team gets a concise report in WhatsApp.</p></div><ReportPreview/></section>
    <section className="section board-section" id="board"><div className="section-heading"><div className="eyebrow">A SHARED VIEW OF EVERY ENQUIRY</div><h2>Make the follow-up<br/><em>part of the process.</em></h2><p>See who owns each lead, what happened last and where to go next.</p></div><BoardPreview/></section>
    <section className="section pricing" id="pricing"><div className="section-heading"><div className="eyebrow">SIMPLE PLANS FOR REAL TEAMS</div><h2>Start small.<br/><em>Grow with clarity.</em></h2><p>Every plan starts with a 7-day free trial. No card required.</p></div><div className="pricing-grid"><article className="price-card"><div className="plan-label">FOR SMALL TEAMS</div><h3>Starter</h3><p className="plan-desc">Get the essentials flowing to your team.</p><div className="price"><span>₹</span>999<small>/ month</small></div><div className="price-rule"/><ul><li>Meta lead alerts</li><li>Daily ad reports</li><li>Lead board and CSV export</li><li>Up to 3 sales members</li></ul><a className="price-cta" href="mailto:support@velrona.com?subject=LeadWap%20Starter%20trial">Start free trial <span>→</span></a><small className="tax-note">Prices exclude applicable taxes.</small></article><article className="price-card featured-price"><div className="popular-tag">FOR GROWING TEAMS</div><div className="plan-label">MORE ROOM TO SCALE</div><h3>Growth</h3><p className="plan-desc">More accounts, people and reporting options.</p><div className="price"><span>₹</span>1,999<small>/ month + GST</small></div><div className="price-rule"/><ul><li>Everything in Starter</li><li>Round-robin distribution</li><li>Daily and weekly reports</li><li>Up to 10 sales members</li></ul><a className="price-cta" href="mailto:support@velrona.com?subject=LeadWap%20Growth%20trial">Start free trial <span>→</span></a><small className="tax-note">No card required to start.</small></article></div></section>
    <section className="section faq" id="faq"><div className="faq-heading"><div className="eyebrow">GOOD TO KNOW</div><h2>Questions,<br/><em>answered.</em></h2><p>Want to talk through your setup?</p><a href="mailto:support@velrona.com">Contact our team →</a></div><div className="faq-list">{faqs.map(([question, answer]) => <details key={question}><summary>{question}<span>⌄</span></summary><p>{answer}</p></details>)}</div></section>
    <section className="closing"><div className="closing-flow"><span className="meta-glyph">∞</span><b>→</b><span className="brand-icon">L<span>↗</span></span><b>→</b><span className="wa-glyph">◉</span></div><div className="eyebrow light-eyebrow">META → LEADWAP → YOUR TEAM</div><h2>Spend less time forwarding.<br/>Be there for the next lead.</h2><p>Start a 7-day trial and see a calmer lead workflow for yourself.</p><a className="button button-light" href="mailto:support@velrona.com?subject=LeadWap%20free%20trial">Start free trial <span>→</span></a><small>✓ &nbsp; No credit card required</small></section>
    <footer className="footer"><div className="footer-main"><div className="footer-brand"><a className="brand-link" href="#top"><Brand/></a><p>LeadWap by Velrona<br/>Velrona Technologies Private Limited</p><div className="contact-links"><a href="https://wa.me/917708850564">WhatsApp +91 7708850564 ↗</a><a href="tel:+914224802421">Call +91 422-4802421</a><a href="mailto:support@velrona.com">support@velrona.com</a></div></div><div className="footer-nav"><div><b>PRODUCT</b><a href="#how">How it works</a><a href="#reports">Report delivery</a><a href="#board">Lead management</a><a href="#pricing">Pricing</a></div><div><b>COMPANY</b><a href="mailto:support@velrona.com?subject=LeadWap%20Terms">Terms</a><a href="mailto:support@velrona.com?subject=LeadWap%20Privacy">Privacy</a><a href="mailto:support@velrona.com?subject=LeadWap%20Refund">Refund</a><a href="mailto:support@velrona.com">Contact</a></div></div></div><div className="footer-bottom"><span>© 2025 Velrona Technologies Private Limited</span><span>LeadWap is not affiliated with Meta or WhatsApp.</span><a href="#top">Back to top ↑</a></div></footer>
  </main>;
}
