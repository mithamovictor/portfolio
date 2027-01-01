'use client';

import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import Badge from '@mui/material/Badge';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import MailOutlineOutlinedIcon from '@mui/icons-material/MailOutlineOutlined';
import { RouterLink } from '@/components/RouterLink';
import { get } from '@/lib/api';
import type { IContactMessage } from '@/lib/types';

/** Bell with an unread-message badge — links to the messages inbox. */
export function NotificationBell() {
  const location = useLocation();
  const [unread, setUnread] = useState(0);

  useEffect(() => {
    let cancelled = false;
    get<{ messages: IContactMessage[] }>('/messages')
      .then((d) => {
        if (!cancelled) setUnread(d.messages.filter((m) => !m.read).length);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [location.pathname]);

  return (
    <Tooltip title={unread > 0 ? `${unread} unread message${unread === 1 ? '' : 's'}` : 'Messages'}>
      <IconButton component={RouterLink} href="/portal/messages" aria-label="Messages" sx={{ color: 'text.primary' }}>
        <Badge badgeContent={unread} color="error" max={99}>
          <MailOutlineOutlinedIcon fontSize="small" />
        </Badge>
      </IconButton>
    </Tooltip>
  );
}
