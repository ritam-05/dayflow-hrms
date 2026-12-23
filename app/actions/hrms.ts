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

  const [{ data: viewer }, { data: target }] = await Promise.all([
    supabase.from('profiles').select('role').eq('id', user.id).single(),
    supabase.from('profiles').select('job_title').eq('id', targetUserId).single(),
  ])

  const isHR = viewer?.role === 'HR'
  const updateData = { ...payload }

  // Employees can only set job_title once (when it is 'Unassigned' or empty)
  if (!isHR) {
    const alreadySet = Boolean(target?.job_title && target.job_title !== 'Unassigned')
    if (alreadySet) {
      delete updateData.job_title
      delete updateData.department
      delete updateData.yearly_wage
    } else if (updateData.job_title && updateData.job_title !== 'Unassigned') {
      const matched = TECH_ROLES.find((r) => r.title === updateData.job_title)
      if (matched) {
        updateData.yearly_wage = matched.yearlyWage
        updateData.department = matched.department
      }
    }
  } else if (updateData.job_title && updateData.yearly_wage === undefined) {
    // HR changing role without an explicit custom CTC override
    const matched = TECH_ROLES.find((r) => r.title === updateData.job_title)
    if (matched) {
      updateData.yearly_wage = matched.yearlyWage
      updateData.department = matched.department
    }
  }

  const { error } = await supabase
    .from('profiles')
    .update(updateData)
    .eq('id', targetUserId)

  if (error) return { error: error.message }

  revalidatePath('/', 'layout')
  return { success: true }
}