'use client';

import { FC, useState } from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import Grid from '@mui/material/Grid';
import TextField from '@mui/material/TextField';
import SendIcon from '@mui/icons-material/Send';

/**
 * Contact form — posts to /api/contact which stores the message in
 * MongoDB, emails the site owner, and sends an auto-reply containing
 * a private link where the sender can continue the conversation
 * (two-way messaging).
 */
const ContactForm: FC = () => {
  const [status, setStatus] = useState<'idle' | 'sending' | 'success' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState('');
  const [threadUrl, setThreadUrl] = useState('');

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setStatus('sending');
    setErrorMsg('');

    const form = e.currentTarget;
    const formData = new FormData(form);

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          firstName: formData.get('firstName'),
          lastName: formData.get('lastName'),
          email: formData.get('email'),
          message: formData.get('message'),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to send message');
      setThreadUrl(data.threadUrl || '');
      setStatus('success');
      form.reset();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Something went wrong');
      setStatus('error');
    }
  };

  return (
    <Box component="form" onSubmit={handleSubmit}>
      <Grid container spacing={2.5}>
        <Grid size={{ xs: 12, sm: 6 }}>
          <TextField fullWidth required name="firstName" label="First name" autoComplete="given-name" />
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <TextField fullWidth required name="lastName" label="Last name" autoComplete="family-name" />
        </Grid>
        <Grid size={{ xs: 12 }}>
          <TextField fullWidth required name="email" type="email" label="Email" autoComplete="email" helperText="Used for replies — we'll also send you a private thread link." />
        </Grid>
        <Grid size={{ xs: 12 }}>
          <TextField fullWidth required name="message" label="Message" multiline minRows={6} placeholder="Tell me about your project, timeline, and budget…" />
        </Grid>
        <Grid size={{ xs: 12 }}>
          <Button
            type="submit"
            variant="contained"
            size="large"
            disabled={status === 'sending'}
            startIcon={status === 'sending' ? <CircularProgress size={18} color="inherit" /> : <SendIcon />}
          >
            {status === 'sending' ? 'Sending…' : 'Send message'}
          </Button>
        </Grid>
      </Grid>

      {/* Success state — confirm + show the private thread link */}
      {status === 'success' && (
        <Alert severity="success" sx={{ mt: 3 }}>
          Message sent — I&apos;ll get back to you shortly.{' '}
          {threadUrl && (
            <Box component="a" href={threadUrl} sx={{ color: 'inherit', fontWeight: 600 }}>
              View your conversation thread
            </Box>
          )}
        </Alert>
      )}
      {status === 'error' && (
        <Alert severity="error" sx={{ mt: 3 }}>
          {errorMsg}
        </Alert>
      )}
    </Box>
  );
};

export default ContactForm;
