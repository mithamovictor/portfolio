'use client';

import { FC, useState } from 'react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Chip from '@mui/material/Chip';
import CircularProgress from '@mui/material/CircularProgress';
import Collapse from '@mui/material/Collapse';
import IconButton from '@mui/material/IconButton';
import Pagination from '@mui/material/Pagination';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import SendIcon from '@mui/icons-material/Send';
import type { IContactMessage } from '@/lib/models';
import Reveal from '@/app/components/Reveal';

/**
 * Portal inbox — lists contact messages, expandable to show the full
 * thread. Admin replies post to /api/messages/[id]/reply which stores
 * the reply and emails the sender.
 */
const MessagesInbox: FC<{ messages: IContactMessage[] }> = ({ messages }) => {
  const router = useRouter();
  const [openId, setOpenId] = useState<string | null>(null);
  const [replies, setReplies] = useState<Record<string, string>>({});
  const [sending, setSending] = useState<string | null>(null);
  // Client-side pagination — 10 messages per page
  const [page, setPage] = useState(1);
  const PER_PAGE = 10;
  const pageCount = Math.max(1, Math.ceil(messages.length / PER_PAGE));
  const safePage = Math.min(page, pageCount);
  const visibleMessages = messages.slice((safePage - 1) * PER_PAGE, safePage * PER_PAGE);

  const sendReply = async (m: IContactMessage) => {
    const id = m._id?.toString();
    const body = (replies[id || ''] || '').trim();
    if (!id || !body) return;
    setSending(id);
    try {
      const res = await fetch(`/api/messages/${id}/reply`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ body }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Reply failed');
      setReplies((r) => ({ ...r, [id]: '' }));
      toast.success('Reply sent — the sender was emailed.');
      router.refresh();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Reply failed');
    } finally {
      setSending(null);
    }
  };

  const fmt = (d: Date | string) => new Date(d).toLocaleString('en-KE', { dateStyle: 'medium', timeStyle: 'short' });

  return (
    <Box className="animate__animated animate__fadeIn">
      <Typography variant="h5" sx={{ fontWeight: 800, mb: 0.5 }}>
        Messages
      </Typography>
      <Typography color="text.secondary" sx={{ mb: 4 }}>
        Contact form submissions — reply here or via email.
      </Typography>

      <Stack spacing={2}>
        {visibleMessages.map((m, i) => {
          const id = m._id?.toString() ?? '';
          const open = openId === id;
          return (
            <Reveal key={id} delay={Math.min(i, 8) * 60} animation="fadeIn">
              <Card sx={{ border: '1px solid', borderColor: m.read ? 'divider' : 'primary.main' }}>
                <CardContent sx={{ p: 0 }}>
                  {/* Header row — click to expand */}
                  <Stack
                    direction="row"
                    spacing={2}
                    sx={{ alignItems: 'center', justifyContent: 'space-between', p: 2.5, cursor: 'pointer' }}
                    onClick={() => setOpenId(open ? null : id)}
                  >
                    <Box>
                      <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                        <Typography variant="h6" sx={{ fontWeight: 700 }}>
                          {m.firstName} {m.lastName}
                        </Typography>
                        {!m.read && <Chip label="new" size="small" color="primary" />}
                      </Stack>
                      <Typography variant="body2" color="text.secondary">
                        {m.email} · {fmt(m.createdAt)}
                      </Typography>
                    </Box>
                    <IconButton size="small">{open ? <ExpandLessIcon /> : <ExpandMoreIcon />}</IconButton>
                  </Stack>

                  {/* Expanded thread */}
                  <Collapse in={open}>
                    <Box sx={{ px: 3, pb: 3 }}>
                      {/* Original message */}
                      <Card sx={{ bgcolor: 'action.hover', mb: 2 }}>
                        <CardContent sx={{ p: 2.5 }}>
                          <Typography variant="overline" color="text.secondary" sx={{ display: 'block', mb: 0.5 }}>
                            Original message
                          </Typography>
                          <Typography sx={{ whiteSpace: 'pre-wrap' }}>{m.message}</Typography>
                        </CardContent>
                      </Card>

                      {/* Existing replies */}
                      {m.replies?.map((r, i) => (
                        <Card
                          key={i}
                          sx={{
                            mb: 1.5,
                            // Admin bubbles are dark in both themes; client bubbles
                            // use background.default so they contrast with the card
                            bgcolor: r.from === 'admin' ? 'grey.800' : 'background.default',
                            color: r.from === 'admin' ? 'grey.100' : 'text.primary',
                          }}
                        >
                          <CardContent sx={{ p: 2 }}>
                            <Typography
                              variant="overline"
                              sx={{
                                display: 'block',
                                mb: 0.5,
                                color: r.from === 'admin' ? '#f0523d' : 'text.secondary',
                                fontSize: '0.65rem',
                              }}
                            >
                              {r.from === 'admin' ? 'You (admin)' : `${m.firstName} (client)`} · {fmt(r.createdAt)}
                            </Typography>
                            <Typography sx={{ whiteSpace: 'pre-wrap', fontSize: '0.9rem' }}>{r.body}</Typography>
                          </CardContent>
                        </Card>
                      ))}

                      {/* Reply box */}
                      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ mt: 1 }}>
                        <TextField
                          fullWidth
                          size="small"
                          multiline
                          minRows={2}
                          placeholder="Write a reply — the sender is emailed automatically…"
                          value={replies[id] || ''}
                          onChange={(e) => setReplies((r) => ({ ...r, [id]: e.target.value }))}
                        />
                        <Button
                          variant="contained"
                          onClick={() => sendReply(m)}
                          disabled={sending === id || !(replies[id] || '').trim()}
                          startIcon={sending === id ? <CircularProgress size={16} color="inherit" /> : <SendIcon />}
                          sx={{ alignSelf: 'flex-end', whiteSpace: 'nowrap' }}
                        >
                          Reply
                        </Button>
                      </Stack>
                    </Box>
                  </Collapse>
                </CardContent>
              </Card>
            </Reveal>
          );
        })}
        {messages.length === 0 && (
          <Typography color="text.secondary" sx={{ textAlign: 'center', py: 6 }}>
            No messages yet.
          </Typography>
        )}
      </Stack>

      {pageCount > 1 && (
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 3 }}>
          <Pagination
            count={pageCount}
            page={safePage}
            color="primary"
            onChange={(_, v) => {
              setPage(v);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        </Box>
      )}
    </Box>
  );
};

export default MessagesInbox;
