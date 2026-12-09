import { useEffect, useState } from 'react'

/**
 * Menunda pembaruan nilai selama `delay` ms untuk mengurangi pemrosesan berlebih
 * saat pengguna mengetik di input pencarian.
 */
export function useDebounce(value, delay = 300) {
  const [debouncedValue, setDebouncedValue] = useState(value)

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedValue(value)
    }, delay)

    return () => clearTimeout(timer)
  }, [value, delay])

  return debouncedValue
}
