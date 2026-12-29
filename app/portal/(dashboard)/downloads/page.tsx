import { FC } from 'react';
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
import PaginationBar from '@/app/components/PaginationBar';
import connectDB from '@/lib/db';
import { Purchase, IPurchase } from '@/lib/models';

const PER_PAGE = 10;

/**
 * Sales & downloads admin view — lists all Paystack purchases with
 * status, the unique proof-of-purchase code, and whether the one-time
 * download link has been consumed.
 */
const DownloadsPage: FC<{ searchParams: Promise<{ page?: string }> }> = async ({ searchParams }) => {
  const { page: raw } = await searchParams;
  const page = Math.max(1, parseInt(raw ?? '1', 10) || 1);

  let purchases: IPurchase[] = [];
  let total = 0;
  try {
    const dataSource = await connectDB();
    const purchaseRepo = dataSource.getRepository(Purchase);
    [purchases, total] = await Promise.all([
      purchaseRepo.find({
        order: { createdAt: 'DESC' },
        skip: (page - 1) * PER_PAGE,
        take: PER_PAGE,
      }),
      purchaseRepo.count(),
    ]);
  } catch (e) {
    console.error('Downloads page error:', e);
  }
  const totalPages = Math.max(1, Math.ceil(total / PER_PAGE));

  const fmt = (d: Date | string) => new Date(d).toLocaleString('en-KE', { dateStyle: 'medium', timeStyle: 'short' });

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
                <TableRow key={p._id?.toString()}>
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
              {purchases.length === 0 && (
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
