import { createClient } from '@/lib/supabase/server'
import { EmployeeGrid, EmployeeCardItem } from '@/components/employees/employee-grid'

export default async function AdminDashboard() {
  const supabase = await createClient()
  const today = new Date().toISOString().split('T')[0]

  const [{ data: profiles }, { data: attendance }, { data: leaves }] = await Promise.all([
    supabase.from('profiles').select('id, full_name, employee_id, job_title, department, avatar_url').order('full_name'),
    supabase.from('attendance').select('employee_id').eq('date', today),
    supabase.from('leave_requests').select('employee_id').eq('status', 'Approved').lte('start_date', today).gte('end_date', today),
  ])

  const presentIds = new Set((attendance || []).map((a) => a.employee_id))
  const leaveIds = new Set((leaves || []).map((l) => l.employee_id))

  const items: EmployeeCardItem[] = (profiles || []).map((p) => ({
    ...p,
    job_title: p.job_title || 'Unassigned',
    department: p.department || 'Engineering',
    workStatus: presentIds.has(p.id) ? 'present' : leaveIds.has(p.id) ? 'leave' : 'absent',
  }))

  return <EmployeeGrid employees={items} isHR={true} />
}