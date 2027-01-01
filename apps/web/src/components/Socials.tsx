import { FC } from 'react';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import Tooltip from '@mui/material/Tooltip';
import GitHubIcon from '@mui/icons-material/GitHub';
import LinkedInIcon from '@mui/icons-material/LinkedIn';
import XIcon from '@mui/icons-material/X';

/**
 * Social icon row. Links are driven by SiteContent so they can be
 * changed from the portal. Renders nothing if no links are set.
 */
const Socials: FC<{ github?: string; linkedin?: string; twitter?: string; size?: 'small' | 'medium' }> = ({
  github,
  linkedin,
  twitter,
  size = 'small',
}) => {
  const items = [
    github && { href: github, label: 'GitHub', icon: <GitHubIcon fontSize={size} /> },
    linkedin && { href: linkedin, label: 'LinkedIn', icon: <LinkedInIcon fontSize={size} /> },
    twitter && { href: twitter, label: 'X / Twitter', icon: <XIcon fontSize={size} /> },
  ].filter(Boolean) as { href: string; label: string; icon: React.ReactNode }[];

  if (items.length === 0) return null;

  return (
    <Stack direction="row" spacing={1}>
      {items.map((item) => (
        <Tooltip key={item.label} title={item.label} arrow>
          <IconButton
            component="a"
            href={item.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={item.label}
            size={size}
            sx={{
              border: '1px solid',
              borderColor: 'divider',
              color: 'text.primary',
              bgcolor: 'background.paper',
              '&:hover': { borderColor: 'primary.main', color: 'primary.main' },
            }}
          >
            {item.icon}
          </IconButton>
        </Tooltip>
      ))}
    </Stack>
  );
};

export default Socials;
