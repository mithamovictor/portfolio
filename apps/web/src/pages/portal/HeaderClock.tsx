'use client';

import { useEffect, useState } from 'react';
import Typography from '@mui/material/Typography';

export function HeaderClock({ dateLabel }: { dateLabel: string }) {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <Typography
      variant="caption"
      suppressHydrationWarning
      sx={{ color: 'text.secondary', display: 'block', lineHeight: 1.2 }}
    >
      {dateLabel} · {now.toLocaleTimeString('en-KE', { hour: 'numeric', minute: '2-digit', second: '2-digit' })}
    </Typography>
  );
}
