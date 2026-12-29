import { FC } from 'react';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Container from '@mui/material/Container';
import Grid from '@mui/material/Grid';
import Typography from '@mui/material/Typography';
import CodeIcon from '@mui/icons-material/Code';
import StorageIcon from '@mui/icons-material/Storage';
import PaymentIcon from '@mui/icons-material/Payment';
import AutorenewIcon from '@mui/icons-material/Autorenew';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import SecurityIcon from '@mui/icons-material/Security';
import SectionHeading from '@/app/components/SectionHeading';
import Reveal from '@/app/components/Reveal';
import type { ISiteContent } from '@/lib/models';

// Maps the `icon` key stored in the DB to a concrete MUI icon component
const iconMap: Record<string, FC> = {
  code: CodeIcon,
  storage: StorageIcon,
  payments: PaymentIcon,
  autorenew: AutorenewIcon,
  cloud: CloudUploadIcon,
  security: SecurityIcon,
};

/**
 * Services grid — service list is editable from the portal.
 */
const Services: FC<{ services: ISiteContent['services'] }> = ({ services }) => (
  <Box component="section" sx={{ py: { xs: 8, md: 12 } }}>
    <Container maxWidth="lg">
      <SectionHeading
        label="expertise"
        title="What I do"
        subtitle="Professional solutions for complex problems — from payment gateways to full platform builds."
      />
      <Grid container spacing={3}>
        {services.map((service, index) => {
          const Icon = iconMap[service.icon] ?? CodeIcon;
          return (
            <Grid key={index} size={{ xs: 12, sm: 6, md: 4 }}>
              <Reveal delay={index * 80} style={{ height: '100%' }}>
                <Card sx={{ height: '100%' }}>
                  <CardContent sx={{ p: 3.5 }}>
                    <Box
                      sx={{
                        width: 48,
                        height: 48,
                        borderRadius: 2,
                        bgcolor: 'rgba(240,82,61,0.1)',
                        color: 'primary.main',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        mb: 2.5,
                      }}
                    >
                      <Icon />
                    </Box>
                    <Typography variant="h6" sx={{ fontWeight: 700, mb: 1.5 }}>
                      {service.title}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.7 }}>
                      {service.description}
                    </Typography>
                  </CardContent>
                </Card>
              </Reveal>
            </Grid>
          );
        })}
      </Grid>
    </Container>
  </Box>
);

export default Services;
