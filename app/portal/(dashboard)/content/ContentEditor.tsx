'use client';

import { FC, useState } from 'react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CircularProgress from '@mui/material/CircularProgress';
import Divider from '@mui/material/Divider';
import Grid from '@mui/material/Grid';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import SaveIcon from '@mui/icons-material/Save';
import type { ISiteContent } from '@/lib/models';

/**
 * Site content editor — edits the SiteContent document via PUT
 * /api/content. Covers hero copy, contact/social links, stats and the
 * services grid.
 */
const ContentEditor: FC<{ initial: ISiteContent | null }> = ({ initial }) => {
  const router = useRouter();
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    heroTitle: initial?.heroTitle || '',
    heroSubtitle: initial?.heroSubtitle || '',
    email: initial?.email || '',
    phone: initial?.phone || '',
    github: initial?.github || '',
    linkedin: initial?.linkedin || '',
    twitter: initial?.twitter || '',
    calendlyUrl: initial?.calendlyUrl || '',
  });

  const [stats, setStats] = useState<{ value: string; label: string }[]>(
    initial?.stats?.length
      ? initial.stats
      : [
          { value: '50+', label: 'Projects Completed' },
          { value: '30+', label: 'Happy Clients' },
          { value: '9+', label: 'Years of Experience' },
        ],
  );

  const [services, setServices] = useState<{ title: string; description: string; icon: string }[]>(
    initial?.services?.length ? initial.services : [],
  );

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  const save = async () => {
    setSaving(true);
    try {
      const res = await fetch('/api/content', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, stats: stats.filter((s) => s.value && s.label), services }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Save failed');
      toast.success('Content saved.');
      router.refresh();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Box className="animate__animated animate__fadeIn">
      <Typography variant="h5" sx={{ fontWeight: 800, mb: 0.5 }}>
        Site content
      </Typography>
      <Typography color="text.secondary" sx={{ mb: 4 }}>
        Hero copy, links, stats and services — changes go live immediately.
      </Typography>

      <Card sx={{ mb: 3 }}>
        <CardContent sx={{ p: 4 }}>
          <Typography variant="h6" sx={{ fontWeight: 700, mb: 3 }}>
            Hero
          </Typography>
          <Grid container spacing={2.5}>
            <Grid size={{ xs: 12 }}>
              <TextField fullWidth label="Hero title" value={form.heroTitle} onChange={set('heroTitle')} />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField
                fullWidth
                multiline
                minRows={3}
                label="Hero subtitle"
                value={form.heroSubtitle}
                onChange={set('heroSubtitle')}
              />
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      <Card sx={{ mb: 3 }}>
        <CardContent sx={{ p: 4 }}>
          <Typography variant="h6" sx={{ fontWeight: 700, mb: 3 }}>
            Links & contact
          </Typography>
          <Grid container spacing={2.5}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField fullWidth label="Email" value={form.email} onChange={set('email')} />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField fullWidth label="Phone" value={form.phone} onChange={set('phone')} />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField fullWidth label="GitHub URL" value={form.github} onChange={set('github')} />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField fullWidth label="LinkedIn URL" value={form.linkedin} onChange={set('linkedin')} />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField fullWidth label="X / Twitter URL" value={form.twitter} onChange={set('twitter')} />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField fullWidth label="Calendly URL" value={form.calendlyUrl} onChange={set('calendlyUrl')} />
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      <Card sx={{ mb: 3 }}>
        <CardContent sx={{ p: 4 }}>
          <Typography variant="h6" sx={{ fontWeight: 700, mb: 1 }}>
            Stats
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Numbers shown in the homepage strip.
          </Typography>
          <Stack spacing={1.5}>
            {stats.map((s, i) => (
              <Stack key={i} direction="row" spacing={1.5}>
                <TextField
                  size="small"
                  label="Value"
                  value={s.value}
                  onChange={(e) =>
                    setStats((arr) => arr.map((x, j) => (j === i ? { ...x, value: e.target.value } : x)))
                  }
                  sx={{ width: 140 }}
                />
                <TextField
                  size="small"
                  label="Label"
                  value={s.label}
                  onChange={(e) =>
                    setStats((arr) => arr.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)))
                  }
                  fullWidth
                />
                <IconButton size="small" onClick={() => setStats((arr) => arr.filter((_, j) => j !== i))}>
                  <DeleteIcon fontSize="small" />
                </IconButton>
              </Stack>
            ))}
            <Button
              size="small"
              startIcon={<AddIcon />}
              onClick={() => setStats((arr) => [...arr, { value: '', label: '' }])}
              sx={{ alignSelf: 'flex-start' }}
            >
              Add stat
            </Button>
          </Stack>
        </CardContent>
      </Card>

      <Card sx={{ mb: 3 }}>
        <CardContent sx={{ p: 4 }}>
          <Typography variant="h6" sx={{ fontWeight: 700, mb: 1 }}>
            Services
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Icon keys: code, storage, payments, autorenew, cloud, security.
          </Typography>
          <Stack spacing={2} divider={<Divider />}>
            {services.map((s, i) => (
              <Box key={i} sx={{ pt: 2 }}>
                <Stack direction="row" spacing={1.5} sx={{ mb: 1.5 }}>
                  <TextField
                    size="small"
                    label="Title"
                    value={s.title}
                    onChange={(e) =>
                      setServices((arr) => arr.map((x, j) => (j === i ? { ...x, title: e.target.value } : x)))
                    }
                    fullWidth
                  />
                  <TextField
                    size="small"
                    label="Icon key"
                    value={s.icon}
                    onChange={(e) =>
                      setServices((arr) => arr.map((x, j) => (j === i ? { ...x, icon: e.target.value } : x)))
                    }
                    sx={{ width: 140 }}
                  />
                  <IconButton size="small" onClick={() => setServices((arr) => arr.filter((_, j) => j !== i))}>
                    <DeleteIcon fontSize="small" />
                  </IconButton>
                </Stack>
                <TextField
                  size="small"
                  label="Description"
                  value={s.description}
                  onChange={(e) =>
                    setServices((arr) => arr.map((x, j) => (j === i ? { ...x, description: e.target.value } : x)))
                  }
                  fullWidth
                  multiline
                  minRows={2}
                />
              </Box>
            ))}
            <Button
              size="small"
              startIcon={<AddIcon />}
              onClick={() => setServices((arr) => [...arr, { title: '', description: '', icon: 'code' }])}
              sx={{ alignSelf: 'flex-start' }}
            >
              Add service
            </Button>
          </Stack>
        </CardContent>
      </Card>

      <Button
        variant="contained"
        size="large"
        startIcon={saving ? <CircularProgress size={18} color="inherit" /> : <SaveIcon />}
        onClick={save}
        disabled={saving}
      >
        {saving ? 'Saving…' : 'Save changes'}
      </Button>
    </Box>
  );
};

export default ContentEditor;
