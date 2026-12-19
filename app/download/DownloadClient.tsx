'use client';

import { FC, useState, useEffect } from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Chip from '@mui/material/Chip';
import CircularProgress from '@mui/material/CircularProgress';
import Divider from '@mui/material/Divider';
import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import DownloadIcon from '@mui/icons-material/Download';
import LockIcon from '@mui/icons-material/Lock';
import PaidIcon from '@mui/icons-material/Paid';
import { IProject } from '@/lib/models';

/**
 * Download page client logic:
 * - Free projects (price 0): straight link to /api/download/free/[id].
 * - Paid projects: email → POST /api/purchases/init → redirect to
 *   Paystack checkout. After payment Paystack returns to
 *   /download?reference=... which we verify via /api/purchases/verify.
 * - Reissue form: buyer enters purchase code + email to get a new
 *   one-time link.
 */
const DownloadClient: FC<{ projects: IProject[] }> = ({ projects }) => {
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  // Per-project email inputs for the purchase flow
  const [emails, setEmails] = useState<Record<string, string>>({});

  // Reissue form state
  const [reissueCode, setReissueCode] = useState('');
  const [reissueEmail, setReissueEmail] = useState('');
  const [reissueStatus, setReissueStatus] = useState<'idle' | 'sending' | 'done' | 'error'>('idle');

  // Paystack callback verification state
  const [verifyStatus, setVerifyStatus] = useState<'idle' | 'checking' | 'paid' | 'pending'>('idle');

  // On mount, check whether we returned from Paystack (?reference=...)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const reference = params.get('reference');
    if (!reference) return;

    // Async IIFE keeps setState out of the synchronous effect body
    let cancelled = false;
    (async () => {
      setVerifyStatus('checking');
      try {
        const r = await fetch(`/api/purchases/verify?reference=${encodeURIComponent(reference)}`);
        const data = await r.json();
        if (!cancelled) setVerifyStatus(data.ok ? 'paid' : 'pending');
      } catch {
        if (!cancelled) setVerifyStatus('pending');
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  /** Start a Paystack checkout for a paid project. */
  const buy = async (project: IProject) => {
    const email = (emails[project._id?.toString() ?? ''] || '').trim();
    if (!email || !/^\S+@\S+\.\S+$/.test(email)) {
      setError('Enter a valid email — your download link will be sent there.');
      return;
    }
    setBusyId(project._id?.toString() ?? null);
    setError('');
    try {
      const res = await fetch('/api/purchases/init', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ projectId: project._id?.toString(), email }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Payment init failed');
      // Redirect to Paystack hosted checkout
      window.location.assign(data.authorizationUrl);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Payment init failed');
      setBusyId(null);
    }
  };

  /** Reissue a one-time download link using purchase code + email. */
  const reissue = async () => {
    setReissueStatus('sending');
    setError('');
    setNotice('');
    try {
      const res = await fetch('/api/purchases/reissue', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: reissueCode, email: reissueEmail }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Reissue failed');
      setNotice('A new download link has been emailed to you. It works once only.');
      setReissueStatus('done');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Reissue failed');
      setReissueStatus('error');
    }
  };

  const free = projects.filter((p) => !p.price || p.price <= 0);
  const paid = projects.filter((p) => p.price && p.price > 0);

  return (
    <>
      {/* Paystack return banner */}
      {verifyStatus === 'checking' && (
        <Alert severity="info" sx={{ mb: 3 }} icon={<CircularProgress size={18} />}>
          Confirming your payment…
        </Alert>
      )}
      {verifyStatus === 'paid' && (
        <Alert severity="success" sx={{ mb: 3 }}>
          Payment confirmed! Check your email — your one-time download link is on its way.
        </Alert>
      )}
      {verifyStatus === 'pending' && (
        <Alert severity="warning" sx={{ mb: 3 }}>
          Payment is still being confirmed. If you completed checkout, the download link will arrive by email shortly.
        </Alert>
      )}
      {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}
      {notice && <Alert severity="success" sx={{ mb: 3 }}>{notice}</Alert>}

      {/* Free downloads */}
      {free.length > 0 && (
        <>
          <Typography variant="overline" color="text.secondary" sx={{ display: 'block', mb: 2 }}>
            {'//'} Free downloads
          </Typography>
          <Grid container spacing={3} sx={{ mb: 5 }}>
            {free.map((p) => (
              <Grid key={p._id?.toString()} size={{ xs: 12, md: 6 }}>
                <Card sx={{ height: '100%' }}>
                  <CardContent sx={{ p: 3, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2 }}>
                    <Box>
                      <Typography variant="h6" sx={{ fontWeight: 700 }}>{p.title}</Typography>
                      <Typography variant="body2" color="text.secondary">Complete source code (zip)</Typography>
                    </Box>
                    <Button
                      variant="contained"
                      component="a"
                      href={`/api/download/free/${p._id?.toString()}`}
                      startIcon={<DownloadIcon />}
                    >
                      Download
                    </Button>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </>
      )}

      {/* Paid downloads */}
      {paid.length > 0 && (
        <>
          <Typography variant="overline" color="text.secondary" sx={{ display: 'block', mb: 2 }}>
            {'//'} Premium code
          </Typography>
          <Grid container spacing={3} sx={{ mb: 5 }}>
            {paid.map((p) => {
              const id = p._id?.toString() ?? '';
              return (
                <Grid key={id} size={{ xs: 12, md: 6 }}>
                  <Card sx={{ height: '100%' }}>
                    <CardContent sx={{ p: 3 }}>
                      <Stack direction="row" spacing={1} sx={{ alignItems: 'center', mb: 1 }}>
                        <LockIcon color="primary" fontSize="small" />
                        <Typography variant="h6" sx={{ fontWeight: 700 }}>{p.title}</Typography>
                      </Stack>
                      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                        Full source code (zip) — pay once via Paystack, get a one-time download link by email.
                      </Typography>
                      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
                        <TextField
                          size="small"
                          type="email"
                          placeholder="you@email.com"
                          value={emails[id] || ''}
                          onChange={(e) => setEmails((prev) => ({ ...prev, [id]: e.target.value }))}
                          sx={{ flexGrow: 1 }}
                        />
                        <Button
                          variant="contained"
                          onClick={() => buy(p)}
                          disabled={busyId === id}
                          startIcon={busyId === id ? <CircularProgress size={16} color="inherit" /> : <PaidIcon />}
                        >
                          {busyId === id ? 'Redirecting…' : `Buy · KES ${p.price}`}
                        </Button>
                      </Stack>
                    </CardContent>
                  </Card>
                </Grid>
              );
            })}
          </Grid>
        </>
      )}

      {projects.length === 0 && (
        <Typography color="text.secondary" sx={{ textAlign: 'center', py: 6 }}>
          No downloadable code published yet — check back soon.
        </Typography>
      )}

      {/* Reissue section — for buyers who lost their one-time link */}
      <Divider sx={{ my: 4 }} />
      <Card>
        <CardContent sx={{ p: 4 }}>
          <Typography variant="h6" sx={{ fontWeight: 700, mb: 1 }}>Already bought? Get a new link</Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            Enter the purchase code from your receipt email and the email you used at checkout.
          </Typography>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
            <TextField
              size="small"
              placeholder="Purchase code (e.g. VM-A1B2C3D4)"
              value={reissueCode}
              onChange={(e) => setReissueCode(e.target.value)}
              sx={{ flexGrow: 1 }}
            />
            <TextField
              size="small"
              type="email"
              placeholder="Email used at checkout"
              value={reissueEmail}
              onChange={(e) => setReissueEmail(e.target.value)}
              sx={{ flexGrow: 1 }}
            />
            <Button variant="outlined" onClick={reissue} disabled={reissueStatus === 'sending'}>
              {reissueStatus === 'sending' ? 'Sending…' : 'Email me a link'}
            </Button>
          </Stack>
          <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 2 }}>
            <Chip label="One-time use" size="small" variant="outlined" sx={{ mr: 1 }} />
            Each link downloads the zip once. Reissue as many times as you need — the code is your proof of purchase.
          </Typography>
        </CardContent>
      </Card>
    </>
  );
};

export default DownloadClient;
