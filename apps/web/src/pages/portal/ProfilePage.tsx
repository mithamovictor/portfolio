'use client';

import { FC, useCallback, useEffect, useState } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import ProfileForm from '@/pages/portal/ProfileForm';
import { get } from '@/lib/api';

/**
 * Profile settings — loads the current admin's name/email via
 * GET /api/profile; the client form handles password changes.
 */
const ProfilePage: FC = () => {
  const [profile, setProfile] = useState<{ name: string; email: string } | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(() => {
    get<{ name: string; email: string }>('/profile')
      .then(setProfile)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  useEffect(load, [load]);

  if (loading || !profile) return null;

  return (
    <Box>
      <Typography variant="h5" sx={{ fontWeight: 800, mb: 0.5 }}>
        Profile settings
      </Typography>
      <Typography color="text.secondary" sx={{ mb: 4 }}>
        Update your display name, sign-in email, and password.
      </Typography>
      <ProfileForm initialName={profile.name} initialEmail={profile.email} onChanged={load} />
    </Box>
  );
};

export default ProfilePage;
