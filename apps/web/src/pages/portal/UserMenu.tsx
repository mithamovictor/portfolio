'use client';

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Divider from '@mui/material/Divider';
import IconButton from '@mui/material/IconButton';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import { RouterLink } from '@/components/RouterLink';
import SettingsIcon from '@mui/icons-material/Settings';
import LogoutIcon from '@mui/icons-material/Logout';

function initialsOf(name: string, email: string) {
  const source = name.trim() || email;
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return source.slice(0, 2).toUpperCase();
}

export function UserMenu({ name, email }: { name: string; email: string }) {
  const navigate = useNavigate();
  const [anchor, setAnchor] = useState<null | HTMLElement>(null);

  async function logout() {
    setAnchor(null);
    await fetch('/api/auth/logout', { method: 'POST' });
    navigate('/portal/login');
  }

  return (
    <>
      <Tooltip title={email || name}>
        <IconButton
          onClick={(event) => setAnchor(event.currentTarget)}
          aria-label="Account menu"
          sx={{ p: 0.25, display: { xs: 'none', sm: 'block' } }}
        >
          <Avatar
            sx={{
              width: 36,
              height: 36,
              bgcolor: 'rgba(160, 90, 44, 0.14)',
              color: 'primary.main',
              fontSize: '0.8rem',
              fontWeight: 800,
            }}
          >
            {initialsOf(name, email)}
          </Avatar>
        </IconButton>
      </Tooltip>
      <Menu
        anchorEl={anchor}
        open={Boolean(anchor)}
        onClose={() => setAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        slotProps={{ paper: { sx: { minWidth: 220, borderRadius: '10px', mt: 0.5 } } }}
      >
        <Box sx={{ px: 2, py: 1.25 }}>
          <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
            {name || 'Admin'}
          </Typography>
          <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>
            {email}
          </Typography>
          <Typography variant="caption" sx={{ color: 'primary.main', fontWeight: 700 }}>
            Site administrator
          </Typography>
        </Box>
        <Divider />
        <MenuItem component={RouterLink} href="/portal/profile" onClick={() => setAnchor(null)}>
          <SettingsIcon sx={{ fontSize: 16, mr: 1.25, color: 'text.secondary' }} /> Settings
        </MenuItem>
        <Divider />
        <MenuItem onClick={logout} sx={{ color: 'error.main' }}>
          <LogoutIcon sx={{ fontSize: 16, mr: 1.25 }} /> Sign out
        </MenuItem>
      </Menu>
    </>
  );
}
