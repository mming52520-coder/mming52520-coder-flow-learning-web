import dayjs from 'dayjs'

export function today(): string {
  return dayjs().format('YYYY-MM-DD')
}

export function formatDate(date: string | Date): string {
  return dayjs(date).format('YYYY-MM-DD')
}

export function getWeekStart(date: string | Date): string {
  const value = dayjs(date)
  const day = value.day()
  return value.subtract(day === 0 ? 6 : day - 1, 'day').format('YYYY-MM-DD')
}

export function getWeekEnd(date: string | Date): string {
  return dayjs(getWeekStart(date)).add(6, 'day').format('YYYY-MM-DD')
}

export function diffDays(startDate: string, endDate: string): number {
  return dayjs(endDate).startOf('day').diff(dayjs(startDate).startOf('day'), 'day')
}

export function isSameDay(dateA: string, dateB: string): boolean {
  return dayjs(dateA).isSame(dayjs(dateB), 'day')
}

export function getLastNDays(n: number): string[] {
  return Array.from({ length: n }, (_, index) =>
    dayjs().subtract(n - 1 - index, 'day').format('YYYY-MM-DD'),
  )
}
