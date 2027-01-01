'use client';

import { FC, useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import Divider from '@mui/material/Divider';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';

const highlights = [
  'Edit site content, projects and downloads',
  'Manage contact messages and sales',
  'Two-factor email OTP and login protection',
];

/**
 * Portal login — dgmc-style split-screen auth layout: brand panel on
 * the left (desktop), sign-in card on the right. Posts credentials to
 * /api/auth/login which sets an httpOnly JWT cookie.
 */
const PortalLoginPage: FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const next = searchParams.get('next') || '/portal';

  // Show a notice when the inactivity watchdog signed the user out
  useEffect(() => {
    if (searchParams.get('reason') === 'inactive') {
      toast('Signed out due to inactivity.', { icon: '⏱️' });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Login failed');
      if (data.otpRequired) {
        toast.error('Two-factor is enabled on this account — OTP login is not yet supported in the UI.');
        setLoading(false);
        return;
      }
      if (data.resetRequired) {
        toast.error('A password reset is required — use the reset flow to continue.');
        setLoading(false);
        return;
      }
      navigate(next);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Login failed');
      setLoading(false);
    }
  };

  return (
    <Box sx={{ minHeight: '100vh', display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1.05fr 1fr' } }}>
      {/* Brand panel — desktop only */}
      <Box
        sx={{
          display: { xs: 'none', md: 'flex' },
          flexDirection: 'column',
          justifyContent: 'space-between',
          gap: 6,
          p: { md: 5, lg: 8 },
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <Stack
          spacing={3}
          className="animate__animated animate__fadeInLeft"
          sx={{ maxWidth: 520, position: 'relative', zIndex: 1, animationDuration: '0.6s' }}
        >
          <Box
            component="img"
            src="/images/logo/logo_flush.png"
            alt="Victor Mithamo"
            sx={{ width: 160, height: 'auto', display: 'block' }}
          />
          <Typography variant="overline" sx={{ color: 'primary.main', fontWeight: 800, letterSpacing: '0.14em' }}>
            {'//'} portal
          </Typography>
          <Typography
            variant="h2"
            sx={{
              fontWeight: 800,
              letterSpacing: '-0.04em',
              lineHeight: 1.08,
              fontSize: { md: '2.4rem', lg: '2.9rem' },
            }}
          >
            Run the site from{' '}
            <Box component="span" sx={{ color: 'primary.main' }}>
              one place.
            </Box>
          </Typography>
          <Typography sx={{ color: 'text.secondary', fontSize: '1.05rem', lineHeight: 1.7, maxWidth: 460 }}>
            A private workspace for managing portfolio content, projects, messages and code sales — with login
            protection built in.
          </Typography>
          <Stack spacing={1.5} sx={{ pt: 1 }}>
            {highlights.map((item) => (
              <Stack key={item} direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                <CheckCircleIcon sx={{ fontSize: 18, color: 'primary.main' }} />
                <Typography sx={{ color: 'text.primary', fontWeight: 500 }}>{item}</Typography>
              </Stack>
            ))}
          </Stack>
          <Box
            component="img"
            src="/images/programmer.png"
            alt="Portfolio admin workspace"
            sx={{
              width: '100%',
              maxWidth: 520,
              maxHeight: 320,
              objectFit: 'cover',
              borderRadius: '12px',
              border: '1px solid',
              borderColor: 'divider',
              display: 'block',
            }}
          />
        </Stack>

        <Typography variant="caption" sx={{ color: 'text.secondary', position: 'relative', zIndex: 1 }}>
          © {new Date().getFullYear()} Victor Mithamo. All rights reserved.
        </Typography>
      </Box>

      {/* Sign-in card */}
      <Box sx={{ display: 'grid', placeItems: 'center', p: 2, position: 'relative' }}>
        <Paper
          elevation={0}
          sx={{
            width: '100%',
            maxWidth: 440,
            p: { xs: 3, sm: 4.5 },
            borderRadius: '12px',
            border: '1px solid',
            borderColor: 'divider',
            bgcolor: 'background.paper',
          }}
        >
          <Stack spacing={1} sx={{ mb: 3, alignItems: 'center', textAlign: 'center' }}>
            <Box
              component="img"
              src="/images/logo/logo_flush.png"
              alt="Victor Mithamo"
              sx={{ width: 90, height: 'auto', display: 'block' }}
            />
            <Typography variant="overline" sx={{ color: 'primary.main', fontWeight: 800, letterSpacing: '0.12em' }}>
              {'//'} portal
            </Typography>
            <Typography variant="h4" sx={{ fontWeight: 800 }}>
              Sign in
            </Typography>
            <Typography sx={{ color: 'text.secondary' }}>
              Manage portfolio content, projects, messages and downloads.
            </Typography>
          </Stack>
          <Divider sx={{ mb: 3 }} />
          <Box component="form" onSubmit={submit}>
            <TextField
              fullWidth
              type="email"
              label="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              sx={{ mb: 2 }}
              autoComplete="email"
            />
            <TextField
              fullWidth
              type="password"
              label="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              sx={{ mb: 3 }}
              autoComplete="current-password"
            />
            <Button type="submit" variant="contained" fullWidth size="large" disabled={loading}>
              {loading ? <CircularProgress size={22} color="inherit" /> : 'Sign in'}
            </Button>
          </Box>
          <Typography
            variant="caption"
            sx={{ color: 'text.secondary', display: 'block', mt: 2.5, textAlign: 'center' }}
          >
            Locked out? Use the password reset flow or contact the site owner.
          </Typography>
        </Paper>
      </Box>
    </Box>
  );
};

export default PortalLoginPage;
