'use client';

import { FC, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { get } from '@/lib/api';
import { DataTable } from './DataTable';
import { StatusPill } from './StatusPill';
import PaginationBar from '@/components/PaginationBar';
import type { IPurchase } from '@/lib/types';

/**
 * Sales & downloads admin view — dgmc-style DataTable listing all
 * Paystack purchases with status, proof-of-purchase code, and whether
 * the one-time download link has been consumed. Server-paginated.
 */
const DownloadsPage: FC = () => {
  const [searchParams] = useSearchParams();
  const page = Math.max(1, parseInt(searchParams.get('page') ?? '1', 10) || 1);
  const [purchases, setPurchases] = useState<IPurchase[]>([]);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    get<{ purchases: IPurchase[]; totalPages: number }>(`/purchases?page=${page}`)
      .then((d) => {
        if (cancelled) return;
        setPurchases(d.purchases);
        setTotalPages(d.totalPages);
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [page]);

  const fmt = (d: string) => new Date(d).toLocaleString('en-KE', { dateStyle: 'medium', timeStyle: 'short' });

  return (
    <Stack spacing={2}>
      <Box>
        <Typography variant="h5" sx={{ fontWeight: 800, mb: 0.5 }}>
          Sales & downloads
        </Typography>
        <Typography color="text.secondary">
          Paystack purchases — the code column is the buyer&apos;s proof of purchase.
        </Typography>
      </Box>

      <DataTable
        title="Purchases"
        accent="#2e9e5b"
        rows={purchases}
        empty={loading ? 'Loading…' : 'No purchases yet.'}
        columns={[
          { key: 'createdAt', label: 'Date', render: (r) => fmt(r.createdAt) },
          { key: 'projectTitle', label: 'Project', render: (r) => r.projectTitle },
          { key: 'email', label: 'Buyer', render: (r) => r.email },
          { key: 'amount', label: 'Amount', align: 'right', render: (r) => `$${r.amount.toLocaleString()}` },
          { key: 'status', label: 'Status', render: (r) => <StatusPill value={r.status} /> },
          {
            key: 'downloadCode',
            label: 'Code',
            render: (r) => (
              <Typography variant="body2" sx={{ fontFamily: '"Roboto Mono", monospace', fontSize: '0.8rem' }}>
                {r.downloadCode || '—'}
              </Typography>
            ),
          },
          {
            key: 'linkUsed',
            label: 'Link used',
            render: (r) => (r.status === 'paid' ? <StatusPill value={r.downloadTokenUsed ? 'used' : 'unused'} /> : '—'),
          },
        ]}
      />
      <PaginationBar page={page} totalPages={totalPages} basePath="/portal/downloads" />
    </Stack>
  );
};

export default DownloadsPage;
