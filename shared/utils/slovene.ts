/**
 * Slovenian counts four ways: 1 dan, 2 dneva, 3–4 dnevi, 5+ dni. The last two
 * digits decide, so 101 reads like 1 and 12 like any larger number.
 */
export function plural(count: number, one: string, two: string, few: string, many: string) {
  const rest = Math.abs(count) % 100
  if (!Number.isInteger(count)) {
    return few
  }
  if (rest === 1) {
    return one
  }
  if (rest === 2) {
    return two
  }
  return rest === 3 || rest === 4 ? few : many
}

/** A number with a fixed count of decimals and the Slovenian decimal comma: 84,2. */
export function decimal(value: number, digits: number) {
  return value.toLocaleString('sl-SI', { minimumFractionDigits: digits, maximumFractionDigits: digits })
}

/** How the values stored in the database and sent to the API read on screen. */
const LABELS: Record<string, string> = {
  // Priorities
  critical: 'nujno',
  high: 'visoko',
  medium: 'srednje',
  low: 'nizko',
  scheduled: 'na urniku',
  indoor: 'notri',
  outdoor: 'zunaj',
  delegated: 'predano',
  backlog: 'za pozneje',
  done: 'opravljeno',
  // Shopping
  short: 'kratkoročno',
  long: 'dolgoročno',
  // Calendar
  focus: 'fokus',
  meeting: 'sestanek',
  travel: 'potovanje',
  admin: 'administracija',
  // Milestones and habits
  planned: 'načrtovano',
  active: 'aktivno',
  completed: 'opravljeno',
  draft: 'osnutek',
  archived: 'arhivirano',
  open: 'odprto',
  // Investments and accounts
  income: 'prihodek',
  expense: 'odhodek',
  stock: 'delnica',
  etf: 'ETF',
  option: 'opcija',
  call: 'nakupna',
  put: 'prodajna',
  checking: 'tekoči račun',
  savings: 'varčevalni račun',
  investment: 'naložbeni račun',
  credit: 'kreditna kartica',
  cash: 'gotovina',
  // Courses
  beginner: 'začetna',
  intermediate: 'osnove znane',
  advanced: 'napredna',
  // Calculator
  beginning: 'začetku',
  end: 'koncu',
  month: 'meseca',
  year: 'leta'
}

/** The Slovenian word for a stored value; anything unknown is shown as it is. */
export function enumLabel(value: string | null | undefined) {
  return value ? LABELS[value] || value : ''
}
