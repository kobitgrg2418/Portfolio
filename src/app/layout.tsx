import type { Metadata, Viewport } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import SmoothScrollProvider from '@/scroll/SmoothScrollProvider'
import { LanguageProvider } from '@/i18n/LanguageProvider'

const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' })

export const metadata: Metadata = {
  title: 'Kobit Gurung — Web Developer & Artist',
  description: 'Web projects and artwork by Kobit Gurung, a developer and Information Technology student in Pokhara, Nepal.',
  openGraph: { title: 'Kobit Gurung — Web Developer & Artist', description: 'Web projects and artwork by Kobit Gurung in Pokhara, Nepal.', type: 'website' },
}
export const viewport: Viewport = { themeColor: '#FFFFFF' }

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable}>
      <body>
        <LanguageProvider><SmoothScrollProvider>{children}</SmoothScrollProvider></LanguageProvider>
      </body>
    </html>
  )
}
