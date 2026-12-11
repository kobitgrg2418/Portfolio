import type { Metadata, Viewport } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import SmoothScrollProvider from '@/scroll/SmoothScrollProvider'

const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' })

export const metadata: Metadata = {
  title: 'Kobit Gurung — Creative Developer',
  description: 'Portfolio of Kobit Gurung, an Information Technology student and creative developer from Pokhara, Nepal.',
  openGraph: { title: 'Kobit Gurung — Creative Developer', description: 'Quiet interfaces, careful motion.', type: 'website' },
}
export const viewport: Viewport = { themeColor: '#FFFFFF' }

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable}>
      <body>
        <SmoothScrollProvider>{children}</SmoothScrollProvider>
      </body>
    </html>
  )
}
