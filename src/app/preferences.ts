// Storage can be blocked even when the page itself is accessible.
export function preference(key: 'language' | 'theme' | `labs-${string}`, value?: string) {
  try {
    const name = 'portfolio-' + key
    if (value === undefined) return localStorage.getItem(name)
    localStorage.setItem(name, value)
  } catch {
    return null
  }
}
