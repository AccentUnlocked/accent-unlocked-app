'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { BookOpen, Gamepad2, Library, LayoutDashboard, Flame } from 'lucide-react'
import { clsx } from 'clsx'
import { useStore } from '@/lib/store'
import { useState, useEffect } from 'react'

const links = [
  { href: '/',       label: 'Home',   icon: LayoutDashboard },
  { href: '/study',  label: 'Study',  icon: BookOpen        },
  { href: '/game',   label: 'Game',   icon: Gamepad2        },
  { href: '/words',  label: 'Words',  icon: Library         },
]

export default function Nav() {
  const pathname = usePathname()
  const streak   = useStore(s => s.streak)
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])

  return (
    <header className="sticky top-0 z-50 border-b border-white/8 bg-[#060918]/80 backdrop-blur-xl">
      <div className="mx-auto max-w-5xl flex items-center justify-between h-14 px-4">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 font-bold text-base tracking-tight">
          <span className="text-white">Accent</span>
          <span className="bg-gradient-to-r from-sky-400 to-violet-500 bg-clip-text text-transparent">
            Unlocked
          </span>
        </Link>

        {/* Nav links */}
        <nav className="hidden sm:flex items-center gap-1">
          {links.map(({ href, label, icon: Icon }) => {
            const active = pathname === href
            return (
              <Link
                key={href}
                href={href}
                className={clsx(
                  'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors',
                  active
                    ? 'bg-white/10 text-white'
                    : 'text-slate-400 hover:text-white hover:bg-white/5'
                )}
              >
                <Icon size={15} />
                {label}
              </Link>
            )
          })}
        </nav>

        {/* Streak */}
        {mounted && streak > 0 && (
          <div className="flex items-center gap-1.5 bg-orange-500/15 border border-orange-500/30 text-orange-400 px-2.5 py-1 rounded-full text-xs font-semibold">
            <Flame size={13} />
            {streak} day{streak !== 1 ? 's' : ''}
          </div>
        )}
        {mounted && streak === 0 && (
          <div className="w-[72px]" />
        )}
      </div>

      {/* Mobile bottom nav */}
      <nav className="sm:hidden fixed bottom-0 left-0 right-0 z-50 flex border-t border-white/8 bg-[#060918]/95 backdrop-blur-xl">
        {links.map(({ href, label, icon: Icon }) => {
          const active = pathname === href
          return (
            <Link
              key={href}
              href={href}
              className={clsx(
                'flex-1 flex flex-col items-center gap-0.5 py-2.5 text-[10px] font-medium transition-colors',
                active ? 'text-sky-400' : 'text-slate-500'
              )}
            >
              <Icon size={18} />
              {label}
            </Link>
          )
        })}
      </nav>
    </header>
  )
}
