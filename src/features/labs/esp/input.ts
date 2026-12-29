import type { InputRequest } from 'algo-interpreter'

export const samples = { entier: '12', reel: '3.5', booleen: 'vrai / faux', caractere: 'A', chaine: 'Bonjour' }

// An invalid resume closes the interpreter session. Match the engine's readValue
// formats here, but always pass accepted input to the worker unchanged.
export function acceptsInput(type: InputRequest['type'], value: string) {
  const text = value.trim()
  switch (type) {
    case 'entier': return /^[+-]?\d+$/.test(text) && Number.isSafeInteger(Number(text))
    case 'reel': return /^[+-]?\d+(?:\.\d+)?$/.test(text) && Number.isFinite(Number(text))
    case 'booleen': return /^(vrai|faux)$/i.test(text)
    case 'caractere': return Array.from(value).length === 1
    case 'chaine': return true
  }
}

export function inputHelp({ name, type }: Pick<InputRequest, 'name' | 'type'>) {
  const formats = {
    entier: ['un entier', 'Entre un nombre sans décimales, par exemple 12 ou 0.'],
    reel: ['un réel', 'Utilise un point pour les décimales, par exemple 3.5.'],
    booleen: ['un booléen', 'Écris vrai ou faux, sans guillemets.'],
    caractere: ['un seul caractère', 'Entre un seul symbole, par exemple A, sans guillemets.'],
    chaine: ['une chaîne de caractères', 'Entre ton texte directement, par exemple Bonjour.'],
  }
  const [expected, suggestion] = formats[type]
  return { cause: `« ${name} » attend ${expected}.`, suggestion }
}
