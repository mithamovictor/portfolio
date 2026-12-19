'use client';

import { FC, useState } from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CircularProgress from '@mui/material/CircularProgress';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import SendIcon from '@mui/icons-material/Send';
import { useRouter } from 'next/navigation';

/**
 * Reply box on the public thread page. Posts to
 * /api/threads/[token]/reply — replies are stored in MongoDB and the
 * other party is notified by email.
 */
const ThreadReplyBox: FC<{ token: string }> = ({ token }) => {
  const router = useRouter();
  const [body, setBody] = useState('');
  const [status, setStatus] = useState<'idle' | 'sending' | 'error'>('idle');
  const [error, setError] = useState('');

  const submit = async () => {
    if (!body.trim()) return;
    setStatus('sending');
    setError('');
    try {
      const res = await fetch(`/api/threads/${token}/reply`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ body }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to send');
      setBody('');
      setStatus('idle');
      router.refresh(); // reload server component to show the new reply
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to send');
      setStatus('error');
    }
  };

  return (
    <Card>
      <CardContent sx={{ p: 3 }}>
        <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>Reply</Typography>
        <TextField
          fullWidth
          multiline
          minRows={3}
          placeholder="Write a reply…"
          value={body}
          onChange={(e) => setBody(e.target.value)}
        />
        {status === 'error' && <Alert severity="error" sx={{ mt: 2 }}>{error}</Alert>}
        <Box sx={{ mt: 2, display: 'flex', justifyContent: 'flex-end' }}>
          <Button
            variant="contained"
            onClick={submit}
            disabled={status === 'sending' || !body.trim()}
            startIcon={status === 'sending' ? <CircularProgress size={16} color="inherit" /> : <SendIcon />}
          >
            {status === 'sending' ? 'Sending…' : 'Send reply'}
          </Button>
        </Box>
      </CardContent>
    </Card>
  );
};

export default ThreadReplyBox;
