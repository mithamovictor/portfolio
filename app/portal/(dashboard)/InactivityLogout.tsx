'use client';

import { FC, useCallback, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';

/**
 * Inactivity logout watchdog for the portal.
 *
 * - Any mouse/keyboard/scroll/touch activity resets the idle timer.
 * - After `timeoutMs` of inactivity a warning dialog appears with a
 *   short countdown; interacting again (or clicking "Stay signed in")
 *   dismisses it and resets the timer.
 * - If the countdown reaches zero we POST /api/auth/logout (clears the
 *   JWT cookie) and redirect to /portal/login.
 */
const InactivityLogout: FC<{ timeoutMs: number }> = ({ timeoutMs }) => {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const countdownRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const clearTimers = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    if (countdownRef.current) clearInterval(countdownRef.current);
    timerRef.current = null;
    countdownRef.current = null;
  }, []);

  const logout = useCallback(async () => {
    clearTimers();
    setOpen(false);
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
    } finally {
      router.push('/portal/login?reason=inactive');
      router.refresh();
    }
  }, [clearTimers, router]);

  // (Re)arm the idle timer — called on mount and on every user activity
  const arm = useCallback(() => {
    clearTimers();
    if (open) return; // dialog already up — countdown owns the flow
    timerRef.current = setTimeout(() => {
      setSecondsLeft(15);
      setOpen(true);
      countdownRef.current = setInterval(() => {
        setSecondsLeft((s) => {
          if (s <= 1) {
            clearTimers();
            logout();
            return 0;
          }
          return s - 1;
        });
      }, 1000);
    }, timeoutMs);
  }, [clearTimers, logout, open, timeoutMs]);

  // Stay signed in — dismiss dialog and restart the idle timer
  const stay = useCallback(() => {
    clearTimers();
    setOpen(false);
    arm();
  }, [arm, clearTimers]);

  useEffect(() => {
    const events = ['mousemove', 'mousedown', 'keydown', 'scroll', 'touchstart', 'click'] as const;
    // Debounce activity slightly so continuous mouse movement doesn't
    // clear/re-arm the timeout on every single event
    let last = 0;
    const onActivity = () => {
      const now = Date.now();
      if (now - last < 1000) return;
      last = now;
      if (open) {
        // Activity while the warning is up = implicit "stay"
        stay();
      } else {
        arm();
      }
    };

    events.forEach((e) => window.addEventListener(e, onActivity, { passive: true }));
    arm(); // start the timer on mount
    return () => {
      events.forEach((e) => window.removeEventListener(e, onActivity));
      clearTimers();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <Dialog open={open} onClose={stay} maxWidth="xs" fullWidth>
      <DialogTitle>Still there?</DialogTitle>
      <DialogContent>
        <DialogContentText>
          You&apos;ve been inactive for a while. For your security you&apos;ll be signed out in{' '}
          <strong>{secondsLeft}s</strong> unless you continue.
        </DialogContentText>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={logout} color="inherit">
          Sign out now
        </Button>
        <Button onClick={stay} variant="contained" autoFocus>
          Stay signed in
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default InactivityLogout;
