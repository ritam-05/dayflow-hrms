import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'

function calcHours(checkIn: string, checkOut: string | null) {
  if (!checkOut) return { work: '--', extra: '--' }
  const diffMs = new Date(checkOut).getTime() - new Date(checkIn).getTime()
  const totalMins = Math.max(0, Math.floor(diffMs / 60000))
  const hrs = Math.floor(totalMins / 60)
  const mins = totalMins % 60
  const extraMins = Math.max(0, totalMins - 480)
  return {
    work: `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}`,
    extra: `${String(Math.floor(extraMins / 60)).padStart(2, '0')}:${String(extraMins % 60).padStart(2, '0')}`,
  }
}

export default async function EmployeeAttendancePage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const [{ data: records }, { count: leavesCount }] = await Promise.all([
    supabase.from('attendance').select('*').eq('employee_id', user.id).order('date', { ascending: false }),
    supabase.from('leave_requests').select('*', { count: 'exact', head: true }).eq('employee_id', user.id).eq('status', 'Approved'),
  ])

  const presentDays = records?.length || 0
  const totalWorkingDays = 22

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">My Attendance</h1>
          <p className="text-sm text-zinc-400">
            {new Date().toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}
          </p>
        </div>

        {/* 3 Summary Badges from Wireframe */}
        <div className="flex flex-wrap gap-3">
          <div className="px-4 py-2 rounded-lg border border-zinc-800 bg-zinc-900/70 text-center">
            <p className="text-xs text-zinc-400">Days Present</p>
            <p className="text-lg font-bold text-emerald-400">{presentDays}</p>
          </div>
          <div className="px-4 py-2 rounded-lg border border-zinc-800 bg-zinc-900/70 text-center">
            <p className="text-xs text-zinc-400">Leaves Taken</p>
            <p className="text-lg font-bold text-sky-400">{leavesCount || 0}</p>
          </div>
          <div className="px-4 py-2 rounded-lg border border-zinc-800 bg-zinc-900/70 text-center">
            <p className="text-xs text-zinc-400">Total Working Days</p>
            <p className="text-lg font-bold text-zinc-100">{totalWorkingDays}</p>
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="border-zinc-800">
              <TableHead>Date</TableHead>
              <TableHead>Check In</TableHead>
              <TableHead>Check Out</TableHead>
              <TableHead>Work Hours</TableHead>
              <TableHead>Extra Hours</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {!records?.length ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-8 text-zinc-400">
                  No attendance logs yet. Use the topbar dot to Check In.
                </TableCell>
              </TableRow>
            ) : (
              records.map((rec: any) => {
                const { work, extra } = calcHours(rec.check_in, rec.check_out)
                return (
                  <TableRow key={rec.id} className="border-zinc-800">
                    <TableCell className="font-mono text-sm">{rec.date}</TableCell>
                    <TableCell className="font-mono text-sm">
                      {new Date(rec.check_in).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </TableCell>
                    <TableCell className="font-mono text-sm">
                      {rec.check_out
                        ? new Date(rec.check_out).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                        : '--'}
                    </TableCell>
                    <TableCell className="font-mono text-sm">{work}</TableCell>
                    <TableCell className="font-mono text-sm text-emerald-400">{extra}</TableCell>
                  </TableRow>
                )
              })
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}