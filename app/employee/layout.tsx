import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { TopbarShell, NotificationItem } from '@/components/layout/topbar-shell'

export default async function EmployeeLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('full_name, role, avatar_url')
    .eq('id', user.id)
    .single()

  const today = new Date().toISOString().split('T')[0]

  const [{ data: todayAttendance }, { data: myLeaves }] = await Promise.all([
    supabase
      .from('attendance')
      .select('check_in, check_out')
      .eq('employee_id', user.id)
      .eq('date', today)
      .maybeSingle(),
    supabase
      .from('leave_requests')
      .select('id, leave_type, start_date, end_date, status, created_at')
      .eq('employee_id', user.id)
      .in('status', ['Approved', 'Rejected'])
      .order('created_at', { ascending: false })
      .limit(15),
  ])

  const notifications: NotificationItem[] = (myLeaves || []).map((lv: any) => ({
    id: `my-leave-${lv.id}-${lv.status}`,
    type: lv.status === 'Approved' ? 'leave_approved' : 'leave_rejected',
    title: `Leave ${lv.status}`,
    message: `Your ${lv.leave_type} leave (${lv.start_date} to ${lv.end_date}) was ${lv.status.toLowerCase()}.`,
    timestamp: lv.created_at || lv.start_date,
    href: '/employee/leave',
  }))

  return (
    <TopbarShell
      role={profile?.role === 'HR' ? 'HR' : 'Employee'}
      fullName={profile?.full_name || 'Employee'}
      avatarUrl={profile?.avatar_url}
      todayAttendance={todayAttendance}
      notifications={notifications}
    >
      {children}
    </TopbarShell>
  )
}