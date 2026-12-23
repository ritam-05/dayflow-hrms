import { redirect, notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { ProfileView } from '@/components/profile/profile-view'

export default async function EmployeeDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const [{ data: viewer }, { data: target }] = await Promise.all([
    supabase.from('profiles').select('role').eq('id', user.id).single(),
    supabase.from('profiles').select('*').eq('id', id).single(),
  ])

  if (!target) notFound()

  return (
    <ProfileView
      profile={target}
      viewerRole={viewer?.role === 'HR' ? 'HR' : 'Employee'}
      isOwnProfile={user.id === target.id}
    />
  )
}