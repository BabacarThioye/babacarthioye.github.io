import type { Diagnostic } from 'algo-interpreter'
import { espCopy } from './copy'
import { inputHelp, samples } from './input'

type Advice = { cause: string; suggestion: string }

// The original engine message and range remain available in the technical details.
export function explain(d: Diagnostic, code: string): Advice {
  const advice = (cause: string, suggestion: string) => ({ cause, suggestion })
  const name = d.message.match(/« ([^»]+) »/)?.[1]
  const lines = code.split('\n')
  const before = lines[d.line - 1]?.slice(0, d.column - 1).trimEnd() || lines[d.line - 2]?.trimEnd() || ''
  switch (d.code) {
    case 'SYN_MAIN_REQUIRED':
    case 'SYN_TOP_LEVEL':
      return advice('Le programme principal est absent ou mal placé.', 'Écris « Algorithme MonProgramme », puis Début et Fin sur des lignes distinctes.')
    case 'SYN_NAME':
      return /\bsaisir\s*$/i.test(before)
        ? advice('Saisir a besoin du nom d’une variable.', 'Déclare age dans Variables, puis écris « Saisir age ».')
        : advice('Un nom manque ou correspond à un mot réservé.', 'Choisis un nom comme « age » ou « total ».')
    case 'SYN_EXPR':
      if (/\bafficher\s*$/i.test(before)) return advice('Afficher ne précise pas quoi écrire.', 'Ajoute une valeur, par exemple « Afficher "Bonjour" ».')
      if (before.endsWith('(')) return advice('Le calcul entre parenthèses est incomplet.', 'Complète l’expression et ferme la parenthèse, par exemple « (x + 1) ».')
      return advice('Il manque une valeur ou un calcul.', 'Complète la fin de l’instruction, par exemple « total ← x + y ».')
    case 'SYN_EXPECTED':
      if (name === 'Début') return advice('Le début des instructions est introuvable.', 'Place « Début » après les déclarations, avant la première instruction.')
      if (name === 'alors') return advice('La condition du Si est terminée, mais il manque « Alors ».', 'Écris par exemple « Si âge >= 18 Alors », puis les instructions et FinSi.')
      if (name === 'faire') return advice('Il manque « Faire » avant les instructions du bloc.', 'Ajoute « Faire » à la fin de la ligne qui commence par Pour, Tant que ou Selon.')
      if (name) return advice(`Il manque « ${name} » ici.`, `Ajoute « ${name} » avant le passage surligné. Vérifie aussi la fin de la ligne précédente.`)
      break
    case 'SYN_BLOCK_END': {
      const end = d.message.match(/attendue : ([^;]+) ;/)?.[1].split(' ou ').pop()
      const token = { fin: 'Fin', finfonction: 'FinFonction', finsi: 'FinSi', finpour: 'FinPour', fintq: 'FinTQ', jusqua: 'Jusqu’à', finselon: 'FinSelon' }[end ?? '']
      if (token) return advice('Le bloc précédent n’est pas fermé.', `Ajoute « ${token} » avant le passage surligné.`)
      break
    }
    case 'SYN_ASSIGN':
      return advice('L’instruction ne donne pas de valeur à la variable.', 'Pour une affectation, écris « x ← 5 » ou « x <- 5 ». Vérifie aussi l’orthographe de l’instruction.')
    case 'SYN_LINE':
    case 'SYN_STATEMENT_END':
      return advice('Deux instructions semblent se suivre sur la même ligne.', 'Passe à la ligne avant l’instruction suivante. Dans un même Afficher, sépare les valeurs par des virgules.')
    case 'SYN_TYPE':
    case 'SYN_VAR':
      return advice('La déclaration est incomplète.', 'Précise le nom et le type, par exemple « Variables age : entier ».')
    case 'LEX_STRING':
      return advice('Le texte n’est pas fermé.', 'Ferme le guillemet sur la même ligne, par exemple « Afficher "Bonjour" ».')
    case 'LEX_CHAR':
      return advice('Une valeur de type caractère doit contenir un seul symbole.', `Écris 'A' pour un caractère ou "Bonjour" pour une chaîne.`)
    case 'SEM_UNDECLARED':
      return advice(`« ${name} » n’est pas déclaré ici.`, `Vérifie son nom ou ajoute « ${name} : entier » dans Variables avant Début si c’est un entier. Pour du texte, écris "${name}".`)
    case 'SEM_DUPLICATE':
      return advice(`Le nom « ${name} » est déjà utilisé.`, 'Supprime la deuxième déclaration ou choisis un autre nom.')
    case 'SEM_TYPE_MISMATCH': {
      const types = d.message.match(/: (.+) attendu, (.+) obtenu/)
      if (types) return advice(`Le programme attend « ${types[1]} », mais reçoit « ${types[2]} ».`, 'Adapte la valeur au type déclaré. Par exemple, 5 est un entier et "5" est du texte.')
      break
    }
    case 'RUN_INPUT_TYPE': {
      const expected = d.message.match(/type (\S+) attendu/)?.[1]
      const key = (Object.keys(samples) as (keyof typeof samples)[]).find(k => espCopy.fr.types[k] === expected)
      if (name && key) return inputHelp({ name, type: key })
      break
    }
    case 'RUN_UNINITIALIZED':
      return advice(`« ${name} » n’a pas encore de valeur.`, `Ajoute « Saisir ${name} » ou donne-lui une valeur avant de l’utiliser.`)
    case 'RUN_DIV_ZERO':
      return advice('Le diviseur vaut zéro.', 'Vérifie sa valeur avant le calcul, par exemple avec « Si diviseur ≠ 0 Alors ».')
    case 'LIM_STEPS':
    case 'LIM_TIMEOUT':
      return advice('Le programme a dépassé la limite d’exécution.', 'Vérifie que le compteur évolue et que la condition d’arrêt peut être atteinte.')
  }
  return advice(d.message, tips[d.code] ?? phaseTips[d.phase])
}

