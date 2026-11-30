// Khmer & English date formatting utilities for traditional wedding invitations

export const KHMER_DAYS = [
  'ថ្ងៃអាទិត្យ', // 0: Sunday
  'ថ្ងៃច័ន្ទ',    // 1: Monday
  'ថ្ងៃអង្គារ',   // 2: Tuesday
  'ថ្ងៃពុធ',     // 3: Wednesday
  'ថ្ងៃព្រហស្បតិ៍', // 4: Thursday
  'ថ្ងៃសុក្រ',   // 5: Friday
  'ថ្ងៃសៅរ៍'     // 6: Saturday
]

export const KHMER_MONTHS = [
  'ខែមករា',    // 0: January
  'ខែកុម្ភៈ',   // 1: February
  'ខែមីនា',    // 2: March
  'ខែមេសា',   // 3: April
  'ខែឧសភា',   // 4: May
  'ខែមិថុនា',  // 5: June
  'ខែកក្កដា',  // 6: July
  'ខែសីហា',   // 7: August
  'ខែកញ្ញា',   // 8: September
  'ខែតុលា',   // 9: October
  'ខែវិច្ឆិកា',  // 10: November
  'ខែធ្នូ'      // 11: December
]

export const KHMER_DIGITS = ['០', '១', '២', '៣', '៤', '៥', '៦', '៧', '៨', '៩']

/**
 * Convert western arabic digits (0-9) to traditional Khmer digits (០-៩)
 */
export function toKhmerDigits(num: number | string): string {
  return String(num).replace(/\d/g, (d) => KHMER_DIGITS[parseInt(d, 10)] ?? d)
}

const CAMBODIA_TZ = 'Asia/Phnom_Penh'
const WEEKDAY_INDEX: Record<string, number> = {
  Sun: 0,
  Mon: 1,
  Tue: 2,
  Wed: 3,
  Thu: 4,
  Fri: 5,
  Sat: 6
}

function getCambodiaParts(d: Date) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: CAMBODIA_TZ,
    weekday: 'short',
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: 'numeric',
    minute: 'numeric',
    hourCycle: 'h23'
  }).formatToParts(d)

  const map: Record<string, string> = {}
  for (const p of parts) {
    if (p.type !== 'literal') map[p.type] = p.value
  }
  return {
    dayOfWeek: WEEKDAY_INDEX[map.weekday || ''] ?? d.getDay(),
    year: Number(map.year || d.getFullYear()),
    monthIndex: Number(map.month || d.getMonth() + 1) - 1,
    day: Number(map.day || d.getDate()),
    hours: Number(map.hour ?? d.getHours()) % 24,
    minutes: Number(map.minute ?? d.getMinutes())
  }
}

/**
 * Format a date string or Date object into traditional Khmer wedding style:
 * e.g. "ថ្ងៃសុក្រ ទី១៥ ខែមករា ឆ្នាំ២០២៧"
 */
export function formatKhmerDate(dateInput: string | Date | null | undefined): string {
  if (!dateInput) return 'ថ្ងៃសៅរ៍ ទី១៦ ខែមករា ឆ្នាំ២០២៧'
  const d = typeof dateInput === 'string' ? new Date(dateInput) : dateInput
  if (isNaN(d.getTime())) return 'ថ្ងៃសៅរ៍ ទី១៦ ខែមករា ឆ្នាំ២០២៧'

  const p = getCambodiaParts(d)
  const dayOfWeek = KHMER_DAYS[p.dayOfWeek]
  const dayOfMonth = toKhmerDigits(p.day)
  const month = KHMER_MONTHS[p.monthIndex]
  const year = toKhmerDigits(p.year)

  return `${dayOfWeek} ទី${dayOfMonth} ${month} ឆ្នាំ${year}`
}

/**
 * Format a date string or Date object into formal English wedding style:
 * e.g. "Friday, January 15, 2027"
 */
export function formatEnglishDate(dateInput: string | Date | null | undefined): string {
  if (!dateInput) return 'Saturday, January 16, 2027'
  const d = typeof dateInput === 'string' ? new Date(dateInput) : dateInput
  if (isNaN(d.getTime())) return 'Saturday, January 16, 2027'

  return d.toLocaleDateString('en-US', {
    timeZone: CAMBODIA_TZ,
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  })
}

/**
 * Format wedding celebration date according to active locale preference
 */
export function formatWeddingDate(dateInput: string | Date | null | undefined, isKhmer = true): string {
  return isKhmer ? formatKhmerDate(dateInput) : formatEnglishDate(dateInput)
}

/**
 * Format a date/ISO string into Khmer ceremony time
 * e.g., "វេលាម៉ោង ៥:០០ ល្ងាច"
 */
export function formatKhmerTime(dateInput: string | Date | null | undefined): string {
  if (!dateInput) return 'វេលាម៉ោង ៥:០០ ល្ងាច'
  const d = new Date(dateInput)
  if (Number.isNaN(d.getTime())) return 'វេលាម៉ោង ៥:០០ ល្ងាច'

  const { hours, minutes } = getCambodiaParts(d)
  const period = hours < 12 ? 'ព្រឹក' : hours < 17 ? 'រសៀល' : hours < 20 ? 'ល្ងាច' : 'យប់'
  const h12 = hours % 12 || 12
  const mm = String(minutes).padStart(2, '0')

  return `វេលាម៉ោង ${toKhmerDigits(h12)}:${toKhmerDigits(mm)} ${period}`
}

/**
 * Format a date/ISO string into English ceremony time
 * e.g., "at 5:00 PM"
 */
export function formatEnglishTime(dateInput: string | Date | null | undefined): string {
  if (!dateInput) return 'at 5:00 PM'
  const d = new Date(dateInput)
  if (Number.isNaN(d.getTime())) return 'at 5:00 PM'

  return 'at ' + d.toLocaleTimeString('en-US', {
    timeZone: CAMBODIA_TZ,
    hour: 'numeric',
    minute: '2-digit',
    hour12: true
  })
}
