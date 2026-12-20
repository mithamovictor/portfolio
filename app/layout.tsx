import { ReactNode } from 'react';
import Script from 'next/script';
import { Poppins, Roboto_Mono } from 'next/font/google';
import Footer from '@/app/components/Footer';
import Header from '@/app/components/Header';
import ThemeRegistry from '@/app/ThemeRegistry';
import 'animate.css';
import './globals.css';

import Box from '@mui/material/Box';

// Poppins is the body/UI font (devonstank.com); Roboto Mono is used for
// technical labels/overlines to give the tamalsen.dev developer feel.
const poppins = Poppins({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700', '800'],
  display: 'swap',
  variable: '--font-poppins',
});
const robotoMono = Roboto_Mono({ subsets: ['latin'], weight: ['400', '500', '700'], display: 'swap' });

export const metadata = {
  title: 'Victor Mithamo | Java Backend Engineer & Full-Stack Developer',
  description:
    'Victor Mithamo — Java Backend Engineer (Spring Boot, Microservices & Payments) and full-stack developer building reliable, scalable business applications.',
  // Generates <meta name="apple-mobile-web-app-title" content="Mithamo" />
  // plus the related iOS web-app meta tags
  appleWebApp: {
    title: 'Mithamo',
    capable: true,
    statusBarStyle: 'default' as const,
  },
  // Points at public/manifest.json for PWA install metadata
  manifest: '/manifest.json',
};

// themeColor belongs in the viewport export (Next.js 16+)
export const viewport = {
  themeColor: '#f0523d',
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en" data-theme="dark" className={`${poppins.variable} ${robotoMono.className}`}>
      <body>
        <ThemeRegistry>
          {/* Flex column so the footer sticks to the bottom on short pages */}
          <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
            <Header />
            <Box component="main" sx={{ flexGrow: 1 }}>
              {children}
            </Box>
            <Footer />
          </Box>
        </ThemeRegistry>
        {/* Buy Me a Coffee floating button — renders its own widget */}
        <Script
          src="https://cdnjs.buymeacoffee.com/1.0.0/button.prod.min.js"
          data-name="bmc-button"
          data-slug="mithamovictor"
          data-color="#FFDD00"
          data-emoji="☕"
          data-font="Cookie"
          data-text="Buy me a coffee"
          data-outline-color="#000000"
          data-font-color="#000000"
          data-coffee-color="#ffffff"
          strategy="afterInteractive"
        />
      </body>
    </html>
  );
}
