export interface TechRole {
  title: string
  department: string
  yearlyWage: number // in INR
  lpaLabel: string
}

export const TECH_ROLES: TechRole[] = [
  { title: 'SWE Intern', department: 'Engineering', yearlyWage: 400000, lpaLabel: '4 LPA' },
  { title: 'Graduate Engineer Trainee (SWE)', department: 'Engineering', yearlyWage: 600000, lpaLabel: '6 LPA' },
  { title: 'Junior AI Engineer', department: 'AI & ML', yearlyWage: 800000, lpaLabel: '8 LPA' },
  { title: 'Data Engineer', department: 'Data Platform', yearlyWage: 800000, lpaLabel: '8 LPA' },
  { title: 'Full-Stack Developer', department: 'Product Engineering', yearlyWage: 900000, lpaLabel: '9 LPA' },
  { title: 'DevOps Engineer', department: 'Infrastructure', yearlyWage: 900000, lpaLabel: '9 LPA' },
  { title: 'Backend Systems Engineer', department: 'Core Systems', yearlyWage: 1000000, lpaLabel: '10 LPA' },
]

export interface SalaryBreakdown {
  yearlyWage: number
  monthlyWage: number
  basicSalary: number
  hra: number
  standardAllowance: number
  performanceBonus: number
  lta: number
  fixedAllowance: number
  pfEmployee: number
  pfEmployer: number
  professionalTax: number
  netInHand: number
}

export function calculateSalaryBreakdown(yearlyWage: number): SalaryBreakdown {
  const monthlyWage = yearlyWage / 12
  const basicSalary = +(monthlyWage * 0.50).toFixed(2) // 50% of monthly wage
  const hra = +(basicSalary * 0.50).toFixed(2) // 50% of basic
  const standardAllowance = yearlyWage >= 600000 ? 4167.0 : 2500.0 // Fixed standard allowance
  const performanceBonus = +(basicSalary * 0.0833).toFixed(2) // 8.33% of basic
  const lta = +(basicSalary * 0.0833).toFixed(2) // 8.33% of basic

  const allocated = basicSalary + hra + standardAllowance + performanceBonus + lta
  const fixedAllowance = +Math.max(0, monthlyWage - allocated).toFixed(2)

  const pfEmployee = +(basicSalary * 0.12).toFixed(2) // 12% of basic
  const pfEmployer = +(basicSalary * 0.12).toFixed(2) // 12% of basic
  const professionalTax = 200.0

  const netInHand = +(monthlyWage - pfEmployee - professionalTax).toFixed(2)

  return {
    yearlyWage,
    monthlyWage: +monthlyWage.toFixed(2),
    basicSalary,
    hra,
    standardAllowance,
    performanceBonus,
    lta,
    fixedAllowance,
    pfEmployee,
    pfEmployer,
    professionalTax,
    netInHand,
  }
}

export function generateRandomBankDetails() {
  const banks = [
    { name: 'HDFC Bank', prefix: 'HDFC000' },
    { name: 'ICICI Bank', prefix: 'ICIC000' },
    { name: 'State Bank of India', prefix: 'SBIN000' },
    { name: 'Axis Bank', prefix: 'UTIB000' },
    { name: 'Kotak Mahindra Bank', prefix: 'KKBK000' },
  ]
  const bank = banks[Math.floor(Math.random() * banks.length)]
  const accNo = Array.from({ length: 12 }, () => Math.floor(Math.random() * 10)).join('')
  const ifsc = `${bank.prefix}${Math.floor(1000 + Math.random() * 9000)}`
  const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
  const randLetters = (n: number) =>
    Array.from({ length: n }, () => letters[Math.floor(Math.random() * letters.length)]).join('')
  const pan = `${randLetters(5)}${Math.floor(1000 + Math.random() * 9000)}${randLetters(1)}`
  const uan = `10${Array.from({ length: 10 }, () => Math.floor(Math.random() * 10)).join('')}`

  return {
    bank_account_no: accNo,
    bank_name: bank.name,
    ifsc_code: ifsc,
    pan_no: pan,
    uan_no: uan,
  }
}