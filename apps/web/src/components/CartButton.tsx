'use client';

import { FC, useState } from 'react';
import toast from 'react-hot-toast';
import Badge from '@mui/material/Badge';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import Drawer from '@mui/material/Drawer';
import IconButton from '@mui/material/IconButton';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemText from '@mui/material/ListItemText';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import DeleteIcon from '@mui/icons-material/Delete';
import LockIcon from '@mui/icons-material/Lock';
import { useCart } from '@/lib/cart';
import { useLocation } from 'react-router-dom';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Floating cart button + checkout drawer.
 * - Bottom-left corner so it doesn't collide with the Buy Me a Coffee
 *   widget (bottom-right).
 * - Checkout posts the item ids to /api/purchases/init-cart which creates
 *   ONE Paystack transaction for the server-computed USD total, then
 *   redirects to Paystack hosted checkout.
 */
const CartButton: FC = () => {
  const { items, count, total, remove, clear } = useCart();
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);

  const checkout = async () => {
    if (!EMAIL_RE.test(email.trim())) {
      toast.error('Enter a valid email — your download links will be sent there.');
      return;
    }
    setBusy(true);
    try {
      const res = await fetch('/api/purchases/init-cart', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), projectIds: items.map((i) => i.id) }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Checkout failed');
      window.location.assign(data.authorizationUrl);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Checkout failed');
      setBusy(false);
    }
  };

  // Selling UI is irrelevant inside the admin portal
  if (location.pathname.startsWith('/portal')) return null;

  return (
    <>
      {/* Floating trigger — bottom-left so it doesn't collide with the BMC widget */}
      <Tooltip title="Cart" arrow>
        <Badge badgeContent={count} color="primary" overlap="circular">
          <IconButton
            onClick={() => setOpen(true)}
            aria-label="open cart"
            sx={{
              position: 'fixed',
              bottom: 24,
              left: 24,
              zIndex: 1200,
              width: 52,
              height: 52,
              bgcolor: 'primary.main',
              color: '#fff',
              boxShadow: '0 8px 24px rgba(209,64,222,0.4)',
              '&:hover': { bgcolor: 'primary.dark' },
            }}
          >
            <ShoppingCartIcon />
          </IconButton>
        </Badge>
      </Tooltip>

      <Drawer anchor="right" open={open} onClose={() => setOpen(false)}>
        <Box sx={{ width: { xs: '100vw', sm: 380 }, p: 3, display: 'flex', flexDirection: 'column', height: '100%' }}>
          <Typography variant="h6" sx={{ fontWeight: 800, mb: 0.5 }}>
            Your cart
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Code archives are delivered as one-time download links after payment.
          </Typography>

          {items.length === 0 ? (
            <Typography color="text.secondary" sx={{ py: 4, textAlign: 'center' }}>
              Nothing here yet — open a project and add its code.
            </Typography>
          ) : (
            <>
              <List dense sx={{ flexGrow: 1, overflowY: 'auto' }}>
                {items.map((item) => (
                  <ListItem
                    key={item.id}
                    secondaryAction={
                      <IconButton
                        edge="end"
                        size="small"
                        onClick={() => remove(item.id)}
                        aria-label={`remove ${item.title}`}
                      >
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    }
                    disablePadding
                    sx={{ py: 1 }}
                  >
                    <ListItemText
                      primary={item.title}
                      secondary={item.year ? `${item.year} · $${item.price.toFixed(2)}` : `$${item.price.toFixed(2)}`}
                      slotProps={{ primary: { sx: { fontWeight: 600, fontSize: '0.9rem' } } }}
                    />
                  </ListItem>
                ))}
              </List>

              <Divider sx={{ my: 2 }} />

              <Stack direction="row" sx={{ justifyContent: 'space-between', mb: 2 }}>
                <Typography variant="body2" color="text.secondary">
                  Total
                </Typography>
                <Typography variant="h6" sx={{ fontWeight: 800 }}>
                  ${total.toFixed(2)}
                </Typography>
              </Stack>

              <TextField
                fullWidth
                size="small"
                type="email"
                placeholder="you@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                helperText="Download links are emailed here — each works once."
                sx={{ mb: 2 }}
              />

              <Button
                variant="contained"
                fullWidth
                size="large"
                onClick={checkout}
                disabled={busy}
                startIcon={<LockIcon />}
              >
                {busy ? 'Redirecting…' : `Checkout · $${total.toFixed(2)}`}
              </Button>
              <Button size="small" onClick={clear} sx={{ mt: 1, alignSelf: 'center' }}>
                Clear cart
              </Button>
            </>
          )}
        </Box>
      </Drawer>
    </>
  );
};

export default CartButton;
