'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Search, Plane, Plus } from 'lucide-react'
import { Input } from '@/components/ui/input'

export interface EmployeeCardItem {
  id: string
  full_name: string
  employee_id: string
  job_title: string
  department: string
  avatar_url: string | null
  workStatus: 'present' | 'leave' | 'absent'
}

export function EmployeeGrid({
  employees,
  isHR,
}: {
  employees: EmployeeCardItem[]
  isHR: boolean
}) {
  const [query, setQuery] = useState('')

  const filtered = employees.filter(
    (e) =>
      e.full_name.toLowerCase().includes(query.toLowerCase()) ||
      e.job_title.toLowerCase().includes(query.toLowerCase()) ||
      e.department.toLowerCase().includes(query.toLowerCase())
  )

  return (
    <div className="space-y-6">
      {/* Action Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          {isHR && (
            <Link
              href="/signup"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-violet-600 hover:bg-violet-700 text-white text-sm font-medium transition-colors"
            >
              <Plus className="h-4 w-4" /> NEW
            </Link>
          )}
          <div className="hidden md:flex items-center gap-4 text-xs text-zinc-400 ml-2">
            <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-emerald-500" /> Present</span>
            <span className="flex items-center gap-1.5"><Plane className="h-3.5 w-3.5 text-sky-400" /> On Leave</span>
            <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-amber-400" /> Absent</span>
          </div>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="h-4 w-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <Input
            placeholder="Search employees, roles..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="pl-9 bg-zinc-900 border-zinc-800"
          />
        </div>
      </div>

      {/* 3-Column Employee Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((emp) => {
          const initials = emp.full_name
            .split(' ')
            .map((n) => n[0])
            .join('')
            .toUpperCase()
            .slice(0, 2)

          return (
            <Link
              key={emp.id}
              href={`/admin/employees/${emp.id}`}
              className="group relative rounded-xl border border-zinc-800 bg-zinc-900/60 hover:border-violet-500/50 hover:bg-zinc-900 p-5 flex items-center gap-4 transition-all"
            >
              {/* Top-Right Status Indicator */}
              <div className="absolute top-3.5 right-3.5" title={emp.workStatus.toUpperCase()}>
                {emp.workStatus === 'present' && (
                  <span className="h-3 w-3 rounded-full bg-emerald-500 block ring-4 ring-emerald-500/15" />
                )}
                {emp.workStatus === 'leave' && (
                  <Plane className="h-4 w-4 text-sky-400" />
                )}
                {emp.workStatus === 'absent' && (
                  <span className="h-3 w-3 rounded-full bg-amber-400 block ring-4 ring-amber-400/15" />
                )}
              </div>

              {/* Avatar */}
              <div className="h-14 w-14 rounded-lg overflow-hidden bg-zinc-800 border border-zinc-700 flex items-center justify-center shrink-0 text-sm font-bold text-zinc-300">
                {emp.avatar_url ? (
                  <img src={emp.avatar_url} alt={emp.full_name} className="h-full w-full object-cover" />
                ) : (
                  initials
                )}
              </div>

              {/* Info */}
              <div className="min-w-0 pr-6">
                <h3 className="font-semibold text-zinc-100 truncate group-hover:text-violet-300 transition-colors">
                  {emp.full_name}
                </h3>
                <p className="text-xs text-zinc-400 truncate">{emp.job_title}</p>
                <p className="text-[11px] text-zinc-500 mt-1 font-mono">
                  {emp.department} · {emp.employee_id}
                </p>
              </div>
            </Link>
          )
        })}
      </div>
    </div>
  )
}