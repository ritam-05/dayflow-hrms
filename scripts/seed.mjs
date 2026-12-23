import { createClient } from '@supabase/supabase-js'
import dotenv from 'dotenv'

dotenv.config({ path: '.env.local' })

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
)

const banks = [
  { name: 'HDFC Bank', prefix: 'HDFC000' },
  { name: 'ICICI Bank', prefix: 'ICIC000' },
  { name: 'State Bank of India', prefix: 'SBIN000' },
  { name: 'Axis Bank', prefix: 'UTIB000' },
]

function randomBank() {
  const b = banks[Math.floor(Math.random() * banks.length)]
  return {
    bank_account_no: Array.from({ length: 12 }, () => Math.floor(Math.random() * 10)).join(''),
    bank_name: b.name,
    ifsc_code: `${b.prefix}${Math.floor(1000 + Math.random() * 9000)}`,
    pan_no: `ABCDE${Math.floor(1000 + Math.random() * 9000)}F`,
    uan_no: `10${Array.from({ length: 10 }, () => Math.floor(Math.random() * 10)).join('')}`,
  }
}

const USERS = [
  // 2 HR Accounts (You can also sign up more via UI)
  { email: 'priya.hr@dayflow.in', password: 'password123', full_name: 'Priya Sharma', employee_id: 'DFHR001', role: 'HR', job_title: 'HR Manager', department: 'Human Resources', yearly_wage: 1000000 },
  { email: 'vikram.hr@dayflow.in', password: 'password123', full_name: 'Vikram Deshmukh', employee_id: 'DFHR002', role: 'HR', job_title: 'Talent Operations Lead', department: 'Human Resources', yearly_wage: 900000 },

  // 7 Indian Tech Employees
  { email: 'aarav@dayflow.in', password: 'password123', full_name: 'Aarav Patel', employee_id: 'DFEMP001', role: 'Employee', job_title: 'Graduate Engineer Trainee (SWE)', department: 'Engineering', yearly_wage: 600000, status: 'present' },
  { email: 'ananya@dayflow.in', password: 'password123', full_name: 'Ananya Iyer', employee_id: 'DFEMP002', role: 'Employee', job_title: 'Junior AI Engineer', department: 'AI & ML', yearly_wage: 800000, status: 'present' },
  { email: 'rohan@dayflow.in', password: 'password123', full_name: 'Rohan Kulkarni', employee_id: 'DFEMP003', role: 'Employee', job_title: 'Full-Stack Developer', department: 'Product Engineering', yearly_wage: 900000, status: 'leave' },
  { email: 'sneha@dayflow.in', password: 'password123', full_name: 'Sneha Reddy', employee_id: 'DFEMP004', role: 'Employee', job_title: 'Backend Systems Engineer', department: 'Core Systems', yearly_wage: 1000000, status: 'present' },
  { email: 'kabir@dayflow.in', password: 'password123', full_name: 'Kabir Verma', employee_id: 'DFEMP005', role: 'Employee', job_title: 'Data Engineer', department: 'Data Platform', yearly_wage: 800000, status: 'absent' },
  { email: 'meera@dayflow.in', password: 'password123', full_name: 'Meera Nair', employee_id: 'DFEMP006', role: 'Employee', job_title: 'DevOps Engineer', department: 'Infrastructure', yearly_wage: 900000, status: 'present' },
  { email: 'arjun@dayflow.in', password: 'password123', full_name: 'Arjun Sengupta', employee_id: 'DFEMP007', role: 'Employee', job_title: 'SWE Intern', department: 'Engineering', yearly_wage: 400000, status: 'absent' },
]

async function seed() {
  const today = new Date().toISOString().split('T')[0]
  const checkInTime = new Date()
  checkInTime.setHours(10, 0, 0, 0)

  for (const u of USERS) {
    const { data, error } = await supabase.auth.admin.createUser({
      email: u.email,
      password: u.password,
      email_confirm: true,
    })

    if (error) {
      console.error(`Failed ${u.email}:`, error.message)
      continue
    }

    const userId = data.user.id
    const bank = randomBank()

    await supabase.from('profiles').insert({
      id: userId,
      employee_id: u.employee_id,
      full_name: u.full_name,
      email: u.email,
      personal_email: u.email.replace('@dayflow.in', '@gmail.com'),
      role: u.role,
      job_title: u.job_title,
      department: u.department,
      yearly_wage: u.yearly_wage,
      employment_status: 'Active',
      ...bank,
    })

    // Seed today's status for visual indicators
    if (u.status === 'present') {
      await supabase.from('attendance').insert({
        employee_id: userId,
        date: today,
        check_in: checkInTime.toISOString(),
        status: 'Present',
      })
    } else if (u.status === 'leave') {
      await supabase.from('leave_requests').insert({
        employee_id: userId,
        leave_type: 'Paid',
        start_date: today,
        end_date: today,
        reason: 'Family function',
        status: 'Approved',
      })
    }

    console.log(`Seeded: ${u.full_name} (${u.role} - ${u.job_title})`)
  }
  console.log('Done! All passwords are: password123')
}

seed()