import { useDeferredValue } from 'react'
import { useSearchParams } from 'react-router-dom'

export function normalizeSearch(value: string) {
  return value.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim()
}

export function useFilters() {
  const [params, setParams] = useSearchParams()
  const search = params.get('q')?.slice(0, 200) ?? ''
  const term = normalizeSearch(useDeferredValue(search))

  function query(key: string, value: string) {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    return next
  }

  return {
    params, search, term, query,
    update: (key: string, value: string) => setParams(query(key, value), { replace: true }),
    reset: () => setParams({}, { replace: true }),
  }
}
