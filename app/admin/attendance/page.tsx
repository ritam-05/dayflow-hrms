import { createClient } from '@/lib/supabase/server'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'

function calcHours(checkIn: string, checkOut: string | null) {
  if (!checkOut) return { work: '--', extra: '--' }
  const diffMs = new Date(checkOut).getTime() - new Date(checkIn).getTime()
  const totalMins = Math.max(0, Math.floor(diffMs / 60000))
  const hrs = Math.floor(totalMins / 60)
  const mins = totalMins % 60
  const extraMins = Math.max(0, totalMins - 480) // > 8 hrs
  const exH = Math.floor(extraMins / 60)
  const exM = extraMins % 60
  return {
    work: `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}`,
    extra: `${String(exH).padStart(2, '0')}:${String(exM).padStart(2, '0')}`,
  }
}

export default async function AdminAttendancePage() {
  const supabase = await createClient()
  const today = new Date().toISOString().split('T')[0]

  const { data: records } = await supabase
    .from('attendance')
    .select('*, profiles(full_name, employee_id)')
    .eq('date', today)
    .order('check_in', { ascending: true })

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Attendance</h1>
          <p className="text-sm text-zinc-400">
            {new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' })}
          </p>
        </div>
      </div>

      <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="border-zinc-800">
              <TableHead>Employee</TableHead>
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
                  No attendance records for today.
                </TableCell>
              </TableRow>
            ) : (
              records.map((rec: any) => {
                const { work, extra } = calcHours(rec.check_in, rec.check_out)
                return (
                  <TableRow key={rec.id} className="border-zinc-800">
                    <TableCell className="font-medium">{rec.profiles?.full_name}</TableCell>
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