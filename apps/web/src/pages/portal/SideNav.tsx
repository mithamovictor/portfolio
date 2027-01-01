'use client';

import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import Box from '@mui/material/Box';
import Divider from '@mui/material/Divider';
import Drawer from '@mui/material/Drawer';
import IconButton from '@mui/material/IconButton';
import List from '@mui/material/List';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemText from '@mui/material/ListItemText';
import Stack from '@mui/material/Stack';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import MenuIcon from '@mui/icons-material/Menu';
import DashboardIcon from '@mui/icons-material/Dashboard';
import EditIcon from '@mui/icons-material/Edit';
import WorkIcon from '@mui/icons-material/Work';
import MailIcon from '@mui/icons-material/Mail';
import PaidIcon from '@mui/icons-material/Paid';
import PersonIcon from '@mui/icons-material/Person';
import { RouterLink } from '@/components/RouterLink';
import { useSidebar } from './sidebar-context';

const items = [
  { href: '/portal', label: 'Overview', icon: <DashboardIcon fontSize="small" /> },
  { href: '/portal/content', label: 'Site Content', icon: <EditIcon fontSize="small" /> },
  { href: '/portal/projects', label: 'Projects', icon: <WorkIcon fontSize="small" /> },
  { href: '/portal/messages', label: 'Messages', icon: <MailIcon fontSize="small" /> },
  { href: '/portal/downloads', label: 'Sales & Downloads', icon: <PaidIcon fontSize="small" /> },
  { href: '/portal/profile', label: 'Profile', icon: <PersonIcon fontSize="small" /> },
];

function isActive(pathname: string, href: string) {
  if (href === '/portal') return pathname === '/portal';
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function NavList({ collapsed = false, onNavigate }: { collapsed?: boolean; onNavigate?: () => void }) {
  const pathname = useLocation().pathname;
  return (
    <List disablePadding sx={{ px: collapsed ? 0.75 : 0.5 }}>
      {items.map((item) => {
        const active = isActive(pathname, item.href);
        const button = (
          <ListItemButton
            key={item.href}
            component={RouterLink}
            href={item.href}
            selected={active}
            onClick={onNavigate}
            sx={{
              mb: 0.5,
              justifyContent: collapsed ? 'center' : 'flex-start',
              px: collapsed ? 1 : 1.5,
              '&.Mui-selected': {
                bgcolor: 'rgba(160, 90, 44, 0.12)',
                color: 'primary.main',
                '&:hover': { bgcolor: 'rgba(160, 90, 44, 0.18)' },
              },
            }}
          >
            <Box
              component="span"
              sx={{
                display: 'inline-flex',
                color: active ? 'primary.main' : 'text.secondary',
                minWidth: collapsed ? 0 : 36,
                mr: collapsed ? 0 : 2.5,
              }}
            >
              {item.icon}
            </Box>
            {!collapsed && (
              <ListItemText
                primary={item.label}
                slotProps={{
                  primary: { sx: { fontSize: '0.85rem', fontWeight: active ? 700 : 500, whiteSpace: 'nowrap' } },
                }}
              />
            )}
          </ListItemButton>
        );
        return collapsed ? (
          <Tooltip key={item.href} title={item.label} placement="right">
            {button}
          </Tooltip>
        ) : (
          button
        );
      })}
    </List>
  );
}

/** Desktop sidebar: full drawer ↔ icon rail, persisted across sessions. */
export function SideNavPanel() {
  const { collapsed } = useSidebar();
  const [miniLogo, setMiniLogo] = useState(collapsed);
  const [phase, setPhase] = useState<'idle' | 'out' | 'in'>('idle');
  const [prevCollapsed, setPrevCollapsed] = useState(collapsed);

  if (prevCollapsed !== collapsed) {
    setPrevCollapsed(collapsed);
    setPhase('out');
  }

  useEffect(() => {
    if (phase !== 'out') return;
    const timers: ReturnType<typeof setTimeout>[] = [];
    timers.push(
      setTimeout(() => {
        setMiniLogo(collapsed);
        setPhase('in');
        timers.push(setTimeout(() => setPhase('idle'), 320));
      }, 300),
    );
    return () => timers.forEach(clearTimeout);
  }, [phase, collapsed]);

  const logoAnim =
    phase === 'out' ? 'animate__animated animate__zoomOut' : phase === 'in' ? 'animate__animated animate__zoomIn' : '';

  return (
    <Box
      component="aside"
      sx={{
        width: { md: collapsed ? 72 : 256 },
        flexShrink: 0,
        position: { md: 'sticky' },
        top: 0,
        height: { md: '100dvh' },
        borderRight: { md: '1px solid' },
        borderColor: 'divider',
        bgcolor: { md: 'background.paper' },
        display: { xs: 'none', md: 'block' },
        p: collapsed ? 1 : 1.5,
        overflowY: 'auto',
        transition: 'width 0.45s cubic-bezier(0.4, 0, 0.2, 1), padding 0.45s cubic-bezier(0.4, 0, 0.2, 1)',
      }}
    >
      <Stack
        direction={collapsed ? 'column' : 'row'}
        spacing={collapsed ? 0.5 : 1}
        sx={{
          alignItems: 'center',
          justifyContent: collapsed ? 'center' : 'space-between',
          px: collapsed ? 0 : 0.5,
          pb: 1.5,
          mb: 0.5,
        }}
      >
        <Box
          component="img"
          src="/images/logo/logo_flush.webp"
          alt="Victor Mithamo"
          loading="lazy"
          className={logoAnim}
          sx={{
            width: miniLogo ? 44 : '100%',
            maxWidth: miniLogo ? '100%' : 150,
            height: 'auto',
            objectFit: 'contain',
            flexShrink: 0,
            animationDuration: '0.3s',
          }}
        />
      </Stack>
      <Box
        key={collapsed ? 'collapsed' : 'expanded'}
        className="animate__animated animate__fadeIn"
        sx={{ animationDuration: '0.45s', animationTimingFunction: 'cubic-bezier(0.4, 0, 0.2, 1)' }}
      >
        <NavList collapsed={collapsed} />
      </Box>
    </Box>
  );
}

export function MobileNav() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <IconButton
        edge="start"
        aria-label="Open navigation"
        onClick={() => setOpen(true)}
        sx={{ display: { md: 'none' }, color: 'text.primary' }}
      >
        <MenuIcon />
      </IconButton>
      <Drawer
        anchor="left"
        open={open}
        onClose={() => setOpen(false)}
        slotProps={{ paper: { sx: { width: 280, p: 1.5, bgcolor: 'background.paper' } } }}
      >
        <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center', px: 1.5, py: 1.5 }}>
          <Box
            component="img"
            src="/images/logo/logo_flush.webp"
            alt="Victor Mithamo"
            loading="lazy"
            sx={{ height: 40, width: 'auto', objectFit: 'contain' }}
          />
          <Box>
            <Typography sx={{ fontWeight: 800, fontSize: '0.95rem' }}>Portfolio Portal</Typography>
            <Typography variant="caption" sx={{ color: 'text.secondary' }}>
              Victor Mithamo
            </Typography>
          </Box>
        </Stack>
        <Divider sx={{ my: 1 }} />
        <NavList onNavigate={() => setOpen(false)} />
      </Drawer>
    </>
  );
}