const tips: Record<string, string> = {
  SYN_PARAM_MODE: 'Précise le rôle du paramètre, par exemple « Procédure montrer(donnée x : entier) ».',
  LEX_ESCAPE: 'Écris \\n pour un retour à la ligne ou \\\\ pour une barre oblique inverse.',
  LEX_COMMENT: 'Ajoute */ à la fin du commentaire commencé par /*.',
  LEX_CHAR_UNKNOWN: 'Retire le symbole surligné ou place-le entre guillemets pour l’afficher.',
  SYN_FOR_TO: 'Écris par exemple « Pour i de 1 à 10 Faire », puis termine par FinPour.',
  SYN_SWITCH_END: 'Ajoute FinSelon après le dernier cas.',
  SYN_ROUTINE_END: 'Ferme la fonction avec FinFonction ou la procédure avec Fin.',
  SYN_PERCENT: 'Pour calculer 10 % de x, écris « x * 10 / 100 ».',
  SEM_OPERATOR: 'Utilise des valeurs compatibles. Pour afficher texte et nombre ensemble, écris « Afficher "Total ", total ».',
  SEM_CONST_WRITE: 'Déclare une variable dans Variables si sa valeur doit changer.',
  SEM_ARITY: 'Compare les arguments entre parenthèses avec les paramètres de la déclaration, dans le même ordre.',
  SEM_RETURN_REQUIRED: 'Ajoute Retourner dans chaque branche du Si ou après le FinSi.',
  SEM_RETURN_CONTEXT: 'Utilise Afficher dans le programme principal ou place Retourner dans une fonction.',
  SEM_FUNCTION_STMT: 'Utilise la valeur retournée, par exemple « resultat ← calcul(x) ».',
  SEM_COUNTER_WRITE: 'Retire l’affectation du compteur. La boucle Pour le fait avancer automatiquement.',
  SEM_ARRAY_WHOLE: 'Précise l’indice de la case à utiliser, par exemple « notes(1) ».',
  SEM_INDEX_COUNT: 'Donne un indice par dimension, par exemple « matrice(i, j) » pour deux dimensions.',
  RUN_INDEX: 'Compare l’indice aux bornes indiquées et vérifie le dernier tour de boucle.',
  RUN_ZERO_STEP: 'Choisis un pas non nul, par exemple 1 pour avancer ou -1 pour reculer.',
  RUN_INTEGER: 'Réduis les valeurs utilisées pour conserver un résultat entier représentable.',
  LIM_CALL_DEPTH: 'Ajoute un cas d’arrêt et vérifie que chaque appel récursif s’en rapproche.',
  LIM_OUTPUT: 'Réduis le nombre d’Afficher dans la boucle ou affiche seulement le résultat final.',
}

const phaseTips: Record<Diagnostic['phase'], string> = {
  lexical: 'Vérifie les caractères et les guillemets du passage surligné.',
  syntax: 'Vérifie la ligne surlignée, puis les parenthèses et les mots de fin du bloc précédent.',
  semantic: 'Compare le nom et le type de la valeur surlignée avec sa déclaration.',
  runtime: 'Affiche les valeurs juste avant cette instruction pour vérifier le calcul.',
  limit: 'Essaie une entrée plus petite et vérifie la condition d’arrêt de tes boucles.',
  internal: 'Réessaie avec un exemple minimal et signale le problème à ton enseignant s’il persiste.',
}
