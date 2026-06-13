export interface DebouncedFunction<T extends (...args: never[]) => void> {
  (...args: Parameters<T>): void
  cancel: () => void
}

export function debounce<T extends (...args: never[]) => void>(fn: T, delay = 500): DebouncedFunction<T> {
  let timer: number | undefined

  const debounced = (...args: Parameters<T>) => {
    window.clearTimeout(timer)
    timer = window.setTimeout(() => fn(...args), delay)
  }

  debounced.cancel = () => {
    window.clearTimeout(timer)
  }

  return debounced
}
