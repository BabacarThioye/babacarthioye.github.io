const en = {
  title: 'ESP pseudocode', editor: 'Algorithm editor', run: 'Run', test: 'Test', enter: 'Enter',
  examples: ['Sum', 'Discount', 'Factorial', 'New program'], choose: 'Program', reset: 'Restore example',
  intro: 'Run the program and enter each value when prompted. Edit the code or choose another example.',
  confirm: 'Replace your code and tests with the original example?', completed: 'Completed', running: 'Running…', testing: 'Checking tests…',
  failed: 'The interpreter could not start. Reload this page and try again.', timeout: 'Stopped after the time limit.',
  line: 'Line', column: 'column', steps: 'steps', variables: 'Variables', omitted: 'Variable snapshot omitted due to size.',
  tests: 'Test cases', add: 'Add case', remove: 'Remove case', inputs: 'Inputs', exact: 'Expected output',
  help: 'One input per line. Output must match exactly, including spaces and final line breaks. Leave inputs blank for no input.',
  skipped: 'Skipped', missing: 'More input needed', mismatch: 'Different output', failedCount: 'Failed',
  types: { entier: 'integer', reel: 'real', chaine: 'string', booleen: 'boolean', caractere: 'character' },
}
const fr: typeof en = {
  title: 'Algorithmes ESP', editor: 'Éditeur d’algorithmes', run: 'Exécuter', test: 'Tester', enter: 'Entrer',
  examples: ['Somme', 'Réduction', 'Factorielle', 'Nouveau programme'], choose: 'Programme', reset: 'Restaurer l’exemple',
  intro: 'Exécute le programme et saisis les valeurs demandées. Modifie le code ou choisis un autre exemple.',
  confirm: 'Remplacer ton code et tes tests par l’exemple d’origine ?', completed: 'Terminé', running: 'Exécution…', testing: 'Vérification des tests…',
  failed: 'Impossible de démarrer l’interpréteur. Recharge la page et réessaie.', timeout: 'Arrêt après dépassement du délai.',
  line: 'Ligne', column: 'colonne', steps: 'étapes', variables: 'Variables', omitted: 'État des variables omis (limite de taille).',
  tests: 'Cas de test', add: 'Ajouter un cas', remove: 'Supprimer ce cas', inputs: 'Entrées', exact: 'Sortie attendue',
  help: 'Une saisie par ligne. La sortie doit correspondre exactement, espaces et retours à la ligne compris. Laisse les entrées vides si le programme ne demande rien.',
  skipped: 'Ignorés', missing: 'Entrées insuffisantes', mismatch: 'Sortie différente', failedCount: 'Échecs',
  types: { entier: 'entier', reel: 'réel', chaine: 'chaîne', booleen: 'booléen', caractere: 'caractère' },
}
export const espCopy = { en, fr }
