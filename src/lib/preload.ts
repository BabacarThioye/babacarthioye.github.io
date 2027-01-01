// Only speculative loads are optional. A click always uses the real loader.
export function preload(load: () => Promise<unknown>) {
  const { connection } = navigator as Navigator & {
    connection?: { saveData?: boolean; effectiveType?: string }
  }
  if (navigator.onLine === false || connection?.saveData || connection?.effectiveType?.endsWith('2g')) return
  void load().catch(() => undefined)
}
