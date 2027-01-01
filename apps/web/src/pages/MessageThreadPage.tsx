'use client';

import { FC, useEffect, useState } from 'react';
import { useParams, Link as RouterLink } from 'react-router-dom';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import ThreadReplyBox from '@/components/ThreadReplyBox';
import { get } from '@/lib/api';
import type { IThread } from '@/lib/types';

/**
 * Public conversation thread — accessed via the unguessable token link
 * sent to the contact form submitter. Lets them read replies and respond
 * (two-way messaging without needing an account).
 */
const MessageThreadPage: FC = () => {
  const { token } = useParams<{ token: string }>();
  const [thread, setThread] = useState<IThread | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [loading, setLoading] = useState(true);

  const load = () => {
    if (!token) return;
    get<{ thread: IThread }>(`/threads/${token}`)
      .then((d) => setThread(d.thread))
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false));
  };

  useEffect(load, [token]);

  if (loading) return null;

  if (notFound || !thread) {
    return (
      <Box sx={{ py: { xs: 8, md: 14 }, textAlign: 'center' }}>
        <Container maxWidth="sm">
          <Typography variant="h5" sx={{ fontWeight: 700, mb: 1 }}>
            Thread not found
          </Typography>
          <Typography color="text.secondary" sx={{ mb: 3 }}>
            This link is invalid or has expired. If you submitted the contact form, check your email for the correct
            link.
          </Typography>
          <Button component={RouterLink} to="/contact" variant="contained">
            Back to contact
          </Button>
        </Container>
      </Box>
    );
  }

  const date = (d: string) => new Date(d).toLocaleString('en-KE', { dateStyle: 'medium', timeStyle: 'short' });

  return (
    <Box sx={{ py: { xs: 6, md: 10 } }}>
      <Container maxWidth="md">
        <Typography variant="overline" color="primary.main">
          {'//'} conversation
        </Typography>
        <Typography variant="h4" sx={{ fontWeight: 800, mb: 1 }}>
          Your message thread
        </Typography>
        <Typography color="text.secondary" sx={{ mb: 4 }}>
          Conversation with Victor Mithamo · started {date(thread.createdAt)}
        </Typography>

        {/* Thread bubbles */}
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mb: 4 }}>
          {/* Original message */}
          <Card sx={{ bgcolor: 'background.default', border: '1px solid', borderColor: 'divider' }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="overline" color="text.secondary" sx={{ display: 'block', mb: 1 }}>
                You · {date(thread.createdAt)}
              </Typography>
              <Typography sx={{ whiteSpace: 'pre-wrap' }}>{thread.message}</Typography>
            </CardContent>
          </Card>

          {/* Replies (admin + client) */}
          {thread.replies?.map((r, i) => (
            <Card
              key={i}
              sx={{
                alignSelf: r.from === 'admin' ? 'flex-end' : 'flex-start',
                maxWidth: '85%',
                bgcolor: r.from === 'admin' ? '#161616' : 'background.paper',
                color: r.from === 'admin' ? '#f6f6f6' : 'text.primary',
                border: '1px solid',
                borderColor: 'divider',
              }}
            >
              <CardContent sx={{ p: 2.5 }}>
                <Typography
                  variant="overline"
                  sx={{ display: 'block', mb: 0.5, color: r.from === 'admin' ? '#d4af37' : 'text.secondary' }}
                >
                  {r.from === 'admin' ? 'Victor' : 'You'} · {date(r.createdAt)}
                </Typography>
                <Typography sx={{ whiteSpace: 'pre-wrap' }}>{r.body}</Typography>
              </CardContent>
            </Card>
          ))}
        </Box>

        {/* Reply box — posts to /api/threads/[token]/reply, then reloads */}
        <ThreadReplyBox token={token ?? ''} onSent={load} />
      </Container>
    </Box>
  );
};

export default MessageThreadPage;
