import { afterEach, expect, it, vi } from 'vitest'
import i18n from 'i18next'
import { changeLanguage, prepareLanguage, restoreLanguage } from './i18n'

afterEach(async () => {
  vi.unstubAllGlobals()
  await i18n.changeLanguage('en')
})

it('defaults to English and ignores unsupported saved languages', async () => {
  vi.stubGlobal('localStorage', { getItem: () => 'es' })
  await restoreLanguage()
  expect(i18n.resolvedLanguage).toBe('en')
  expect(i18n.t('overview')).toBe('Overview')
})

it('preloads French once without switching or saving until selection', async () => {
  const setItem = vi.fn()
  vi.stubGlobal('localStorage', { getItem: () => 'fr', setItem })
  const pending = prepareLanguage('fr')
  expect(prepareLanguage('fr')).toBe(pending)
  await pending
  expect(i18n.resolvedLanguage).toBe('en')
  expect(setItem).not.toHaveBeenCalled()
  await restoreLanguage()
  expect(i18n.t('overview')).toBe('Vue d’ensemble')
  await changeLanguage('en')
  expect(setItem).toHaveBeenLastCalledWith('portfolio-language', 'en')
  expect(i18n.t('overview')).toBe('Overview')
})

it('switches with blocked storage and localises counts and placeholders', async () => {
  const blocked = () => { throw new Error('Storage disabled') }
  vi.stubGlobal('localStorage', { getItem: blocked, setItem: blocked })
  await restoreLanguage()
  expect(i18n.t('content.projectResults', { count: 1, total: 3 })).toBe('1 project out of 3')
  expect(i18n.t('content.testsPassed', { count: 1, passed: 1 })).toBe('1 / 1 test passed')
  await changeLanguage('fr')
  expect(i18n.t('content.projectResults', { count: 2, total: 3 })).toBe('2 projets sur 3')
  expect(i18n.t('content.testsPassed', { count: 3, passed: 2 })).toBe('2 / 3 tests réussis')
  expect(i18n.t('content.citationCount', { count: 1 })).toBe('1 citation Crossref')
  expect(i18n.t('content.executionSteps', { count: 12345 })).toBe((12345).toLocaleString('fr') + ' étapes')
})
