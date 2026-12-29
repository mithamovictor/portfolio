import { FC } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import connectDB, { isUuid } from '@/lib/db';
import { User } from '@/lib/models';
import { requireAdmin } from '@/lib/auth';
import ProfileForm from '@/app/portal/(dashboard)/profile/ProfileForm';

/**
 * Profile settings — server component loads the current admin's
 * name/email, the client form handles password changes.
 */
const ProfilePage: FC = async () => {
  const session = await requireAdmin();
  const dataSource = await connectDB();
  const user = isUuid(session.sub)
    ? await dataSource.getRepository(User).findOne({ where: { _id: session.sub } })
    : null;

  return (
    <Box>
      <Typography variant="h5" sx={{ fontWeight: 800, mb: 0.5 }}>
        Profile settings
      </Typography>
      <Typography color="text.secondary" sx={{ mb: 4 }}>
        Update your display name, sign-in email, and password.
      </Typography>
      <ProfileForm initialName={user?.name || ''} initialEmail={user?.email || session.email} />
    </Box>
  );
};

export default ProfilePage;
