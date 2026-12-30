const en = {
  success: 'Passed',
  esp: 'ESP pseudocode', algorithms: 'Algorithms & Data Structures', programming: 'Programming languages', security: 'Security', soon: 'Coming soon',
  allTopics: 'All topics', allLevels: 'All levels', search: 'Search exercises', empty: 'No matching exercises.',
  reset: 'Clear filters', solved: 'Solved', start: 'Solve', resume: 'Review', exercises: 'Exercises',
  back: 'All exercises', example: 'Example', input: 'Input', output: 'Output', expected: 'Expected', constraints: 'Constraints',
  contract: 'Complete solve(input). It receives the entire input as a string. Return the answer as a string or number.',
  editor: 'JavaScript editor', restore: 'Reset code', confirm: 'Replace your draft with the starter code?',
  custom: 'Custom input', run: 'Run', submit: 'Submit', stop: 'Stop', console: 'Console', test: 'Test',
  idle: 'Run uses your input. Submit checks all test cases.', preparing: 'Preparing JavaScript', running: 'Running',
  passed: 'tests passed', error: 'Error', timeout: 'Time limit exceeded.', failed: 'The JavaScript engine could not start. Reload the page and try again.',
  stopped: 'Execution stopped.', next: 'Next exercise', blank: '(empty)', local: 'Local execution', limits: '1 s per test · 16 MiB',
  levels: { easy: 'Easy', medium: 'Medium', hard: 'Hard' },
  topics: { arrays: 'Arrays', strings: 'Strings', maps: 'Hash maps', stacks: 'Stacks', search: 'Binary search' },
}

const fr: typeof en = {
  success: 'Réussi',
  esp: 'Algorithmes ESP', algorithms: 'Algorithmes et structures de données', programming: 'Langages de programmation', security: 'Sécurité', soon: 'À venir',
  allTopics: 'Tous les thèmes', allLevels: 'Tous les niveaux', search: 'Rechercher un exercice', empty: 'Aucun exercice correspondant.',
  reset: 'Effacer les filtres', solved: 'Résolus', start: 'Résoudre', resume: 'Revoir', exercises: 'Exercices',
  back: 'Tous les exercices', example: 'Exemple', input: 'Entrée', output: 'Sortie', expected: 'Attendu', constraints: 'Contraintes',
  contract: 'Complète solve(input). La fonction reçoit toute l’entrée sous forme de chaîne. Renvoie la réponse sous forme de chaîne ou de nombre.',
  editor: 'Éditeur JavaScript', restore: 'Réinitialiser le code', confirm: 'Remplacer ton brouillon par le code de départ ?',
  custom: 'Entrée personnalisée', run: 'Exécuter', submit: 'Soumettre', stop: 'Arrêter', console: 'Console', test: 'Test',
  idle: 'Exécuter utilise ton entrée. Soumettre vérifie tous les cas de test.', preparing: 'Préparation de JavaScript', running: 'Exécution',
  passed: 'tests réussis', error: 'Erreur', timeout: 'Temps limite dépassé.', failed: 'Impossible de démarrer JavaScript. Recharge la page et réessaie.',
  stopped: 'Exécution interrompue.', next: 'Exercice suivant', blank: '(vide)', local: 'Exécution locale', limits: '1 s par test · 16 Mio',
  levels: { easy: 'Facile', medium: 'Intermédiaire', hard: 'Difficile' },
  topics: { arrays: 'Tableaux', strings: 'Chaînes', maps: 'Tables de hachage', stacks: 'Piles', search: 'Recherche binaire' },
}

export const labsCopy = { en, fr }
export type LabCopy = typeof en
