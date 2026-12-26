import type { Metadata, Viewport } from 'next'
import { Inter } from 'next/font/google'
import { THEME_SCRIPT } from '@/lib/theme'
import './globals.css'

const DESCRIPTION =
  'Cyber Security student at EPFL and ETH Zurich. I build security tools and study how AI systems get gamed.'

export const viewport: Viewport = {
  colorScheme: 'light dark',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: 'oklch(1 0 0)' },
    {
      media: '(prefers-color-scheme: dark)',
      color: 'oklch(0.177 0.002 106.6)',
    },
  ],
}

export const metadata: Metadata = {
  metadataBase: new URL('https://elazdi.com'),
  title: 'Ali El Azdi',
  description: DESCRIPTION,
  alternates: { canonical: '/' },
  openGraph: {
    title: 'Ali El Azdi',
    description: DESCRIPTION,
    url: '/',
    type: 'website',
  },
  twitter: { card: 'summary_large_image' },
}

const inter = Inter({
  variable: '--font-inter',
  subsets: ['latin'],
  axes: ['opsz'],
})

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={inter.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className="font-sans antialiased">{children}</body>
    </html>
  )
}
