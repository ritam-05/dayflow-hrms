import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { TopbarShell } from '@/components/layout/topbar-shell'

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
  const { data: todayAttendance } = await supabase
    .from('attendance')
    .select('check_in, check_out')
    .eq('employee_id', user.id)
    .eq('date', today)
    .maybeSingle()

  return (
    <TopbarShell
      role={profile?.role === 'HR' ? 'HR' : 'Employee'}
      fullName={profile?.full_name || 'Employee'}
      avatarUrl={profile?.avatar_url}
      todayAttendance={todayAttendance}
    >
      {children}
    </TopbarShell>
  )
}