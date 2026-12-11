import type { Metadata } from 'next'
import './globals.css'
import { Providers } from './providers'

export const metadata: Metadata = {
  title: {
    default: 'OppDate - Apply to Global Opportunities Smartly',
    template: '%s | OppDate',
  },
  description: 'Discover and apply to global internships, scholarships, training programmes, and entry-level jobs - with AI-powered applications handled entirely on your behalf.',
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL ?? 'https://oppdate.app'),
  openGraph: {
    type: 'website',
    siteName: 'OppDate',
    title: 'OppDate - Apply to Global Opportunities Smartly',
    description: 'AI-powered opportunity application platform. Discover. Apply. Land it.',
    images: [{ url: '/og-image.png', width: 1200, height: 630 }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'OppDate',
    description: 'AI-powered opportunity application platform.',
    images: ['/og-image.png'],
  },
  icons: {
    icon: [
      { url: '/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
      { url: '/favicon-16x16.png', sizes: '16x16', type: 'image/png' },
    ],
    apple: [{ url: '/apple-touch-icon.png', sizes: '180x180' }],
  },
  manifest: '/site.webmanifest',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,300..900;1,9..144,300..900&family=DM+Sans:ital,opsz,wght@0,9..40,300..700;1,9..40,300..700&family=DM+Mono:ital,wght@0,300..700;1,300..700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen bg-cream font-sans antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}
