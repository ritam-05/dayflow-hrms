import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { TopbarShell, NotificationItem } from '@/components/layout/topbar-shell'

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('full_name, role, avatar_url')
    .eq('id', user.id)
    .single()

  if (profile?.role !== 'HR') redirect('/employee/dashboard')

  const today = new Date().toISOString().split('T')[0]

  const [{ data: todayAttendance }, { data: recentAttendance }, { data: recentLeaves }] =
    await Promise.all([
      supabase
        .from('attendance')
        .select('check_in, check_out')
        .eq('employee_id', user.id)
        .eq('date', today)
        .maybeSingle(),
      supabase
        .from('attendance')
        .select('id, check_in, check_out, profiles(full_name)')
        .order('check_in', { ascending: false })
        .limit(10),
      supabase
        .from('leave_requests')
        .select('id, leave_type, start_date, end_date, status, created_at, profiles(full_name)')
        .order('created_at', { ascending: false })
        .limit(10),
    ])

  const notifications: NotificationItem[] = []

  for (const att of (recentAttendance as any[]) || []) {
    const name = att.profiles?.full_name || 'An employee'
    if (att.check_in) {
      notifications.push({
        id: `in-${att.id}`,
        type: 'check_in',
        title: `${name} checked in`,
        message: 'Marked present for the day.',
        timestamp: att.check_in,
        href: '/admin/attendance',
      })
    }
    if (att.check_out) {
      notifications.push({
        id: `out-${att.id}`,
        type: 'check_out',
        title: `${name} checked out`,
        message: 'Completed shift for the day.',
        timestamp: att.check_out,
        href: '/admin/attendance',
      })
    }
  }

  for (const lv of (recentLeaves as any[]) || []) {
    const name = lv.profiles?.full_name || 'An employee'
    notifications.push({
      id: `leave-${lv.id}`,
      type: 'leave_request',
      title: `Leave Request: ${name}`,
      message: `${lv.leave_type} leave (${lv.start_date} to ${lv.end_date}) — ${lv.status}`,
      timestamp: lv.created_at || lv.start_date,
      href: '/admin/leave',
    })
  }

  notifications.sort(
    (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  )

  return (
    <TopbarShell
      role="HR"
      fullName={profile.full_name || 'HR Admin'}
      avatarUrl={profile.avatar_url}
      todayAttendance={todayAttendance}
      notifications={notifications.slice(0, 15)}
    >
      {children}
    </TopbarShell>
  )
}