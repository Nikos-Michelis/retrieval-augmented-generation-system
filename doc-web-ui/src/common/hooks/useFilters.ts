import { useSearchParams } from 'react-router'

/**
 * One value kept in the URL. The default is not written.
 * A change also removes the parameter `resets`, such as the page of a list that the filter shortens.
 */
export function useUrlValue(name: string, defaultValue: string, resets?: string): [string, (value: string) => void] {
  const [params, setParams] = useSearchParams()

  function setValue(next: string): void {
    setParams(
      (current) => {
        const updated = new URLSearchParams(current)
        if (next === defaultValue) updated.delete(name)
        else updated.set(name, next)
        if (resets) updated.delete(resets)
        return updated
      },
      { replace: true, preventScrollReset: true },
    )
  }

  return [params.get(name) ?? defaultValue, setValue]
}

/** A filter with fixed options. An unknown or missing value reads as the first one. */
export function useFilters<T extends string>(
  name: string,
  options: readonly [T, ...T[]],
  resets?: string,
): [T, (value: T) => void] {
  const [value, setValue] = useUrlValue(name, options[0], resets)
  return [options.find((option) => option === value) ?? options[0], setValue]
}
