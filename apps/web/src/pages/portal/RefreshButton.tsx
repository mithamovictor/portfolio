'use client';

import Button from '@mui/material/Button';
import RefreshIcon from '@mui/icons-material/Refresh';

/** Reloads the current portal page — simplest reliable refresh for the SPA. */
export function RefreshButton({ label = 'Refresh' }: { label?: string }) {
  return (
    <Button variant="outlined" size="small" startIcon={<RefreshIcon />} onClick={() => window.location.reload()}>
      {label}
    </Button>
  );
}
