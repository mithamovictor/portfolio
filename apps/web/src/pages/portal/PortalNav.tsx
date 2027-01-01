'use client';

import { FC, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { RouterLink } from '@/components/RouterLink';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import List from '@mui/material/List';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Typography from '@mui/material/Typography';
import DashboardIcon from '@mui/icons-material/Dashboard';
import EditIcon from '@mui/icons-material/Edit';
import WorkIcon from '@mui/icons-material/Work';
import MailIcon from '@mui/icons-material/Mail';
import DownloadIcon from '@mui/icons-material/Download';
import LogoutIcon from '@mui/icons-material/Logout';
import PersonIcon from '@mui/icons-material/Person';

/**
 * Portal sidebar — nav links for the admin dashboard plus a logout
 * button that clears the auth cookie.
 */
const items = [
  { href: '/portal', label: 'Overview', icon: <DashboardIcon fontSize="small" /> },
  { href: '/portal/content', label: 'Site Content', icon: <EditIcon fontSize="small" /> },
  { href: '/portal/projects', label: 'Projects', icon: <WorkIcon fontSize="small" /> },
  { href: '/portal/messages', label: 'Messages', icon: <MailIcon fontSize="small" /> },
  { href: '/portal/downloads', label: 'Sales & Downloads', icon: <DownloadIcon fontSize="small" /> },
  { href: '/portal/profile', label: 'Profile', icon: <PersonIcon fontSize="small" /> },
];

const PortalNav: FC<{ email: string }> = ({ email }) => {
  const pathname = useLocation().pathname;
  const navigate = useNavigate();
  const [loggingOut, setLoggingOut] = useState(false);

  const logout = async () => {
    setLoggingOut(true);
    await fetch('/api/auth/logout', { method: 'POST' });
    navigate('/portal/login');
  };

  return (
    <Box
      className="animate__animated animate__fadeInLeft"
      sx={{
        width: { xs: '100%', md: 240 },
        flexShrink: 0,
        border: '1px solid',
        borderColor: 'divider',
        borderRadius: 3,
        bgcolor: 'background.paper',
        p: 2,
        height: 'fit-content',
      }}
    >
      <Typography variant="overline" color="primary.main">
        {'//'} portal
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2, wordBreak: 'break-all' }}>
        {email}
      </Typography>
      <List dense disablePadding>
        {items.map((item) => {
          const active = pathname === item.href;
          return (
            <ListItemButton
              key={item.href}
              component={RouterLink}
              href={item.href}
              selected={active}
              sx={{
                borderRadius: 2,
                mb: 0.5,
                '&.Mui-selected': { bgcolor: 'rgba(212,175,55,0.1)', color: 'primary.main' },
              }}
            >
              <ListItemIcon sx={{ minWidth: 36, color: active ? 'primary.main' : 'text.secondary' }}>
                {item.icon}
              </ListItemIcon>
              <ListItemText
                primary={item.label}
                slotProps={{ primary: { sx: { fontSize: '0.9rem', fontWeight: active ? 700 : 500 } } }}
              />
            </ListItemButton>
          );
        })}
      </List>
      <Divider sx={{ my: 1.5 }} />
      <Button
        fullWidth
        size="small"
        startIcon={<LogoutIcon />}
        onClick={logout}
        disabled={loggingOut}
        sx={{ justifyContent: 'flex-start', color: 'text.secondary' }}
      >
        Sign out
      </Button>
    </Box>
  );
};

export default PortalNav;
