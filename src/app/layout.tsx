import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { ThemeProvider } from 'next-themes';
import { Toaster } from 'sonner';
import { AuthProvider } from '@/contexts/AuthContext';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

export const metadata: Metadata = {
  title: {
    default: 'StudyTrack Pro — AI-Powered Study Planner for Students',
    template: '%s | StudyTrack Pro',
  },
  description:
    'StudyTrack Pro is an AI-powered study planner that helps Indian students track study hours, manage chapters, plan revisions, and ace exams. CBSE Class 10 mode included.',
  keywords: [
    'study planner',
    'AI study assistant',
    'CBSE class 10',
    'exam preparation',
    'chapter tracker',
    'revision planner',
    'study timer',
    'pomodoro',
    'student productivity',
    'board exam preparation',
  ],
  authors: [{ name: 'StudyTrack Pro Team' }],
  creator: 'StudyTrack Pro',
  publisher: 'StudyTrack Pro',
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_APP_URL ?? 'https://studytrackpro.com'
  ),
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    url: '/',
    title: 'StudyTrack Pro — AI-Powered Study Planner',
    description:
      'Track your studies like a topper. AI-powered study planner for Indian students.',
    siteName: 'StudyTrack Pro',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'StudyTrack Pro',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'StudyTrack Pro — AI-Powered Study Planner',
    description: 'Track your studies like a topper.',
    images: ['/og-image.png'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  manifest: '/manifest.json',
  icons: {
    icon: [
      { url: '/icons/icon-16.png', sizes: '16x16', type: 'image/png' },
      { url: '/icons/icon-32.png', sizes: '32x32', type: 'image/png' },
    ],
    apple: [{ url: '/icons/apple-touch-icon.png', sizes: '180x180' }],
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#0f0c29' },
  ],
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning className={inter.variable}>
      <head />
      <body className="min-h-screen bg-background font-sans antialiased">
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem
          disableTransitionOnChange={false}
        >
          <AuthProvider>
            {children}
            <Toaster
              position="bottom-right"
              toastOptions={{
                classNames: {
                  toast:
                    'group toast group-[.toaster]:bg-background group-[.toaster]:text-foreground group-[.toaster]:border-border group-[.toaster]:shadow-lg',
                  description: 'group-[.toast]:text-muted-foreground',
                  actionButton:
                    'group-[.toast]:bg-primary group-[.toast]:text-primary-foreground',
                  cancelButton:
                    'group-[.toast]:bg-muted group-[.toast]:text-muted-foreground',
                },
              }}
            />
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
