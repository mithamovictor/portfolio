'use client';

import { FC, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Chip from '@mui/material/Chip';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Typography from '@mui/material/Typography';
import PaginationBar from '@/components/PaginationBar';
import { get } from '@/lib/api';
import type { IPurchase } from '@/lib/types';

/**
 * Sales & downloads admin view — lists all Paystack purchases with
 * status, the unique proof-of-purchase code, and whether the one-time
 * download link has been consumed. Server-paginated via ?page=N.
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
    <Box className="animate__animated animate__fadeIn">
      <Typography variant="h5" sx={{ fontWeight: 800, mb: 0.5 }}>
        Sales & downloads
      </Typography>
      <Typography color="text.secondary" sx={{ mb: 4 }}>
        Paystack purchases — the code column is the buyer&apos;s proof of purchase.
      </Typography>

      <Card>
        <CardContent sx={{ p: 0 }}>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Date</TableCell>
                <TableCell>Project</TableCell>
                <TableCell>Buyer</TableCell>
                <TableCell align="right">Amount</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Code</TableCell>
                <TableCell>Link used</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {purchases.map((p) => (
                <TableRow key={p._id}>
                  <TableCell>{fmt(p.createdAt)}</TableCell>
                  <TableCell>{p.projectTitle}</TableCell>
                  <TableCell>{p.email}</TableCell>
                  <TableCell align="right">${p.amount.toLocaleString()}</TableCell>
                  <TableCell>
                    <Chip
                      label={p.status}
                      size="small"
                      color={p.status === 'paid' ? 'success' : p.status === 'failed' ? 'error' : 'warning'}
                      variant="outlined"
                    />
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" sx={{ fontFamily: '"Roboto Mono", monospace', fontSize: '0.8rem' }}>
                      {p.downloadCode || '—'}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    {p.status === 'paid' ? (
                      <Chip
                        label={p.downloadTokenUsed ? 'used' : 'unused'}
                        size="small"
                        color={p.downloadTokenUsed ? 'default' : 'info'}
                        variant="outlined"
                      />
                    ) : (
                      '—'
                    )}
                  </TableCell>
                </TableRow>
              ))}
              {!loading && purchases.length === 0 && (
                <TableRow>
                  <TableCell colSpan={7} align="center" sx={{ py: 4, color: 'text.secondary' }}>
                    No purchases yet.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
      <PaginationBar page={page} totalPages={totalPages} basePath="/portal/downloads" />
    </Box>
  );
};

export default DownloadsPage;
