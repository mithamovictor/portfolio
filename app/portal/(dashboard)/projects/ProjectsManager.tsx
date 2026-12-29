'use client';

import { FC, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Checkbox from '@mui/material/Checkbox';
import Chip from '@mui/material/Chip';
import CircularProgress from '@mui/material/CircularProgress';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import FormControlLabel from '@mui/material/FormControlLabel';
import Grid from '@mui/material/Grid';
import IconButton from '@mui/material/IconButton';
import Pagination from '@mui/material/Pagination';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import AddIcon from '@mui/icons-material/Add';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import SaveIcon from '@mui/icons-material/Save';
import VisibilityIcon from '@mui/icons-material/Visibility';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';
import type { IProject } from '@/lib/models';
import Reveal from '@/app/components/Reveal';

// Empty form template for creating a project
const EMPTY: Partial<IProject> = {
  title: '',
  year: '',
  image: '',
  problem: '',
  solution: '',
  stack: '',
  outcome: '',
  link: '#',
  featured: true,
  downloadable: false,
  visible: true,
  price: 0,
  order: 0,
};

/**
 * Projects manager — full CRUD + zip upload to RustFS.
 * - Create/edit via dialog → POST/PUT /api/projects
 * - Upload code archive → POST /api/projects/[id]/code (multipart)
 * - Delete → DELETE /api/projects/[id]
 */
const ProjectsManager: FC<{ projects: IProject[] }> = ({ projects }) => {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploadingId, setUploadingId] = useState<string | null>(null);

  // Dialog state: null = closed, 'new' = create, otherwise editing that project
  const [editing, setEditing] = useState<IProject | 'new' | null>(null);
  const [form, setForm] = useState<Partial<IProject>>(EMPTY);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);
  // Project pending delete confirmation in the modal dialog
  const [confirming, setConfirming] = useState<IProject | null>(null);
  // Client-side pagination — 10 projects per page
  const [page, setPage] = useState(1);
  const PER_PAGE = 10;
  const pageCount = Math.max(1, Math.ceil(projects.length / PER_PAGE));
  const safePage = Math.min(page, pageCount);
  const visibleProjects = projects.slice((safePage - 1) * PER_PAGE, safePage * PER_PAGE);

  const openNew = () => {
    setForm({ ...EMPTY, order: projects.length });
    setEditing('new');
  };
  const openEdit = (p: IProject) => {
    setForm({ ...p });
    setEditing(p);
  };

  const set = (k: keyof IProject) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.type === 'number' ? Number(e.target.value) : e.target.value }));

  const save = async () => {
    setSaving(true);
    try {
      const isNew = editing === 'new';
      const id = isNew ? '' : (editing as IProject)._id?.toString();
      const res = await fetch(isNew ? '/api/projects' : `/api/projects/${id}`, {
        method: isNew ? 'POST' : 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Save failed');
      toast.success(isNew ? 'Project created.' : 'Project updated.');
      setEditing(null);
      router.refresh();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  const remove = async (p: IProject) => {
    const id = p._id?.toString();
    if (!id) return;
    setDeleting(id);
    try {
      const res = await fetch(`/api/projects/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Delete failed');
      toast.success('Project deleted.');
      router.refresh();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Delete failed');
    } finally {
      setDeleting(null);
    }
  };

  /** Quick show/hide toggle — hidden projects disappear from the public site. */
  const toggleVisible = async (p: IProject) => {
    const id = p._id?.toString();
    if (!id) return;
    try {
      const res = await fetch(`/api/projects/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ visible: p.visible === false }),
      });
      if (!res.ok) throw new Error('Update failed');
      toast.success(p.visible === false ? `"${p.title}" is now visible.` : `"${p.title}" is now hidden.`);
      router.refresh();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Update failed');
    }
  };

  /** Upload/replace the project's code zip to RustFS. */
  const uploadCode = async (p: IProject, file: File) => {
    const id = p._id?.toString();
    if (!id) return;
    setUploadingId(id);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch(`/api/projects/${id}/code`, { method: 'POST', body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Upload failed');
      toast.success(`Code uploaded for "${p.title}".`);
      router.refresh();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Upload failed');
    } finally {
      setUploadingId(null);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  return (
    <Box className="animate__animated animate__fadeIn">
      <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center', mb: 0.5 }}>
        <Typography variant="h5" sx={{ fontWeight: 800 }}>
          Projects
        </Typography>
        <Button variant="contained" startIcon={<AddIcon />} onClick={openNew}>
          New project
        </Button>
      </Stack>
      <Typography color="text.secondary" sx={{ mb: 3 }}>
        Manage portfolio items. Toggle &quot;downloadable&quot; and set a price to sell code; upload the zip to RustFS.
      </Typography>

      {/* Hidden file input shared by all upload buttons — data-project-id tells us which project */}
      <input
        ref={fileRef}
        type="file"
        accept=".zip"
        hidden
        onChange={(e) => {
          const file = e.target.files?.[0];
          const id = e.target.dataset.projectId;
          const project = projects.find((p) => p._id?.toString() === id);
          if (file && project) uploadCode(project, file);
        }}
      />

      <Stack spacing={2}>
        {visibleProjects.map((p, i) => {
          const id = p._id?.toString() ?? '';
          return (
            <Reveal key={id} delay={Math.min(i, 8) * 60} animation="fadeIn">
              <Card>
                <CardContent sx={{ p: 3 }}>
                  <Stack
                    direction={{ xs: 'column', sm: 'row' }}
                    spacing={2}
                    sx={{ alignItems: { sm: 'center' }, justifyContent: 'space-between' }}
                  >
                    <Box sx={{ minWidth: 0 }}>
                      <Stack direction="row" spacing={1} sx={{ alignItems: 'center', flexWrap: 'wrap' }}>
                        <Typography variant="h6" sx={{ fontWeight: 700 }}>
                          {p.title}
                        </Typography>
                        {p.featured && <Chip label="Featured" size="small" color="primary" variant="outlined" />}
                        {p.visible === false && <Chip label="Hidden" size="small" color="warning" variant="outlined" />}
                        {p.downloadable && (
                          <Chip
                            label={p.price && p.price > 0 ? `Paid · $${p.price}` : 'Free code'}
                            size="small"
                            color="secondary"
                            variant="outlined"
                          />
                        )}
                        {p.codeKey && <Chip label="zip attached" size="small" variant="outlined" />}
                      </Stack>
                      <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                        {p.year} · {p.stack}
                      </Typography>
                    </Box>

                    <Stack direction="row" spacing={0.5} sx={{ flexWrap: 'wrap' }}>
                      <Tooltip title={p.codeKey ? 'Replace code zip' : 'Upload code zip (.zip to RustFS)'}>
                        <span>
                          <IconButton
                            size="small"
                            disabled={uploadingId === id}
                            onClick={() => {
                              if (fileRef.current) {
                                fileRef.current.dataset.projectId = id;
                                fileRef.current.click();
                              }
                            }}
                          >
                            {uploadingId === id ? <CircularProgress size={18} /> : <CloudUploadIcon fontSize="small" />}
                          </IconButton>
                        </span>
                      </Tooltip>
                      <Tooltip title={p.visible === false ? 'Show on site' : 'Hide from site'}>
                        <IconButton size="small" onClick={() => toggleVisible(p)}>
                          {p.visible === false ? (
                            <VisibilityOffIcon fontSize="small" />
                          ) : (
                            <VisibilityIcon fontSize="small" />
                          )}
                        </IconButton>
                      </Tooltip>
                      <IconButton size="small" onClick={() => openEdit(p)}>
                        <EditIcon fontSize="small" />
                      </IconButton>
                      <IconButton
                        size="small"
                        color="error"
                        disabled={deleting === id}
                        onClick={() => setConfirming(p)}
                      >
                        {deleting === id ? <CircularProgress size={18} /> : <DeleteIcon fontSize="small" />}
                      </IconButton>
                    </Stack>
                  </Stack>
                </CardContent>
              </Card>
            </Reveal>
          );
        })}
        {projects.length === 0 && (
          <Typography color="text.secondary" sx={{ textAlign: 'center', py: 4 }}>
            No projects yet — create one.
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

      {/* Create / edit dialog */}
      <Dialog open={editing !== null} onClose={() => setEditing(null)} maxWidth="md" fullWidth>
        <DialogTitle>{editing === 'new' ? 'New project' : 'Edit project'}</DialogTitle>
        <DialogContent dividers>
          <Grid container spacing={2.5}>
            <Grid size={{ xs: 12, sm: 8 }}>
              <TextField fullWidth label="Title" value={form.title || ''} onChange={set('title')} />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField fullWidth label="Year" value={form.year || ''} onChange={set('year')} />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField
                fullWidth
                label="Image URL"
                value={form.image || ''}
                onChange={set('image')}
                helperText="e.g. /images/sites/mediloop.png"
              />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField fullWidth label="Live link" value={form.link || ''} onChange={set('link')} />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField
                fullWidth
                multiline
                minRows={2}
                label="Problem"
                value={form.problem || ''}
                onChange={set('problem')}
              />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField
                fullWidth
                multiline
                minRows={2}
                label="Solution"
                value={form.solution || ''}
                onChange={set('solution')}
              />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField
                fullWidth
                multiline
                minRows={2}
                label="Outcome"
                value={form.outcome || ''}
                onChange={set('outcome')}
              />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField
                fullWidth
                label="Stack (comma separated)"
                value={form.stack || ''}
                onChange={set('stack')}
                helperText="e.g. Java, Spring Boot, React, PostgreSQL"
              />
            </Grid>
            <Grid size={{ xs: 6 }}>
              <TextField fullWidth type="number" label="Order" value={form.order ?? 0} onChange={set('order')} />
            </Grid>
            <Grid size={{ xs: 6 }}>
              <TextField
                fullWidth
                type="number"
                label="Price (USD, 0 = free)"
                value={form.price ?? 0}
                onChange={set('price')}
              />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <Stack direction="row" spacing={4}>
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={!!form.featured}
                      onChange={(e) => setForm((f) => ({ ...f, featured: e.target.checked }))}
                    />
                  }
                  label="Featured on homepage"
                />
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={!!form.downloadable}
                      onChange={(e) => setForm((f) => ({ ...f, downloadable: e.target.checked }))}
                    />
                  }
                  label="Code downloadable"
                />
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={form.visible !== false}
                      onChange={(e) => setForm((f) => ({ ...f, visible: e.target.checked }))}
                    />
                  }
                  label="Visible on site"
                />
              </Stack>
              {form.downloadable && (
                <Alert severity="info" sx={{ mt: 1 }}>
                  Price &gt; 0 → sold via Paystack with a one-time emailed link. Price = 0 → free zip download. Upload
                  the zip using the cloud icon on the project row.
                </Alert>
              )}
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={() => setEditing(null)}>Cancel</Button>
          <Button
            variant="contained"
            onClick={save}
            disabled={saving || !form.title}
            startIcon={saving ? <CircularProgress size={16} color="inherit" /> : <SaveIcon />}
          >
            {saving ? 'Saving…' : 'Save'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete confirmation modal — replaces the native window.confirm */}
      <Dialog open={confirming !== null} onClose={() => setConfirming(null)} maxWidth="xs" fullWidth>
        <DialogTitle>Delete project?</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary">
            Delete <strong>{confirming?.title}</strong>? This also removes its code archive from storage and cannot be
            undone.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={() => setConfirming(null)}>Cancel</Button>
          <Button
            variant="contained"
            color="error"
            disabled={deleting !== null}
            onClick={async () => {
              if (confirming) await remove(confirming);
              setConfirming(null);
            }}
            startIcon={deleting ? <CircularProgress size={16} color="inherit" /> : <DeleteIcon />}
          >
            {deleting ? 'Deleting…' : 'Delete'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default ProjectsManager;
