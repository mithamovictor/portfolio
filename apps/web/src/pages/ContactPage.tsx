'use client';

import { FC, useEffect, useState } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Container from '@mui/material/Container';
import Grid from '@mui/material/Grid';
import Typography from '@mui/material/Typography';
import EventAvailableIcon from '@mui/icons-material/EventAvailable';
import ContactForm from '@/components/ContactForm';
import SectionHeading from '@/components/SectionHeading';
import PageBreadcrumbs from '@/components/PageBreadcrumbs';
import { get } from '@/lib/api';
import type { ISiteContent } from '@/lib/types';

/**
 * Contact page — Calendly booking card + message form. Submissions are
 * stored in Postgres and trigger notification + auto-reply emails with a
 * private thread link for two-way communication.
 */
const ContactPage: FC = () => {
  const [content, setContent] = useState<ISiteContent | null>(null);

  useEffect(() => {
    get<{ content: ISiteContent | null }>('/content')
      .then((d) => setContent(d.content))
      .catch(() => {});
  }, []);

  return (
    <Box sx={{ py: { xs: 4, md: 6 } }}>
      <Container maxWidth="lg">
        <PageBreadcrumbs items={[{ label: 'Contact' }]} />
        <SectionHeading
          label="contact"
          title="Let's talk"
          subtitle="Book a free consultation or send a message — whichever works for you."
        />
        <Grid container spacing={4}>
          {/* Calendly booking card */}
          <Grid size={{ xs: 12, md: 5 }}>
            <Card sx={{ height: '100%' }}>
              <CardContent sx={{ p: 4 }}>
                <Typography variant="h6" sx={{ fontWeight: 700, mb: 2, color: 'primary.main' }}>
                  Book a free consultation
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 3.5, lineHeight: 1.7 }}>
                  30 minutes on Calendly — discuss your project, get honest technical advice, and a clear path forward.
                  No obligation.
                </Typography>
                <Button
                  variant="contained"
                  fullWidth
                  size="large"
                  startIcon={<EventAvailableIcon />}
                  href={content?.calendlyUrl || '#'}
                  target="_blank"
                  rel="noopener noreferrer"
                  sx={{ py: 1.5, fontWeight: 700 }}
                >
                  Schedule on Calendly
                </Button>
                <Typography
                  variant="caption"
                  color="text.secondary"
                  sx={{ display: 'block', mt: 2, textAlign: 'center' }}
                >
                  Prefer email? Use the form — I reply within 24 hours.
                </Typography>
              </CardContent>
            </Card>
          </Grid>

          {/* Message form */}
          <Grid size={{ xs: 12, md: 7 }}>
            <Card sx={{ height: '100%' }}>
              <CardContent sx={{ p: { xs: 3, md: 4 } }}>
                <Typography variant="h6" sx={{ fontWeight: 700, mb: 3 }}>
                  Send a message
                </Typography>
                <ContactForm />
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Container>
    </Box>
  );
};

export default ContactPage;
