'use client';

import { FC, ReactNode, useEffect, useState } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import WorkIcon from '@mui/icons-material/Work';
import MailIcon from '@mui/icons-material/Mail';
import DownloadIcon from '@mui/icons-material/Download';
import PaidIcon from '@mui/icons-material/Paid';
import VisibilityIcon from '@mui/icons-material/Visibility';
import CountUp from '@/components/CountUp';
import Reveal from '@/components/Reveal';
import { RouterLink } from '@/components/RouterLink';
import { get } from '@/lib/api';
import { MetricCard } from './MetricCard';
import { DataTable } from './DataTable';
import { StatusPill } from './StatusPill';
import { RefreshButton } from './RefreshButton';
import type { IContactMessage, IPurchase } from '@/lib/types';

interface OverviewStats {
  projects: number;
  messages: number;
  unread: number;
  purchases: number;
  revenue: number;
}

const CORAL = '#a05a2c';
const BLUE = '#00b2ff';
const GREEN = '#2e9e5b';
const AMBER = '#e8a13d';

const fmtDate = (d: string | Date) => new Date(d).toLocaleDateString('en-KE', { dateStyle: 'medium' });

/**
 * Portal overview — dgmc-style dashboard: accent metric cards on top,
 * then recent messages + recent purchases tables below.
 */
const OverviewPage: FC = () => {
  const [stats, setStats] = useState<OverviewStats>({ projects: 0, messages: 0, unread: 0, purchases: 0, revenue: 0 });
  const [messages, setMessages] = useState<IContactMessage[]>([]);
  const [purchases, setPurchases] = useState<IPurchase[]>([]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [s, m, p] = await Promise.all([
          get<OverviewStats>('/portal/overview'),
          get<{ messages: IContactMessage[] }>('/messages').catch(() => ({ messages: [] })),
          get<{ purchases: IPurchase[] }>('/purchases?page=1').catch(() => ({ purchases: [] })),
        ]);
        if (cancelled) return;
        setStats(s);
        setMessages(m.messages.slice(0, 5));
        setPurchases(p.purchases.slice(0, 5));
      } catch {
        /* cards render zeros */
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const cards: { label: string; value: ReactNode; helper: string; icon: ReactNode; accent: string }[] = [
    {
      label: 'Projects',
      value: <CountUp value={stats.projects} />,
      helper: 'Portfolio entries',
      icon: <WorkIcon sx={{ fontSize: 20 }} />,
      accent: CORAL,
    },
    {
      label: 'Messages',
      value: <CountUp value={stats.messages} />,
      helper: 'Contact submissions',
      icon: <MailIcon sx={{ fontSize: 20 }} />,
      accent: BLUE,
    },
    {
      label: 'Unread',
      value: <CountUp value={stats.unread} />,
      helper: 'Awaiting a reply',
      icon: <VisibilityIcon sx={{ fontSize: 20 }} />,
      accent: AMBER,
    },
    {
      label: 'Paid orders',
      value: <CountUp value={stats.purchases} />,
      helper: 'Completed purchases',
      icon: <PaidIcon sx={{ fontSize: 20 }} />,
      accent: GREEN,
    },
    {
      label: 'Revenue (USD)',
      value: <CountUp value={stats.revenue} prefix="$" decimals={2} />,
      helper: 'Total from paid orders',
      icon: <DownloadIcon sx={{ fontSize: 20 }} />,
      accent: '#a855f7',
    },
  ];

  return (
    <Stack spacing={2}>
      <Box sx={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', flexWrap: 'wrap', gap: 1 }}>
        <RefreshButton label="Refresh dashboard" />
      </Box>

      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2 }}>
        {cards.map((c, i) => (
          <Box key={c.label} sx={{ flex: '1 1 200px', minWidth: 180 }}>
            <Reveal delay={i * 60}>
              <MetricCard label={c.label} value={c.value} helper={c.helper} icon={c.icon} accent={c.accent} />
            </Reveal>
          </Box>
        ))}
      </Box>

      <Grid container spacing={2}>
        <Grid size={{ xs: 12, md: 6 }}>
          <Reveal>
            <DataTable
              title="Recent messages"
              accent={BLUE}
              rows={messages}
              empty="No messages yet."
              action={
                <Button component={RouterLink} href="/portal/messages" size="small">
                  View all
                </Button>
              }
              columns={[
                {
                  key: 'from',
                  label: 'From',
                  render: (r) => (
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>
                      {r.firstName} {r.lastName}
                    </Typography>
                  ),
                },
                { key: 'email', label: 'Email', render: (r) => r.email },
                { key: 'createdAt', label: 'Received', render: (r) => fmtDate(r.createdAt) },
                { key: 'read', label: 'Status', render: (r) => <StatusPill value={r.read ? 'read' : 'new'} /> },
              ]}
            />
          </Reveal>
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <Reveal delay={80}>
            <DataTable
              title="Recent purchases"
              accent={GREEN}
              rows={purchases}
              empty="No purchases yet."
              action={
                <Button component={RouterLink} href="/portal/downloads" size="small">
                  View all
                </Button>
              }
              columns={[
                { key: 'projectTitle', label: 'Project', render: (r) => r.projectTitle },
                { key: 'email', label: 'Buyer', render: (r) => r.email },
                { key: 'amount', label: 'Amount', align: 'right', render: (r) => `$${r.amount.toFixed(2)}` },
                { key: 'status', label: 'Status', render: (r) => <StatusPill value={r.status} /> },
              ]}
            />
          </Reveal>
        </Grid>
      </Grid>
    </Stack>
  );
};

export default OverviewPage;
