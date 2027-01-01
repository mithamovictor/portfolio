'use client';

import { FC, useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CircularProgress from '@mui/material/CircularProgress';
import Container from '@mui/material/Container';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';

/**
 * Portal login — posts credentials to /api/auth/login which sets an
 * httpOnly JWT cookie, then redirects into the dashboard.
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
      navigate(next);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Login failed');
      setLoading(false);
    }
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <Header />
      <Box sx={{ flexGrow: 1, display: 'flex', alignItems: 'center', py: 8, pt: 12 }}>
        <Container maxWidth="xs">
          <Card className="animate__animated animate__fadeInUp">
            <CardContent sx={{ p: 4 }}>
              <Typography variant="overline" color="primary.main">
                {'//'} portal
              </Typography>
              <Typography variant="h5" sx={{ fontWeight: 800, mb: 0.5 }}>
                Sign in
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                Manage portfolio content, projects, messages and downloads.
              </Typography>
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
            </CardContent>
          </Card>
        </Container>
      </Box>
      <Footer />
    </Box>
  );
};

export default PortalLoginPage;
