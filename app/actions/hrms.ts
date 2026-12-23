'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { TECH_ROLES } from '@/lib/salary-utils'

export async function toggleCheckInOut() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Not authenticated' }

  const today = new Date().toISOString().split('T')[0]

  const { data: existing } = await supabase
    .from('attendance')
    .select('*')
    .eq('employee_id', user.id)
    .eq('date', today)
    .maybeSingle()

  if (!existing) {
    const { error } = await supabase.from('attendance').insert({
      employee_id: user.id,
      date: today,
      check_in: new Date().toISOString(),
      status: 'Present',
    })
    if (error) return { error: error.message }
  } else if (!existing.check_out) {
    const { error } = await supabase
      .from('attendance')
      .update({ check_out: new Date().toISOString() })
      .eq('id', existing.id)
    if (error) return { error: error.message }
  }

  revalidatePath('/', 'layout')
  return { success: true }
}

export async function updateProfileDetails(targetUserId: string, payload: Record<string, any>) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Not authenticated' }

  // If job_title changed and yearly_wage wasn't explicitly overridden by HR, sync CTC from TECH_ROLES
  if (payload.job_title && payload.yearly_wage === undefined) {
    const matched = TECH_ROLES.find((r) => r.title === payload.job_title)
    if (matched) {
      payload.yearly_wage = matched.yearlyWage
      payload.department = matched.department
    }
  }

  const { error } = await supabase
    .from('profiles')
    .update(payload)
    .eq('id', targetUserId)

  if (error) return { error: error.message }

  revalidatePath('/', 'layout')
  return { success: true }
}