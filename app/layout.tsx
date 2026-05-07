import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import Nav from '@/components/Nav'

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' })

export const metadata: Metadata = {
  title: 'Accent Unlocked – English Learning App',
  description: 'Master English vocabulary with spaced repetition and a fun typing game.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="bg-[#060918] text-white">
        <Nav />
        <main className="mx-auto max-w-5xl px-4 pb-24 sm:pb-8 pt-6">
          {children}
        </main>
      </body>
    </html>
  )
}
