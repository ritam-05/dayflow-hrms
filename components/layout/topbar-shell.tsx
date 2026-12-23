'use client'

import { useState, useEffect, useTransition } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LogOut,
  User,
  ArrowRight,
  Loader2,
  Bell,
  LogIn,
  CalendarClock,
  CheckCircle2,
  XCircle,
} from 'lucide-react'
import { toggleCheckInOut } from '@/app/actions/hrms'
import { logout } from '@/app/auth/actions'

export interface NotificationItem {
  id: string
  type: 'check_in' | 'check_out' | 'leave_request' | 'leave_approved' | 'leave_rejected'
  title: string
  message: string
  timestamp: string
  href: string
}

interface TopbarShellProps {
  role: 'HR' | 'Employee'
  fullName: string
  avatarUrl?: string | null
  todayAttendance?: { check_in: string; check_out: string | null } | null
  notifications?: NotificationItem[]
  children: React.ReactNode
}

export function TopbarShell({
  role,
  fullName,
  avatarUrl,
  todayAttendance,
  notifications = [],
  children,
}: TopbarShellProps) {
  const pathname = usePathname()
  const [systrayOpen, setSystrayOpen] = useState(false)
  const [notifOpen, setNotifOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [readIds, setReadIds] = useState<string[]>([])
  const [isPending, startTransition] = useTransition()

  useEffect(() => {
    try {
      const saved = localStorage.getItem('dayflow_read_notifs')
      if (saved) setReadIds(JSON.parse(saved))
    } catch {
      // ignore storage errors
    }
  }, [])

  const unreadCount = notifications.filter((n) => !readIds.includes(n.id)).length

  const markAllRead = () => {
    const allIds = Array.from(new Set([...readIds, ...notifications.map((n) => n.id)]))
    setReadIds(allIds)
    try {
      localStorage.setItem('dayflow_read_notifs', JSON.stringify(allIds))
    } catch {
      // ignore
    }
  }

  const base = role === 'HR' ? '/admin' : '/employee'
  const navLinks = [
    { label: 'Employees', href: `${base}/dashboard` },
    { label: 'Attendance', href: `${base}/attendance` },
    { label: 'Time Off', href: `${base}/leave` },
  ]

  const isCheckedIn = Boolean(todayAttendance?.check_in && !todayAttendance?.check_out)
  const isCompletedToday = Boolean(todayAttendance?.check_in && todayAttendance?.check_out)

  const handleAttendanceToggle = () => {
    startTransition(async () => {
      await toggleCheckInOut()
      setSystrayOpen(false)
    })
  }

  const initials = fullName
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)

  const renderNotifIcon = (type: NotificationItem['type']) => {
    switch (type) {
      case 'check_in':
        return <LogIn className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
      case 'check_out':
        return <LogOut className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
      case 'leave_request':
        return <CalendarClock className="h-4 w-4 text-sky-400 shrink-0 mt-0.5" />
      case 'leave_approved':
        return <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
      case 'leave_rejected':
        return <XCircle className="h-4 w-4 text-red-400 shrink-0 mt-0.5" />
    }
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col">
      <header className="sticky top-0 z-40 h-16 border-b border-zinc-800 bg-zinc-950/90 backdrop-blur px-6 flex items-center justify-between">
        <div className="flex items-center gap-8">
          <Link href={`${base}/dashboard`} className="flex items-center gap-2 font-bold text-lg tracking-tight">
            <span className="h-7 w-7 rounded-md bg-violet-600 flex items-center justify-center text-white text-sm">D</span>
            <span>Dayflow</span>
          </Link>

          <nav className="flex items-center gap-1">
            {navLinks.map((item) => {
              const active = pathname.startsWith(item.href)
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                    active
                      ? 'bg-violet-600/20 text-violet-300 border border-violet-500/30'
                      : 'text-zinc-400 hover:text-zinc-100 hover:bg-zinc-900'
                  }`}
                >
                  {item.label}
                </Link>
              )
            })}
          </nav>
        </div>

        {/* Right Controls: Notification Bell + Check-In Dot + Avatar */}
        <div className="flex items-center gap-3 relative">
          {/* Notification Bell */}
          <div className="relative">
            <button
              onClick={() => {
                const next = !notifOpen
                setNotifOpen(next)
                setSystrayOpen(false)
                setMenuOpen(false)
                if (next && unreadCount > 0) markAllRead()
              }}
              title="Notifications"
              className="relative p-2 rounded-full text-zinc-400 hover:text-zinc-100 hover:bg-zinc-900 transition-colors"
            >
              <Bell className="h-5 w-5" />
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 h-4 min-w-4 px-1 rounded-full bg-violet-600 text-[10px] font-bold text-white flex items-center justify-center">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </button>

            {notifOpen && (
              <div className="absolute right-0 mt-2 w-80 rounded-lg border border-zinc-800 bg-zinc-900 shadow-xl z-50 overflow-hidden">
                <div className="px-4 py-2.5 border-b border-zinc-800 flex items-center justify-between">
                  <span className="text-sm font-semibold">Notifications</span>
                  <span className="text-xs text-zinc-400">
                    {role === 'HR' ? 'Attendance & Leaves' : 'Leave Updates'}
                  </span>
                </div>

                <div className="max-h-80 overflow-y-auto divide-y divide-zinc-800/70">
                  {notifications.length === 0 ? (
                    <p className="p-6 text-center text-xs text-zinc-400">
                      No notifications yet.
                    </p>
                  ) : (
                    notifications.map((n) => (
                      <Link
                        key={n.id}
                        href={n.href}
                        onClick={() => setNotifOpen(false)}
                        className="flex items-start gap-3 px-4 py-3 hover:bg-zinc-800/70 transition-colors"
                      >
                        {renderNotifIcon(n.type)}
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-medium text-zinc-100">{n.title}</p>
                          <p className="text-xs text-zinc-400 mt-0.5 line-clamp-2">{n.message}</p>
                          <p className="text-[10px] text-zinc-500 mt-1 font-mono">
                            {new Date(n.timestamp).toLocaleString('en-IN', {
                              day: '2-digit',
                              month: 'short',
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </p>
                        </div>
                      </Link>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Status Dot / Systray Trigger */}
          <div className="relative">
            <button
              onClick={() => {
                setSystrayOpen(!systrayOpen)
                setNotifOpen(false)
                setMenuOpen(false)
              }}
              title={isCheckedIn ? 'Checked In' : 'Not Checked In'}
              className="p-1.5 rounded-full hover:bg-zinc-900 transition-colors flex items-center justify-center"
            >
              <span
                className={`h-4 w-4 rounded-full block ring-2 ring-zinc-900 ${
                  isCheckedIn ? 'bg-emerald-500' : 'bg-red-500'
                }`}
              />
            </button>

            {systrayOpen && (
              <div className="absolute right-0 mt-2 w-60 rounded-lg border border-zinc-800 bg-zinc-900 shadow-xl p-4 space-y-3 z-50">
                <div className="text-xs text-zinc-400">
                  {isCheckedIn ? (
                    <p>
                      Checked in since{' '}
                      <span className="text-emerald-400 font-mono">
                        {new Date(todayAttendance!.check_in).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </p>
                  ) : isCompletedToday ? (
                    <p className="text-zinc-300">Shift completed for today.</p>
                  ) : (
                    <p>You have not checked in today.</p>
                  )}
                </div>

                {!isCompletedToday && (
                  <button
                    disabled={isPending}
                    onClick={handleAttendanceToggle}
                    className={`w-full py-2 px-3 rounded-md text-sm font-medium flex items-center justify-center gap-2 transition-colors ${
                      isCheckedIn
                        ? 'bg-red-500/20 text-red-300 border border-red-500/30 hover:bg-red-500/30'
                        : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 hover:bg-emerald-500/30'
                    }`}
                  >
                    {isPending ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <>
                        <span>{isCheckedIn ? 'Check Out' : 'Check In'}</span>
                        <ArrowRight className="h-4 w-4" />
                      </>
                    )}
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Profile Avatar Dropdown */}
          <div className="relative">
            <button
              onClick={() => {
                setMenuOpen(!menuOpen)
                setNotifOpen(false)
                setSystrayOpen(false)
              }}
              className="h-9 w-9 rounded-full overflow-hidden border border-zinc-700 bg-zinc-800 flex items-center justify-center text-xs font-semibold hover:border-violet-500 transition-colors"
            >
              {avatarUrl ? (
                <img src={avatarUrl} alt={fullName} className="h-full w-full object-cover" />
              ) : (
                initials
              )}
            </button>

            {menuOpen && (
              <div className="absolute right-0 mt-2 w-48 rounded-lg border border-zinc-800 bg-zinc-900 shadow-xl py-1 z-50">
                <div className="px-3 py-2 border-b border-zinc-800">
                  <p className="text-sm font-medium truncate">{fullName}</p>
                  <p className="text-xs text-zinc-400">{role}</p>
                </div>
                <Link
                  href="/employee/profile"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-2 px-3 py-2 text-sm text-zinc-300 hover:bg-zinc-800"
                >
                  <User className="h-4 w-4" /> My Profile
                </Link>
                <form action={logout}>
                  <button
                    type="submit"
                    className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-400 hover:bg-zinc-800 text-left"
                  >
                    <LogOut className="h-4 w-4" /> Log Out
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto p-6">{children}</main>
    </div>
  )
}