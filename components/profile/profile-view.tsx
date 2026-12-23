'use client'

import { useState, useTransition } from 'react'
import { Pencil, Save, Check, Loader2, Plus, X } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { TECH_ROLES, calculateSalaryBreakdown } from '@/lib/salary-utils'
import { updateProfileDetails } from '@/app/actions/hrms'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'

interface ProfileViewProps {
  profile: any
  viewerRole: 'HR' | 'Employee'
  isOwnProfile: boolean
}

export function ProfileView({ profile, viewerRole, isOwnProfile }: ProfileViewProps) {
  const isTargetHR = profile.role === 'HR'

  // One HR cannot edit another HR's profile
  const canEdit = isOwnProfile || (viewerRole === 'HR' && !isTargetHR)
  // An HR's salary cannot be viewed by anyone else (only themselves)
  const showSalaryTab = isOwnProfile || (viewerRole === 'HR' && !isTargetHR)
  // Only HR can edit employee salaries; HR's own 12 LPA is fixed
  const canEditSalary = viewerRole === 'HR' && !isTargetHR

  const [activeTab, setActiveTab] = useState<'professional' | 'private' | 'salary'>('professional')
  const [roleLocked, setRoleLocked] = useState<boolean>(
    viewerRole !== 'HR' && Boolean(profile.job_title && profile.job_title !== 'Unassigned')
  )

  const [form, setForm] = useState({
    full_name: profile.full_name || '',
    job_title: isTargetHR
      ? 'HR'
      : profile.job_title && profile.job_title !== 'Unassigned'
      ? profile.job_title
      : '',
    department: isTargetHR ? 'Human Resources' : profile.department || 'Engineering',
    manager_name: profile.manager_name || 'Priya Sharma',
    location: profile.location || 'Bengaluru, India',
    mobile: profile.mobile || '',
    yearly_wage: isTargetHR ? 1200000 : Number(profile.yearly_wage || 600000),
    working_days_per_week: Number(profile.working_days_per_week || 5),
    break_time_hrs: Number(profile.break_time_hrs || 1),
    about: profile.about || '',
    what_i_love: profile.what_i_love || '',
    hobbies: profile.hobbies || '',
    skills: (profile.skills as string[]) || ['TypeScript', 'Next.js', 'PostgreSQL'],
    certifications: (profile.certifications as string[]) || ['AWS Cloud Practitioner'],
    dob: profile.dob || '',
    address: profile.address || '',
    nationality: profile.nationality || 'Indian',
    personal_email: profile.personal_email || '',
    gender: profile.gender || '',
    marital_status: profile.marital_status || '',
  })

  const [newSkill, setNewSkill] = useState('')
  const [newCert, setNewCert] = useState('')
  const [avatarUrl, setAvatarUrl] = useState<string | null>(profile.avatar_url)
  const [uploading, setUploading] = useState(false)
  const [saved, setSaved] = useState(false)
  const [isPending, startTransition] = useTransition()

  const breakdown = calculateSalaryBreakdown(Number(form.yearly_wage) || 0)
  const canEditRole = !isTargetHR && canEdit && (viewerRole === 'HR' || !roleLocked)

  const handleRoleSelect = (newTitle: string) => {
    const matched = TECH_ROLES.find((r) => r.title === newTitle)
    setForm((prev) => ({
      ...prev,
      job_title: newTitle,
      department: matched ? matched.department : prev.department,
      yearly_wage: matched ? matched.yearlyWage : prev.yearly_wage,
    }))
  }

  const addSkill = () => {
    const trimmed = newSkill.trim()
    if (!trimmed || form.skills.includes(trimmed)) return
    setForm((prev) => ({ ...prev, skills: [...prev.skills, trimmed] }))
    setNewSkill('')
  }

  const removeSkill = (skill: string) => {
    setForm((prev) => ({ ...prev, skills: prev.skills.filter((s) => s !== skill) }))
  }

  const addCert = () => {
    const trimmed = newCert.trim()
    if (!trimmed || form.certifications.includes(trimmed)) return
    setForm((prev) => ({ ...prev, certifications: [...prev.certifications, trimmed] }))
    setNewCert('')
  }

  const removeCert = (cert: string) => {
    setForm((prev) => ({ ...prev, certifications: prev.certifications.filter((c) => c !== cert) }))
  }

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    const supabase = createClient()
    const ext = file.name.split('.').pop()
    const path = `${profile.id}-${Date.now()}.${ext}`

    const { error } = await supabase.storage.from('avatars').upload(path, file, { upsert: true })
    if (!error) {
      const { data } = supabase.storage.from('avatars').getPublicUrl(path)
      setAvatarUrl(data.publicUrl)
      await updateProfileDetails(profile.id, { avatar_url: data.publicUrl })
    }
    setUploading(false)
  }

  const handleSave = () => {
    startTransition(async () => {
      const payload = {
        ...form,
        job_title: isTargetHR ? 'HR' : form.job_title || 'Unassigned',
        yearly_wage: isTargetHR ? 1200000 : form.yearly_wage,
      }
      const res = await updateProfileDetails(profile.id, payload)
      if (!res?.error) {
        if (viewerRole !== 'HR' && form.job_title) {
          setRoleLocked(true)
        }
        setSaved(true)
        setTimeout(() => setSaved(false), 2000)
      }
    })
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">{isOwnProfile ? 'My Profile' : profile.full_name}</h1>
        {canEdit && (
          <Button onClick={handleSave} disabled={isPending} className="bg-violet-600 hover:bg-violet-700 gap-2">
            {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : saved ? <Check className="h-4 w-4" /> : <Save className="h-4 w-4" />}
            {saved ? 'Saved' : 'Save Changes'}
          </Button>
        )}
      </div>

      {/* Header Card */}
      <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-6 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
        {/* Avatar with Upload */}
        <div className="md:col-span-2 flex justify-center">
          <div className="relative h-24 w-24 rounded-full overflow-hidden border-2 border-zinc-700 bg-zinc-800 flex items-center justify-center text-2xl font-bold">
            {avatarUrl ? (
              <img src={avatarUrl} alt={form.full_name} className="h-full w-full object-cover" />
            ) : (
              form.full_name.slice(0, 2).toUpperCase()
            )}
            {canEdit && (
              <label className="absolute inset-0 bg-black/50 opacity-0 hover:opacity-100 flex items-center justify-center cursor-pointer transition-opacity">
                {uploading ? <Loader2 className="h-5 w-5 animate-spin" /> : <Pencil className="h-5 w-5 text-white" />}
                <input type="file" accept="image/*" className="hidden" onChange={handleAvatarUpload} />
              </label>
            )}
          </div>
        </div>

        {/* Left Info */}
        <div className="md:col-span-5 space-y-2">
          <h2 className="text-xl font-bold">{form.full_name}</h2>
          <div>
            <label className="text-xs text-zinc-400">Job Profile / Designation</label>
            {canEditRole ? (
              <select
                value={form.job_title}
                onChange={(e) => handleRoleSelect(e.target.value)}
                className="w-full mt-1 rounded-md bg-zinc-950 border border-zinc-800 px-3 py-1.5 text-sm text-zinc-100"
              >
                <option value="" disabled>
                  Select your job profile...
                </option>
                {TECH_ROLES.map((r) => (
                  <option key={r.title} value={r.title}>
                    {r.title}
                  </option>
                ))}
              </select>
            ) : (
              <p className="text-sm text-violet-300 font-medium mt-0.5">
                {isTargetHR ? 'HR' : form.job_title || 'Unassigned'}
              </p>
            )}
          </div>
          <p className="text-sm text-zinc-400">Email: <span className="text-zinc-200">{profile.email}</span></p>
          <p className="text-sm text-zinc-400">Mobile: <span className="text-zinc-200">{form.mobile}</span></p>
        </div>

        {/* Right Meta */}
        <div className="md:col-span-5 space-y-2 text-sm border-t md:border-t-0 md:border-l border-zinc-800 pt-4 md:pt-0 md:pl-6">
          <div className="flex justify-between"><span className="text-zinc-400">Company</span><span>Dayflow Technologies</span></div>
          <div className="flex justify-between"><span className="text-zinc-400">Department</span><span>{form.department}</span></div>
          <div className="flex justify-between"><span className="text-zinc-400">Manager</span><span>{form.manager_name}</span></div>
          <div className="flex justify-between"><span className="text-zinc-400">Location</span><span>{form.location}</span></div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-zinc-800">
        {(['professional', 'private', ...(showSalaryTab ? ['salary'] : [])] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab as any)}
            className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${
              activeTab === tab
                ? 'border-violet-500 text-violet-300'
                : 'border-transparent text-zinc-400 hover:text-zinc-200'
            }`}
          >
            {tab === 'professional' ? 'Professional Info' : tab === 'private' ? 'Private Info' : 'Salary Info'}
          </button>
        ))}
      </div>

      {/* TAB 1: PROFESSIONAL INFO */}
      {activeTab === 'professional' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-2 space-y-4 rounded-xl border border-zinc-800 bg-zinc-900/50 p-5">
            <div>
              <label className="text-sm font-semibold text-zinc-200">About</label>
              <textarea
                disabled={!canEdit}
                value={form.about}
                onChange={(e) => setForm({ ...form, about: e.target.value })}
                rows={3}
                className="w-full mt-1.5 rounded-md bg-zinc-950 border border-zinc-800 p-2.5 text-sm text-zinc-200"
              />
            </div>
            <div>
              <label className="text-sm font-semibold text-zinc-200">What I love about my job</label>
              <textarea
                disabled={!canEdit}
                value={form.what_i_love}
                onChange={(e) => setForm({ ...form, what_i_love: e.target.value })}
                rows={2}
                className="w-full mt-1.5 rounded-md bg-zinc-950 border border-zinc-800 p-2.5 text-sm text-zinc-200"
              />
            </div>
            <div>
              <label className="text-sm font-semibold text-zinc-200">My interests and hobbies</label>
              <textarea
                disabled={!canEdit}
                value={form.hobbies}
                onChange={(e) => setForm({ ...form, hobbies: e.target.value })}
                rows={2}
                className="w-full mt-1.5 rounded-md bg-zinc-950 border border-zinc-800 p-2.5 text-sm text-zinc-200"
              />
            </div>
          </div>

          <div className="space-y-4">
            {/* Editable Skills */}
            <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-5 space-y-3">
              <h3 className="text-sm font-semibold">Skills</h3>
              <div className="flex flex-wrap gap-2">
                {form.skills.map((s) => (
                  <span
                    key={s}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs bg-violet-500/15 text-violet-300 border border-violet-500/30"
                  >
                    {s}
                    {canEdit && (
                      <button
                        type="button"
                        onClick={() => removeSkill(s)}
                        className="hover:text-red-400 transition-colors"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    )}
                  </span>
                ))}
              </div>
              {canEdit && (
                <div className="flex gap-2 pt-1">
                  <Input
                    value={newSkill}
                    onChange={(e) => setNewSkill(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault()
                        addSkill()
                      }
                    }}
                    placeholder="Add skill..."
                    className="h-8 text-xs bg-zinc-950 border-zinc-800"
                  />
                  <Button type="button" size="sm" variant="outline" onClick={addSkill} className="h-8 px-2.5">
                    <Plus className="h-3.5 w-3.5" />
                  </Button>
                </div>
              )}
            </div>

            {/* Editable Certifications */}
            <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-5 space-y-3">
              <h3 className="text-sm font-semibold">Certifications</h3>
              <ul className="space-y-2 text-sm text-zinc-300">
                {form.certifications.map((c) => (
                  <li key={c} className="flex items-center justify-between gap-2">
                    <span className="truncate">• {c}</span>
                    {canEdit && (
                      <button
                        type="button"
                        onClick={() => removeCert(c)}
                        className="text-zinc-500 hover:text-red-400 transition-colors shrink-0"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </li>
                ))}
              </ul>
              {canEdit && (
                <div className="flex gap-2 pt-1">
                  <Input
                    value={newCert}
                    onChange={(e) => setNewCert(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault()
                        addCert()
                      }
                    }}
                    placeholder="Add certification..."
                    className="h-8 text-xs bg-zinc-950 border-zinc-800"
                  />
                  <Button type="button" size="sm" variant="outline" onClick={addCert} className="h-8 px-2.5">
                    <Plus className="h-3.5 w-3.5" />
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: PRIVATE INFO & BANK DETAILS */}
      {activeTab === 'private' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 rounded-xl border border-zinc-800 bg-zinc-900/50 p-6">
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-violet-300 uppercase tracking-wider mb-3">Personal Information</h3>
            {[
              ['Date of Birth', 'dob'],
              ['Residing Address', 'address'],
              ['Nationality', 'nationality'],
              ['Personal Email', 'personal_email'],
              ['Gender', 'gender'],
              ['Marital Status', 'marital_status'],
            ].map(([label, key]) => (
              <div key={key} className="grid grid-cols-3 items-center gap-2 text-sm">
                <span className="text-zinc-400">{label}</span>
                <Input
                  disabled={!canEdit}
                  value={(form as any)[key]}
                  onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                  className="col-span-2 h-8 bg-zinc-950 border-zinc-800"
                />
              </div>
            ))}
            <div className="grid grid-cols-3 items-center gap-2 text-sm">
              <span className="text-zinc-400">Date of Joining</span>
              <span className="col-span-2 font-mono text-zinc-200">{profile.date_of_joining}</span>
            </div>
          </div>

          <div className="space-y-3 md:border-l md:border-zinc-800 md:pl-6">
            <h3 className="text-sm font-semibold text-violet-300 uppercase tracking-wider mb-3">Bank Details (Auto-Generated)</h3>
            {[
              ['Account Number', profile.bank_account_no],
              ['Bank Name', profile.bank_name],
              ['IFSC Code', profile.ifsc_code],
              ['PAN No', profile.pan_no],
              ['UAN No', profile.uan_no],
              ['Emp Code', profile.employee_id],
            ].map(([label, val]) => (
              <div key={label} className="flex justify-between py-1.5 border-b border-zinc-800/60 text-sm">
                <span className="text-zinc-400">{label}</span>
                <span className="font-mono text-zinc-100">{val || '—'}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: SALARY INFO */}
      {activeTab === 'salary' && showSalaryTab && (
        <div className="space-y-6 rounded-xl border border-zinc-800 bg-zinc-900/50 p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-6 border-b border-zinc-800">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-zinc-400">Monthly Wage</span>
                <span className="text-xl font-bold font-mono text-emerald-400">
                  ₹{breakdown.monthlyWage.toLocaleString('en-IN')} / mo
                </span>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span className="text-sm text-zinc-400">Yearly Wage (CTC)</span>
                {canEditSalary ? (
                  <Input
                    type="number"
                    step={50000}
                    value={form.yearly_wage}
                    onChange={(e) => setForm({ ...form, yearly_wage: Number(e.target.value) })}
                    className="w-40 h-9 bg-zinc-950 border-zinc-700 font-mono text-right"
                  />
                ) : (
                  <span className="text-lg font-mono">₹{breakdown.yearlyWage.toLocaleString('en-IN')} / yr</span>
                )}
              </div>
            </div>

            <div className="space-y-3 md:border-l md:border-zinc-800 md:pl-6 text-sm">
              <div className="flex justify-between">
                <span className="text-zinc-400">Working days / week</span>
                <span className="font-mono">{form.working_days_per_week} days</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-400">Break Time</span>
                <span className="font-mono">{form.break_time_hrs} hr/day</span>
              </div>
              <div className="flex justify-between pt-2 border-t border-zinc-800">
                <span className="text-zinc-300 font-medium">Est. Net In-Hand</span>
                <span className="font-mono font-bold text-violet-300">
                  ₹{breakdown.netInHand.toLocaleString('en-IN')} / mo
                </span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-violet-300 uppercase">Salary Components</h3>
              {[
                ['Basic Salary', breakdown.basicSalary, '50.00%'],
                ['House Rent Allowance (HRA)', breakdown.hra, '50.00% of Basic'],
                ['Standard Allowance', breakdown.standardAllowance, 'Fixed'],
                ['Performance Bonus', breakdown.performanceBonus, '8.33% of Basic'],
                ['Leave Travel Allowance (LTA)', breakdown.lta, '8.33% of Basic'],
                ['Fixed Allowance', breakdown.fixedAllowance, 'Remainder'],
              ].map(([name, amt, pct]) => (
                <div key={name as string} className="flex justify-between items-center py-1.5 border-b border-zinc-800/60 text-sm">
                  <div>
                    <p className="text-zinc-200">{name}</p>
                    <p className="text-xs text-zinc-500">{pct}</p>
                  </div>
                  <span className="font-mono">₹{(amt as number).toLocaleString('en-IN')}</span>
                </div>
              ))}
            </div>

            <div className="space-y-6">
              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-violet-300 uppercase">Provident Fund (PF) Contribution</h3>
                <div className="flex justify-between py-1.5 border-b border-zinc-800/60 text-sm">
                  <span className="text-zinc-300">Employee PF (12% of Basic)</span>
                  <span className="font-mono">₹{breakdown.pfEmployee.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-zinc-800/60 text-sm">
                  <span className="text-zinc-300">Employer PF (12% of Basic)</span>
                  <span className="font-mono">₹{breakdown.pfEmployer.toLocaleString('en-IN')}</span>
                </div>
              </div>

              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-violet-300 uppercase">Tax Deductions</h3>
                <div className="flex justify-between py-1.5 border-b border-zinc-800/60 text-sm">
                  <span className="text-zinc-300">Professional Tax</span>
                  <span className="font-mono">₹{breakdown.professionalTax.toLocaleString('en-IN')} / mo</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}