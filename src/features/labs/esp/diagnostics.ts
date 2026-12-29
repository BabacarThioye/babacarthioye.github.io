import type { Diagnostic } from 'algo-interpreter'
import type { Language } from '../../../app/types'
import { espCopy } from './copy'

export const samples = { entier: '12', reel: '3.5', booleen: 'vrai / faux', caractere: 'A', chaine: 'Bonjour' }

// Keep the engine's exact range and message available, even for an unfamiliar diagnostic.
export function explain(d: Diagnostic, code: string, language: Language) {
  const say = (fr: string, en: string) => language === 'fr' ? fr : en
  const lines = code.split('\n')
  const before = lines[d.line - 1]?.slice(0, d.column - 1).trimEnd() || lines[d.line - 2]?.trimEnd() || ''
  const name = d.message.match(/« ([^»]+) »/)?.[1]
  switch (d.code) {
    case 'SYN_MAIN_REQUIRED':
    case 'SYN_TOP_LEVEL':
      return say('Le programme principal commence par « Algorithme » suivi de son nom.', 'Start the main program with Algorithme followed by its name.')
    case 'SYN_NAME':
      return /saisir\s*$/i.test(before)
        ? say('Après Saisir, indique une variable déclarée, par exemple « Saisir age ».', 'Give Saisir a declared variable, for example “Saisir age”.')
        : say('Choisis un nom comme « age » ou « total ». Les mots du langage sont réservés.', 'Use a name like age or total. Language keywords are reserved.')
    case 'SYN_EXPR':
      if (/afficher\s*$/i.test(before)) return say('Indique ce que tu veux afficher, par exemple « Afficher "Bonjour" ».', 'Give Afficher a value, for example « Afficher "Bonjour" ».')
      if (before.endsWith('(')) return say('Complète les parenthèses avec une expression, par exemple « (x + 1) ».', 'Complete the expression inside the parentheses, for example (x + 1).')
      return say('Il manque une valeur ou un calcul. Vérifie la fin de l’instruction, par exemple « total ← x + y ».', 'A value or calculation is missing. Check the end of the statement, for example “total ← x + y”.')
    case 'SYN_EXPECTED':
      if (name === 'Début') return say('Place « Début » après les déclarations, avant la première instruction.', 'Place Début after declarations and before the first instruction.')
      if (name) return say(`Il manque « ${name} » ici. Vérifie aussi la fin de la ligne précédente.`, `Expected “${name}” here. Also check the end of the previous line.`)
      break
    case 'SYN_BLOCK_END': {
      const end = d.message.match(/attendue : ([^;]+) ;/)?.[1].split(' ou ').pop()
      const token = { fin: 'Fin', finsi: 'FinSi', finpour: 'FinPour', fintq: 'FinTQ', jusqua: 'Jusqu’à', finselon: 'FinSelon' }[end ?? '']
      if (token) return say(`Le bloc précédent n’est pas fermé. Vérifie la présence de « ${token} » avant cet emplacement.`, `The previous block is still open. Check for “${token}” before this point.`)
      break
    }
    case 'SYN_ASSIGN':
      return say('Pour donner une valeur à une variable, écris « x ← 5 » ou « x <- 5 ». Vérifie aussi l’orthographe de l’instruction.', 'To assign a value, use “x ← 5” or “x <- 5”. Check the spelling of the instruction too.')
    case 'SYN_LINE':
    case 'SYN_STATEMENT_END':
      return say('Passe à la ligne avant l’instruction suivante. Pour afficher plusieurs valeurs ensemble, sépare-les par des virgules.', 'Start the next statement on a new line. Separate values in one Afficher statement with commas.')
    case 'SYN_TYPE':
    case 'SYN_VAR':
      return say('Indique le nom et le type de chaque variable, par exemple « Variables age : entier ».', 'Declare a name and a type for each variable, for example “Variables age : entier”.')
    case 'LEX_STRING':
      return say('Ferme le texte avec le même guillemet sur la même ligne, par exemple « Afficher "Bonjour" ».', 'Close the text with a matching quote on the same line, for example « Afficher "Bonjour" ».')
    case 'LEX_CHAR':
      return say(`Écris un seul caractère entre apostrophes, comme 'A'. Pour du texte, utilise des guillemets, comme "Bonjour".`, 'Use single quotes for one character and double quotes for text such as "Hello".')
    case 'SEM_UNDECLARED':
      return say(`« ${name} » est inconnu ici. Vérifie son nom ou déclare-le avant Début, par exemple « ${name} : entier » dans Variables. Pour du texte, écris "${name}".`,
        `“${name}” is unknown here. Check the spelling or declare it before Début, for example “${name} : entier” under Variables. For text, write "${name}".`)
    case 'SEM_DUPLICATE':
      return say(`Le nom « ${name} » est déjà utilisé. Supprime la deuxième déclaration ou choisis un autre nom.`, `“${name}” is already used. Remove the second declaration or choose a different name.`)
    case 'SEM_TYPE_MISMATCH': {
      const types = d.message.match(/: (.+) attendu, (.+) obtenu/)
      if (types) return say(`Le programme attend « ${types[1]} », mais reçoit « ${types[2]} ». Vérifie la déclaration et la valeur utilisée.`, `Expected “${types[1]}”, received “${types[2]}”. Check the declaration and the value you used.`)
      break
    }
    case 'SEM_OPERATOR':
      return say('Vérifie les types des valeurs. Par exemple, 5 est un entier et "5" est du texte.', 'Check the value types. For example, 5 is an integer and "5" is text.')
    case 'RUN_INPUT_TYPE': {
      const expected = d.message.match(/type (\S+) attendu/)?.[1]
      const key = (Object.keys(samples) as (keyof typeof samples)[]).find(k => espCopy.fr.types[k] === expected)
      if (name && key) {
        const sample = key === 'booleen' ? say('vrai ou faux', 'vrai or faux') : samples[key]
        return say(`La saisie de « ${name} » doit être de type ${expected}. Essaie ${sample}, sans guillemets.`, `Enter a value of type ${espCopy.en.types[key]} for “${name}”. Try ${sample} without quotes.`)
      }
      break
    }
    case 'RUN_UNINITIALIZED':
      return say(`« ${name} » n’a pas encore de valeur. Avant de l’utiliser, ajoute « Saisir ${name} » ou donne-lui une valeur.`, `“${name}” has no value yet. Add “Saisir ${name}” or assign a value before using it.`)
    case 'RUN_DIV_ZERO':
      return say('Le diviseur vaut zéro. Vérifie sa valeur avant le calcul, par exemple avec « Si diviseur ≠ 0 Alors ».', 'The divisor is zero. Check it before dividing, for example with “Si diviseur ≠ 0 Alors”.')
    case 'RUN_INDEX':
      return say('L’indice sort du tableau. Vérifie les bornes déclarées et le dernier tour de boucle.', 'The index is outside the array. Check its declared bounds and the last loop iteration.')
    case 'LIM_STEPS':
    case 'LIM_TIMEOUT':
      return say('Le programme ne se termine pas à temps. Vérifie que le compteur évolue et que la condition d’arrêt peut être atteinte.', 'The program ran too long. Check that the counter changes and the stopping condition can be reached.')
    case 'LIM_CALL_DEPTH':
      return say('La fonction s’appelle trop de fois. Vérifie le cas d’arrêt et la valeur transmise à chaque appel.', 'Too many nested calls. Check the base case and the argument passed to each call.')
  }
  return d.message
}
