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
import connectDB from '@/lib/db';
import { Purchase, IPurchase } from '@/lib/models';

/**
 * Sales & downloads admin view — lists all Paystack purchases with
 * status, the unique proof-of-purchase code, and whether the one-time
 * download link has been consumed.
 */
const DownloadsPage: FC = async () => {
  let purchases: IPurchase[] = [];
  try {
    await connectDB();
    purchases = await Purchase.find().sort({ createdAt: -1 }).limit(200).lean<IPurchase[]>();
  } catch (e) {
    console.error('Downloads page error:', e);
  }

  const fmt = (d: Date | string) => new Date(d).toLocaleString('en-KE', { dateStyle: 'medium', timeStyle: 'short' });

  return (
    <Box>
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
    </Box>
  );
};

export default DownloadsPage;
