import { FC, ReactNode } from 'react';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Grid from '@mui/material/Grid';
import Typography from '@mui/material/Typography';
import WorkIcon from '@mui/icons-material/Work';
import CountUp from '@/app/components/CountUp';
import Reveal from '@/app/components/Reveal';
import MailIcon from '@mui/icons-material/Mail';
import DownloadIcon from '@mui/icons-material/Download';
import PaidIcon from '@mui/icons-material/Paid';
import connectDB from '@/lib/db';
import { Project, ContactMessage, Purchase } from '@/lib/models';

/**
 * Portal overview — dashboard counters pulled straight from Postgres.
 */
const PortalHome: FC = async () => {
  let stats = { projects: 0, messages: 0, unread: 0, purchases: 0, revenue: 0 };
  try {
    const dataSource = await connectDB();
    const projectRepo = dataSource.getRepository(Project);
    const messageRepo = dataSource.getRepository(ContactMessage);
    const purchaseRepo = dataSource.getRepository(Purchase);
    const [projects, messages, unread, purchases, revenueRow] = await Promise.all([
      projectRepo.count(),
      messageRepo.count(),
      messageRepo.count({ where: { read: false } }),
      purchaseRepo.count({ where: { status: 'paid' } }),
      purchaseRepo
        .createQueryBuilder('purchase')
        .select('COALESCE(SUM(purchase.amount), 0)', 'total')
        .where('purchase.status = :status', { status: 'paid' })
        .getRawOne<{ total: string | number }>(),
    ]);
    stats = {
      projects,
      messages,
      unread,
      purchases,
      revenue: Number(revenueRow?.total ?? 0),
    };
  } catch (e) {
    console.error('Portal stats error:', e);
  }

  const cards: { label: string; value: number; prefix?: string; icon: ReactNode }[] = [
    { label: 'Projects', value: stats.projects, icon: <WorkIcon color="primary" /> },
    { label: 'Messages', value: stats.messages, icon: <MailIcon color="primary" /> },
    { label: 'Unread', value: stats.unread, icon: <MailIcon color="warning" /> },
    { label: 'Paid orders', value: stats.purchases, icon: <PaidIcon color="success" /> },
    { label: 'Revenue (USD)', value: stats.revenue, prefix: '$', icon: <DownloadIcon color="secondary" /> },
  ];

  return (
    <Box>
      <Typography variant="h5" sx={{ fontWeight: 800, mb: 0.5 }}>
        Overview
      </Typography>
      <Typography color="text.secondary" sx={{ mb: 4 }}>
        Portfolio at a glance.
      </Typography>
      <Grid container spacing={2.5}>
        {cards.map((c, i) => (
          <Grid key={c.label} size={{ xs: 12, sm: 6, md: 4 }}>
            <Reveal delay={i * 80} style={{ height: '100%' }}>
              <Card sx={{ height: '100%' }}>
                <CardContent sx={{ p: 3, display: 'flex', alignItems: 'center', gap: 2 }}>
                  {c.icon}
                  <Box>
                    <Typography variant="h4" sx={{ fontWeight: 800, lineHeight: 1 }}>
                      <CountUp value={c.value} prefix={c.prefix} />
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {c.label}
                    </Typography>
                  </Box>
                </CardContent>
              </Card>
            </Reveal>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
};

export default PortalHome;
